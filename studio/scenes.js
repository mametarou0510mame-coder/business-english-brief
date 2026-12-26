// Scene components (theme A: light, editorial). Each returns { update(ts, ctx) }.
// ctx: dur, cues (beat start times in the scene), bi (current beat), bt (time in beat).
const C = { ink: "#1C1C1E", sub: "#606068", muted: "#8E8E96", red: "#DE4A28", navy: "#1A365D", amber: "#FFAA3C",
            line: "#DCD8D0", top: "#D6DAE2", left: "#96A0B2", right: "#BAC2D0", off: "#7C8496", paper: "#F7F5F0", green: "#2E9E6B" };

const iso = (x, y, z, ox, oy, s = 1) => [ox + (x - y) * 0.866 * s, oy + (x + y) * 0.5 * s - z * s];
const P = pts => pts.map(p => p.join(",")).join(" ");
const hash = n => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };

// ---------------------------------------------------------------- shared: isometric data center
function dataCenter(svg, ox, oy, s = 1) {
  const g = E.el("g", {}, svg);
  E.el("polygon", { points: P([iso(-40, -40, 0, ox, oy, s), iso(560, -40, 0, ox, oy, s), iso(560, 360, 0, ox, oy, s), iso(-40, 360, 0, ox, oy, s)]),
    fill: "#000", opacity: .07, filter: "url(#soft)", transform: "translate(14,20)" }, g);
  const blocks = [];
  for (let k = 0; k < 3; k++) {
    const bg = E.el("g", {}, g), x0 = k * 175, w = 150, l = 320, h = 120;
    const top = E.el("polygon", { fill: C.top }, bg), lf = E.el("polygon", { fill: C.left }, bg), rt = E.el("polygon", { fill: C.right }, bg);
    const wins = [];
    for (let i = 0; i < 8; i++) for (let j = 0; j < 3; j++) wins.push({ n: E.el("polygon", { fill: C.off }, bg), i, j });
    const fans = [0, 1, 2].map(i => E.el("ellipse", { fill: C.left, stroke: C.right, "stroke-width": 2 }, bg));
    blocks.push({ x0, w, l, h, top, lf, rt, wins, fans });
  }
  return {
    g,
    update(rise, power) {          // rise 0..1 per block (array), power 0..1 = how many windows lit
      blocks.forEach((b, k) => {
        const hh = b.h * E.back(rise[k]);
        const Q = (x, y, z) => iso(x, y, z, ox, oy, s);
        b.top.setAttribute("points", P([Q(b.x0, 0, hh), Q(b.x0 + b.w, 0, hh), Q(b.x0 + b.w, b.l, hh), Q(b.x0, b.l, hh)]));
        b.lf.setAttribute("points", P([Q(b.x0, b.l, 0), Q(b.x0 + b.w, b.l, 0), Q(b.x0 + b.w, b.l, hh), Q(b.x0, b.l, hh)]));
        b.rt.setAttribute("points", P([Q(b.x0 + b.w, 0, 0), Q(b.x0 + b.w, b.l, 0), Q(b.x0 + b.w, b.l, hh), Q(b.x0 + b.w, 0, hh)]));
        b.wins.forEach(({ n, i, j }) => {
          const yy = 20 + i * 37, zz = (22 + j * 32) * hh / b.h, zh = 18 * hh / b.h;
          n.setAttribute("points", P([Q(b.x0 + b.w, yy, zz), Q(b.x0 + b.w, yy + 26, zz), Q(b.x0 + b.w, yy + 26, zz + zh), Q(b.x0 + b.w, yy, zz + zh)]));
          const on = hash(k * 31 + i * 7 + j) < power;
          n.setAttribute("fill", on ? C.amber : C.off);
        });
        b.fans.forEach((f, i) => { const [cx, cy] = Q(b.x0 + 75, 50 + i * 100, hh); f.setAttribute("cx", cx); f.setAttribute("cy", cy);
          f.setAttribute("rx", 26 * s); f.setAttribute("ry", 14 * s); f.setAttribute("opacity", rise[k] > .6 ? 1 : 0); });
      });
    },
  };
}

function pylon(svg, x, y, h) {
  const g = E.el("g", { stroke: "#8A8A94", "stroke-width": 5, "stroke-linecap": "round" }, svg);
  E.el("line", { x1: x - 30, y1: y, x2: x, y2: y - h }, g);
  E.el("line", { x1: x + 30, y1: y, x2: x, y2: y - h }, g);
  for (let k = 1; k < 4; k++) { const yy = y - h * k / 4, ww = 30 * (1 - k / 4) + 6;
    E.el("line", { x1: x - ww - 22, y1: yy, x2: x + ww + 22, y2: yy, "stroke-width": 4 }, g); }
  return [[x - 40, y - h * .75], [x + 40, y - h * .75]];
}

function defs(svg) {
  const d = E.el("defs", {}, svg);
  const f = E.el("filter", { id: "soft", x: "-20%", y: "-20%", width: "140%", height: "140%" }, d);
  E.el("feGaussianBlur", { stdDeviation: 18 }, f);
  const g2 = E.el("filter", { id: "glow", x: "-50%", y: "-50%", width: "200%", height: "200%" }, d);
  E.el("feGaussianBlur", { stdDeviation: 6 }, g2);
}

function stageSvg(root) {
  const svg = E.el("svg", { width: 1920, height: 1080, viewBox: "0 0 1920 1080", style: "position:absolute;inset:0" }, root);
  defs(svg);
  return svg;
}

function div(root, css, html, cls) { const n = E.el("div", cls ? { class: cls } : {}, root, html); n.style.cssText = "position:absolute;" + css; return n; }

// ---------------------------------------------------------------- 1. hook
SCENES.hook = (root, v) => {
  const svg = stageSvg(root);
  const dc = dataCenter(svg, 1180, 330, 1);
  const a1 = pylon(svg, 230, 760, 260), a2 = pylon(svg, 640, 720, 220);
  const wires = [0, 18, 36].map(dy => {
    const pts = [[a1[1][0], a1[1][1] + dy], [a2[0][0], a2[0][1] + dy], [a2[1][0], a2[1][1] + dy], [1180, 520 + dy]];
    const path = E.el("polyline", { points: P(pts), fill: "none", stroke: C.red, "stroke-width": 3, opacity: .55 }, svg);
    const dots = [0, 1, 2, 3, 4].map(() => E.el("circle", { r: 7, fill: C.red }, svg));
    return { path, dots, len: 0 };
  });
  // chat bubble above the building
  const bub = div(root, "left:1250px;top:120px;background:#fff;border:2px solid #DCD8D0;border-radius:24px;padding:16px 26px;font:600 30px Inter;box-shadow:0 8px 24px rgba(0,0,0,.08);transform-origin:20% 100%",
    'Ask AI: <span style="color:#606068">"Summarize this report"</span><span id="hkdots"></span>');
  const num = div(root, "left:190px;top:180px", "", "num");
  const tag = div(root, "left:330px;top:352px;transform-origin:50% 50%", "+17% in one year", "tag");
  const src = div(root, "left:330px;top:440px", "Data centers' electricity use, 2025 (IEA)", "src");
  const chip = div(root, "left:1320px;top:770px;background:#DE4A28;color:#fff;font:800 34px Inter;border-radius:14px;padding:8px 22px;transform-origin:50% 50%", "power-hungry");
  return {
    update(ts, { cues }) {
      const c = i => cues[Math.min(i, cues.length - 1)];
      dc.update([0, 1, 2].map(k => (ts - 0.2 - k * 0.25) / 0.7), E.clamp((ts - 1.2) / 2.5) * 0.85 + 0.1);
      wires.forEach((w, k) => {
        if (!w.len) w.len = w.path.getTotalLength();
        const on = E.clamp((ts - 1.0) / 0.6);
        w.dots.forEach((d, i) => { const p = w.path.getPointAtLength(((ts * 0.33 + i / 5 + k * 0.07) % 1) * w.len);
          d.setAttribute("cx", p.x); d.setAttribute("cy", p.y); d.setAttribute("opacity", on); });
      });
      const pb = E.ease((ts - 0.6) / 0.4) * (1 - E.clamp((ts - c(1) + 0.3) / 0.4));
      bub.style.opacity = pb; bub.style.transform = `scale(${0.8 + 0.2 * E.back((ts - 0.6) / 0.4)})`;
      const dots = root.querySelector("#hkdots"); if (dots) dots.textContent = ".".repeat(1 + Math.floor(ts * 3) % 3);
      const pn = E.easeIO((ts - c(1)) / 1.4);
      num.textContent = ts < c(1) ? "" : `${Math.round(485 * pn)} TWh`;
      num.style.opacity = ts < c(1) ? 0 : 1;
      const pt = (ts - c(2)) / 0.45;
      tag.style.opacity = pt > 0 ? 1 : 0; tag.style.transform = `scale(${0.6 + 0.4 * E.back(pt)})`;
      src.style.opacity = E.ease((ts - c(1) - 0.6) / 0.5);
      const pc = (ts - c(3) - 0.8) / 0.4;
      chip.style.opacity = pc > 0 ? 1 : 0; chip.style.transform = `scale(${0.6 + 0.4 * E.back(pc)}) rotate(-3deg)`;
    },
  };
};

// ---------------------------------------------------------------- 2. one rack = 65 homes, then x11 density
SCENES.rack = (root, v) => {
  const svg = stageSvg(root);
  const rx = 300, ry = 170, rw = 230, rh = 600;
  E.el("rect", { x: rx + 10, y: ry + 16, width: rw, height: rh, rx: 16, fill: "#000", opacity: .08, filter: "url(#soft)" }, svg);
  E.el("rect", { x: rx, y: ry, width: rw, height: rh, rx: 16, fill: "#2A2F3A", stroke: "#1C1C1E", "stroke-width": 4 }, svg);
  const leds = [];
  for (let i = 0; i < 14; i++) {
    const y = ry + 24 + i * 40;
    E.el("rect", { x: rx + 18, y, width: rw - 36, height: 30, rx: 6, fill: "#3A4150" }, svg);
    for (let k = 0; k < 5; k++) leds.push(E.el("circle", { cx: rx + 34 + k * 16, cy: y + 15, r: 4.5, fill: "#5A6070" }, svg));
    E.el("rect", { x: rx + 130, y: y + 12, width: rw - 160, height: 6, rx: 3, fill: "#555C6C" }, svg);
  }
  const label = div(root, "left:300px;top:800px;width:230px;text-align:center;font:600 28px Inter;color:#1C1C1E", "1 AI server rack<br><span style='font:500 22px Inter;color:#8E8E96'>(2027, peak)</span>");
  const eq = div(root, "left:610px;top:395px;font:900 120px Inter;color:#DE4A28", "=");
  const houses = [], hx0 = 790, hy0 = 190;
  const hg = E.el("g", {}, svg);
  for (let i = 0; i < 65; i++) {
    const r = Math.floor(i / 11), c = i % 11, x = hx0 + c * 82, y = hy0 + r * 96;
    const g = E.el("g", { transform: `translate(${x},${y})` }, hg);
    const roof = E.el("polygon", { points: "-26,0 0,-22 26,0", fill: "#C8CCD4" }, g);
    const body = E.el("rect", { x: -20, y: 0, width: 40, height: 30, fill: "#DADDE3" }, g);
    const win = E.el("rect", { x: -9, y: 8, width: 18, height: 12, fill: "#B0B6C0" }, g);
    houses.push({ g, roof, body, win });
  }
  const count = div(root, "left:1080px;top:770px;font:900 84px Inter;color:#DE4A28", "");
  // x11 overlay
  const ov = div(root, "left:760px;top:200px;width:960px;height:560px;background:#fff;border:2px solid #DCD8D0;border-radius:28px;box-shadow:0 14px 40px rgba(0,0,0,.08)", "");
  const ovT = div(ov, "left:0;right:0;top:34px;text-align:center;font:700 38px Inter", "Power packed into one AI server rack");
  const ovJ = div(ov, "left:0;right:0;top:88px;text-align:center", "AIサーバー1台あたりの電力密度", "jpS");
  const b20 = div(ov, "left:200px;bottom:110px;width:160px;background:#96A0B2;border-radius:12px 12px 0 0", "");
  const b25 = div(ov, "left:560px;bottom:110px;width:160px;background:#DE4A28;border-radius:12px 12px 0 0", "");
  div(ov, "left:200px;bottom:60px;width:160px;text-align:center;font:700 30px Inter", "2020");
  div(ov, "left:560px;bottom:60px;width:160px;text-align:center;font:700 30px Inter", "2025");
  const x11 = div(ov, "left:740px;top:170px;font:900 110px Inter;color:#DE4A28", "×11");
  return {
    update(ts, { cues, bi }) {
      const c = i => cues[Math.min(i, cues.length - 1)];
      leds.forEach((l, i) => l.setAttribute("fill", hash(i + Math.floor(ts * 6) * 0.37) > 0.45 ? (i % 3 ? "#5AC8FF" : "#3CCB8F") : "#5A6070"));
      const ph = ts - c(1);
      eq.style.opacity = E.ease(ph / 0.4);
      const lit = E.clamp((ph - 0.3) / 2.2) * 65;
      houses.forEach((h, i) => {
        const appear = E.ease((ph - i * 0.012) / 0.3);
        h.g.setAttribute("opacity", appear);
        const on = i < lit;
        h.roof.setAttribute("fill", on ? "#E88A3C" : "#C8CCD4");
        h.body.setAttribute("fill", on ? "#FFD27A" : "#DADDE3");
        h.win.setAttribute("fill", on ? "#FFF3C4" : "#B0B6C0");
      });
      count.textContent = ph > 0 ? `${Math.round(lit)} homes` : "";
      count.style.opacity = 1 - E.ease((ts - c(2)) / 0.4);
      hg.setAttribute("opacity", 1 - E.ease((ts - c(2)) / 0.4));
      const po = E.ease((ts - c(2)) / 0.5);
      ov.style.opacity = ts > c(2) ? po : 0;
      ov.style.transform = `translateY(${(1 - po) * 30}px)`;
      const g = E.easeIO((ts - c(2) - 0.5) / 1.2);
      b20.style.height = (30 * g) + "px"; b25.style.height = (330 * g) + "px";
      x11.style.opacity = E.ease((ts - c(2) - 1.6) / 0.4);
    },
  };
};

// ---------------------------------------------------------------- 3. big tech investment
SCENES.capex = (root, v) => {
  const svg = stageSvg(root);
  const title = div(root, "left:0;right:0;top:130px;text-align:center", "Capital spending by five big tech companies", "h2");
  div(root, "left:0;right:0;top:186px;text-align:center", "大手IT企業5社の設備投資", "jpS");
  const base = 800;
  const bars = [
    { x: 620, lab: "2025", val: 400, col: C.navy, txt: "$400B+" },
    { x: 1080, lab: "2026", val: 700, col: C.red, txt: "+75%" },
  ].map(b => {
    const r = E.el("rect", { x: b.x, width: 220, rx: 14, fill: b.col }, svg);
    E.el("text", { x: b.x + 110, y: base + 48, "text-anchor": "middle", "font-size": 32, "font-weight": 700, fill: C.ink }, svg).textContent = b.lab;
    const t = div(root, `left:${b.x - 60}px;width:340px;text-align:center;font:900 64px Inter;color:${b.col}`, "");
    return { ...b, r, t };
  });
  E.el("line", { x1: 520, x2: 1400, y1: base, y2: base, stroke: C.line, "stroke-width": 3 }, svg);
  const note = div(root, "left:1080px;width:220px;text-align:center", "expected (IEA)", "src");
  return {
    update(ts, { cues }) {
      const c = i => cues[Math.min(i, cues.length - 1)];
      title.style.opacity = E.ease(ts / 0.4);
      bars.forEach((b, i) => {
        const p = E.easeIO((ts - (i === 0 ? c(1) : c(2)) - 0.1) / 1.0);
        const h = b.val * 0.62 * p;
        b.r.setAttribute("y", base - h); b.r.setAttribute("height", Math.max(0, h));
        b.t.style.top = (base - h - 84) + "px"; b.t.style.opacity = p > 0.05 ? 1 : 0;
        b.t.textContent = i === 0 ? `$${Math.round(400 * p)}B+` : `+${Math.round(75 * p)}%`;
      });
      note.style.opacity = E.ease((ts - c(2) - 1.0) / 0.4);
      note.style.top = (base - 700 * 0.62 - 120) + "px";
    },
  };
};

// ---------------------------------------------------------------- helpers for the full episode
function pop(el, p, rot = 0) { el.style.opacity = p > 0 ? E.clamp(p * 3) : 0; el.style.transform = `scale(${0.7 + 0.3 * E.back(p)}) rotate(${rot}deg)`; }
function card(root, css, title, jp, col) {
  return div(root, `${css};background:#fff;border:2px solid ${col || "#DCD8D0"};border-radius:22px;padding:22px 30px;box-shadow:0 10px 28px rgba(0,0,0,.06);transform-origin:50% 50%`,
    `<div style="font:800 36px Inter;color:${col || C.ink}">${title}</div><div class="jpS" style="margin-top:6px">${jp}</div>`);
}

// ---------------------------------------------------------------- 2. growth: 485 -> 950 TWh, AI-focused, 3% of world
SCENES.growth = (root, v) => {
  const svg = stageSvg(root);
  const iea = div(root, "left:240px;top:150px;display:flex;align-items:center;gap:16px",
    `<span style="background:${C.navy};color:#fff;font:900 34px Inter;border-radius:10px;padding:6px 16px">IEA</span><span class="h2" style="font-size:34px">Data center electricity use</span>`);
  const base = 790, bx = [330, 640];
  E.el("line", { x1: 250, x2: 900, y1: base, y2: base, stroke: C.line, "stroke-width": 3 }, svg);
  const bars = [[485, "2025", C.navy], [950, "2030", C.red]].map(([v, lab, col], i) => {
    const r = E.el("rect", { x: bx[i], width: 200, rx: 14, fill: col }, svg);
    E.el("text", { x: bx[i] + 100, y: base + 46, "text-anchor": "middle", "font-size": 32, "font-weight": 700, fill: C.ink }, svg).textContent = lab + (i ? " (est.)" : "");
    const t = div(root, `left:${bx[i] - 70}px;width:340px;text-align:center;font:900 54px Inter;color:${col}`, "");
    return { v, r, t };
  });
  const x2 = div(root, "left:548px;top:520px;font:900 50px Inter;color:#fff;background:#DE4A28;border-radius:40px;padding:4px 18px;transform-origin:50% 50%", "×2");
  // right panel
  const pAI = card(root, "left:1080px;top:230px;width:560px", "AI-focused data centers", "AI向けのデータセンター", C.ink);
  const b1 = div(root, "left:1080px;top:420px;width:270px;text-align:center;background:#FDECE7;border-radius:20px;padding:20px 0;transform-origin:50% 50%",
    `<div style="font:900 64px Inter;color:${C.red}">+50%</div><div class="src">in 2025</div>`);
  const b2 = div(root, "left:1390px;top:420px;width:270px;text-align:center;background:#FDECE7;border-radius:20px;padding:20px 0;transform-origin:50% 50%",
    `<div style="font:900 64px Inter;color:${C.red}">×3</div><div class="src">by 2030 (est.)</div>`);
  // donut 3%
  const dg = E.el("g", { transform: "translate(1370,470)" }, svg);
  E.el("circle", { r: 170, fill: "none", stroke: "#E4E0D8", "stroke-width": 60 }, dg);
  const arc = E.el("circle", { r: 170, fill: "none", stroke: C.red, "stroke-width": 60, transform: "rotate(-90)", "stroke-dasharray": `0 ${2 * Math.PI * 170}` }, dg);
  const dl = div(root, "left:1220px;top:410px;width:300px;text-align:center", `<div style="font:900 80px Inter;color:${C.red}">3%</div><div class="src">of world electricity, 2030</div>`);
  const fast = div(root, "left:1080px;top:330px;width:600px;text-align:center", `<div style="display:flex;gap:30px;justify-content:center">
    <span style="background:${C.red};color:#fff;font:900 48px Inter;border-radius:18px;padding:18px 34px">how fast</span>
    <span style="background:${C.navy};color:#fff;font:900 48px Inter;border-radius:18px;padding:18px 34px">where</span></div>
    <div class="jpS" style="margin-top:20px;font-size:30px">増える速さと、場所</div>`);
  return {
    update(ts, { cues, bi }) {
      const c = i => cues[Math.min(i, cues.length - 1)];
      iea.style.opacity = E.ease(ts / 0.5);
      bars.forEach((b, i) => {
        const p = E.easeIO((ts - (i ? c(1) + 0.3 : 0.4)) / 1.1);
        const h = b.v * 0.5 * p;
        b.r.setAttribute("y", base - h); b.r.setAttribute("height", Math.max(0, h));
        b.t.style.top = (base - h - 72) + "px"; b.t.style.opacity = p > .03 ? 1 : 0;
        b.t.textContent = `${Math.round(b.v * p)} TWh`;
      });
      pop(x2, (ts - c(1) - 1.4) / 0.4, -6);
      const on = (a, b) => ts >= c(a) && (b === undefined || ts < c(b));
      pAI.style.opacity = on(2, 4) ? E.ease((ts - c(2)) / 0.4) : 0;
      pop(b1, on(2, 4) ? (ts - c(3) + 0.2) / 0.4 : -1);
      pop(b2, on(2, 4) ? (ts - c(3) - 1.6) / 0.4 : -1);
      const pd = on(4, 5) ? E.easeIO((ts - c(4) - 0.2) / 1.2) : 0;
      dg.setAttribute("opacity", on(4, 5) ? 1 : 0);
      arc.setAttribute("stroke-dasharray", `${2 * Math.PI * 170 * 0.03 * pd} ${2 * Math.PI * 170}`);
      dl.style.opacity = on(4, 5) ? E.ease((ts - c(4) - 0.6) / 0.4) : 0;
      pop(fast, on(5) ? (ts - c(5)) / 0.45 : -1);
    },
  };
};

// ---------------------------------------------------------------- 4. bottleneck pipe
SCENES.bottleneck = (root, v) => {
  const svg = stageSvg(root);
  const T = [[150, 330], [800, 330], [980, 450], [1260, 450]], B = [[150, 720], [800, 720], [980, 600], [1260, 600]];
  const pipe = E.el("polygon", { points: P([...T, ...B.slice().reverse()]), fill: "#EFEBE3", stroke: "#B9B3A8", "stroke-width": 4 }, svg);
  const parts = [];
  for (let i = 0; i < 140; i++) parts.push({ n: E.el("circle", { r: 7, fill: C.amber }, svg), x: hash(i) , y: hash(i + 99) });
  const neck = E.el("circle", { cx: 980, cy: 525, r: 120, fill: C.red, opacity: 0, filter: "url(#soft)" }, svg);
  const lab1 = div(root, "left:330px;top:745px;font:800 32px Inter;color:#C9781A", "AI demand <span class='jpS'>AIの需要</span>");
  const lab2 = div(root, "left:980px;top:625px;font:600 26px Inter;color:#8E8E96", "what supply can deliver");
  const head = div(root, "left:0;right:0;top:140px;text-align:center", "You can't build power as fast as software", "h2");
  const items = [["Grid connections", "送電網への接続", "getting slower"], ["Gas turbines", "発電タービン", "orders +70% (2025)"],
                 ["Transformers", "変圧器", "in short supply"], ["Memory chips", "メモリー半導体", "short to end-2027"]].map(([a, j, n], i) =>
    div(root, `left:1330px;top:${300 + i * 108}px;width:440px;background:#fff;border:2px solid ${C.red};border-radius:18px;padding:12px 22px;transform-origin:0 50%`,
      `<div style="display:flex;justify-content:space-between;align-items:baseline"><span style="font:800 30px Inter">${a}</span><span style="font:700 22px Inter;color:${C.red}">${n}</span></div><div class="jpS">${j}</div>`));
  const stamp = div(root, "left:640px;top:200px;font:900 84px Inter;color:#DE4A28;border:8px solid #DE4A28;border-radius:16px;padding:0 24px;transform-origin:50% 50%;background:rgba(247,245,240,.9)", "BOTTLENECK");
  return {
    update(ts, { cues }) {
      const c = i => cues[Math.min(i, cues.length - 1)];
      head.style.opacity = E.ease(ts / 0.4) * (1 - E.ease((ts - c(5)) / 0.3));
      parts.forEach((p, i) => {
        const sp = 70 + p.y * 40;
        let x = 170 + ((p.x * 1100 + ts * sp) % 1080);
        let half = x < 800 ? 175 : x < 980 ? 175 - (x - 800) / 180 * 60 : 60;
        // crowding: only every 6th particle passes the neck
        if (x > 900 && i % 6) x = 900 - (i % 5) * 18 - hash(i + 7) * 40, half = 140;
        const y = 525 + (p.y - 0.5) * 2 * (half - 14);
        p.n.setAttribute("cx", x); p.n.setAttribute("cy", y);
      });
      neck.setAttribute("opacity", 0.35 * E.ease((ts - c(1)) / 0.6));
      items.forEach((it, i) => pop(it, (ts - c(i + 1)) / 0.4));
      pop(stamp, (ts - c(5) - 0.2) / 0.4, -4);
    },
  };
};

// ---------------------------------------------------------------- 5. scramble for power: hub and spokes
SCENES.scramble = (root, v) => {
  const svg = stageSvg(root);
  const cx = 960, cy = 500;
  const head = div(root, "left:0;right:0;top:120px;text-align:center", `A <span class="hl">scramble for</span> power`, "h2");
  const nodes = [
    { x: 470, y: 330, t: "Renewable power deals", j: "再エネ購入契約", n: "~40% signed by tech (2025)", col: C.green },
    { x: 1450, y: 330, t: "Small nuclear reactors", j: "小型原子炉", n: "deals 25 → 45 GW", col: C.navy },
    { x: 470, y: 690, t: "On-site gas plants", j: "自前のガス発電", n: "15–27 GW by 2030 · mostly US", col: C.red },
    { x: 1450, y: 690, t: "Big batteries", j: "大型蓄電池", n: "20–25 GW by 2030", col: "#C9781A" },
  ];
  nodes.forEach(nd => {
    nd.line = E.el("line", { x1: cx, y1: cy, x2: cx, y2: cy, stroke: nd.col, "stroke-width": 4, opacity: .5 }, svg);
    nd.dots = [0, 1, 2].map(() => E.el("circle", { r: 8, fill: nd.col }, svg));
    nd.el = div(root, `left:${nd.x - 220}px;top:${nd.y - 70}px;width:440px;text-align:center;background:#fff;border:3px solid ${nd.col};border-radius:22px;padding:14px 10px;transform-origin:50% 50%`,
      `<div style="font:800 32px Inter">${nd.t}</div><div class="jpS">${nd.j}</div><div style="font:800 26px Inter;color:${nd.col};margin-top:4px">${nd.n}</div>`);
  });
  const dcSvg = E.el("g", {}, svg);
  const dc = dataCenter(dcSvg, cx - 60, cy - 150, 0.45);
  const lab = div(root, `left:${cx - 120}px;top:${cy + 95}px;width:240px;text-align:center;font:800 26px Inter`, "Data center");
  return {
    update(ts, { cues }) {
      const c = i => cues[Math.min(i, cues.length - 1)];
      head.style.opacity = E.ease(ts / 0.4);
      dc.update([1, 1, 1], 0.6 + 0.3 * Math.sin(ts * 2) * 0.5);
      nodes.forEach((nd, i) => {
        const p = E.ease((ts - c(i + 1)) / 0.5);
        nd.line.setAttribute("x2", E.lerp(cx, nd.x, p)); nd.line.setAttribute("y2", E.lerp(cy, nd.y, p));
        pop(nd.el, (ts - c(i + 1) - 0.25) / 0.4);
        nd.dots.forEach((d, k) => { const q = 1 - ((ts * 0.5 + k / 3) % 1);
          d.setAttribute("cx", E.lerp(cx, nd.x, q * p)); d.setAttribute("cy", E.lerp(cy, nd.y, q * p)); d.setAttribute("opacity", p > .9 ? 1 : 0); });
      });
    },
  };
};

// ---------------------------------------------------------------- 6. Japan
SCENES.japan = (root, v) => {
  const svg = stageSvg(root);
  const head = div(root, "left:240px;top:140px;display:flex;align-items:center;gap:18px",
    `<svg width="72" height="48"><rect width="72" height="48" rx="6" fill="#fff" stroke="#DCD8D0" stroke-width="2"/><circle cx="36" cy="24" r="14" fill="#BC002D"/></svg>
     <span class="h2">Japan: peak power demand forecast</span>`);
  const src = div(root, "left:330px;top:205px", "OCCTO (Organization for Cross-regional Coordination of Transmission Operators), Jan 2025", "src");
  const base = 800, bx = [380, 700];
  E.el("line", { x1: 300, x2: 1000, y1: base, y2: base, stroke: C.line, "stroke-width": 3 }, svg);
  const bars = [[157.7, "FY2024", "#96A0B2"], [164.6, "FY2034", C.red]].map(([v, lab, col], i) => {
    const r = E.el("rect", { x: bx[i], width: 200, rx: 12, fill: col }, svg);
    E.el("text", { x: bx[i] + 100, y: base + 46, "text-anchor": "middle", "font-size": 32, "font-weight": 700, fill: C.ink }, svg).textContent = lab;
    const t = E.el("text", { x: bx[i] + 100, "text-anchor": "middle", "font-size": 36, "font-weight": 900, fill: "#fff" }, svg);
    return { v, r, t };
  });
  const plus = div(root, "left:920px;top:250px;font:900 80px Inter;color:#DE4A28;transform-origin:50% 50%", "+4.4%");
  const drv = div(root, "left:1240px;top:380px;width:500px;background:#fff;border:2px solid #DCD8D0;border-radius:24px;padding:26px 34px;box-shadow:0 10px 28px rgba(0,0,0,.06)", "");
  const rows = [["#2E9EDB", "New data centers", "データセンター"], ["#FFAA3C", "Chip factories", "半導体工場"], ["#8E8E96", "Households: use falls (−5.4%)", "家庭の使用量は減少"]].map(([col, a, j], i) =>
    div(drv, `position:relative;display:flex;gap:18px;align-items:center;margin:${i ? 22 : 0}px 0 0`,
      `<span style="width:30px;height:30px;border-radius:50%;background:${col};flex:none"></span><span><div style="font:800 32px Inter">${a}</div><div class="jpS">${j}</div></span>`));
  return {
    update(ts, { cues }) {
      const c = i => cues[Math.min(i, cues.length - 1)];
      head.style.opacity = E.ease(ts / 0.4); src.style.opacity = E.ease((ts - c(1)) / 0.4);
      bars.forEach((b, i) => {
        const p = E.easeIO((ts - c(1) - i * 0.5) / 1.0);
        const h = b.v * 3.4 * p;
        b.r.setAttribute("y", base - h); b.r.setAttribute("height", Math.max(0, h));
        b.t.setAttribute("y", base - h + 50); b.t.textContent = p > .2 ? `${Math.round(b.v)} GW` : "";
      });
      pop(plus, (ts - c(1) - 1.6) / 0.4, -4);
      drv.style.opacity = E.ease((ts - c(2)) / 0.4);
      rows.forEach((r, i) => r.style.opacity = E.ease((ts - (i < 2 ? c(2) + i * 0.6 : c(3))) / 0.4));
    },
  };
};

// ---------------------------------------------------------------- 6b. efficiency counterpoint
SCENES.efficiency = (root, v) => {
  const svg = stageSvg(root);
  const head = div(root, "left:0;right:0;top:130px;text-align:center", `Good news: <span class="hl">energy per AI task</span> keeps falling`, "h2");
  div(root, "left:0;right:0;top:186px;text-align:center", "AIの1回の処理に使う電力(ここ数年、毎年10分の1以下に)", "jpS");
  const base = 760;
  const bars = [1, 0.1, 0.01].map((v, i) => {
    const x = 330 + i * 230;
    const r = E.el("rect", { x, width: 150, rx: 10, fill: i ? C.green : "#96A0B2" }, svg);
    E.el("text", { x: x + 75, y: base + 44, "text-anchor": "middle", "font-size": 28, "font-weight": 700, fill: C.ink }, svg).textContent = ["Year 1", "Year 2", "Year 3"][i];
    const t = div(root, `left:${x - 40}px;width:230px;text-align:center;font:900 40px Inter;color:${i ? C.green : C.sub}`, ["1", "1/10", "1/100"][i]);
    return { v, r, t };
  });
  div(root, "left:330px;top:860px", "illustration: at least 1/10 each year (IEA)", "src").style.top = "820px";
  // tug of war: demand vs efficiency
  const tug = div(root, "left:1060px;top:300px;width:640px;height:420px", `
    <div style="position:absolute;left:0;top:30px;width:640px;text-align:center;font:800 34px Inter">Can efficiency keep up?</div>
    <div class="jpS" style="position:absolute;left:0;top:84px;width:640px;text-align:center">効率化は、需要の伸びに追いつけるか</div>
    <div id="dm" style="position:absolute;left:60px;top:170px;font:900 44px Inter;color:#DE4A28">Demand ▲</div>
    <div id="ef" style="position:absolute;left:340px;top:170px;font:900 44px Inter;color:#2E9E6B">Efficiency ▼</div>
    <div style="position:absolute;left:250px;top:260px;font:900 120px Inter;color:#1A365D">?</div>`);
  return {
    update(ts, { cues }) {
      const c = i => cues[Math.min(i, cues.length - 1)];
      head.style.opacity = E.ease(ts / 0.4);
      bars.forEach((b, i) => {
        const p = E.ease((ts - 0.5 - i * 0.7) / 0.6);
        const h = Math.max(4, 420 * b.v) * p;
        b.r.setAttribute("y", base - h); b.r.setAttribute("height", h);
        b.t.style.top = (base - h - 58) + "px"; b.t.style.opacity = p;
      });
      tug.style.opacity = E.ease((ts - c(1)) / 0.4);
      const dm = tug.querySelector("#dm"), ef = tug.querySelector("#ef");
      if (dm) dm.style.transform = `translateY(${Math.sin(ts * 3) * 6}px)`;
      if (ef) ef.style.transform = `translateY(${-Math.sin(ts * 3) * 6}px)`;
    },
  };
};

// ---------------------------------------------------------------- 7. phrases review: say -> think -> meaning + example
SCENES.phrases = (root, v) => {
  const P_ = v.items;
  const intro = div(root, "left:0;right:0;top:360px;text-align:center", `<div style="font:900 96px Inter;color:${C.red}">3 phrases</div><div class="h2" style="margin-top:10px">for your next meeting</div><div class="jpS" style="font-size:30px;margin-top:8px">次の会議で使える英語</div>`);
  const dots = div(root, "left:0;right:0;top:150px;text-align:center;font:800 26px Inter;color:#8E8E96", "");
  const cardEl = div(root, "left:360px;top:220px;width:1200px;height:560px;background:#fff;border:2px solid #DCD8D0;border-radius:30px;box-shadow:0 14px 40px rgba(0,0,0,.07)", "");
  const ph = div(cardEl, "left:0;right:0;top:70px;text-align:center;font:900 96px Inter;color:#1C1C1E", "");
  const ring = div(cardEl, "left:540px;top:230px;width:120px;height:120px;border-radius:50%;border:10px solid #EEE;display:grid;place-items:center;font:900 54px Inter;color:#DE4A28", "");
  const mean = div(cardEl, "left:0;right:0;top:220px;text-align:center;font:800 56px 'Noto Sans CJK JP';color:#DE4A28", "");
  const ex = div(cardEl, "left:80px;right:80px;top:360px;text-align:center;background:#F7F5F0;border-radius:18px;padding:22px 20px", "");
  return {
    update(ts, { beat, beats, bi, bt }) {
      const isIntro = beat.step === "intro";
      intro.style.opacity = isIntro ? E.ease(ts / 0.4) : 0;
      cardEl.style.opacity = isIntro ? 0 : 1;
      if (isIntro) { dots.textContent = ""; return; }
      const k = beat.ph, it = P_[k];
      dots.textContent = `PHRASE ${k + 1} / ${P_.length}`;
      ph.textContent = it.en;
      const firstOfPh = beats.findIndex(b => b.ph === k);
      const tIn = ts - (beats[firstOfPh].start - beats[0].start + 0) ;
      cardEl.style.transform = `translateY(${(1 - E.ease((bi === firstOfPh ? bt : 9) / 0.4)) * 30}px)`;
      const thinking = beat.step === "think";
      ring.style.opacity = thinking ? 1 : 0;
      if (thinking) ring.textContent = String(Math.max(1, Math.ceil(beat.end - beat.start - bt)));
      const revealed = beat.step === "ex";
      mean.style.opacity = revealed ? E.ease(bt / 0.4) : 0;
      mean.textContent = it.jp;
      ex.style.opacity = revealed ? E.ease((bt - 0.3) / 0.4) : 0;
      ex.innerHTML = `<div style="font:700 40px Inter">${it.ex.replace(it.key || it.en, `<span class="hl">${it.key || it.en}</span>`)}</div><div class="jpS" style="font-size:28px;margin-top:8px">${it.ex_jp}</div>`;
    },
  };
};

// ---------------------------------------------------------------- outro
SCENES.outro = (root, v) => {
  const q = div(root, "left:0;right:0;top:300px;text-align:center", `<div style="font:900 72px Inter">Which one will you use this week?</div>
    <div class="jpS" style="font-size:34px;margin-top:14px">今週使うのはどれ? コメントで教えてください</div>
    <div style="display:flex;gap:24px;justify-content:center;margin-top:50px">${v.items.map(p => `<span style="background:#fff;border:3px solid ${C.red};border-radius:16px;padding:12px 26px;font:800 36px Inter">${p}</span>`).join("")}</div>`);
  const sub = div(root, "left:0;right:0;top:720px;text-align:center;font:700 30px Inter;color:#606068", "Subscribe for world business news in simple English");
  return { update(ts) { q.style.opacity = E.ease(ts / 0.5); sub.style.opacity = E.ease((ts - 1) / 0.5); } };
};

// ---------------------------------------------------------------- CTA (end of a short)
SCENES.cta = (root, v) => {
  const q = div(root, "left:0;right:0;top:300px;text-align:center", `<div style="font:900 84px Inter">${v.en || ""}</div>
    <div class="jpS" style="font-size:44px;margin-top:18px">${v.jp || ""}</div>
    <div style="margin-top:50px;display:inline-block;background:#DE4A28;color:#fff;font:900 52px 'Noto Sans CJK JP';border-radius:20px;padding:18px 44px">${v.btn || ""}</div>`);
  return { update(ts) { q.style.opacity = E.ease(ts / 0.4); q.style.transform = `scale(${0.9 + 0.1 * E.back(ts / 0.5)})`; } };
};

// ================================================================ GENERIC COMPONENTS (for daily episodes)
// All take `appear` = beat index at which each item shows (defaults: one item per beat).
function showAt(v, i, cues, def) { const k = (v.at && v.at[i] !== undefined) ? v.at[i] : def; return cues[Math.min(k, cues.length - 1)]; }
function header(root, v) {
  if (!v.title) return null;
  return div(root, "left:0;right:0;top:120px;text-align:center", `<div class="h2">${v.title}</div>${v.title_jp ? `<div class="jpS" style="margin-top:6px">${v.title_jp}</div>` : ""}`);
}

// bigstat: one huge number that counts up + tag + source, optional art on the right ("datacenter" | "globe" | "none")
SCENES.bigstat = (root, v) => {
  const svg = stageSvg(root);
  let art = null;
  if (v.art === "datacenter") art = dataCenter(svg, 1180, 330, 1);
  let globe = null;
  if (v.art === "globe") globe = worldDots(svg, 1300, 470, 330, v.markers || []);
  let extra = null;                                   // added art: "copper" (cathode stack + coil), "plane" (jet on a route)
  if (v.art === "copper") extra = copperArt(svg, 1380, 560);
  if (v.art === "plane") extra = planeArt(svg, 1400, 470);
  if (v.art === "tanker") extra = tankerArt(svg, 1400, 520);
  if (v.art === "bank") extra = bankArt(svg, 1400, 520);
  if (v.art === "rice") extra = riceArt(svg, 1400, 520);
  if (v.art === "gold") extra = goldArt(svg, 1400, 540);
  if (v.art === "chip") extra = chipArt(svg, 1400, 520);
  if (v.art === "shop") extra = shopArt(svg, 1400, 520);
  if (v.art === "cart") extra = cartArt(svg, 1400, 520);
  if (v.art === "phone") extra = phoneArt(svg, 1400, 500);
  if (v.art === "yen") extra = yenArt(svg, 1400, 560);
  if (v.art === "magnet") extra = magnetArt(svg, 1400, 540);
  if (v.art === "cocoa") extra = cocoaArt(svg, 1400, 540);
  if (v.art === "ev") extra = evArt(svg, 1400, 560);
  if (v.art === "fab") extra = fabArt(svg, 1400, 560);
  if (v.art === "ship") extra = shipArt(svg, 1400, 540);
  if (v.art === "scale") extra = scaleArt(svg, 1470, 560);
  if (v.art === "deficit") extra = scaleArt(svg, 1470, 560, true);
  if (v.art === "pump") extra = pumpArt(svg, 1420, 560, v.art_from, v.art_to);
  if (v.art === "barrels") extra = barrelsArt(svg, 1420, 600);
  if (v.art === "work") extra = workArt(svg, 1400, 560);
  if (v.art === "jet") extra = jetArt(svg, 1400, 560);
  if (v.art === "debt") extra = debtArt(svg, 1400, 560);
  if (v.art === "burger") extra = burgerArt(svg, 1400, 520);
  if (v.art === "ocean") extra = oceanArt(svg, 1400, 540);
  if (v.art === "factory") extra = factoryArt(svg, 1400, 560);
  if (v.art === "receipt") extra = receiptArt(svg, 1400, 520, v);
  if (v.art === "coins") extra = coinsArt(svg, 1400, 560);
  if (v.art === "sneaker") extra = sneakerArt(svg, 1420, 520, v.art_label);
  if (v.art === "screen") extra = screenArt(svg, 1420, 520, v.art_label);
  if (v.art === "payslip") extra = payslipArt(svg, 1420, 540, v.art_label);
  if (v.art === "coal") extra = coalArt(svg, 1400, 560);
  if (v.art === "tariffcar") extra = tariffCarArt(svg, 1400, 560, v.art_from, v.art_to, v.art_at);
  if (v.art === "merge") extra = mergeArt(svg, 1400, 560, v.art_at);
  if (v.art === "robotarm") extra = robotArmArt(svg, 1400, 560);
  if (v.art === "humanoid") extra = humanoidArt(svg, 1400, 540);
  if (v.art === "loan") extra = loanArt(svg, 1400, 520, v.art_at);
  if (v.art === "pricecar") extra = priceCarArt(svg, 1400, 560, v.art_from, v.art_to, v.art_at);
  const kick = div(root, "left:190px;top:170px;font:800 30px Inter;letter-spacing:.12em;color:#8E8E96", (v.kicker || "").toUpperCase());
  const num = div(root, "left:185px;top:215px", "", "num");
  const tag = div(root, "left:190px;top:390px;transform-origin:0 50%", v.tag || "", "tag");
  const sub = div(root, "left:192px;top:470px;width:760px;font:600 34px 'Noto Sans CJK JP';color:#606068", v.sub || "");
  const src = div(root, "left:192px;top:540px", v.src || "", "src");
  if (!v.tag) tag.style.display = "none";
  return {
    update(ts, { cues }) {
      const c = i => cues[Math.min(i, cues.length - 1)];
      if (art) art.update([0, 1, 2].map(k => (ts - 0.2 - k * 0.25) / 0.7), 0.85);
      if (globe) globe.update(ts);
      if (extra) extra.update(ts, cues);
      kick.style.opacity = E.ease(ts / 0.4);
      const t0 = c(v.num_at || 0), p = E.easeIO((ts - t0 - 0.2) / 1.3);
      num.style.opacity = ts > t0 ? 1 : 0;
      const val = (v.value || 0) * p;
      num.textContent = `${v.prefix || ""}${E.fmt(val, v.decimals || 0)}${v.suffix || ""}`;
      pop(tag, (ts - c(v.tag_at || 1)) / 0.45);
      sub.style.opacity = E.ease((ts - t0 - 1.0) / 0.5);
      src.style.opacity = E.ease((ts - t0 - 1.2) / 0.5);
    },
  };
};

// bars: vertical bars from zero (honest scale). items: [{label, value, display, color}]; at: beat index per bar
SCENES.bars = (root, v) => {
  const svg = stageSvg(root);
  const head = header(root, v);
  const n = v.items.length, base = 800, maxH = 470, max = Math.max(...v.items.map(i => i.value));
  const bw = Math.min(220, 900 / n), gap = Math.min(120, 600 / n), total = n * bw + (n - 1) * gap, x0 = 960 - total / 2;
  E.el("line", { x1: x0 - 60, x2: x0 + total + 60, y1: base, y2: base, stroke: C.line, "stroke-width": 3 }, svg);
  const bars = v.items.map((it, i) => {
    const x = x0 + i * (bw + gap), col = it.color ? (C[it.color] || it.color) : (i === n - 1 ? C.red : C.navy);
    const r = E.el("rect", { x, width: bw, rx: 12, fill: col }, svg);
    const l = div(root, `left:${x - 60}px;width:${bw + 120}px;top:${base + 14}px;text-align:center;font:700 30px Inter`, it.label);
    const t = div(root, `left:${x - 80}px;width:${bw + 160}px;text-align:center;font:900 ${n > 3 ? 40 : 54}px Inter;color:${col}`, "");
    return { it, r, t, l };
  });
  const note = v.note ? div(root, "left:0;right:0;top:860px;text-align:center", v.note, "src") : null;
  return {
    update(ts, { cues }) {
      if (head) head.style.opacity = E.ease(ts / 0.4);
      bars.forEach((b, i) => {
        const p = E.easeIO((ts - showAt(v, i, cues, Math.min(i, cues.length - 1)) - 0.15) / 1.0);
        const h = maxH * b.it.value / max * p;
        b.r.setAttribute("y", base - h); b.r.setAttribute("height", Math.max(0, h));
        b.t.style.top = (base - h - (n > 3 ? 56 : 72)) + "px"; b.t.style.opacity = p > .05 ? 1 : 0;
        b.t.textContent = b.it.display ? (p > .98 ? b.it.display : E.fmt(b.it.value * p, b.it.decimals || 0)) : E.fmt(b.it.value * p, b.it.decimals || 0);
      });
      if (note) note.style.opacity = E.ease((ts - 1.5) / 0.5);
    },
  };
};

// line: animated line chart. points: [{label, value}], display: end label, unit
SCENES.line = (root, v) => {
  const svg = stageSvg(root);
  const head = header(root, v);
  const X0 = 300, X1 = 1620, Y0 = 280, Y1 = 760, pts = v.points;
  const vals = pts.map(p => p.value), lo = v.min !== undefined ? v.min : Math.min(0, ...vals), hi = Math.max(...vals) * 1.1;
  for (let k = 0; k <= 4; k++) { const y = Y1 - (Y1 - Y0) * k / 4; E.el("line", { x1: X0, x2: X1, y1: y, y2: y, stroke: "#E4E0D8", "stroke-width": 2 }, svg);
    E.el("text", { x: X0 - 16, y: y + 8, "text-anchor": "end", "font-size": 22, fill: C.muted }, svg).textContent = E.fmt(lo + (hi - lo) * k / 4, v.decimals || 0); }
  const XY = pts.map((p, i) => [X0 + (X1 - X0) * i / Math.max(1, pts.length - 1), Y1 - (Y1 - Y0) * (p.value - lo) / (hi - lo)]);
  pts.forEach((p, i) => { if (i % Math.max(1, Math.ceil(pts.length / 8)) === 0 || i === pts.length - 1)
    E.el("text", { x: XY[i][0], y: Y1 + 40, "text-anchor": "middle", "font-size": 24, fill: C.sub }, svg).textContent = p.label; });
  const area = E.el("polygon", { fill: C.red, opacity: .08 }, svg);
  const path = E.el("polyline", { fill: "none", stroke: C.red, "stroke-width": 6, "stroke-linejoin": "round", "stroke-linecap": "round" }, svg);
  const dot = E.el("circle", { r: 11, fill: C.red, stroke: "#fff", "stroke-width": 4 }, svg);
  const lab = div(root, "font:900 44px Inter;color:#fff;background:#DE4A28;border-radius:14px;padding:4px 16px;white-space:nowrap", v.display || "");
  const note = v.note ? div(root, "left:0;right:0;top:850px;text-align:center", v.note, "src") : null;
  return {
    update(ts, { cues }) {
      if (head) head.style.opacity = E.ease(ts / 0.4);
      const p = E.easeIO((ts - showAt(v, 0, cues, 0) - 0.3) / 2.2), m = p * (XY.length - 1), k = Math.floor(m);
      const d = XY.slice(0, k + 1);
      if (k < XY.length - 1) d.push([E.lerp(XY[k][0], XY[k + 1][0], m - k), E.lerp(XY[k][1], XY[k + 1][1], m - k)]);
      path.setAttribute("points", P(d)); area.setAttribute("points", P([...d, [d[d.length - 1][0], Y1], [X0, Y1]]));
      const e = d[d.length - 1]; dot.setAttribute("cx", e[0]); dot.setAttribute("cy", e[1]);
      lab.style.left = Math.min(e[0] - 60, X1 - 260) + "px"; lab.style.top = (e[1] - 90) + "px"; lab.style.opacity = v.display && p > .98 ? 1 : 0;
      if (note) note.style.opacity = E.ease((ts - 2) / 0.5);
    },
  };
};

// cards: up to 4 cards in a row, each appears on its beat. items: [{title, jp, value, note, color}]
SCENES.cards = (root, v) => {
  const head = header(root, v);
  const n = v.items.length, w = Math.min(420, 1500 / n - 30), x0 = 960 - (n * w + (n - 1) * 30) / 2;
  const els = v.items.map((it, i) => {
    const col = C[it.color] || it.color || C.navy;
    return div(root, `left:${x0 + i * (w + 30)}px;top:300px;width:${w}px;min-height:380px;box-sizing:border-box;background:#fff;border:3px solid ${col};border-radius:26px;padding:34px 28px;text-align:center;transform-origin:50% 60%;box-shadow:0 12px 30px rgba(0,0,0,.06)`,
      `<div style="font:800 34px Inter;line-height:1.15">${it.title || ""}</div><div class="jpS" style="margin-top:8px;font-size:26px">${it.jp || ""}</div>
       <div style="font:900 ${String(it.value || "").length > 8 ? 52 : 72}px Inter;color:${col};margin-top:34px">${it.value || ""}</div>
       <div class="src" style="margin-top:14px">${it.note || ""}</div>`);
  });
  return { update(ts, { cues }) {
    if (head) head.style.opacity = E.ease(ts / 0.4);
    els.forEach((e, i) => pop(e, (ts - showAt(v, i, cues, Math.min(i, cues.length - 1)) - 0.1) / 0.45));
  } };
};

// flow: a chain of steps A -> B -> C (cause and effect), each on its beat. items: [{title, jp, color}]
SCENES.flow = (root, v) => {
  const svg = stageSvg(root);
  const head = header(root, v);
  const n = v.items.length, w = Math.min(380, 1560 / n - 80), x0 = 960 - (n * w + (n - 1) * 80) / 2, y = 430;
  const arrows = [], els = v.items.map((it, i) => {
    const col = C[it.color] || it.color || (i === n - 1 ? C.red : C.navy), x = x0 + i * (w + 80);
    if (i) arrows.push(E.el("polygon", { points: `${x - 64},${y + 70} ${x - 20},${y + 100} ${x - 64},${y + 130}`, fill: C.muted }, svg));
    return div(root, `left:${x}px;top:${y}px;width:${w}px;height:200px;box-sizing:border-box;background:#fff;border:3px solid ${col};border-radius:24px;display:flex;flex-direction:column;justify-content:center;text-align:center;padding:10px 18px;transform-origin:50% 50%`,
      `<div style="font:800 ${w < 300 ? 30 : 36}px Inter;line-height:1.15;color:${col}">${it.title}</div><div class="jpS" style="margin-top:10px;font-size:26px">${it.jp || ""}</div>`);
  });
  return { update(ts, { cues }) {
    if (head) head.style.opacity = E.ease(ts / 0.4);
    els.forEach((e, i) => { const t = showAt(v, i, cues, Math.min(i, cues.length - 1)); pop(e, (ts - t - 0.1) / 0.45); if (i) arrows[i - 1].setAttribute("opacity", E.ease((ts - t) / 0.3)); });
  } };
};

// units: N icons light up one by one ("one X = N homes"). left: {label, sub}; icon: "home" | "person" | "car"
SCENES.units = (root, v) => {
  const svg = stageSvg(root);
  const head = header(root, v);
  const N = v.n, cols = Math.min(13, Math.ceil(Math.sqrt(N * 2))), x0 = v.left ? 760 : 960 - cols * 41, y0 = 260;
  const icons = [];
  for (let i = 0; i < N; i++) {
    const r = Math.floor(i / cols), c = i % cols, g = E.el("g", { transform: `translate(${x0 + c * 82},${y0 + r * 92})` }, svg);
    let a, b2;
    if (v.icon === "person") { a = E.el("circle", { cx: 0, cy: -4, r: 13, fill: "#C8CCD4" }, g); b2 = E.el("rect", { x: -18, y: 12, width: 36, height: 30, rx: 14, fill: "#DADDE3" }, g); }
    else if (v.icon === "car") { a = E.el("rect", { x: -26, y: 4, width: 52, height: 20, rx: 8, fill: "#C8CCD4" }, g); b2 = E.el("rect", { x: -16, y: -10, width: 32, height: 16, rx: 6, fill: "#DADDE3" }, g); }
    else { a = E.el("polygon", { points: "-26,0 0,-22 26,0", fill: "#C8CCD4" }, g); b2 = E.el("rect", { x: -20, y: 0, width: 40, height: 30, fill: "#DADDE3" }, g); }
    icons.push({ g, a, b2 });
  }
  const left = v.left ? div(root, "left:200px;top:380px;width:420px;text-align:center", `<div style="font:900 64px Inter;color:#1A365D">${v.left.label}</div><div class="jpS" style="font-size:28px;margin-top:8px">${v.left.sub || ""}</div><div style="font:900 110px Inter;color:#DE4A28;margin-top:16px">=</div>`) : null;
  const count = div(root, `left:${x0}px;top:${y0 + Math.ceil(N / cols) * 92 + 10}px;font:900 76px Inter;color:#DE4A28`, "");
  return { update(ts, { cues }) {
    if (head) head.style.opacity = E.ease(ts / 0.4);
    if (left) left.style.opacity = E.ease((ts - 0.2) / 0.4);
    const t0 = showAt(v, 0, cues, Math.min(1, cues.length - 1)), lit = E.clamp((ts - t0 - 0.2) / 2.2) * N;
    icons.forEach((ic, i) => { ic.g.setAttribute("opacity", E.ease((ts - 0.2 - i * 0.008) / 0.3)); const on = i < lit;
      ic.a.setAttribute("fill", on ? "#E88A3C" : "#C8CCD4"); ic.b2.setAttribute("fill", on ? "#FFD27A" : "#DADDE3"); });
    count.textContent = ts > t0 ? `${Math.round(lit)} ${v.unit || ""}` : "";
  } };
};

// map: dotted world map with markers and arcs. markers: [{label, lat, lon, color}], arcs: [[i, j]]
let LAND = null;
function worldDots(svg, cx, cy, R, markers) { return { update() {} }; }   // (kept for bigstat art="globe")
SCENES.map = (root, v) => {
  const svg = stageSvg(root);
  const head = header(root, v);
  const X0 = 160, Y0 = 200, Wm = 1600, Hm = 660;
  const proj = (lat, lon) => [X0 + (lon + 180) / 360 * Wm, Y0 + (85 - lat) / 145 * Hm];
  const dots = E.el("g", {}, svg);
  if (window.LAND_PTS) for (const [la, lo] of window.LAND_PTS) { const [x, y] = proj(la, lo); E.el("circle", { cx: x, cy: y, r: 3.4, fill: "#C9CDD6" }, dots); }
  const ms = (v.markers || []).map((m, i) => {
    const [x, y] = proj(m.lat, m.lon), col = C[m.color] || m.color || C.red;
    const ring = E.el("circle", { cx: x, cy: y, r: 10, fill: "none", stroke: col, "stroke-width": 3 }, svg);
    const dot = E.el("circle", { cx: x, cy: y, r: 10, fill: col }, svg);
    const lab = div(root, `left:${x + 18 + (m.dx || 0)}px;top:${y - 58 + (m.dy || 0)}px;background:#fff;border:2px solid ${col};border-radius:12px;padding:4px 14px;font:800 26px Inter;white-space:nowrap`, `${m.label}${m.jp ? ` <span class="jpS">${m.jp}</span>` : ""}`);
    return { x, y, ring, dot, lab };
  });
  const arcs = (v.arcs || []).map(([a, b]) => {
    const A = ms[a], B = ms[b], mx = (A.x + B.x) / 2, my = Math.min(A.y, B.y) - Math.abs(A.x - B.x) * 0.25 - 40;
    const p = E.el("path", { d: `M${A.x},${A.y} Q${mx},${my} ${B.x},${B.y}`, fill: "none", stroke: C.red, "stroke-width": 5, "stroke-linecap": "round" }, svg);
    return p;
  });
  return { update(ts, { cues }) {
    if (head) head.style.opacity = E.ease(ts / 0.4);
    dots.setAttribute("opacity", E.ease(ts / 0.6));
    ms.forEach((m, i) => { const t = showAt(v, i, cues, Math.min(i, cues.length - 1)), p = E.ease((ts - t) / 0.4);
      m.dot.setAttribute("opacity", p); m.lab.style.opacity = p; const q = (ts * 0.8 + i * 0.3) % 1;
      m.ring.setAttribute("r", 10 + 30 * q); m.ring.setAttribute("opacity", p * (1 - q)); });
    arcs.forEach((a, k) => { const L = a.getTotalLength(), t = showAt({ at: v.arc_at }, k, cues, Math.min(k + 1, cues.length - 1));
      const p = E.easeIO((ts - t) / 1.2); a.setAttribute("stroke-dasharray", `${L * p} ${L}`); });
  } };
};

// versus: two sides compared. left/right: {title, jp, value, color}
SCENES.versus = (root, v) => {
  const head = header(root, v);
  const side = (s, x) => div(root, `left:${x}px;top:290px;width:640px;height:420px;box-sizing:border-box;background:#fff;border:3px solid ${C[s.color] || s.color || C.navy};border-radius:28px;text-align:center;padding:50px 30px;transform-origin:50% 50%`,
    `<div style="font:800 44px Inter">${s.title}</div><div class="jpS" style="font-size:28px;margin-top:8px">${s.jp || ""}</div><div style="font:900 96px Inter;color:${C[s.color] || s.color || C.navy};margin-top:40px">${s.value || ""}</div>`);
  const L = side(v.left, 220), R = side(v.right, 1060);
  const vs = div(root, "left:900px;top:450px;width:120px;text-align:center;font:900 56px Inter;color:#8E8E96", "vs");
  return { update(ts, { cues }) {
    if (head) head.style.opacity = E.ease(ts / 0.4);
    pop(L, (ts - showAt(v, 0, cues, 0) - 0.1) / 0.45); pop(R, (ts - showAt(v, 1, cues, Math.min(1, cues.length - 1)) - 0.1) / 0.45);
    vs.style.opacity = E.ease((ts - 0.6) / 0.4);
  } };
};

// quote: a short attributed quote
SCENES.quote = (root, v) => {
  const q = div(root, "left:260px;right:260px;top:260px;text-align:center", `<div style="font:900 160px Georgia;color:#DE4A28;line-height:.6">“</div>
    <div style="font:800 60px Inter;line-height:1.25">${v.text}</div><div class="jpS" style="font-size:32px;margin-top:20px">${v.jp || ""}</div>
    <div style="font:600 28px Inter;color:#606068;margin-top:34px">— ${v.by || ""}</div>`);
  return { update(ts) { q.style.opacity = E.ease(ts / 0.5); q.style.transform = `translateY(${(1 - E.ease(ts / 0.6)) * 20}px)`; } };
};


// ---------------------------------------------------------------- bigstat art (added 2026-11-24): copper / plane
function copperArt(svg, ox, oy) {
  const g = E.el("g", {}, svg), Cu = ["#E9A57A", "#C8693F", "#A9532F"];   // top, left, right faces
  E.el("ellipse", { cx: ox, cy: oy + 150, rx: 330, ry: 80, fill: "#000", opacity: .07 }, g);
  const plates = [];
  for (let k = 0; k < 6; k++) {
    const pg = E.el("g", {}, g), Q = (x, y, z) => iso(x, y, z, ox - 160, oy - 40, 1), z0 = k * 26, w = 240, l = 300, h = 20;
    E.el("polygon", { points: P([Q(0, l, z0), Q(w, l, z0), Q(w, l, z0 + h), Q(0, l, z0 + h)]), fill: Cu[1] }, pg);
    E.el("polygon", { points: P([Q(w, 0, z0), Q(w, l, z0), Q(w, l, z0 + h), Q(w, 0, z0 + h)]), fill: Cu[2] }, pg);
    E.el("polygon", { points: P([Q(0, 0, z0 + h), Q(w, 0, z0 + h), Q(w, l, z0 + h), Q(0, l, z0 + h)]), fill: Cu[0] }, pg);
    plates.push(pg);
  }
  const coil = E.el("g", {}, g);
  for (let i = 0; i < 9; i++) E.el("ellipse", { cx: ox + 230, cy: oy + 40 - i * 16, rx: 90, ry: 38, fill: "none", stroke: i % 2 ? "#C8693F" : "#E08A55", "stroke-width": 12 }, coil);
  const tail = E.el("path", { d: `M${ox + 320},${oy - 88} C ${ox + 400},${oy - 140} ${ox + 380},${oy - 260} ${ox + 470},${oy - 300}`, fill: "none", stroke: "#E08A55", "stroke-width": 12, "stroke-linecap": "round" }, coil);
  return { update(ts) {
    plates.forEach((pg, k) => { const p = E.back((ts - 0.2 - k * 0.12) / 0.5); pg.setAttribute("opacity", E.clamp(p * 2)); pg.setAttribute("transform", `translate(0,${(1 - p) * -60})`); });
    const c = E.ease((ts - 0.9) / 0.6); coil.setAttribute("opacity", c); coil.setAttribute("transform", `translate(0,${(1 - c) * 30})`);
    const L = tail.getTotalLength(), q = E.easeIO((ts - 1.2) / 1.0); tail.setAttribute("stroke-dasharray", `${L * q} ${L}`);
  } };
}
function planeArt(svg, ox, oy) {
  const g = E.el("g", {}, svg);
  const route = E.el("path", { d: `M${ox - 330},${oy + 260} Q ${ox - 60},${oy - 260} ${ox + 330},${oy + 80}`, fill: "none", stroke: "#1A365D", "stroke-width": 5, "stroke-dasharray": "14 14", opacity: .5 }, g);
  const pin = E.el("g", {}, g);
  E.el("circle", { cx: ox + 330, cy: oy + 80, r: 26, fill: "#DE4A28" }, pin);
  E.el("circle", { cx: ox + 330, cy: oy + 80, r: 10, fill: "#fff" }, pin);
  const jet = E.el("g", {}, g);
  E.el("path", { d: "M-70,0 C-60,-12 50,-12 70,0 C50,12 -60,12 -70,0 Z", fill: "#1A365D" }, jet);
  E.el("polygon", { points: "-10,-6 20,-6 -20,-70 -40,-70", fill: "#2C4F80" }, jet);
  E.el("polygon", { points: "-10,6 20,6 -20,70 -40,70", fill: "#2C4F80" }, jet);
  E.el("polygon", { points: "-55,-4 -42,-4 -62,-30 -72,-30", fill: "#DE4A28" }, jet);
  E.el("polygon", { points: "-55,4 -42,4 -62,30 -72,30", fill: "#DE4A28" }, jet);
  return { update(ts) {
    const L = route.getTotalLength(), q = E.easeIO((ts - 0.3) / 2.4), d = Math.max(1, L * q);
    const a = route.getPointAtLength(d), b = route.getPointAtLength(Math.max(0, d - 2));
    jet.setAttribute("transform", `translate(${a.x},${a.y}) rotate(${Math.atan2(a.y - b.y, a.x - b.x) * 180 / Math.PI})`);
    jet.setAttribute("opacity", E.ease(ts / 0.4)); route.setAttribute("opacity", .5 * E.ease(ts / 0.4));
    pin.setAttribute("opacity", E.ease((ts - 2.4) / 0.4));
  } };
}

// ---------------------------------------------------------------- bigstat art (added 2026-11-25): tanker / bank
function tankerArt(svg, ox, oy) {
  const g = E.el("g", {}, svg);
  const sea = E.el("g", {}, g);
  for (let i = 0; i < 4; i++) E.el("path", { d: `M${ox - 360},${oy + 90 + i * 34} q 45,-16 90,0 t 90,0 t 90,0 t 90,0 t 90,0 t 90,0 t 90,0 t 90,0`, fill: "none", stroke: "#1A365D", "stroke-width": 4, opacity: .18 + i * .06 }, sea);
  const ship = E.el("g", {}, g);
  E.el("polygon", { points: "-300,0 260,0 310,-40 -320,-40", fill: "#1A365D" }, ship);           // hull (side)
  E.el("polygon", { points: "-300,0 260,0 250,22 -285,22", fill: "#DE4A28" }, ship);             // red waterline
  E.el("rect", { x: -300, y: -52, width: 590, height: 12, fill: "#2C4F80" }, ship);                // deck
  for (let k = 0; k < 4; k++) E.el("ellipse", { cx: -170 + k * 110, cy: -60, rx: 40, ry: 12, fill: "#C8CCD4" }, ship);   // tank domes
  E.el("rect", { x: 200, y: -150, width: 80, height: 98, rx: 6, fill: "#F2F0EA", stroke: "#1A365D", "stroke-width": 4 }, ship); // bridge
  for (let k = 0; k < 3; k++) E.el("rect", { x: 212 + k * 22, y: -134, width: 14, height: 16, fill: "#1A365D" }, ship);
  E.el("rect", { x: 236, y: -196, width: 22, height: 46, fill: "#DE4A28" }, ship);                 // funnel
  const drops = [0, 1, 2].map(k => { const d = E.el("path", { d: "M0,-34 C 18,-6 22,8 0,22 C -22,8 -18,-6 0,-34 Z", fill: "#1C1C1E" }, g); return d; });
  return { update(ts) {
    sea.setAttribute("opacity", E.ease(ts / 0.5));
    const p = E.easeIO((ts - 0.2) / 1.6), bob = Math.sin(ts * 2.2) * 4;
    ship.setAttribute("transform", `translate(${ox + (1 - p) * 300},${oy + 80 + bob})`); ship.setAttribute("opacity", E.ease(ts / 0.4));
    drops.forEach((d, k) => { const q = E.back((ts - 1.6 - k * 0.2) / 0.45); d.setAttribute("opacity", E.clamp(q * 2));
      d.setAttribute("transform", `translate(${ox - 140 + k * 110},${oy - 150 - (1 - E.clamp(q)) * 40}) scale(${0.6 + 0.4 * E.clamp(q)})`); });
  } };
}
function bankArt(svg, ox, oy) {
  const g = E.el("g", {}, svg);
  E.el("ellipse", { cx: ox, cy: oy + 190, rx: 330, ry: 60, fill: "#000", opacity: .07 }, g);
  const bld = E.el("g", {}, g);
  E.el("polygon", { points: `${ox - 260},${oy - 120} ${ox},${oy - 250} ${ox + 260},${oy - 120}`, fill: "#1A365D" }, bld);
  E.el("rect", { x: ox - 250, y: oy - 120, width: 500, height: 26, fill: "#2C4F80" }, bld);
  for (let k = 0; k < 5; k++) E.el("rect", { x: ox - 220 + k * 98, y: oy - 90, width: 46, height: 230, fill: "#F2F0EA", stroke: "#1A365D", "stroke-width": 4 }, bld);
  E.el("rect", { x: ox - 280, y: oy + 140, width: 560, height: 30, fill: "#1A365D" }, bld);
  const arrow = E.el("g", {}, g);
  E.el("rect", { x: -18, y: -40, width: 36, height: 150, fill: "#DE4A28" }, arrow);
  E.el("polygon", { points: "-56,-30 0,-110 56,-30", fill: "#DE4A28" }, arrow);
  return { update(ts) {
    const p = E.back((ts - 0.2) / 0.6); bld.setAttribute("opacity", E.clamp(p * 2)); bld.setAttribute("transform", `translate(0,${(1 - E.clamp(p)) * 40})`);
    const q = E.easeIO((ts - 1.0) / 0.9); arrow.setAttribute("opacity", E.clamp(q * 3));
    arrow.setAttribute("transform", `translate(${ox + 300},${oy - 20 - q * 120})`);
  } };
}

// ---------------------------------------------------------------- bigstat art (added 2026-11-27): rice / gold
function riceArt(svg, ox, oy) {
  const g = E.el("g", {}, svg);
  E.el("ellipse", { cx: ox, cy: oy + 200, rx: 320, ry: 54, fill: "#000", opacity: .07 }, g);
  const bag = E.el("g", {}, g);                                                     // 5 kg rice bag
  E.el("path", { d: `M${ox - 250},${oy - 170} L${ox - 40},${oy - 170} L${ox - 20},${oy + 190} L${ox - 270},${oy + 190} Z`, fill: "#FFFFFF", stroke: "#1A365D", "stroke-width": 5 }, bag);
  E.el("rect", { x: ox - 252, y: oy - 200, width: 214, height: 34, rx: 6, fill: "#1A365D" }, bag);
  E.el("rect", { x: ox - 225, y: oy - 40, width: 170, height: 120, rx: 12, fill: "#DE4A28" }, bag);
  E.el("circle", { cx: ox - 140, cy: oy + 20, r: 34, fill: "#FFFFFF" }, bag);
  const bowl = E.el("g", {}, g);                                                    // bowl of rice
  E.el("ellipse", { cx: ox + 150, cy: oy + 70, rx: 150, ry: 60, fill: "#FFFFFF", stroke: "#E4E0D8", "stroke-width": 3 }, bowl);
  for (let k = 0; k < 9; k++) E.el("ellipse", { cx: ox + 60 + k * 22, cy: oy + 58 - Math.sin(k / 8 * Math.PI) * 26, rx: 9, ry: 5, fill: "#E9E4D6" }, bowl);
  E.el("path", { d: `M${ox},${oy + 80} Q${ox + 150},${oy + 250} ${ox + 300},${oy + 80} Z`, fill: "#1A365D" }, bowl);
  E.el("rect", { x: ox + 100, y: oy + 180, width: 100, height: 18, rx: 6, fill: "#1A365D" }, bowl);
  const arrow = E.el("g", {}, g);                                                   // price going down
  E.el("rect", { x: -18, y: -110, width: 36, height: 120, fill: "#DE4A28" }, arrow);
  E.el("polygon", { points: "-56,0 0,80 56,0", fill: "#DE4A28" }, arrow);
  return { update(ts) {
    const p = E.back((ts - 0.2) / 0.6); bag.setAttribute("opacity", E.clamp(p * 2)); bag.setAttribute("transform", `translate(0,${(1 - E.clamp(p)) * 40})`);
    const b = E.back((ts - 0.5) / 0.6); bowl.setAttribute("opacity", E.clamp(b * 2)); bowl.setAttribute("transform", `translate(0,${(1 - E.clamp(b)) * 40})`);
    const q = E.easeIO((ts - 1.1) / 0.9); arrow.setAttribute("opacity", E.clamp(q * 3));
    arrow.setAttribute("transform", `translate(${ox + 330},${oy - 190 + q * 110})`);
  } };
}
function goldArt(svg, ox, oy) {
  const g = E.el("g", {}, svg);
  E.el("ellipse", { cx: ox, cy: oy + 150, rx: 340, ry: 56, fill: "#000", opacity: .07 }, g);
  const bar = (x, y) => { const b = E.el("g", { transform: `translate(${x},${y})` }, g);
    E.el("polygon", { points: "-110,0 110,0 86,-70 -86,-70", fill: "#E0A526" }, b);
    E.el("polygon", { points: "-86,-70 86,-70 74,-84 -74,-84", fill: "#F5C84C" }, b);
    E.el("rect", { x: -50, y: -50, width: 100, height: 26, rx: 4, fill: "#C98A12", opacity: .55 }, b);
    return b; };
  const pos = [[-230, 140], [0, 140], [230, 140], [-115, 56], [115, 56], [0, -28]];
  const bars = pos.map(([x, y]) => bar(ox + x, oy + y));
  const vault = E.el("g", {}, g);                                                   // small bank pediment above
  E.el("polygon", { points: `${ox - 150},${oy - 160} ${ox},${oy - 240} ${ox + 150},${oy - 160}`, fill: "#1A365D" }, vault);
  E.el("rect", { x: ox - 140, y: oy - 160, width: 280, height: 18, fill: "#2C4F80" }, vault);
  return { update(ts) {
    bars.forEach((b, k) => { const p = E.back((ts - 0.2 - k * 0.18) / 0.5), [x, y] = pos[k];
      b.setAttribute("opacity", E.clamp(p * 2)); b.setAttribute("transform", `translate(${ox + x},${oy + y - (1 - E.clamp(p)) * 60})`); });
    vault.setAttribute("opacity", E.ease((ts - 1.4) / 0.5));
  } };
}

// ---------------------------------------------------------------- bigstat art (added 2026-11-28): chip (memory module) / shop (short-staffed shop)
function chipArt(svg, ox, oy) {
  const g = E.el("g", {}, svg);
  E.el("ellipse", { cx: ox, cy: oy + 190, rx: 330, ry: 50, fill: "#000", opacity: .07 }, g);
  const stick = E.el("g", {}, g);                                                   // memory module (RAM stick)
  E.el("rect", { x: ox - 300, y: oy - 40, width: 600, height: 170, rx: 10, fill: "#2F7D5B" }, stick);
  for (let k = 0; k < 4; k++) {
    E.el("rect", { x: ox - 270 + k * 140, y: oy - 15, width: 110, height: 100, rx: 6, fill: "#1C1C1E" }, stick);
    E.el("rect", { x: ox - 255 + k * 140, y: oy + 0, width: 30, height: 8, rx: 2, fill: "#606068" }, stick);
  }
  for (let k = 0; k < 28; k++) E.el("rect", { x: ox - 285 + k * 20.5, y: oy + 108, width: 12, height: 22, fill: "#E0A526" }, stick);
  E.el("rect", { x: ox - 8, y: oy + 104, width: 16, height: 26, fill: "#F7F5F0" }, stick);
  const tagg = E.el("g", {}, g);                                                    // price tag
  E.el("polygon", { points: "0,0 150,0 190,45 150,90 0,90", fill: "#DE4A28" }, tagg);
  E.el("circle", { cx: 155, cy: 45, r: 10, fill: "#F7F5F0" }, tagg);
  const tt = E.el("text", { x: 72, y: 62, "text-anchor": "middle", "font-size": 52, "font-weight": 900, fill: "#fff", "font-family": "Inter" }, tagg); tt.textContent = "$↑";
  const arrow = E.el("g", {}, g);
  E.el("rect", { x: -18, y: -10, width: 36, height: 120, fill: "#DE4A28" }, arrow);
  E.el("polygon", { points: "-56,0 0,-80 56,0", fill: "#DE4A28" }, arrow);
  return { update(ts) {
    const p = E.back((ts - 0.2) / 0.6); stick.setAttribute("opacity", E.clamp(p * 2)); stick.setAttribute("transform", `translate(0,${(1 - E.clamp(p)) * 40})`);
    const b = E.back((ts - 0.6) / 0.5); tagg.setAttribute("opacity", E.clamp(b * 2)); tagg.setAttribute("transform", `translate(${ox - 120},${oy - 220}) rotate(${-8 * E.clamp(b)})`);
    const q = E.easeIO((ts - 1.1) / 0.9); arrow.setAttribute("opacity", E.clamp(q * 3));
    arrow.setAttribute("transform", `translate(${ox + 230},${oy - 90 - q * 110})`);
  } };
}
function shopArt(svg, ox, oy) {
  const g = E.el("g", {}, svg);
  E.el("ellipse", { cx: ox, cy: oy + 200, rx: 330, ry: 50, fill: "#000", opacity: .07 }, g);
  const shop = E.el("g", {}, g);                                                    // small shop front
  E.el("rect", { x: ox - 260, y: oy - 150, width: 520, height: 350, fill: "#FFFFFF", stroke: "#1A365D", "stroke-width": 5 }, shop);
  for (let k = 0; k < 6; k++) E.el("rect", { x: ox - 280 + k * 93.3, y: oy - 210, width: 93.3, height: 70, fill: k % 2 ? "#FFFFFF" : "#DE4A28", stroke: "#DE4A28", "stroke-width": 3 }, shop);
  E.el("rect", { x: ox - 280, y: oy - 240, width: 560, height: 34, rx: 6, fill: "#1A365D" }, shop);
  const shutter = E.el("g", {}, shop);
  for (let k = 0; k < 9; k++) E.el("rect", { x: ox - 220, y: oy - 110 + k * 32, width: 440, height: 26, fill: "#C8CCD4" }, shutter);
  const sign = E.el("g", {}, g);                                                    // "staff wanted" sign
  E.el("rect", { x: -120, y: -55, width: 240, height: 110, rx: 10, fill: "#FFAA3C", stroke: "#1C1C1E", "stroke-width": 4 }, sign);
  const t1 = E.el("text", { x: 0, y: -6, "text-anchor": "middle", "font-size": 44, "font-weight": 900, fill: "#1C1C1E", "font-family": "Noto Sans CJK JP" }, sign); t1.textContent = "求人中";
  const t2 = E.el("text", { x: 0, y: 38, "text-anchor": "middle", "font-size": 28, "font-weight": 800, fill: "#1C1C1E", "font-family": "Inter" }, sign); t2.textContent = "STAFF WANTED";
  return { update(ts) {
    const p = E.back((ts - 0.2) / 0.6); shop.setAttribute("opacity", E.clamp(p * 2)); shop.setAttribute("transform", `translate(0,${(1 - E.clamp(p)) * 40})`);
    const s = E.easeIO((ts - 0.9) / 1.0); shutter.setAttribute("transform", `translate(0,${(s - 1) * 0})`); shutter.setAttribute("opacity", E.clamp(s * 1.5));
    const b = E.back((ts - 1.4) / 0.5); sign.setAttribute("opacity", E.clamp(b * 2)); sign.setAttribute("transform", `translate(${ox + 10},${oy + 20}) rotate(${-6 * E.clamp(b)}) scale(${0.6 + 0.4 * E.clamp(b)})`);
  } };
}

// ---------------------------------------------------------------- added 2026-11-29 (japan-gdp): cart art + share (waffle) component
function cartArt(svg, ox, oy) {
  const g = E.el("g", {}, svg);
  E.el("ellipse", { cx: ox, cy: oy + 210, rx: 330, ry: 50, fill: "#000", opacity: .07 }, g);
  const cart = E.el("g", {}, g);                                                    // shopping cart
  E.el("path", { d: `M${ox - 330},${oy - 190} L${ox - 250},${oy - 190} L${ox - 170},${oy + 110} L${ox + 210},${oy + 110}`, fill: "none", stroke: "#1A365D", "stroke-width": 14, "stroke-linecap": "round", "stroke-linejoin": "round" }, cart);
  E.el("path", { d: `M${ox - 235},${oy - 130} L${ox + 270},${oy - 130} L${ox + 220},${oy + 50} L${ox - 185},${oy + 50} Z`, fill: "#FFFFFF", stroke: "#1A365D", "stroke-width": 8, "stroke-linejoin": "round" }, cart);
  for (let k = 1; k < 5; k++) E.el("line", { x1: ox - 235 + k * 101, y1: oy - 130, x2: ox - 185 + k * 81, y2: oy + 50, stroke: "#C8CCD4", "stroke-width": 4 }, cart);
  E.el("circle", { cx: ox - 130, cy: oy + 170, r: 30, fill: "#1A365D" }, cart);
  E.el("circle", { cx: ox + 170, cy: oy + 170, r: 30, fill: "#1A365D" }, cart);
  const goods = E.el("g", {}, g);                                                   // a few goods, half empty
  E.el("rect", { x: ox - 170, y: oy - 230, width: 110, height: 130, rx: 10, fill: "#FFAA3C" }, goods);
  E.el("rect", { x: ox - 40, y: oy - 190, width: 120, height: 90, rx: 10, fill: "#2E9E6B" }, goods);
  const tagg = E.el("g", {}, g);                                                    // price tag
  E.el("polygon", { points: "0,0 150,0 190,45 150,90 0,90", fill: "#DE4A28" }, tagg);
  E.el("circle", { cx: 160, cy: 45, r: 9, fill: "#FFFFFF" }, tagg);
  const tt = E.el("text", { x: 72, y: 62, "text-anchor": "middle", "font-size": 50, "font-weight": 900, fill: "#FFFFFF", "font-family": "Inter" }, tagg); tt.textContent = "¥↑";
  const arrow = E.el("g", {}, g);                                                   // spending going down
  E.el("rect", { x: -18, y: -110, width: 36, height: 120, fill: "#DE4A28" }, arrow);
  E.el("polygon", { points: "-56,0 0,80 56,0", fill: "#DE4A28" }, arrow);
  return { update(ts) {
    const p = E.back((ts - 0.2) / 0.6); cart.setAttribute("opacity", E.clamp(p * 2)); cart.setAttribute("transform", `translate(0,${(1 - E.clamp(p)) * 40})`);
    const b = E.back((ts - 0.5) / 0.6); goods.setAttribute("opacity", E.clamp(b * 2)); goods.setAttribute("transform", `translate(0,${(1 - E.clamp(b)) * -40})`);
    const t = E.back((ts - 0.9) / 0.5); tagg.setAttribute("opacity", E.clamp(t * 2)); tagg.setAttribute("transform", `translate(${ox + 60},${oy - 300}) rotate(${-8 * E.clamp(t)})`);
    const q = E.easeIO((ts - 1.3) / 0.9); arrow.setAttribute("opacity", E.clamp(q * 3));
    arrow.setAttribute("transform", `translate(${ox + 330},${oy - 160 + q * 110})`);
  } };
}

// share: a 10x10 waffle; pct squares fill in red. {title, title_jp, pct, label, jp, note, at:[beat index when filling starts]}
SCENES.share = (root, v) => {
  const svg = stageSvg(root);
  const head = header(root, v);
  const X0 = 330, Y0 = 280, S = 44, G = 6, cells = [];
  for (let i = 0; i < 100; i++) {
    const r = 9 - Math.floor(i / 10), c = i % 10;                                   // fill from the bottom row up
    cells.push(E.el("rect", { x: X0 + c * (S + G), y: Y0 + r * (S + G), width: S, height: S, rx: 7, fill: "#DADDE3" }, svg));
  }
  const side = div(root, "left:960px;top:330px;width:720px", `<div style="font:900 170px Inter;color:#DE4A28;line-height:1" class="shareNum"></div>
    <div style="font:800 50px Inter;margin-top:10px">${v.label || ""}</div><div class="jpS" style="font-size:32px;margin-top:8px">${v.jp || ""}</div>
    <div class="src" style="margin-top:26px">${v.note || ""}</div>`);
  const numEl = side.querySelector(".shareNum");
  return { update(ts, { cues }) {
    if (head) head.style.opacity = E.ease(ts / 0.4);
    const t0 = showAt(v, 0, cues, Math.min(1, cues.length - 1)), p = E.easeIO((ts - t0 - 0.2) / 1.6), lit = (v.pct || 0) * p;
    cells.forEach((c, i) => { c.setAttribute("opacity", E.ease((ts - 0.1 - i * 0.004) / 0.3)); c.setAttribute("fill", i < lit ? "#DE4A28" : "#DADDE3"); });
    side.style.opacity = ts > t0 ? E.ease((ts - t0) / 0.4) : 0;
    numEl.textContent = `${Math.round(lit)}%`;
  } };
};

// ---------------------------------------------------------------- added 2026-11-30 (ai-shopping): phone art (AI chat on a smartphone + shopping bag)
function phoneArt(svg, ox, oy) {
  const g = E.el("g", {}, svg);
  E.el("ellipse", { cx: ox, cy: oy + 230, rx: 320, ry: 46, fill: "#000", opacity: .07 }, g);
  const phone = E.el("g", {}, g);
  E.el("rect", { x: ox - 170, y: oy - 300, width: 300, height: 520, rx: 44, fill: "#1A365D" }, phone);
  E.el("rect", { x: ox - 152, y: oy - 270, width: 264, height: 460, rx: 28, fill: "#FFFFFF" }, phone);
  E.el("rect", { x: ox - 60, y: oy - 290, width: 80, height: 10, rx: 5, fill: "#0F2440" }, phone);
  const b1 = E.el("g", {}, phone);                                                   // user bubble
  E.el("rect", { x: ox - 70, y: oy - 240, width: 160, height: 56, rx: 18, fill: "#DADDE3" }, b1);
  const q = E.el("text", { x: ox + 10, y: oy - 202, "text-anchor": "middle", "font-size": 26, "font-weight": 800, fill: "#1C1C1E", "font-family": "Inter" }, b1); q.textContent = "Best deal?";
  const b2 = E.el("g", {}, phone);                                                   // AI bubble with sparkle
  E.el("rect", { x: ox - 136, y: oy - 160, width: 200, height: 120, rx: 18, fill: "#FFF1E8", stroke: "#DE4A28", "stroke-width": 3 }, b2);
  E.el("polygon", { points: `${ox - 110},${oy - 135} ${ox - 102},${oy - 115} ${ox - 82},${oy - 107} ${ox - 102},${oy - 99} ${ox - 110},${oy - 79} ${ox - 118},${oy - 99} ${ox - 138},${oy - 107} ${ox - 118},${oy - 115}`, fill: "#DE4A28" }, b2);
  for (let k = 0; k < 3; k++) E.el("rect", { x: ox - 76, y: oy - 138 + k * 30, width: 120 - k * 30, height: 14, rx: 7, fill: "#F0B8A4" }, b2);
  const card = E.el("g", {}, phone);                                                 // product card with price
  E.el("rect", { x: ox - 136, y: oy - 20, width: 232, height: 150, rx: 18, fill: "#F7F5F0", stroke: "#C8CCD4", "stroke-width": 3 }, card);
  E.el("rect", { x: ox - 120, y: oy - 4, width: 80, height: 80, rx: 12, fill: "#FFAA3C" }, card);
  E.el("rect", { x: ox - 26, y: oy + 6, width: 104, height: 14, rx: 7, fill: "#C8CCD4" }, card);
  const pr = E.el("text", { x: ox - 26, y: oy + 64, "font-size": 34, "font-weight": 900, fill: "#DE4A28", "font-family": "Inter" }, card); pr.textContent = "−30%";
  E.el("rect", { x: ox - 120, y: oy + 92, width: 200, height: 28, rx: 14, fill: "#1A365D" }, card);
  const bag = E.el("g", {}, g);                                                      // shopping bag
  E.el("path", { d: "M-40,-60 Q-40,-110 0,-110 Q40,-110 40,-60", fill: "none", stroke: "#1C1C1E", "stroke-width": 9 }, bag);
  E.el("rect", { x: -80, y: -70, width: 160, height: 170, rx: 14, fill: "#DE4A28" }, bag);
  const bt = E.el("text", { x: 0, y: 40, "text-anchor": "middle", "font-size": 56, "font-weight": 900, fill: "#FFFFFF", "font-family": "Inter" }, bag); bt.textContent = "$";
  return { update(ts) {
    const p = E.back((ts - 0.2) / 0.6); phone.setAttribute("opacity", E.clamp(p * 2)); phone.setAttribute("transform", `translate(0,${(1 - E.clamp(p)) * 40})`);
    b1.setAttribute("opacity", E.ease((ts - 0.7) / 0.3));
    b2.setAttribute("opacity", E.ease((ts - 1.1) / 0.3));
    card.setAttribute("opacity", E.ease((ts - 1.5) / 0.3));
    const b = E.back((ts - 1.9) / 0.5); bag.setAttribute("opacity", E.clamp(b * 2));
    bag.setAttribute("transform", `translate(${ox + 230},${oy + 110}) rotate(${8 * E.clamp(b)}) scale(${0.6 + 0.4 * E.clamp(b)})`);
  } };
}

// ---------------------------------------------------------------- added 2026-12-02 (weak-yen): seesaw, heavy $ coin down, ¥ coin up
function yenArt(svg, ox, oy) {
  const g = E.el("g", {}, svg);
  E.el("ellipse", { cx: ox, cy: oy + 170, rx: 330, ry: 46, fill: "#000", opacity: .07 }, g);
  const base = E.el("g", {}, g);
  E.el("polygon", { points: `${ox - 70},${oy + 160} ${ox},${oy + 20} ${ox + 70},${oy + 160}`, fill: "#1A365D" }, base);
  const beam = E.el("g", {}, g);
  E.el("rect", { x: -300, y: -14, width: 600, height: 28, rx: 14, fill: "#2C4F80" }, beam);
  const coin = (x, r, col, sym) => { const c = E.el("g", {}, beam);
    E.el("circle", { cx: x, cy: -14 - r, r, fill: col }, c);
    E.el("circle", { cx: x, cy: -14 - r, r: r - 14, fill: "none", stroke: "#FFFFFF", "stroke-width": 4, opacity: .6 }, c);
    const t = E.el("text", { x, y: -14 - r + r * 0.36, "text-anchor": "middle", "font-size": r * 1.05, "font-weight": 900, fill: "#FFFFFF", "font-family": "Inter" }, c); t.textContent = sym; return c; };
  const usd = coin(-215, 95, "#1A365D", "$");
  const jpy = coin(225, 70, "#DE4A28", "¥");
  return { update(ts) {
    const p = E.back((ts - 0.2) / 0.6); base.setAttribute("opacity", E.clamp(p * 2));
    beam.setAttribute("opacity", E.clamp(p * 2));
    usd.setAttribute("opacity", E.ease((ts - 0.5) / 0.3)); jpy.setAttribute("opacity", E.ease((ts - 0.7) / 0.3));
    const tilt = -16 * E.easeIO((ts - 1.0) / 1.0);
    beam.setAttribute("transform", `translate(${ox},${oy + 20}) rotate(${tilt})`);
  } };
}

// ---------------------------------------------------------------- added 2026-12-03 (rare-earths): horseshoe magnet pulling small cubes, "Nd" element tile
function magnetArt(svg, ox, oy) {
  const g = E.el("g", {}, svg);
  E.el("ellipse", { cx: ox, cy: oy + 200, rx: 300, ry: 42, fill: "#000", opacity: .07 }, g);
  const mag = E.el("g", {}, g);
  E.el("path", { d: "M-150,-40 L-150,40 A150,150 0 0 0 150,40 L150,-40 L80,-40 L80,40 A80,80 0 0 1 -80,40 L-80,-40 Z", fill: "#DE4A28" }, mag);
  E.el("rect", { x: -150, y: -110, width: 70, height: 70, fill: "#C9CDD6" }, mag);
  E.el("rect", { x: 80, y: -110, width: 70, height: 70, fill: "#C9CDD6" }, mag);
  const tile = E.el("g", {}, g);
  E.el("rect", { x: -58, y: -58, width: 116, height: 116, rx: 14, fill: "#1A365D" }, tile);
  const t1 = E.el("text", { x: 0, y: 18, "text-anchor": "middle", "font-size": 58, "font-weight": 900, fill: "#FFFFFF", "font-family": "Inter" }, tile); t1.textContent = "Nd";
  const t2 = E.el("text", { x: -44, y: -32, "font-size": 20, "font-weight": 700, fill: "#FFFFFF", opacity: .8, "font-family": "Inter" }, tile); t2.textContent = "60";
  const bits = [[-200, -300], [-60, -330], [90, -310], [220, -290], [-140, -250], [160, -240]].map(([x, y], i) =>
    ({ x, y, r: E.el("rect", { width: 22, height: 22, rx: 4, fill: i % 2 ? "#606068" : "#8E8E96" }, g) }));
  return { update(ts) {
    const p = E.back((ts - 0.2) / 0.6);
    mag.setAttribute("opacity", E.clamp(p * 2)); mag.setAttribute("transform", `translate(${ox},${oy + 40 + (1 - E.clamp(p)) * 40})`);
    const q = E.back((ts - 0.6) / 0.5);
    tile.setAttribute("opacity", E.clamp(q * 2)); tile.setAttribute("transform", `translate(${ox + 260},${oy + 130}) scale(${0.6 + 0.4 * E.clamp(q)}) rotate(6)`);
    bits.forEach((b, i) => { const k = E.easeIO((ts - 0.9 - i * 0.12) / 0.9);
      const row = [0, 0, 0, 0, 1, 1][i], tx = ox + E.lerp(b.x, (b.x < 0 ? -115 : 115) + (i % 2 ? 12 : -12) * (1 - row), k) - 11, ty = oy + E.lerp(b.y, -82 - row * 24, k) - 11;
      b.r.setAttribute("opacity", E.ease((ts - 0.8 - i * 0.12) / 0.3)); b.r.setAttribute("transform", `translate(${tx},${ty}) rotate(${(1 - k) * 45})`); });
  } };
}

// ---------------------------------------------------------------- added 2026-12-04 (cocoa-chocolate): cocoa pod with a falling arrow, chocolate bar with a rising arrow
function cocoaArt(svg, ox, oy) {
  const g = E.el("g", {}, svg);
  E.el("ellipse", { cx: ox, cy: oy + 200, rx: 330, ry: 42, fill: "#000", opacity: .07 }, g);
  const pod = E.el("g", {}, g);                                                     // cocoa pod (left)
  E.el("ellipse", { cx: 0, cy: 0, rx: 85, ry: 150, fill: "#C98A2B" }, pod);
  [-50, -18, 18, 50].forEach(x => E.el("path", { d: `M${x},-135 Q${x * 1.25},0 ${x},135`, fill: "none", stroke: "#9A6418", "stroke-width": 6, opacity: .7 }, pod));
  E.el("rect", { x: -10, y: -182, width: 20, height: 40, rx: 6, fill: "#5B7A3A" }, pod);
  const bar = E.el("g", {}, g);                                                     // chocolate bar (right)
  E.el("rect", { x: -110, y: -150, width: 220, height: 300, rx: 16, fill: "#5A3520" }, bar);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 2; c++)
    E.el("rect", { x: -92 + c * 96, y: -132 + r * 70, width: 88, height: 60, rx: 8, fill: "#6E4329", stroke: "#4A2A18", "stroke-width": 3 }, bar);
  E.el("path", { d: "M-110,70 L110,70 L110,150 L-110,150 Z", fill: "#1A365D" }, bar);   // wrapper
  const arrow = (col, up) => { const a = E.el("g", {}, g);
    E.el("rect", { x: -13, y: -70, width: 26, height: 110, rx: 6, fill: col }, a);
    E.el("polygon", { points: up ? "-42,-62 42,-62 0,-118" : "-42,32 42,32 0,88", fill: col }, a); return a; };
  const dn = arrow("#DE4A28", false), upA = arrow("#1A365D", true);
  return { update(ts) {
    const p = E.back((ts - 0.2) / 0.6), q = E.back((ts - 0.5) / 0.6);
    pod.setAttribute("opacity", E.clamp(p * 2)); pod.setAttribute("transform", `translate(${ox - 170},${oy + 30}) rotate(-12) scale(${0.7 + 0.3 * E.clamp(p)})`);
    bar.setAttribute("opacity", E.clamp(q * 2)); bar.setAttribute("transform", `translate(${ox + 170},${oy + 40}) rotate(6) scale(${0.7 + 0.3 * E.clamp(q)})`);
    const a = E.easeIO((ts - 1.0) / 0.8), b = E.easeIO((ts - 1.4) / 0.8);
    dn.setAttribute("opacity", E.ease((ts - 1.0) / 0.3)); dn.setAttribute("transform", `translate(${ox - 330},${oy - 190 + 60 * a})`);
    upA.setAttribute("opacity", E.ease((ts - 1.4) / 0.3)); upA.setAttribute("transform", `translate(${ox + 340},${oy - 80 - 60 * b})`);
  } };
}

// ---------------------------------------------------------------- added 2026-12-05 (ev-split): electric car plugged into a charger, battery gauge, split arrows
function evArt(svg, ox, oy) {
  const g = E.el("g", {}, svg);
  E.el("ellipse", { cx: ox, cy: oy + 150, rx: 340, ry: 40, fill: "#000", opacity: .07 }, g);
  const car = E.el("g", {}, g);                                                     // car body
  E.el("path", { d: "M-230,40 L-230,-10 Q-225,-40 -190,-48 L-120,-60 L-60,-120 Q-40,-135 0,-135 L90,-135 Q125,-135 145,-110 L190,-60 L215,-50 Q235,-42 235,-10 L235,40 Z", fill: "#1A365D" }, car);
  E.el("path", { d: "M-95,-62 L-45,-112 L20,-112 L20,-62 Z", fill: "#DCE6F2" }, car);
  E.el("path", { d: "M40,-62 L40,-112 L95,-112 Q115,-112 128,-96 L156,-62 Z", fill: "#DCE6F2" }, car);
  [-130, 140].forEach(x => { E.el("circle", { cx: x, cy: 45, r: 50, fill: "#202024" }, car); E.el("circle", { cx: x, cy: 45, r: 20, fill: "#C9CDD6" }, car); });
  const bolt = E.el("polygon", { points: "-12,-40 14,-40 2,-14 20,-14 -14,30 -4,0 -20,0", fill: "#FFD27A" }, car);
  const chg = E.el("g", {}, g);                                                     // charger + cable
  E.el("rect", { x: -40, y: -170, width: 80, height: 230, rx: 14, fill: "#FFFFFF", stroke: "#1A1A1E", "stroke-width": 5 }, chg);
  E.el("rect", { x: -24, y: -146, width: 48, height: 60, rx: 6, fill: "#DE4A28" }, chg);
  const cable = E.el("path", { d: "", fill: "none", stroke: "#1A1A1E", "stroke-width": 9, "stroke-linecap": "round" }, g);
  const bat = E.el("g", {}, g);                                                     // battery gauge
  E.el("rect", { x: -70, y: -34, width: 140, height: 68, rx: 12, fill: "#FFFFFF", stroke: "#1A1A1E", "stroke-width": 5 }, bat);
  E.el("rect", { x: 70, y: -14, width: 12, height: 28, rx: 3, fill: "#1A1A1E" }, bat);
  const fill = E.el("rect", { x: -60, y: -24, width: 0, height: 48, rx: 6, fill: "#3E8E5E" }, bat);
  return { update(ts) {
    const p = E.back((ts - 0.2) / 0.6), q = E.back((ts - 0.5) / 0.5);
    car.setAttribute("opacity", E.clamp(p * 2)); car.setAttribute("transform", `translate(${ox - 60 - (1 - E.clamp(p)) * 120},${oy + 50})`);
    chg.setAttribute("opacity", E.clamp(q * 2)); chg.setAttribute("transform", `translate(${ox + 300},${oy + 140 - 60}) scale(${0.7 + 0.3 * E.clamp(q)})`);
    const c = E.ease((ts - 0.9) / 0.5);
    cable.setAttribute("opacity", c); cable.setAttribute("d", `M${ox + 300},${oy + 110} Q${ox + 260},${oy + 190} ${ox + 175},${oy + 60}`);
    bolt.setAttribute("opacity", 0.5 + 0.5 * Math.abs(Math.sin(ts * 3)));
    const b = E.ease((ts - 0.7) / 0.4); bat.setAttribute("opacity", b); bat.setAttribute("transform", `translate(${ox - 40},${oy - 190})`);
    fill.setAttribute("width", 120 * E.easeIO((ts - 1.0) / 1.6));
  } };
}

// fabArt: chip factory (fab) going up — building rises, crane swings in a wafer, flag pops
function fabArt(svg, ox, oy) {
  const g = E.el("g", {}, svg);
  E.el("ellipse", { cx: ox, cy: oy + 170, rx: 360, ry: 44, fill: "#000", opacity: .07 }, g);
  const bld = E.el("g", {}, g);                         // fab building
  E.el("rect", { x: ox - 320, y: oy - 60, width: 500, height: 220, rx: 8, fill: "#1A365D" }, bld);
  E.el("rect", { x: ox - 320, y: oy - 60, width: 500, height: 26, fill: "#24467A" }, bld);
  for (let r = 0; r < 2; r++) for (let k = 0; k < 6; k++)
    E.el("rect", { x: ox - 296 + k * 80, y: oy - 10 + r * 70, width: 56, height: 40, rx: 4, fill: "#DCE6F2" }, bld);
  E.el("rect", { x: ox - 280, y: oy - 130, width: 40, height: 80, fill: "#606068" }, bld);   // stacks
  E.el("rect", { x: ox - 220, y: oy - 110, width: 40, height: 60, fill: "#606068" }, bld);
  const crane = E.el("g", {}, g);                                                   // crane
  E.el("rect", { x: 0, y: -330, width: 18, height: 490, fill: "#E0A526" }, crane);
  E.el("rect", { x: -150, y: -340, width: 260, height: 16, fill: "#E0A526" }, crane);
  E.el("rect", { x: 80, y: -330, width: 28, height: 40, fill: "#606068" }, crane);
  const hook = E.el("g", {}, crane);
  const rope = E.el("line", { x1: -130, y1: -324, x2: -130, y2: -200, stroke: "#1C1C1E", "stroke-width": 4 }, hook);
  const wafer = E.el("g", {}, hook);                                                // silicon wafer
  E.el("circle", { cx: 0, cy: 0, r: 62, fill: "#C9CDD6", stroke: "#1C1C1E", "stroke-width": 5 }, wafer);
  for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) if (a * a + b * b <= 5)
    E.el("rect", { x: a * 20 - 8, y: b * 20 - 8, width: 16, height: 16, fill: (a + b) % 2 ? "#8E8E96" : "#1A365D" }, wafer);
  const flag = E.el("g", {}, g);                                                    // red flag on the roof
  E.el("rect", { x: 0, y: -90, width: 8, height: 90, fill: "#1C1C1E" }, flag);
  E.el("polygon", { points: "8,-90 90,-70 8,-50", fill: "#DE4A28" }, flag);
  return { update(ts) {
    const p = E.easeIO((ts - 0.2) / 1.0);
    bld.setAttribute("opacity", E.clamp(p * 4));
    bld.setAttribute("transform", `translate(0,${oy + 160}) scale(1,${Math.max(0.001, p)}) translate(0,${-(oy + 160)})`);
    const c = E.back((ts - 0.4) / 0.6); crane.setAttribute("opacity", E.clamp(c * 2));
    crane.setAttribute("transform", `translate(${ox + 260},${oy}) scale(${0.85 + 0.15 * E.clamp(c)})`);
    const d = E.easeIO((ts - 1.0) / 1.0), y = -200 + 60 * d + 8 * Math.sin(ts * 2);
    rope.setAttribute("y2", y - 62); wafer.setAttribute("transform", `translate(-130,${y})`);
    const f = E.back((ts - 1.4) / 0.5); flag.setAttribute("opacity", E.clamp(f * 2));
    flag.setAttribute("transform", `translate(${ox - 60},${oy - 60}) scale(${E.clamp(f)})`);
  } };
}

// ---------------------------------------------------------------- added 2026-12-07 (suez-return): shipArt + route
// shipArt: container ship (side view) sails in, containers stack up
function shipArt(svg, ox, oy) {
  const g = E.el("g", {}, svg);
  const sea = E.el("g", {}, g);
  for (let i = 0; i < 4; i++) E.el("path", { d: `M${ox - 380},${oy + 100 + i * 34} q 45,-16 90,0 t 90,0 t 90,0 t 90,0 t 90,0 t 90,0 t 90,0 t 90,0 t 90,0`, fill: "none", stroke: "#1A365D", "stroke-width": 4, opacity: .18 + i * .06 }, sea);
  const ship = E.el("g", {}, g);
  E.el("polygon", { points: "-330,0 280,0 330,-50 -340,-50", fill: "#1A365D" }, ship);            // hull
  E.el("polygon", { points: "-330,0 280,0 268,24 -312,24", fill: "#DE4A28" }, ship);             // red waterline
  E.el("rect", { x: 200, y: -170, width: 80, height: 120, rx: 6, fill: "#F2F0EA", stroke: "#1A365D", "stroke-width": 4 }, ship); // bridge
  for (let k = 0; k < 3; k++) E.el("rect", { x: 212 + k * 22, y: -154, width: 14, height: 16, fill: "#1A365D" }, ship);
  E.el("rect", { x: 222, y: -206, width: 24, height: 36, fill: "#DE4A28" }, ship);
  const cols = ["#DE4A28", "#FFAA3C", "#2E9E6B", "#96A0B2", "#1C1C1E"];
  const boxes = [];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 7; c++) {
    const b = E.el("rect", { x: -310 + c * 70, y: -50 - (r + 1) * 40, width: 64, height: 36, rx: 3, fill: cols[(r * 3 + c * 2) % cols.length] }, ship);
    boxes.push({ b, k: r * 7 + c });
  }
  return { update(ts) {
    sea.setAttribute("opacity", E.ease(ts / 0.5));
    const p = E.easeIO((ts - 0.2) / 1.6), bob = Math.sin(ts * 2.2) * 4;
    ship.setAttribute("transform", `translate(${ox + (1 - p) * 320},${oy + 90 + bob})`); ship.setAttribute("opacity", E.ease(ts / 0.4));
    boxes.forEach(({ b, k }) => { const q = E.ease((ts - 1.2 - k * 0.05) / 0.3); b.setAttribute("opacity", q);
      b.setAttribute("transform", `translate(0,${-(1 - q) * 40})`); });
  } };
}

// route: regional dotted map with sea routes drawn as polylines + a legend on the left.
// view: {lat:[top,bottom], lon:[left,right]}; routes: [{label, jp, value, color, pts:[[lat,lon],...], dash}]; markers like map;
// at[i]: beat for route i; m_at[i]: beat for marker i
SCENES.route = (root, v) => {
  const svg = stageSvg(root);
  const head = header(root, v);
  const vw = v.view || { lat: [62, -42], lon: [-30, 150] };
  const H = 600, Y0 = 245, s = H / (vw.lat[0] - vw.lat[1]), W = (vw.lon[1] - vw.lon[0]) * s, X0 = 1800 - W;
  const proj = (lat, lon) => [X0 + (lon - vw.lon[0]) * s, Y0 + (vw.lat[0] - lat) * s];
  const dots = E.el("g", {}, svg);
  if (window.LAND_PTS) for (const [la, lo] of window.LAND_PTS) {
    if (la > vw.lat[0] || la < vw.lat[1] || lo < vw.lon[0] || lo > vw.lon[1]) continue;
    const [x, y] = proj(la, lo); E.el("circle", { cx: x, cy: y, r: 4.4, fill: "#BCC2CC" }, dots);
  }
  const rs = (v.routes || []).map((r, i) => {
    const col = C[r.color] || r.color || C.red, pts = r.pts.map(([la, lo]) => proj(la, lo));
    const path = E.el("polyline", { points: P(pts), fill: "none", stroke: col, "stroke-width": 7, "stroke-linejoin": "round", "stroke-linecap": "round" }, svg);
    const ship = E.el("g", {}, svg);
    E.el("rect", { x: -16, y: -9, width: 32, height: 18, rx: 4, fill: col, stroke: "#fff", "stroke-width": 3 }, ship);
    const leg = div(root, `left:110px;top:${300 + i * 215}px;width:${X0 - 170}px;box-sizing:border-box;background:#fff;border:3px solid ${col};border-radius:22px;padding:18px 24px;transform-origin:0 50%`,
      `<div style="font:800 34px Inter;color:${col}">${r.label}</div><div class="jpS" style="font-size:26px;margin-top:4px">${r.jp || ""}</div>${r.value ? `<div style="font:900 44px Inter;margin-top:8px">${r.value}</div>` : ""}`);
    return { path, ship, leg, dash: r.dash };
  });
  const ms = (v.markers || []).map(m => {
    const [x, y] = proj(m.lat, m.lon), col = C[m.color] || m.color || C.ink;
    const dot = E.el("circle", { cx: x, cy: y, r: 10, fill: col, stroke: "#fff", "stroke-width": 3 }, svg);
    const lab = div(root, `left:${x + 16 + (m.dx || 0)}px;top:${y - 22 + (m.dy || 0)}px;background:#fff;border:2px solid ${col};border-radius:10px;padding:2px 10px;font:800 24px Inter;white-space:nowrap`, `${m.label}${m.jp ? ` <span class="jpS" style="font-size:20px">${m.jp}</span>` : ""}`);
    return { dot, lab };
  });
  return { update(ts, { cues }) {
    if (head) head.style.opacity = E.ease(ts / 0.4);
    dots.setAttribute("opacity", E.ease(ts / 0.6));
    rs.forEach((r, i) => {
      const t = showAt(v, i, cues, Math.min(i, cues.length - 1)), p = E.easeIO((ts - t - 0.1) / 1.6), L = r.path.getTotalLength();
      r.path.setAttribute("stroke-dasharray", r.dash && p > .999 ? "18 14" : `${L * p} ${L}`);
      pop(r.leg, (ts - t - 0.1) / 0.45);
      const q = p < 1 ? p : ((ts - t - 1.7) / 6) % 1, pt = r.path.getPointAtLength(L * Math.max(0, Math.min(1, q)));
      r.ship.setAttribute("transform", `translate(${pt.x},${pt.y})`); r.ship.setAttribute("opacity", p > .02 ? 1 : 0);
    });
    ms.forEach((m, i) => { const t = showAt({ at: v.m_at }, i, cues, 0), p = E.ease((ts - t) / 0.4);
      m.dot.setAttribute("opacity", p); m.lab.style.opacity = p; });
  } };
};

// ---------------------------------------------------------------- added 2026-12-09 (china-surplus): scaleArt
// scaleArt: a trade balance scale. Left pan (EXPORTS, red crates) sinks, right pan (IMPORTS, navy) rises.
function scaleArt(svg, ox, oy, deficit) {
  const g = E.el("g", {}, svg);
  E.el("ellipse", { cx: ox, cy: oy + 250, rx: 300, ry: 46, fill: "#000", opacity: .07 }, g);
  E.el("polygon", { points: `${ox - 110},${oy + 250} ${ox + 110},${oy + 250} ${ox + 60},${oy + 220} ${ox - 60},${oy + 220}`, fill: "#1A365D" }, g);
  E.el("rect", { x: ox - 14, y: oy - 150, width: 28, height: 375, rx: 8, fill: "#1A365D" }, g);
  E.el("circle", { cx: ox, cy: oy - 160, r: 24, fill: "#DE4A28", stroke: "#fff", "stroke-width": 5 }, g);
  const beam = E.el("g", {}, g);
  E.el("rect", { x: -260, y: -10, width: 520, height: 20, rx: 10, fill: "#1C1C1E" }, beam);
  const pan = (side, col, label, n) => {
    const pg = E.el("g", {}, g), L = 150;
    E.el("line", { x1: 0, y1: 0, x2: -95, y2: L, stroke: "#606068", "stroke-width": 4 }, pg);
    E.el("line", { x1: 0, y1: 0, x2: 95, y2: L, stroke: "#606068", "stroke-width": 4 }, pg);
    E.el("path", { d: `M-120,${L} L120,${L} Q100,${L + 40} 0,${L + 40} Q-100,${L + 40} -120,${L} Z`, fill: col }, pg);
    const boxes = [];
    const spots = [[-95, 0], [-30, 0], [35, 0], [-62, 1], [3, 1], [-30, 2]].slice(0, n);
    spots.forEach(([x, r], k) => boxes.push(E.el("rect", { x, y: L - 52 - r * 52, width: 60, height: 48, rx: 4, fill: col === "#DE4A28" ? ["#DE4A28", "#FFAA3C", "#E8774F"][k % 3] : ["#1A365D", "#96A0B2"][k % 2], stroke: "#fff", "stroke-width": 3 }, pg)));
    const t = E.el("text", { x: 0, y: L + 92, "text-anchor": "middle", "font-size": 34, "font-weight": 900, fill: col, "font-family": "Inter" }, pg);
    t.textContent = label;
    return { pg, boxes, side };
  };
  const A = pan(-1, "#DE4A28", "EXPORTS", deficit ? 3 : 6), B = pan(1, "#1A365D", "IMPORTS", deficit ? 6 : 2);
  return { update(ts) {
    g.setAttribute("opacity", E.ease(ts / 0.5));
    const tilt = (deficit ? -1 : 1) * 13 * E.easeIO((ts - 1.4) / 1.4) + Math.sin(ts * 1.6) * 0.6, r = tilt * Math.PI / 180;
    beam.setAttribute("transform", `translate(${ox},${oy - 160}) rotate(${-tilt})`);
    [A, B].forEach(P_ => { const x = ox + P_.side * 240 * Math.cos(r), y = oy - 160 - P_.side * 240 * Math.sin(r) * -1 * -1;
      P_.pg.setAttribute("transform", `translate(${x},${oy - 160 + (P_.side < 0 ? 1 : -1) * 240 * Math.sin(r)})`);
      P_.boxes.forEach((b, k) => { const q = E.ease((ts - 0.3 - k * 0.15) / 0.3); b.setAttribute("opacity", q); b.setAttribute("transform", `translate(0,${-(1 - q) * 50})`); }); });
  } };
}

// ---------------------------------------------------------------- added 2026-12-10 (oil-glut): pumpArt / barrelsArt
// pumpArt: a gasoline pump; its price display counts up, a red arrow rises next to it.
function pumpArt(svg, ox, oy, from = 170, to = 175) {
  const g = E.el("g", {}, svg);
  E.el("ellipse", { cx: ox, cy: oy + 250, rx: 300, ry: 44, fill: "#000", opacity: .07 }, g);
  E.el("rect", { x: ox - 150, y: oy - 280, width: 240, height: 520, rx: 26, fill: "#1A365D" }, g);          // body
  E.el("rect", { x: ox - 150, y: oy - 280, width: 240, height: 70, rx: 26, fill: "#DE4A28" }, g);           // red top
  E.el("rect", { x: ox - 150, y: oy - 240, width: 240, height: 30, fill: "#DE4A28" }, g);
  E.el("rect", { x: ox - 115, y: oy - 180, width: 170, height: 110, rx: 12, fill: "#F7F5F0" }, g);         // screen
  const price = E.el("text", { x: ox - 30, y: oy - 108, "text-anchor": "middle", "font-size": 50, "font-weight": 900, fill: "#1C1C1E", "font-family": "Inter" }, g);
  E.el("text", { x: ox - 30, y: oy - 80, "text-anchor": "middle", "font-size": 18, "font-weight": 700, fill: "#606068", "font-family": "Inter" }, g).textContent = "YEN / LITER";
  for (let k = 0; k < 3; k++) E.el("rect", { x: ox - 115 + k * 60, y: oy - 30, width: 50, height: 34, rx: 8, fill: "#2C4F80" }, g);
  E.el("rect", { x: ox - 175, y: oy + 220, width: 290, height: 30, rx: 8, fill: "#1C1C1E" }, g);            // base
  E.el("path", { d: `M${ox + 90},${oy - 60} C ${ox + 190},${oy - 40} ${ox + 200},${oy + 120} ${ox + 150},${oy + 170}`, fill: "none", stroke: "#1C1C1E", "stroke-width": 14, "stroke-linecap": "round" }, g);   // hose
  E.el("rect", { x: ox + 120, y: oy + 150, width: 70, height: 36, rx: 10, fill: "#1C1C1E", transform: `rotate(-30 ${ox + 155} ${oy + 168})` }, g);
  const arrow = E.el("g", {}, g);
  E.el("rect", { x: -16, y: -40, width: 32, height: 160, rx: 8, fill: "#DE4A28" }, arrow);
  E.el("polygon", { points: "-50,-30 0,-100 50,-30", fill: "#DE4A28" }, arrow);
  return { update(ts) {
    g.setAttribute("opacity", E.ease(ts / 0.5));
    const p = E.easeIO((ts - 1.0) / 1.6);
    price.textContent = String(Math.round(from + (to - from) * p));
    const q = E.back((ts - 1.2) / 0.6);
    arrow.setAttribute("opacity", E.clamp(q * 2));
    arrow.setAttribute("transform", `translate(${ox + 250},${oy - 120 + (1 - E.clamp(q)) * 60})`);
  } };
}
// barrelsArt: oil barrels pile up (a glut); a pipe keeps adding one more.
function barrelsArt(svg, ox, oy) {
  const g = E.el("g", {}, svg);
  E.el("ellipse", { cx: ox, cy: oy + 150, rx: 360, ry: 50, fill: "#000", opacity: .07 }, g);
  const spots = [[-240, 0], [-120, 0], [0, 0], [120, 0], [240, 0], [-180, 1], [-60, 1], [60, 1], [180, 1], [-120, 2], [0, 2], [120, 2]];
  const bs = spots.map(([x, r], k) => {
    const b = E.el("g", {}, g), col = k % 4 === 3 ? "#DE4A28" : "#1A365D";
    E.el("rect", { x: -52, y: -150, width: 104, height: 150, rx: 10, fill: col }, b);
    E.el("ellipse", { cx: 0, cy: -150, rx: 52, ry: 14, fill: col === "#DE4A28" ? "#E8774F" : "#2C4F80" }, b);
    E.el("rect", { x: -52, y: -110, width: 104, height: 8, fill: "#F7F5F0", opacity: .5 }, b);
    E.el("rect", { x: -52, y: -50, width: 104, height: 8, fill: "#F7F5F0", opacity: .5 }, b);
    return { b, x: ox + x, y: oy + 140 - r * 160 };
  });
  return { update(ts) {
    bs.forEach((o, k) => { const q = E.back((ts - 0.3 - k * 0.18) / 0.45);
      o.b.setAttribute("opacity", E.clamp(q * 2)); o.b.setAttribute("transform", `translate(${o.x},${o.y - (1 - E.clamp(q)) * 80})`); });
  } };
}

// ---------------------------------------------------------------- added 2026-12-11 (ai-productivity): workArt
// workArt: a clock (hours stay the same) next to a stack of output boxes that keeps growing.
function workArt(svg, ox, oy) {
  const g = E.el("g", {}, svg);
  E.el("ellipse", { cx: ox, cy: oy + 170, rx: 340, ry: 46, fill: "#000", opacity: .07 }, g);
  const cx = ox - 170, cy = oy - 40;
  E.el("circle", { cx, cy, r: 120, fill: "#fff", stroke: "#1A365D", "stroke-width": 14 }, g);
  for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6;
    E.el("line", { x1: cx + Math.sin(a) * 92, y1: cy - Math.cos(a) * 92, x2: cx + Math.sin(a) * 104, y2: cy - Math.cos(a) * 104, stroke: "#1A365D", "stroke-width": k % 3 ? 4 : 8, "stroke-linecap": "round" }, g); }
  const hh = E.el("line", { x1: cx, y1: cy, x2: cx, y2: cy - 55, stroke: "#1C1C1E", "stroke-width": 12, "stroke-linecap": "round" }, g);
  const mh = E.el("line", { x1: cx, y1: cy, x2: cx, y2: cy - 82, stroke: "#DE4A28", "stroke-width": 7, "stroke-linecap": "round" }, g);
  E.el("circle", { cx, cy, r: 10, fill: "#1C1C1E" }, g);
  E.el("text", { x: cx, y: oy + 150, "text-anchor": "middle", "font-size": 30, "font-weight": 900, fill: "#1A365D", "font-family": "Inter" }, g).textContent = "HOURS ±0";
  const boxes = [];
  for (let k = 0; k < 7; k++) {
    const b = E.el("g", {}, g), col = k === 6 ? "#DE4A28" : (k % 2 ? "#2C4F80" : "#1A365D");
    E.el("rect", { x: -70, y: -44, width: 140, height: 44, rx: 6, fill: col, stroke: "#F7F5F0", "stroke-width": 3 }, b);
    E.el("rect", { x: -14, y: -44, width: 28, height: 44, fill: "#F7F5F0", opacity: .35 }, b);
    boxes.push({ b, y: oy + 110 - k * 46 });
  }
  E.el("text", { x: ox + 120, y: oy + 150, "text-anchor": "middle", "font-size": 30, "font-weight": 900, fill: "#DE4A28", "font-family": "Inter" }, g).textContent = "OUTPUT ↑";
  return { update(ts) {
    g.setAttribute("opacity", E.ease(ts / 0.5));
    const a = ts * 0.6;
    mh.setAttribute("transform", `rotate(${(a * 60) % 360} ${cx} ${cy})`); hh.setAttribute("transform", `rotate(${(a * 5) % 360} ${cx} ${cy})`);
    boxes.forEach((o, k) => { const q = E.back((ts - 0.5 - k * 0.3) / 0.45);
      o.b.setAttribute("opacity", E.clamp(q * 2)); o.b.setAttribute("transform", `translate(${ox + 120},${o.y - (1 - E.clamp(q)) * 70})`); });
  } };
}

// ---------------------------------------------------------------- added 2026-12-12 (airline-squeeze): jetArt
// jetArt: a side-view airliner glides in; below it a red FUEL bar grows while a navy PROFIT coin stack shrinks.
function jetArt(svg, ox, oy) {
  const g = E.el("g", {}, svg);
  E.el("ellipse", { cx: ox, cy: oy + 200, rx: 340, ry: 40, fill: "#000", opacity: .07 }, g);
  const jet = E.el("g", {}, g);
  E.el("path", { d: "M-250,0 C-250,-40 -200,-52 -140,-52 L190,-52 C240,-52 280,-30 300,0 C280,26 240,40 190,40 L-200,40 C-235,40 -250,24 -250,0 Z", fill: "#fff", stroke: "#1A365D", "stroke-width": 8 }, jet);
  E.el("polygon", { points: "-230,-40 -170,-40 -215,-150 -255,-150", fill: "#1A365D" }, jet);
  E.el("rect", { x: -248, y: -148, width: 36, height: 30, fill: "#DE4A28" }, jet);
  E.el("polygon", { points: "-40,10 60,10 -60,110 -110,110", fill: "#2C4F80" }, jet);
  E.el("rect", { x: -40, y: 70, width: 70, height: 30, rx: 15, fill: "#1A365D" }, jet);
  for (let k = 0; k < 11; k++) E.el("circle", { cx: -150 + k * 30, cy: -18, r: 8, fill: "#1A365D", opacity: .75 }, jet);
  E.el("path", { d: "M235,-40 C262,-36 282,-22 292,-6 L245,-6 Z", fill: "#1A365D" }, jet);
  E.el("rect", { x: -250, y: 8, width: 550, height: 8, fill: "#DE4A28", opacity: .9 }, jet);
  const bx = ox - 300, by = oy + 130;
  E.el("text", { x: bx, y: by - 16, "font-size": 28, "font-weight": 900, fill: "#DE4A28", "font-family": "Inter" }, g).textContent = "FUEL ↑";
  E.el("rect", { x: bx, y: by, width: 360, height: 40, rx: 20, fill: "#EDE9E2" }, g);
  const fuel = E.el("rect", { x: bx, y: by, width: 0, height: 40, rx: 20, fill: "#DE4A28" }, g);
  const coins = [];
  for (let k = 0; k < 6; k++) { const c = E.el("g", {}, g);
    E.el("ellipse", { cx: 0, cy: 0, rx: 62, ry: 18, fill: "#1A365D", stroke: "#F7F5F0", "stroke-width": 3 }, c);
    E.el("ellipse", { cx: 0, cy: -4, rx: 50, ry: 12, fill: "#2C4F80" }, c);
    coins.push({ c, y: oy + 180 - k * 24 }); }
  E.el("text", { x: ox + 210, y: oy + 240, "text-anchor": "middle", "font-size": 28, "font-weight": 900, fill: "#1A365D", "font-family": "Inter" }, g).textContent = "PROFIT ↓";
  return { update(ts) {
    g.setAttribute("opacity", E.ease(ts / 0.5));
    const p = E.easeIO((ts - 0.2) / 1.6);
    jet.setAttribute("transform", `translate(${ox + 40 + (1 - p) * 260},${oy - 170 + Math.sin(ts * 1.4) * 8})`);
    const f = E.easeIO((ts - 1.0) / 2.0); fuel.setAttribute("width", 40 + 320 * f);
    const left = 6 - Math.round(4 * f);
    coins.forEach((o, k) => { o.c.setAttribute("opacity", k < left ? E.ease((ts - 0.3 - k * 0.15) / 0.3) : 0);
      o.c.setAttribute("transform", `translate(${ox + 210},${o.y})`); });
  } };
}

// ---------------------------------------------------------------- added 2026-12-13 (debt-mountain): debtArt
// debtArt: a mountain of IOU blocks (GOV navy / CORP blue / AI red) stacks up; a red "RATES" arrow climbs beside it.
function debtArt(svg, ox, oy) {
  const g = E.el("g", {}, svg);
  E.el("ellipse", { cx: ox, cy: oy + 190, rx: 360, ry: 44, fill: "#000", opacity: .07 }, g);
  const rows = [5, 4, 3, 2, 1], bw = 116, bh = 62, blocks = [];
  const kinds = [["GOV", "#1A365D"], ["CORP", "#2C4F80"], ["AI", "#DE4A28"]];
  let k = 0;
  rows.forEach((n, r) => { for (let i = 0; i < n; i++) {
    const [lab, col] = kinds[(i + r * 2) % 3], b = E.el("g", {}, g);
    E.el("rect", { x: -bw / 2, y: -bh, width: bw - 6, height: bh - 6, rx: 8, fill: col }, b);
    E.el("text", { x: -3, y: -bh / 2 + 7, "text-anchor": "middle", "font-size": 24, "font-weight": 900, fill: "#F7F5F0", "font-family": "Inter" }, b).textContent = lab;
    blocks.push({ b, x: ox - 60 + (i - (n - 1) / 2) * bw, y: oy + 170 - r * bh, k: k++ });
  } });
  const ax = ox + 290, arr = E.el("g", {}, g);
  E.el("line", { x1: 0, y1: 0, x2: 0, y2: -230, stroke: "#DE4A28", "stroke-width": 14, "stroke-linecap": "round" }, arr);
  E.el("polygon", { points: "-30,-220 30,-220 0,-270", fill: "#DE4A28" }, arr);
  E.el("text", { x: 0, y: 44, "text-anchor": "middle", "font-size": 28, "font-weight": 900, fill: "#DE4A28", "font-family": "Inter" }, arr).textContent = "RATES ↑";
  return { update(ts) {
    g.setAttribute("opacity", E.ease(ts / 0.5));
    blocks.forEach(o => { const q = E.back((ts - 0.3 - o.k * 0.16) / 0.45);
      o.b.setAttribute("opacity", E.clamp(q * 2)); o.b.setAttribute("transform", `translate(${o.x},${o.y - (1 - E.clamp(q)) * 80})`); });
    const p = E.easeIO((ts - 1.6) / 1.2);
    arr.setAttribute("opacity", E.clamp(p * 2)); arr.setAttribute("transform", `translate(${ax},${oy + 150 + (1 - p) * 60})`);
  } };
}

// ---------------------------------------------------------------- added 2026-12-14 (appetite-shift): burgerArt
// burgerArt: a big "MAXI" burger with fries and drink shrinks to a smaller portion; a green "PROTEIN ↑" pill pops in.
function burgerArt(svg, ox, oy) {
  const g = E.el("g", {}, svg);
  E.el("ellipse", { cx: ox, cy: oy + 200, rx: 360, ry: 40, fill: "#000", opacity: .07 }, g);
  const meal = E.el("g", {}, g);
  // fries box (left)
  const fr = E.el("g", { transform: "translate(-250,60)" }, meal);
  for (let k = 0; k < 6; k++) E.el("rect", { x: -54 + k * 19, y: -150 + (k % 2) * 18, width: 16, height: 120, rx: 4, fill: "#F2B33D" }, fr);
  E.el("path", { d: "M-70,-60 L70,-60 L54,120 L-54,120 Z", fill: "#DE4A28" }, fr);
  E.el("text", { x: 0, y: 40, "text-anchor": "middle", "font-size": 30, "font-weight": 900, fill: "#F7F5F0", "font-family": "Inter" }, fr).textContent = "XL";
  // drink (right)
  const dr = E.el("g", { transform: "translate(250,40)" }, meal);
  E.el("line", { x1: 10, y1: -170, x2: 30, y2: -250, stroke: "#1A365D", "stroke-width": 10, "stroke-linecap": "round" }, dr);
  E.el("path", { d: "M-62,-170 L62,-170 L48,140 L-48,140 Z", fill: "#fff", stroke: "#1A365D", "stroke-width": 8 }, dr);
  E.el("rect", { x: -70, y: -186, width: 140, height: 22, rx: 8, fill: "#1A365D" }, dr);
  E.el("rect", { x: -40, y: -60, width: 80, height: 60, rx: 10, fill: "#DE4A28" }, dr);
  // burger (center)
  const bu = E.el("g", {}, meal);
  E.el("path", { d: "M-170,-20 C-170,-150 170,-150 170,-20 Z", fill: "#E0A453", stroke: "#B9772E", "stroke-width": 6 }, bu);
  for (let k = 0; k < 7; k++) E.el("ellipse", { cx: -110 + k * 36, cy: -70 - (k % 2) * 22, rx: 7, ry: 4, fill: "#FFF3D6" }, bu);
  E.el("path", { d: "M-180,-20 Q-150,10 -120,-14 Q-90,14 -60,-14 Q-30,14 0,-14 Q30,14 60,-14 Q90,14 120,-14 Q150,10 180,-20 Z", fill: "#5FA35A" }, bu);
  E.el("rect", { x: -175, y: -10, width: 350, height: 16, rx: 6, fill: "#F2B33D" }, bu);
  E.el("rect", { x: -172, y: 6, width: 344, height: 52, rx: 26, fill: "#6B3A22" }, bu);
  E.el("rect", { x: -172, y: 62, width: 344, height: 48, rx: 24, fill: "#6B3A22" }, bu);
  E.el("path", { d: "M-170,112 L170,112 C170,160 -170,160 -170,112 Z", fill: "#E0A453", stroke: "#B9772E", "stroke-width": 6 }, bu);
  const lab = E.el("text", { x: ox, y: oy - 250, "text-anchor": "middle", "font-size": 44, "font-weight": 900, fill: "#1A365D", "font-family": "Inter" }, g);
  const pill = E.el("g", {}, g);
  E.el("rect", { x: -130, y: -34, width: 260, height: 68, rx: 34, fill: "#2E8B57" }, pill);
  E.el("text", { x: 0, y: 13, "text-anchor": "middle", "font-size": 34, "font-weight": 900, fill: "#fff", "font-family": "Inter" }, pill).textContent = "PROTEIN ↑";
  return { update(ts) {
    g.setAttribute("opacity", E.ease(ts / 0.5));
    const s = 1 - 0.38 * E.easeIO((ts - 1.6) / 1.4);
    meal.setAttribute("transform", `translate(${ox},${oy + 40}) scale(${s})`);
    lab.textContent = s > 0.8 ? "MAXI MEAL" : "SMALLER BITES";
    lab.setAttribute("fill", s > 0.8 ? "#1A365D" : "#DE4A28");
    const p = E.back((ts - 2.8) / 0.5);
    pill.setAttribute("opacity", E.clamp(p * 2)); pill.setAttribute("transform", `translate(${ox + 200},${oy + 170}) scale(${0.6 + 0.4 * E.clamp(p)})`);
  } };
}

// ocean: warm sea (waves turning red) + sun + rising thermometer (bigstat art="ocean")
function oceanArt(svg, ox, oy) {
  const g = E.el("g", {}, svg);
  const sun = E.el("g", {}, g);
  E.el("circle", { cx: 0, cy: 0, r: 70, fill: "#FFAA3C" }, sun);
  for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5; E.el("line", { x1: 90 * Math.cos(a), y1: 90 * Math.sin(a), x2: 120 * Math.cos(a), y2: 120 * Math.sin(a), stroke: "#FFAA3C", "stroke-width": 10, "stroke-linecap": "round" }, sun); }
  const waves = [0, 1, 2, 3].map(k => {
    let d = `M${ox - 330},${oy + 20 + k * 52}`;
    for (let i = 0; i < 8; i++) d += ` q 22,-26 44,0 q 22,26 44,0`;
    return E.el("path", { d, fill: "none", "stroke-width": 14, "stroke-linecap": "round" }, g);
  });
  const th = E.el("g", { transform: `translate(${ox + 250},${oy - 150})` }, g);
  E.el("rect", { x: -26, y: -150, width: 52, height: 270, rx: 26, fill: "#fff", stroke: "#1A365D", "stroke-width": 8 }, th);
  E.el("circle", { cx: 0, cy: 150, r: 46, fill: "#DE4A28", stroke: "#1A365D", "stroke-width": 8 }, th);
  const merc = E.el("rect", { x: -12, width: 24, rx: 12, fill: "#DE4A28" }, th);
  for (let k = 0; k < 5; k++) E.el("line", { x1: 26, x2: 50, y1: -110 + k * 50, y2: -110 + k * 50, stroke: "#1A365D", "stroke-width": 5 }, th);
  const lab = E.el("text", { x: ox - 60, y: oy + 270, "text-anchor": "middle", "font-size": 38, "font-weight": 900, fill: "#1A365D", "font-family": "Inter" }, g);
  lab.textContent = "PACIFIC OCEAN";
  return { update(ts) {
    g.setAttribute("opacity", E.ease(ts / 0.5));
    sun.setAttribute("transform", `translate(${ox - 150},${oy - 220}) rotate(${ts * 12})`);
    const p = E.easeIO((ts - 0.8) / 2.2);
    const mix = (a, b) => Math.round(a + (b - a) * p);
    waves.forEach((w, k) => { w.setAttribute("stroke", `rgb(${mix(26, 222)},${mix(54, 74)},${mix(93, 40)})`); w.setAttribute("transform", `translate(${Math.sin(ts * 1.6 + k) * 14},0)`); });
    const h = 60 + 190 * p; merc.setAttribute("y", 150 - h); merc.setAttribute("height", h);
  } };
}

// factory with a mood gauge (added 2026-12-16 for tankan-mood)
function factoryArt(svg, ox, oy) {
  const g = E.el("g", {}, svg);
  E.el("ellipse", { cx: ox, cy: oy + 190, rx: 380, ry: 40, fill: "#000", opacity: .07 }, g);
  const f = E.el("g", {}, g);
  E.el("rect", { x: ox - 300, y: oy - 10, width: 600, height: 190, fill: "#D6DAE2", stroke: "#1A365D", "stroke-width": 7 }, f);
  for (let k = 0; k < 4; k++) E.el("path", { d: `M${ox - 300 + k * 150},${oy - 10} l75,-70 l75,70 Z`, fill: "#96A0B2", stroke: "#1A365D", "stroke-width": 7, "stroke-linejoin": "round" }, f);
  const stacks = [ox - 230, ox - 150].map(x => { E.el("rect", { x: x - 22, y: oy - 200, width: 44, height: 190, fill: "#BAC2D0", stroke: "#1A365D", "stroke-width": 7 }, f); return x; });
  const wins = [];
  for (let k = 0; k < 6; k++) wins.push(E.el("rect", { x: ox - 270 + k * 92, y: oy + 50, width: 60, height: 50, rx: 6, fill: "#7C8496" }, f));
  E.el("rect", { x: ox + 170, y: oy + 110, width: 80, height: 70, fill: "#1A365D" }, f);
  const puffs = [];
  stacks.forEach((x, i) => { for (let k = 0; k < 3; k++) puffs.push({ c: E.el("circle", { cx: x, cy: oy - 220, r: 22, fill: "#C8CCD4" }, g), x, k, i }); });
  // gauge
  const ga = E.el("g", { transform: `translate(${ox + 150},${oy - 210})` }, g);
  E.el("path", { d: "M-130,0 A130,130 0 0 1 130,0", fill: "none", stroke: "#E4E0D8", "stroke-width": 30 }, ga);
  E.el("path", { d: "M-130,0 A130,130 0 0 1 -92,-92", fill: "none", stroke: "#8E8E96", "stroke-width": 30 }, ga);
  E.el("path", { d: "M92,-92 A130,130 0 0 1 130,0", fill: "none", stroke: "#DE4A28", "stroke-width": 30 }, ga);
  const needle = E.el("line", { x1: 0, y1: 0, x2: 0, y2: -110, stroke: "#1C1C1E", "stroke-width": 10, "stroke-linecap": "round" }, ga);
  E.el("circle", { cx: 0, cy: 0, r: 16, fill: "#1C1C1E" }, ga);
  E.el("text", { x: 0, y: 60, "text-anchor": "middle", "font-size": 34, "font-weight": 900, fill: "#1A365D", "font-family": "Inter" }, ga).textContent = "BUSINESS MOOD";
  return { update(ts) {
    g.setAttribute("opacity", E.ease(ts / 0.5));
    const p = E.easeIO((ts - 0.6) / 2.2);
    needle.setAttribute("transform", `rotate(${-80 + 140 * p})`);
    wins.forEach((w, k) => w.setAttribute("fill", p > (k + 1) / 7 ? "#FFAA3C" : "#7C8496"));
    puffs.forEach(q => { const t = ((ts * 0.5 + q.k / 3 + q.i * 0.15) % 1); q.c.setAttribute("cy", oy - 220 - t * 120); q.c.setAttribute("cx", q.x + t * 40); q.c.setAttribute("r", 16 + t * 22); q.c.setAttribute("opacity", (1 - t) * 0.8 * E.ease((ts - 0.3) / 0.5)); });
  } };
}

// ---------------------------------------------------------------- added 2026-12-17 (food-tax): receiptArt
// receiptArt: a grocery receipt prints out; the tax line flips 8% -> 1% and the total drops ¥1,080 -> ¥1,010.
function receiptArt(svg, ox, oy, v = {}) {
  const g = E.el("g", {}, svg);
  E.el("ellipse", { cx: ox, cy: oy + 300, rx: 260, ry: 30, fill: "#000", opacity: .07 }, g);
  const clip = E.el("clipPath", { id: "rcpClip" }, g);
  const clipR = E.el("rect", { x: ox - 230, y: oy - 280, width: 460, height: 0 }, clip);
  const paper = E.el("g", { "clip-path": "url(#rcpClip)" }, g);
  let zig = `M${ox - 190},${oy - 270} L${ox + 190},${oy - 270} L${ox + 190},${oy + 260}`;
  for (let k = 0; k < 10; k++) zig += ` l-19,18 l-19,-18`;
  E.el("path", { d: zig + " Z", fill: "#fff", stroke: "#1A365D", "stroke-width": 6, "stroke-linejoin": "round" }, paper);
  const T = (x, y, txt, o = {}) => { const t = E.el("text", Object.assign({ x, y, "font-size": 30, "font-weight": 700, fill: "#1C1C1E", "font-family": "Inter" }, o), paper); t.textContent = txt; return t; };
  T(ox, oy - 205, "RECEIPT", { "text-anchor": "middle", "font-size": 40, "font-weight": 900, fill: "#1A365D" });
  E.el("line", { x1: ox - 150, x2: ox + 150, y1: oy - 180, y2: oy - 180, stroke: "#C8CCD4", "stroke-width": 4, "stroke-dasharray": "10 8" }, paper);
  [["Rice", "¥400"], ["Vegetables", "¥350"], ["Milk", "¥250"]].forEach(([a, b], k) => { T(ox - 150, oy - 125 + k * 50, a); T(ox + 150, oy - 125 + k * 50, b, { "text-anchor": "end" }); });
  E.el("line", { x1: ox - 150, x2: ox + 150, y1: oy + 15, y2: oy + 15, stroke: "#C8CCD4", "stroke-width": 4, "stroke-dasharray": "10 8" }, paper);
  const taxL = T(ox - 150, oy + 65, "Tax 8%"), taxV = T(ox + 150, oy + 65, "¥80", { "text-anchor": "end" });
  const totL = T(ox - 150, oy + 150, "TOTAL", { "font-size": 40, "font-weight": 900 }), totV = T(ox + 150, oy + 150, "¥1,080", { "text-anchor": "end", "font-size": 44, "font-weight": 900 });
  const stamp = E.el("g", {}, g);
  E.el("rect", { x: -120, y: -42, width: 240, height: 84, rx: 16, fill: "none", stroke: "#DE4A28", "stroke-width": 8 }, stamp);
  E.el("text", { x: 0, y: 16, "text-anchor": "middle", "font-size": 44, "font-weight": 900, fill: "#DE4A28", "font-family": "Inter" }, stamp).textContent = "−¥70";
  return { update(ts, cues) {
    const tf = cues && cues.length ? cues[Math.min(v.num_at || 1, cues.length - 1)] + 0.8 : 2.4;
    g.setAttribute("opacity", E.ease(ts / 0.4));
    clipR.setAttribute("height", 600 * E.easeIO((ts - 0.2) / 1.4));
    const on = ts > tf;
    taxL.textContent = on ? "Tax 1%" : "Tax 8%"; taxV.textContent = on ? "¥10" : "¥80"; totV.textContent = on ? "¥1,010" : "¥1,080";
    [taxL, taxV, totV].forEach(t => t.setAttribute("fill", on ? "#DE4A28" : "#1C1C1E"));
    const p = E.back((ts - tf - 0.3) / 0.5);
    stamp.setAttribute("opacity", E.clamp(p * 2)); stamp.setAttribute("transform", `translate(${ox + 170},${oy + 240}) rotate(-8) scale(${0.6 + 0.4 * E.clamp(p)})`);
  } };
}

// coinsArt (added 2026-12-17, food-tax): stacks of yen coins labelled TAX REVENUE; part of the last stack slides away with a red "−" tag.
function coinsArt(svg, ox, oy) {
  const g = E.el("g", {}, svg);
  E.el("ellipse", { cx: ox, cy: oy + 200, rx: 330, ry: 34, fill: "#000", opacity: .07 }, g);
  const coin = (x, y) => { const c = E.el("g", { transform: `translate(${x},${y})` }, g);
    E.el("rect", { x: -70, y: -14, width: 140, height: 28, fill: "#E0A93C", stroke: "#1A365D", "stroke-width": 5 }, c);
    E.el("ellipse", { cx: 0, cy: -14, rx: 70, ry: 18, fill: "#F5C85A", stroke: "#1A365D", "stroke-width": 5 }, c); return c; };
  const stacks = [[-200, 9], [0, 11], [200, 13]].map(([dx, n]) => { const cs = []; for (let k = 0; k < n; k++) cs.push(coin(ox + dx, oy + 180 - k * 30)); return cs; });
  const yen = E.el("text", { x: ox + 200, y: oy + 180 - 13 * 30 - 30, "text-anchor": "middle", "font-size": 56, "font-weight": 900, fill: "#1A365D", "font-family": "Inter" }, g); yen.textContent = "¥";
  const lab = E.el("text", { x: ox, y: oy + 270, "text-anchor": "middle", "font-size": 38, "font-weight": 900, fill: "#1A365D", "font-family": "Inter" }, g); lab.textContent = "TAX REVENUE";
  const tag = E.el("g", {}, g);
  E.el("rect", { x: -90, y: -36, width: 180, height: 72, rx: 36, fill: "#DE4A28" }, tag);
  E.el("text", { x: 0, y: 14, "text-anchor": "middle", "font-size": 40, "font-weight": 900, fill: "#fff", "font-family": "Inter" }, tag).textContent = "− ¥4T";
  const all = stacks.flat();
  return { update(ts) {
    g.setAttribute("opacity", E.ease(ts / 0.4));
    all.forEach((c, i) => c.setAttribute("opacity", E.ease((ts - 0.1 - i * 0.04) / 0.3)));
    const p = E.easeIO((ts - 2.2) / 1.0), last = stacks[2];
    for (let k = 10; k < 13; k++) { const c = last[k]; c.setAttribute("transform", `translate(${ox + 200 + p * 120},${oy + 180 - k * 30 - p * 40})`); c.setAttribute("opacity", Math.min(+c.getAttribute("opacity"), 1 - p)); }
    yen.setAttribute("y", oy + 180 - (13 - 3 * p) * 30 - 30);
    const q = E.back((ts - 2.8) / 0.5); tag.setAttribute("opacity", E.clamp(q * 2)); tag.setAttribute("transform", `translate(${ox + 330},${oy - 120}) scale(${0.6 + 0.4 * E.clamp(q)})`);
  } };
}

// sneaker: a running shoe on a box, with a falling red arrow and a label (art_label, e.g. "CHINA −32%")
function sneakerArt(svg, ox, oy, label) {
  const g = E.el("g", {}, svg);
  E.el("ellipse", { cx: ox, cy: oy + 230, rx: 320, ry: 32, fill: "#000", opacity: .07 }, g);
  const box = E.el("g", {}, g);
  E.el("rect", { x: ox - 230, y: oy + 90, width: 460, height: 140, rx: 10, fill: "#E9E4DA", stroke: "#1A365D", "stroke-width": 5 }, box);
  E.el("rect", { x: ox - 245, y: oy + 70, width: 490, height: 36, rx: 8, fill: "#D6CFC2", stroke: "#1A365D", "stroke-width": 5 }, box);
  const shoe = E.el("g", {}, g);
  // sole
  E.el("path", { d: `M${ox - 220},${oy + 40} L${ox + 200},${oy + 40} Q${ox + 245},${oy + 40} ${ox + 240},${oy + 10} L${ox - 225},${oy + 10} Z`, fill: "#fff", stroke: "#1C1C1E", "stroke-width": 5, "stroke-linejoin": "round" }, shoe);
  // upper
  E.el("path", { d: `M${ox - 225},${oy + 10} L${ox - 215},${oy - 120} Q${ox - 150},${oy - 140} ${ox - 90},${oy - 110} Q${ox - 40},${oy - 60} ${ox + 60},${oy - 40} Q${ox + 200},${oy - 20} ${ox + 240},${oy + 10} Z`, fill: "#1A365D", stroke: "#1C1C1E", "stroke-width": 5, "stroke-linejoin": "round" }, shoe);
  // swoosh-free side stripe (generic) + laces
  E.el("path", { d: `M${ox - 170},${oy - 10} Q${ox - 20},${oy - 20} ${ox + 150},${oy - 30}`, fill: "none", stroke: "#DE4A28", "stroke-width": 16, "stroke-linecap": "round" }, shoe);
  for (let k = 0; k < 4; k++) E.el("line", { x1: ox - 120 + k * 36, y1: oy - 104 + k * 14, x2: ox - 90 + k * 36, y2: oy - 80 + k * 14, stroke: "#fff", "stroke-width": 7, "stroke-linecap": "round" }, shoe);
  const arrow = E.el("g", {}, g);
  E.el("path", { d: `M0,0 L120,90 L150,60 L180,170 L70,140 L100,115 L-20,25 Z`, fill: "#DE4A28" }, arrow);
  const tag = E.el("g", {}, g);
  const tw = Math.max(200, (label || "").length * 26 + 60);
  E.el("rect", { x: -tw / 2, y: -36, width: tw, height: 72, rx: 36, fill: "#DE4A28" }, tag);
  E.el("text", { x: 0, y: 14, "text-anchor": "middle", "font-size": 40, "font-weight": 900, fill: "#fff", "font-family": "Inter" }, tag).textContent = label || "";
  if (!label) tag.style.display = "none";
  return { update(ts) {
    g.setAttribute("opacity", E.ease(ts / 0.4));
    const s = E.back((ts - 0.2) / 0.6), b = Math.sin(ts * 2.2) * 6 * E.clamp((ts - 0.8) / 0.5);
    shoe.setAttribute("transform", `translate(0,${-40 * (1 - E.clamp(s)) + b - 8}) `);
    shoe.setAttribute("opacity", E.clamp(s * 2));
    const p = E.easeIO((ts - 1.6) / 0.9);
    arrow.setAttribute("opacity", E.clamp(p * 3)); arrow.setAttribute("transform", `translate(${ox + 120 + p * 40},${oy - 300 + p * 60}) scale(${0.6 + 0.4 * p})`);
    const q = E.back((ts - 2.4) / 0.5); tag.setAttribute("opacity", E.clamp(q * 2)); tag.setAttribute("transform", `translate(${ox - 60},${oy - 250}) scale(${0.6 + 0.4 * E.clamp(q)})`);
  } };
}

// ---------------------------------------------------------------- added 2026-12-20 (netflix-worldcup, shunto-2027)
// screen: a TV on a stand showing a football pitch; a ball rolls in, a red play button pops, then a label pill (art_label)
function screenArt(svg, ox, oy, label) {
  const g = E.el("g", {}, svg);
  E.el("ellipse", { cx: ox, cy: oy + 250, rx: 320, ry: 30, fill: "#000", opacity: .07 }, g);
  E.el("rect", { x: ox - 40, y: oy + 150, width: 80, height: 80, fill: "#1A365D" }, g);
  E.el("rect", { x: ox - 140, y: oy + 220, width: 280, height: 22, rx: 8, fill: "#1A365D" }, g);
  E.el("rect", { x: ox - 300, y: oy - 200, width: 600, height: 360, rx: 22, fill: "#1C1C1E" }, g);
  E.el("rect", { x: ox - 276, y: oy - 176, width: 552, height: 312, rx: 8, fill: "#3F8F5A" }, g);
  for (let k = 0; k < 6; k++) E.el("rect", { x: ox - 276 + k * 92, y: oy - 176, width: 46, height: 312, fill: "#fff", opacity: .06 }, g);
  const ln = { fill: "none", stroke: "#fff", "stroke-width": 4, opacity: .85 };
  E.el("rect", Object.assign({ x: ox - 250, y: oy - 152, width: 500, height: 264 }, ln), g);
  E.el("line", Object.assign({ x1: ox, y1: oy - 152, x2: ox, y2: oy + 112 }, ln), g);
  E.el("circle", Object.assign({ cx: ox, cy: oy - 20, r: 48 }, ln), g);
  E.el("rect", Object.assign({ x: ox - 250, y: oy - 75, width: 60, height: 110 }, ln), g);
  E.el("rect", Object.assign({ x: ox + 190, y: oy - 75, width: 60, height: 110 }, ln), g);
  const ball = E.el("g", {}, g);
  E.el("circle", { cx: 0, cy: 0, r: 24, fill: "#fff", stroke: "#1C1C1E", "stroke-width": 4 }, ball);
  E.el("path", { d: "M0,-9 L9,-2 L6,9 L-6,9 L-9,-2 Z", fill: "#1C1C1E" }, ball);
  const play = E.el("g", {}, g);
  E.el("circle", { cx: 0, cy: 0, r: 62, fill: "#DE4A28" }, play);
  E.el("path", { d: "M-18,-30 L32,0 L-18,30 Z", fill: "#fff" }, play);
  const tag = E.el("g", {}, g);
  const tw = Math.max(200, (label || "").length * 26 + 60);
  E.el("rect", { x: -tw / 2, y: -36, width: tw, height: 72, rx: 36, fill: "#1A365D" }, tag);
  E.el("text", { x: 0, y: 14, "text-anchor": "middle", "font-size": 40, "font-weight": 900, fill: "#fff", "font-family": "Inter" }, tag).textContent = label || "";
  if (!label) tag.style.display = "none";
  return { update(ts) {
    g.setAttribute("opacity", E.ease(ts / 0.4));
    const p = E.easeIO((ts - 0.4) / 1.4), x = ox - 220 + p * 340, y = oy + 60 - Math.sin(p * Math.PI) * 90;
    ball.setAttribute("transform", `translate(${x},${y}) rotate(${p * 540})`);
    const q = E.back((ts - 1.9) / 0.5); play.setAttribute("opacity", E.clamp(q * 2)); play.setAttribute("transform", `translate(${ox},${oy - 20}) scale(${0.5 + 0.5 * E.clamp(q)})`);
    const r = E.back((ts - 2.5) / 0.5); tag.setAttribute("opacity", E.clamp(r * 2)); tag.setAttribute("transform", `translate(${ox},${oy - 250}) scale(${0.6 + 0.4 * E.clamp(r)})`);
  } };
}
// payslip: a pay slip slides up, its "BASE PAY" bar grows, a red up-arrow and a label pill (art_label) pop in
function payslipArt(svg, ox, oy, label) {
  const g = E.el("g", {}, svg);
  E.el("ellipse", { cx: ox, cy: oy + 230, rx: 300, ry: 30, fill: "#000", opacity: .07 }, g);
  const slip = E.el("g", {}, g);
  E.el("rect", { x: -210, y: -230, width: 420, height: 440, rx: 16, fill: "#fff", stroke: "#1A365D", "stroke-width": 6 }, slip);
  E.el("rect", { x: -210, y: -230, width: 420, height: 70, rx: 16, fill: "#1A365D" }, slip);
  E.el("text", { x: 0, y: -183, "text-anchor": "middle", "font-size": 34, "font-weight": 900, fill: "#fff", "font-family": "Inter" }, slip).textContent = "PAY SLIP";
  const rows = ["BASE PAY", "OVERTIME", "BONUS"];
  const fills = rows.map((r, k) => {
    E.el("text", { x: -180, y: -110 + k * 100, "font-size": 26, "font-weight": 800, fill: "#606068", "font-family": "Inter" }, slip).textContent = r;
    E.el("rect", { x: -180, y: -92 + k * 100, width: 360, height: 30, rx: 15, fill: "#ECE8E0" }, slip);
    return E.el("rect", { x: -180, y: -92 + k * 100, width: 0, height: 30, rx: 15, fill: k === 0 ? "#DE4A28" : "#1A365D" }, slip);
  });
  const arrow = E.el("g", {}, g);
  E.el("path", { d: "M0,-120 L80,-20 L35,-20 L35,90 L-35,90 L-35,-20 L-80,-20 Z", fill: "#DE4A28" }, arrow);
  const tag = E.el("g", {}, g);
  const tw = Math.max(200, (label || "").length * 26 + 60);
  E.el("rect", { x: -tw / 2, y: -36, width: tw, height: 72, rx: 36, fill: "#1A365D" }, tag);
  E.el("text", { x: 0, y: 14, "text-anchor": "middle", "font-size": 40, "font-weight": 900, fill: "#fff", "font-family": "Inter" }, tag).textContent = label || "";
  if (!label) tag.style.display = "none";
  return { update(ts) {
    g.setAttribute("opacity", E.ease(ts / 0.4));
    const s = E.back((ts - 0.1) / 0.6);
    slip.setAttribute("transform", `translate(${ox - 40},${oy + 60 * (1 - E.clamp(s))})`); slip.setAttribute("opacity", E.clamp(s * 2));
    const base = [0.62, 0.35, 0.5];
    fills.forEach((f, k) => { const p = E.easeIO((ts - 0.7 - k * 0.25) / 0.8), extra = k === 0 ? 0.3 * E.easeIO((ts - 2.0) / 0.8) : 0;
      f.setAttribute("width", 360 * (base[k] * p + extra)); });
    const a = E.back((ts - 2.0) / 0.5); arrow.setAttribute("opacity", E.clamp(a * 2)); arrow.setAttribute("transform", `translate(${ox + 230},${oy - 60}) scale(${0.5 + 0.5 * E.clamp(a)})`);
    const r = E.back((ts - 2.6) / 0.5); tag.setAttribute("opacity", E.clamp(r * 2)); tag.setAttribute("transform", `translate(${ox - 40},${oy - 280}) scale(${0.6 + 0.4 * E.clamp(r)})`);
  } };
}
// share: a grid of n people (default 100); the first k light up in red, the rest stay grey. Count shows "k of n".
// v: {title, title_jp, n, k, unit, label, sub, at:[beat to start]}
SCENES.share = (root, v) => {
  const svg = stageSvg(root);
  const head = header(root, v);
  const N = v.n || 100, K = v.k || 0, cols = 20, x0 = 760, y0 = 290, dx = 52, dy = 92;
  const icons = [];
  for (let i = 0; i < N; i++) {
    const r = Math.floor(i / cols), c = i % cols, g = E.el("g", { transform: `translate(${x0 + c * dx},${y0 + r * dy})` }, svg);
    const a = E.el("circle", { cx: 0, cy: -4, r: 12, fill: "#C8CCD4" }, g), b2 = E.el("rect", { x: -16, y: 12, width: 32, height: 30, rx: 13, fill: "#DADDE3" }, g);
    icons.push({ g, a, b2 });
  }
  const left = div(root, "left:150px;top:330px;width:520px;text-align:center", `<div class="cnt" style="font:900 130px Inter;color:#DE4A28;line-height:1"></div><div style="font:800 34px Inter;color:#1A365D;margin-top:10px">${v.label || ""}</div><div class="jpS" style="font-size:28px;margin-top:8px">${v.sub || ""}</div>`);
  const cnt = left.querySelector(".cnt");
  return { update(ts, { cues }) {
    if (head) head.style.opacity = E.ease(ts / 0.4);
    const t0 = showAt(v, 0, cues, Math.min(1, cues.length - 1)), lit = E.clamp((ts - t0 - 0.2) / 1.8) * K;
    icons.forEach((ic, i) => { ic.g.setAttribute("opacity", E.ease((ts - 0.2 - i * 0.006) / 0.3)); const on = i < lit;
      ic.a.setAttribute("fill", on ? "#DE4A28" : "#C8CCD4"); ic.b2.setAttribute("fill", on ? "#F08A6E" : "#DADDE3"); });
    left.style.opacity = ts > t0 ? 1 : 0;
    cnt.textContent = `${Math.round(lit)}${v.unit || ""}`;
  } };
};

// meter: one long bar = a whole (e.g. a pledge); colored segments fill in on their beats, the rest stays grey.
// v: {title, title_jp, total, total_label, items[{label, jp, value, display, color}], at[], count_at, count, count_sub, note}
SCENES.meter = (root, v) => {
  const svg = stageSvg(root);
  const head = header(root, v);
  const X0 = 260, W = 1400, Y = 330, H = 110, T = v.total || 100;
  E.el("rect", { x: X0, y: Y, width: W, height: H, rx: 18, fill: "#E4E0D8" }, svg);
  const tot = div(root, `left:${X0 + W - 400}px;width:400px;top:${Y - 62}px;text-align:right;font:800 34px Inter;color:#606068`, v.total_label || "");
  let acc = 0;
  const segs = v.items.map((it, i) => {
    const col = C[it.color] || it.color || C.navy, x = X0 + W * acc / T, w = W * it.value / T; acc += it.value;
    const r = E.el("rect", { x, y: Y, height: H, width: 0, fill: col }, svg);
    const row = div(root, `left:${X0}px;top:${Y + H + 50 + i * 74}px;width:860px;display:flex;align-items:center;gap:18px;font:800 34px Inter`,
      `<span style="width:30px;height:30px;border-radius:8px;background:${col};flex:none"></span><span>${it.label}</span><span class="jpS" style="font-size:26px">${it.jp || ""}</span><span style="margin-left:auto;color:${col};font-weight:900">${it.display || ""}</span>`);
    return { r, w, row };
  });
  const cnt = v.count ? div(root, `left:1200px;width:460px;top:${Y + H + 50}px;text-align:center`, `<div style="font:900 130px Inter;color:#DE4A28;line-height:1">${v.count}</div><div class="jpS" style="font-size:28px;margin-top:10px">${v.count_sub || ""}</div>`) : null;
  const note = v.note ? div(root, "left:0;right:0;top:840px;text-align:center", v.note, "src") : null;
  return { update(ts, { cues }) {
    if (head) head.style.opacity = E.ease(ts / 0.4);
    tot.style.opacity = E.ease((ts - 0.3) / 0.4);
    segs.forEach((s, i) => { const t = showAt(v, i, cues, Math.min(i, cues.length - 1)), p = E.easeIO((ts - t - 0.1) / 0.8);
      s.r.setAttribute("width", Math.max(0, s.w * p)); s.row.style.opacity = E.ease((ts - t) / 0.4); });
    if (cnt) { const t = cues[Math.min(v.count_at !== undefined ? v.count_at : segs.length, cues.length - 1)]; pop(cnt, (ts - t - 0.1) / 0.45); }
    if (note) note.style.opacity = E.ease((ts - 1.5) / 0.5);
  } };
};

// ---------------------------------------------------------------- added 2026-12-22 (coal-comeback): coalArt
// coalArt: a coal power plant (chimney with smoke) beside a growing coal pile; an LNG tank on the left gets a red "LNG ↑" price tag.
function coalArt(svg, ox, oy) {
  const g = E.el("g", {}, svg);
  E.el("ellipse", { cx: ox, cy: oy + 190, rx: 400, ry: 40, fill: "#000", opacity: .07 }, g);
  // LNG tank (left)
  const tank = E.el("g", {}, g);
  E.el("rect", { x: ox - 345, y: oy + 60, width: 16, height: 120, fill: "#96A0B2" }, tank);
  E.el("rect", { x: ox - 211, y: oy + 60, width: 16, height: 120, fill: "#96A0B2" }, tank);
  E.el("circle", { cx: ox - 270, cy: oy + 40, r: 95, fill: "#E8EBF0", stroke: "#1A365D", "stroke-width": 7 }, tank);
  E.el("text", { x: ox - 270, y: oy + 54, "text-anchor": "middle", "font-size": 40, "font-weight": 900, fill: "#1A365D", "font-family": "Inter" }, tank).textContent = "LNG";
  const tag = E.el("g", { opacity: 0 }, g);
  E.el("rect", { x: -78, y: -32, width: 156, height: 64, rx: 32, fill: "#DE4A28" }, tag);
  E.el("text", { x: 0, y: 14, "text-anchor": "middle", "font-size": 36, "font-weight": 900, fill: "#fff", "font-family": "Inter" }, tag).textContent = "PRICE ↑";
  // power plant (right)
  const f = E.el("g", {}, g);
  E.el("rect", { x: ox + 20, y: oy - 20, width: 330, height: 200, fill: "#D6DAE2", stroke: "#1A365D", "stroke-width": 7 }, f);
  E.el("rect", { x: ox + 250, y: oy - 300, width: 56, height: 280, fill: "#BAC2D0", stroke: "#1A365D", "stroke-width": 7 }, f);
  E.el("rect", { x: ox + 250, y: oy - 260, width: 56, height: 22, fill: "#DE4A28" }, f);
  E.el("rect", { x: ox + 250, y: oy - 200, width: 56, height: 22, fill: "#DE4A28" }, f);
  const wins = [];
  for (let k = 0; k < 3; k++) wins.push(E.el("rect", { x: ox + 50 + k * 64, y: oy + 30, width: 44, height: 44, rx: 6, fill: "#7C8496" }, f));
  // lightning bolt sign
  const bolt = E.el("polygon", { points: `${ox + 120},${oy + 95} ${ox + 92},${oy + 150} ${ox + 116},${oy + 150} ${ox + 100},${oy + 190} ${ox + 150},${oy + 128} ${ox + 124},${oy + 128} ${ox + 140},${oy + 95}`, fill: "#FFAA3C", stroke: "#1A365D", "stroke-width": 4, "stroke-linejoin": "round" }, f);
  const puffs = [];
  for (let k = 0; k < 4; k++) puffs.push({ c: E.el("circle", { cx: ox + 278, cy: oy - 320, r: 22, fill: "#9AA0AA" }, g), k });
  // coal pile (front, between tank and plant): lumps appear one by one
  const lumps = [];
  const rows = [7, 6, 5, 4, 3, 2];
  let idx = 0;
  rows.forEach((n, r) => { for (let c = 0; c < n; c++) {
    const x = ox - 120 + (c - (n - 1) / 2) * 44 + (hash(idx) - .5) * 8, y = oy + 160 - r * 34;
    const pts = [0, 1, 2, 3, 4, 5].map(k => { const a = k / 6 * Math.PI * 2, rr = 24 + hash(idx * 7 + k) * 8; return [x + Math.cos(a) * rr, y + Math.sin(a) * rr * .8]; });
    lumps.push(E.el("polygon", { points: P(pts), fill: hash(idx * 3) > .5 ? "#2A2A2E" : "#3C3C42", stroke: "#1C1C1E", "stroke-width": 3, opacity: 0 }, g)); idx++; } });
  const lab = E.el("text", { x: ox - 120, y: oy - 70, "text-anchor": "middle", "font-size": 40, "font-weight": 900, fill: "#1C1C1E", "font-family": "Inter", opacity: 0 }, g);
  lab.textContent = "COAL";
  return { update(ts) {
    g.setAttribute("opacity", E.ease(ts / 0.5));
    lumps.forEach((l, k) => l.setAttribute("opacity", E.ease((ts - 0.5 - k * 0.07) / 0.25)));
    lab.setAttribute("opacity", E.ease((ts - 2.4) / 0.4));
    const t = E.back((ts - 1.2) / 0.5); tag.setAttribute("opacity", E.clamp(t * 2)); tag.setAttribute("transform", `translate(${ox - 270},${oy - 105}) scale(${0.6 + 0.4 * E.clamp(t)})`);
    const p = E.easeIO((ts - 1.0) / 2.0);
    wins.forEach((w, k) => w.setAttribute("fill", p > (k + 1) / 4 ? "#FFAA3C" : "#7C8496"));
    bolt.setAttribute("opacity", 0.4 + 0.6 * p);
    puffs.forEach(q => { const u = ((ts * 0.45 + q.k / 4) % 1); q.c.setAttribute("cy", oy - 320 - u * 140); q.c.setAttribute("cx", ox + 278 + u * 60); q.c.setAttribute("r", 18 + u * 26); q.c.setAttribute("opacity", (1 - u) * 0.75 * E.ease((ts - 0.3) / 0.5)); });
  } };
}

// tariffCarArt: a car on a dock behind a customs gate; the tariff tag drops from `from` to `to` at beat `at` (added for eu-india-deal)
function tariffCarArt(svg, ox, oy, from = "110%", to = "10%", at = 3) {
  const g = E.el("g", { opacity: 0 }, svg);
  E.el("ellipse", { cx: ox, cy: oy + 170, rx: 380, ry: 38, fill: "#000", opacity: .07 }, g);
  E.el("rect", { x: ox - 380, y: oy + 120, width: 760, height: 26, rx: 6, fill: "#D6DAE2", stroke: "#1A365D", "stroke-width": 5 }, g);   // dock
  const car = E.el("g", {}, g);
  E.el("path", { d: "M-230,40 L-230,-10 Q-225,-40 -190,-48 L-120,-60 L-60,-120 Q-40,-135 0,-135 L90,-135 Q125,-135 145,-110 L190,-60 L215,-50 Q235,-42 235,-10 L235,40 Z", fill: "#1A365D" }, car);
  E.el("path", { d: "M-95,-62 L-45,-112 L20,-112 L20,-62 Z", fill: "#DCE6F2" }, car);
  E.el("path", { d: "M40,-62 L40,-112 L95,-112 Q115,-112 128,-96 L156,-62 Z", fill: "#DCE6F2" }, car);
  E.el("rect", { x: 205, y: -30, width: 30, height: 16, rx: 4, fill: "#FFD27A" }, car);
  [-130, 140].forEach(x => { E.el("circle", { cx: x, cy: 45, r: 50, fill: "#202024" }, car); E.el("circle", { cx: x, cy: 45, r: 20, fill: "#C9CDD6" }, car); });
  // customs gate (right)
  E.el("rect", { x: ox + 300, y: oy - 210, width: 26, height: 330, fill: "#BAC2D0", stroke: "#1A365D", "stroke-width": 5 }, g);
  const bar = E.el("rect", { x: -290, y: -12, width: 290, height: 24, rx: 8, fill: "#DE4A28", stroke: "#1A365D", "stroke-width": 4 }, g);
  // tariff tag hanging above the car
  const tag = E.el("g", {}, g);
  E.el("line", { x1: 0, y1: -70, x2: 0, y2: -10, stroke: "#1A365D", "stroke-width": 4 }, tag);
  const box = E.el("rect", { x: -120, y: -150, width: 240, height: 90, rx: 18, fill: "#DE4A28" }, tag);
  E.el("text", { x: 0, y: -170, "text-anchor": "middle", "font-size": 30, "font-weight": 800, fill: "#1A365D", "font-family": "Inter", "letter-spacing": "3" }, tag).textContent = "TARIFF";
  const txt = E.el("text", { x: 0, y: -88, "text-anchor": "middle", "font-size": 60, "font-weight": 900, fill: "#fff", "font-family": "Inter" }, tag);
  return { update(ts, cues) {
    const c = i => (cues && cues.length) ? cues[Math.min(i, cues.length - 1)] : i * 3;
    g.setAttribute("opacity", E.ease(ts / 0.5));
    const t1 = c(at), drop = E.easeIO((ts - t1) / 0.8);
    const drive = E.easeIO((ts - t1 - 0.6) / 1.6);
    car.setAttribute("transform", `translate(${ox - 120 + drive * 90},${oy + 72})`);
    bar.setAttribute("transform", `translate(${ox + 313},${oy - 95}) rotate(${75 * drive})`);
    tag.setAttribute("transform", `translate(${ox - 110 + drive * 90},${oy - 40}) scale(${1 - 0.06 * Math.sin(Math.PI * drop)})`);
    txt.textContent = drop > 0.5 ? to : from;
    box.setAttribute("fill", drop > 0.5 ? "#2E9E6B" : "#DE4A28");
  } };
}

// merge: two company buildings slide together and join under one "DEAL" tag (art_at = beat index of the merge)
function mergeArt(svg, ox, oy, at = 3) {
  const g = E.el("g", { opacity: 0 }, svg);
  E.el("ellipse", { cx: ox, cy: oy + 200, rx: 400, ry: 40, fill: "#000", opacity: .07 }, g);
  E.el("rect", { x: ox - 400, y: oy + 170, width: 800, height: 22, rx: 6, fill: "#D6DAE2", stroke: "#1A365D", "stroke-width": 5 }, g);
  function tower(w, h, fill, accent, label) {
    const t = E.el("g", {}, g);
    E.el("rect", { x: -w / 2, y: -h, width: w, height: h, fill, stroke: "#1A365D", "stroke-width": 7 }, t);
    E.el("rect", { x: -w / 2, y: -h, width: w, height: 30, fill: accent }, t);
    for (let r = 0; r < Math.floor((h - 80) / 70); r++) for (let k = 0; k < 2; k++)
      E.el("rect", { x: -w / 2 + 26 + k * (w / 2 - 6), y: -h + 60 + r * 70, width: w / 2 - 46, height: 40, rx: 5, fill: "#DCE6F2", stroke: "#1A365D", "stroke-width": 3 }, t);
    E.el("text", { x: 0, y: -h - 22, "text-anchor": "middle", "font-size": 52, "font-weight": 900, fill: "#1A365D", "font-family": "Inter" }, t).textContent = label;
    t.lab = t.lastChild;
    return t;
  }
  const A = tower(200, 400, "#E8EBF0", "#1A365D", "A");
  const B = tower(170, 300, "#F3E3DE", "#DE4A28", "B");
  const plus = E.el("text", { x: ox, y: oy, "text-anchor": "middle", "font-size": 110, "font-weight": 900, fill: "#DE4A28", "font-family": "Inter" }, g);
  plus.textContent = "+";
  const tag = E.el("g", { opacity: 0 }, g);
  E.el("rect", { x: -130, y: -45, width: 260, height: 90, rx: 45, fill: "#DE4A28" }, tag);
  E.el("text", { x: 0, y: 20, "text-anchor": "middle", "font-size": 54, "font-weight": 900, fill: "#fff", "font-family": "Inter", "letter-spacing": "4" }, tag).textContent = "DEAL";
  return { update(ts, cues) {
    const c = i => (cues && cues.length) ? cues[Math.min(i, cues.length - 1)] : i * 3;
    g.setAttribute("opacity", E.ease(ts / 0.5));
    const m = E.easeIO((ts - c(at)) / 1.2);
    A.setAttribute("transform", `translate(${ox - 230 + 130 * m},${oy + 170})`);
    B.setAttribute("transform", `translate(${ox + 230 - 145 * m},${oy + 170})`);
    plus.setAttribute("opacity", 1 - m);
    A.lab.setAttribute("opacity", 1 - m); B.lab.setAttribute("opacity", 1 - m);
    const tp = (ts - c(at) - 1.1) / 0.5;
    tag.setAttribute("opacity", tp > 0 ? E.clamp(tp * 3) : 0);
    tag.setAttribute("transform", `translate(${ox - 10},${oy - 360}) scale(${0.7 + 0.3 * E.back(E.clamp(tp))})`);
  } };
}

// pricecar: a car with a swinging price tag whose number climbs from art_from to art_to (in $k) at beat art_at
function priceCarArt(svg, ox, oy, from = 37, to = 51, at = 1) {
  const g = E.el("g", { opacity: 0 }, svg);
  E.el("ellipse", { cx: ox, cy: oy + 150, rx: 360, ry: 40, fill: "#000", opacity: .07 }, g);
  const car = E.el("g", { transform: `translate(${ox},${oy + 60})` }, g);
  E.el("path", { d: "M-230,40 L-230,-10 Q-225,-40 -190,-48 L-120,-60 L-60,-120 Q-40,-135 0,-135 L90,-135 Q125,-135 145,-110 L190,-60 L215,-50 Q235,-42 235,-10 L235,40 Z", fill: "#1A365D" }, car);
  E.el("path", { d: "M-95,-62 L-45,-112 L20,-112 L20,-62 Z", fill: "#DCE6F2" }, car);
  E.el("path", { d: "M40,-62 L40,-112 L95,-112 Q115,-112 128,-96 L156,-62 Z", fill: "#DCE6F2" }, car);
  E.el("rect", { x: 205, y: -30, width: 30, height: 16, rx: 4, fill: "#FFD27A" }, car);
  [-130, 140].forEach(x => { E.el("circle", { cx: x, cy: 45, r: 50, fill: "#202024" }, car); E.el("circle", { cx: x, cy: 45, r: 20, fill: "#C9CDD6" }, car); });
  const tag = E.el("g", {}, g);
  E.el("line", { x1: 0, y1: 0, x2: 0, y2: 70, stroke: "#1A365D", "stroke-width": 4 }, tag);
  E.el("path", { d: "M-150,70 L120,70 L170,130 L120,190 L-150,190 Z", fill: "#DE4A28", stroke: "#1A365D", "stroke-width": 5 }, tag);
  E.el("circle", { cx: 128, cy: 130, r: 12, fill: "#F7F5F0", stroke: "#1A365D", "stroke-width": 4 }, tag);
  const txt = E.el("text", { x: -20, y: 152, "text-anchor": "middle", "font-size": 66, "font-weight": 900, fill: "#fff", "font-family": "Inter" }, tag);
  return { update(ts, cues) {
    const c = i => (cues && cues.length) ? cues[Math.min(i, cues.length - 1)] : i * 3;
    g.setAttribute("opacity", E.ease(ts / 0.5));
    const p = E.easeIO((ts - c(at)) / 1.4);
    txt.textContent = "$" + Math.round(from + (to - from) * p) + "k";
    const sw = Math.sin(ts * 2.2) * 4 * (1 - 0.5 * p);
    tag.setAttribute("transform", `translate(${ox - 40},${oy - 300}) rotate(${sw}) scale(${1 + 0.12 * Math.sin(Math.PI * p)})`);
  } };
}

// loan: a loan contract whose repayment bar fills year by year to 7 years (art_at = beat index when it starts filling)
function loanArt(svg, ox, oy, at = 1) {
  const g = E.el("g", { opacity: 0 }, svg);
  E.el("ellipse", { cx: ox, cy: oy + 250, rx: 360, ry: 34, fill: "#000", opacity: .07 }, g);
  E.el("rect", { x: ox - 300, y: oy - 260, width: 600, height: 500, rx: 20, fill: "#fff", stroke: "#1A365D", "stroke-width": 6 }, g);
  E.el("rect", { x: ox - 300, y: oy - 260, width: 600, height: 80, rx: 20, fill: "#1A365D" }, g);
  E.el("rect", { x: ox - 300, y: oy - 200, width: 600, height: 20, fill: "#1A365D" }, g);
  E.el("text", { x: ox, y: oy - 205, "text-anchor": "middle", "font-size": 40, "font-weight": 900, fill: "#fff", "font-family": "Inter", "letter-spacing": "4" }, g).textContent = "CAR LOAN";
  [0, 1, 2].forEach(k => E.el("rect", { x: ox - 240, y: oy - 140 + k * 46, width: k === 2 ? 300 : 480, height: 18, rx: 9, fill: "#E1E4EA" }, g));
  const blocks = [];
  for (let k = 0; k < 7; k++) {
    const x = ox - 245 + k * 70;
    blocks.push(E.el("rect", { x, y: oy + 40, width: 60, height: 80, rx: 10, fill: "#E1E4EA", stroke: "#1A365D", "stroke-width": 3 }, g));
    E.el("text", { x: x + 30, y: oy + 150, "text-anchor": "middle", "font-size": 24, "font-weight": 800, fill: "#606068", "font-family": "Inter" }, g).textContent = k + 1;
  }
  const yrs = E.el("text", { x: ox, y: oy + 210, "text-anchor": "middle", "font-size": 44, "font-weight": 900, fill: "#DE4A28", "font-family": "Inter" }, g);
  return { update(ts, cues) {
    const c = i => (cues && cues.length) ? cues[Math.min(i, cues.length - 1)] : i * 3;
    g.setAttribute("opacity", E.ease(ts / 0.5));
    const p = E.clamp((ts - c(at)) / 2.1) * 7;
    blocks.forEach((b, k) => b.setAttribute("fill", k < p ? (k >= 5 ? "#DE4A28" : "#FFD27A") : "#E1E4EA"));
    yrs.textContent = p > 0 ? `${Math.min(7, Math.ceil(p))} years` : "";
  } };
}

// robotarm: a factory robot arm that keeps moving boxes from a stand onto a pallet
function robotArmArt(svg, ox, oy) {
  const g = E.el("g", { opacity: 0 }, svg);
  E.el("ellipse", { cx: ox, cy: oy + 190, rx: 380, ry: 36, fill: "#000", opacity: .07 }, g);
  const box = (x, y, p) => { const b = E.el("g", { transform: `translate(${x},${y})` }, p);
    E.el("rect", { x: -45, y: 0, width: 90, height: 80, rx: 8, fill: "#FFD27A", stroke: "#1A365D", "stroke-width": 5 }, b);
    E.el("rect", { x: -10, y: 0, width: 20, height: 34, fill: "#E88A3C" }, b); return b; };
  [-250, 250].forEach(dx => E.el("rect", { x: ox + dx - 90, y: oy + 140, width: 180, height: 44, rx: 8, fill: "#C9CDD6", stroke: "#1A365D", "stroke-width": 5 }, g));
  const src = box(ox - 250, oy + 60, g), dst = box(ox + 250, oy + 60, g), held = box(0, 0, g);
  E.el("path", { d: `M${ox - 90},${oy + 184} L${ox - 60},${oy + 90} L${ox + 60},${oy + 90} L${ox + 90},${oy + 184} Z`, fill: "#1A365D" }, g);
  const seg = (w, col) => E.el("line", { stroke: col, "stroke-width": w, "stroke-linecap": "round" }, g);
  const o1 = seg(66, "#1A365D"), u1 = seg(54, "#DE4A28"), o2 = seg(52, "#1A365D"), u2 = seg(40, "#DE4A28");
  const joints = [40, 32, 22].map(r => E.el("circle", { r, fill: "#fff", stroke: "#1A365D", "stroke-width": 7 }, g));
  const grip = E.el("path", { d: "M-40,46 L-40,22 L40,22 L40,46 M0,0 L0,22", fill: "none", stroke: "#1A365D", "stroke-width": 11, "stroke-linecap": "round", "stroke-linejoin": "round" }, g);
  const set = (l, a, b) => { l.setAttribute("x1", a[0]); l.setAttribute("y1", a[1]); l.setAttribute("x2", b[0]); l.setAttribute("y2", b[1]); };
  const S = [ox, oy + 60], L1 = 240, L2 = 230;
  // hand path over one cycle: [phase, x, y]; it picks at 0.15 and drops at 0.55
  const K = [[0, -250, -90], [.15, -250, 18], [.28, -190, -150], [.42, 190, -150], [.55, 250, 18], [.68, 190, -150], [1, -250, -90]];
  return { update(ts) {
    g.setAttribute("opacity", E.ease(ts / 0.5));
    const q = (ts / 4) % 1;
    let i = 0; while (i < K.length - 2 && q > K[i + 1][0]) i++;
    const p = E.easeIO((q - K[i][0]) / (K[i + 1][0] - K[i][0]));
    const H = [ox + E.lerp(K[i][1], K[i + 1][1], p), oy + E.lerp(K[i][2], K[i + 1][2], p)];
    const dx = H[0] - S[0], dy = H[1] - S[1], d = Math.min(L1 + L2 - 1, Math.hypot(dx, dy));
    const a = Math.atan2(dy, dx), k = Math.acos((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d));
    const e1 = [S[0] + L1 * Math.cos(a - k), S[1] + L1 * Math.sin(a - k)], e2 = [S[0] + L1 * Math.cos(a + k), S[1] + L1 * Math.sin(a + k)];
    const J = e1[1] < e2[1] ? e1 : e2;                 // elbow always up
    set(o1, S, J); set(u1, S, J); set(o2, J, H); set(u2, J, H);
    [S, J, H].forEach((c, n) => { joints[n].setAttribute("cx", c[0]); joints[n].setAttribute("cy", c[1]); });
    grip.setAttribute("transform", `translate(${H[0]},${H[1]})`);
    const carry = q > .15 && q < .55;
    held.setAttribute("opacity", carry ? 1 : 0); held.setAttribute("transform", `translate(${H[0]},${H[1] + 42})`);
    src.setAttribute("opacity", q <= .15 ? 1 : E.ease((q - .6) / .15));
    dst.setAttribute("opacity", q >= .55 ? 1 - E.ease((q - .88) / .1) : 0);
  } };
}

// humanoid: a human-shaped robot that waves; its eyes blink
function humanoidArt(svg, ox, oy) {
  const g = E.el("g", { opacity: 0 }, svg), N = "#1A365D", W = "#fff";
  E.el("ellipse", { cx: ox, cy: oy + 262, rx: 230, ry: 28, fill: "#000", opacity: .07 }, g);
  const r = (x, y, w, h, rx, fill, p = g) => E.el("rect", { x: ox + x, y: oy + y, width: w, height: h, rx, fill, stroke: N, "stroke-width": 6 }, p);
  [-72, 16].forEach(x => { r(x, 90, 56, 130, 22, "#DCE6F2"); r(x - 10, 206, 76, 46, 18, N); });
  const arm = side => { const a = E.el("g", {}, g); r(side < 0 ? -158 : 106, -100, 52, 116, 24, "#DCE6F2", a);
    const f = E.el("g", {}, a); r(side < 0 ? -154 : 110, 0, 44, 110, 20, W, f); E.el("circle", { cx: ox + side * 132, cy: oy + 122, r: 26, fill: N }, f); return { a, f }; };
  arm(-1); const R = arm(1);
  r(-110, -120, 220, 230, 44, W); r(-60, -70, 120, 76, 16, "#DCE6F2");
  E.el("text", { x: ox, y: oy - 16, "text-anchor": "middle", "font-size": 46, "font-weight": 900, fill: "#DE4A28", "font-family": "Inter" }, g).textContent = "AI";
  r(-24, -150, 48, 36, 8, "#C9CDD6");
  const head = E.el("g", {}, g); r(-88, -300, 176, 156, 56, W, head); r(-66, -262, 132, 74, 32, N, head);
  const eyes = [-30, 30].map(x => E.el("ellipse", { cx: ox + x, cy: oy - 225, rx: 11, ry: 14, fill: "#FFD27A" }, head));
  return { update(ts) {
    g.setAttribute("opacity", E.ease(ts / 0.5));
    R.a.setAttribute("transform", `rotate(${-62 * E.easeIO((ts - .6) / .8)},${ox + 132},${oy - 84})`);
    R.f.setAttribute("transform", `rotate(${E.easeIO((ts - .6) / .8) * (-72 + 16 * Math.sin(ts * 4))},${ox + 132},${oy + 8})`);
    head.setAttribute("transform", `rotate(${3 * Math.sin(ts * 1.6)},${ox},${oy - 140})`);
    const b = ts % 3.2 > 3.05 ? 2 : 14; eyes.forEach(e => e.setAttribute("ry", b));
  } };
}
