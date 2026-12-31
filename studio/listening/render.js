// node render.js <build dir> [--stills 1,2,3 | --out out.mp4] [--workers 4]   Frames are JPEGs piped to ffmpeg.
const { chromium } = require("playwright"), { spawn, execFileSync } = require("child_process"), fs = require("fs"), path = require("path");
if (!execFileSync("fc-match", ["Noto Sans CJK JP"]).toString().includes("Noto Sans CJK")) throw Error("install fonts-noto-cjk first: the Japanese text would fall back to another font");
const dir = path.resolve(process.argv[2]), opt = k => { const i = process.argv.indexOf("--" + k); return i > 0 ? process.argv[i + 1] : null; };
const tl = JSON.parse(fs.readFileSync(path.join(dir, "timeline.json"), "utf8"));
async function open() {
  const b = await chromium.launch({ args: ["--force-color-profile=srgb", "--disable-lcd-text"] }), p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  p.on("pageerror", e => { console.error("PAGE", e.message); process.exit(1); });
  await p.goto("file://" + path.join(__dirname, "index.html")); await p.evaluate(x => load(x), tl); await p.evaluate(() => document.fonts.ready);
  const c = await p.context().newCDPSession(p);
  return { b, shot: async (t, q = 90) => { await p.evaluate(t => seek(t), t); return Buffer.from((await c.send("Page.captureScreenshot", { format: "jpeg", quality: q, optimizeForSpeed: true })).data, "base64"); } };
}
(async () => {
  if (opt("stills")) { const s = await open(); for (const t of opt("stills").split(",")) fs.writeFileSync(path.join(dir, `still_${(+t).toFixed(2).padStart(7, "0")}.jpg`), await s.shot(+t)); await s.b.close(); return; }
  const n = Math.ceil(tl.total * tl.fps), W = +(opt("workers") || 4), step = Math.ceil(n / W), out = opt("out") || path.join(dir, "video.mp4");
  await Promise.all(Array.from({ length: W }, async (_, w) => {
    const s = await open(), f = spawn("ffmpeg", ["-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", tl.fps, "-c:v", "mjpeg", "-i", "-", "-c:v", "libx264", "-preset", "veryfast", "-crf", "19", "-threads", "1", "-pix_fmt", "yuv420p", "-color_range", "tv", path.join(dir, `part${w}.mp4`)], { stdio: ["pipe", "inherit", "inherit"] });
    const done = new Promise(r => f.on("close", r));
    for (let i = w * step; i < Math.min(n, (w + 1) * step); i++) { if (!f.stdin.write(await s.shot(i / tl.fps))) await new Promise(r => f.stdin.once("drain", r)); if (w === 0 && i % 500 === 0) console.log(i, "/", step); }
    f.stdin.end(); if (await done) process.exit(1); await s.b.close();
  }));
  fs.writeFileSync(path.join(dir, "parts.txt"), Array.from({ length: W }, (_, w) => `file 'part${w}.mp4'`).join("\n"));
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", path.join(dir, "parts.txt"), "-i", path.join(dir, "audio.wav"), "-c:v", "copy", "-af", "loudnorm=I=-15:TP=-1.5:LRA=11", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-shortest", "-movflags", "+faststart", out]);
  console.log(out);
})();
