// Deterministic player: seek(t) draws the exact frame for time t from timeline.json.
let TL, VIEWS = {}, VO = [], STAGE;
const $ = (h, p) => { const d = document.createElement("div"); d.innerHTML = h.trim(); const n = d.firstChild; (p || STAGE).appendChild(n); return n; };
const cl = x => Math.max(0, Math.min(1, x)), out = p => 1 - Math.pow(1 - cl(p), 3), back = p => { p = cl(p); return 1 + 2.4 * Math.pow(p - 1, 3) + 1.4 * Math.pow(p - 1, 2); };
const FOUR = ["grace", "ben", "emma", "haru"];
const voiceAt = t => VO.find(v => t >= v.start && t < v.end);
const ampOf = (v, t) => { if (!v) return 0; const f = (t - v.start) * TL.fps, i = Math.floor(f), e = v.env; return ((e[i - 1] || 0) + 2 * (e[i] || 0) + (e[i + 1] || 0)) / 4; };
const put = (n, h) => { if (n._h !== h) { n.innerHTML = h; n._h = h; } };

function tile(parent, who, x, y, w, h, vb, small) {
  const c = TL.cast[who];
  const n = $(`<div class="tile ${small ? "small" : ""}" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px"><svg viewBox="${vb}" preserveAspectRatio="xMidYMid slice"></svg>${who === "host" ? "" : `<div class="name">${c.name}<i>${c.role}</i></div>`}</div>`, parent);
  return { who, n, draw: person(who, n.querySelector("svg")) };
}
function act(tl, t, v, mood) {
  const on = v && v.who === tl.who;
  tl.n.classList.toggle("on", !!on && tl.who !== "host");
  const since = v ? t - v.start : 9, nod = !on && v && since > .7 && since < 1.5 ? Math.sin((since - .7) / .8 * Math.PI) : 0;
  tl.draw(t, { amp: on ? ampOf(v, t) : 0, talk: on ? cl((t - v.start) * 5) : 0, nod: tl.who.length % 2 ? nod : nod * .4, mood: on ? mood || "smile" : "neutral", look: 0 });
}
function gallery(p, small) {
  const W = 880, H = 428; return FOUR.map((w, i) => tile(p, w, 68 + (i % 2) * (W + 24), 30 + (i >> 1) * (H + 22), W, H, "150 40 940 560"));
}
// words of a line; mode: "strong" | "all"; v = voice clip for the running highlight
function wordsHTML(line, mode, v, t) {
  let now = -1;
  if (v && v.words) v.words.forEach(([a], i) => { if (t - v.start >= a) now = i; });
  if (v && t > v.end + .1) now = -1;
  return line.words.map((w, i) => `<span class="w ${w.s ? "s" : ""} ${mode === "strong" && !w.s ? "dot" : ""} ${i === now && !(mode === "strong" && !w.s) ? "now" : ""}">${w.t}</span>`).join("");
}
function fit(box, max) { const d = box.firstElementChild; d.style.transform = ""; const w = d.scrollWidth; d.style.transform = w > max ? `scale(${max / w})` : ""; }
// one subtitle line, never two
function shrink(n) { if (n._f === n._h) return; n._f = n._h; n.style.whiteSpace = "nowrap"; n.style.fontSize = ""; const r = document.createRange(); r.selectNodeContents(n); const w = r.getBoundingClientRect().width; if (w > 1780) n.style.fontSize = Math.floor(parseFloat(getComputedStyle(n).fontSize) * 1780 / w) + "px"; }
function wave(n, v, t, col) {
  if (!n._b) { n._b = Array.from({ length: 41 }, () => n.appendChild(document.createElement("i"))); }
  const a = ampOf(v, t);
  n._b.forEach((b, i) => { const e = v ? v.env[Math.max(0, Math.floor((t - v.start) * TL.fps) - Math.abs(i - 20))] || 0 : 0; b.style.height = 13 + e * 104 * (1 - Math.abs(i - 20) / 27) + "px"; b.style.background = v ? col || "var(--red)" : "#D8D0C1"; });
}

const MAKE = {
  meet(p) { // cold open and the full meeting
    const g = gallery(p), sub = $(`<div class="sub" style="top:926px"><div class="e"></div><div class="j"></div></div>`, p), wv = $(`<div class="wave" style="top:925px"></div>`, p);
    const ti = $(`<div style="position:absolute;left:0;right:0;top:922px;height:124px;display:flex;align-items:center;justify-content:center;font-size:60px;font-weight:800"></div>`, p);
    return (t, e) => {
      const v = voiceAt(t), L = v && TL.lines[v.line]; g.forEach(x => act(x, t, v, L && L.mood));
      const cold = e.type === "cold";
      put(ti, cold ? `<span>この会議、<span style="color:var(--red)">何割</span>聞き取れますか?</span>` : "");
      wv.style.display = !cold && !e.subs ? "flex" : "none"; if (!cold) wave(wv, v, t);
      let cur = null; if (e.subs) for (const b of e.beats) if (t >= b.start - .12) cur = b;
      sub.style.display = cur ? "block" : "none";
      if (cur) { const l = TL.lines[cur.line]; put(sub.children[0], l.words.map(w => w.s ? `<span style="color:var(--red)">${w.t}</span>` : `<span style="color:#77726A;font-weight:600">${w.t}</span>`).join(" ")); put(sub.children[1], l.jp); shrink(sub.children[0]); }
    };
  },
  intro(p) {
    const h = tile(p, "host", 60, 60, 780, 760, "250 20 740 680"), bx = $(`<div style="position:absolute;left:890px;top:60px;width:970px;height:760px"></div>`, p), sub = $(`<div class="sub" style="top:862px"><div class="e"></div><div class="j" style="font-size:44px;color:var(--ink)"></div></div>`, p);
    const demo = TL.lines[17];
    return (t, e) => {
      let b = e.beats[0]; for (const x of e.beats) if (t >= x.start - .1) b = x;
      const v = voiceAt(t); act(h, t, v && v.who === "host" ? v : null, "smile");
      const first = e.beats.find(x => x.show === b.show).start, q = back((t - first + .1) / .5);
      let html = "";
      if (b.show === "ask") html = `<div style="padding-top:150px;transform:scale(${.9 + .1 * q});opacity:${cl(q)}"><div style="font-size:58px;font-weight:700">聞き取れないのは、</div><div style="font-size:104px;font-weight:900;line-height:1.35">耳のせい<br>では<span style="color:var(--red)">ない</span></div></div>`;
      else if (b.show.startsWith("demo")) {
        const S = b.show === "demo_strong", k = S ? out((t - first) / .7) : 0; let now = -1;
        if (v && v.demo) v.words.forEach(([a], i) => { if (t - v.start >= a) now = i; });
        const base = "font-weight:800;line-height:1.3;display:inline-block;margin-right:20px;";
        html = `<div style="background:#fff;border-radius:30px;height:760px;padding:60px 56px;box-shadow:0 10px 30px rgba(60,45,20,.1)"><div style="font-size:32px;font-weight:700;color:var(--mute);margin-bottom:26px">${S ? "実際の聞こえ方" : "教科書の英語"}</div><div style="height:450px;margin-bottom:34px;display:flex;flex-wrap:wrap;align-items:baseline;align-content:center">${demo.words.map((w, i) => `<span style="${base}font-size:${w.s ? 78 + 22 * k : 78 - 36 * k}px;color:${S ? (w.s ? "var(--red)" : "#A39C90") : "var(--ink)"};${i === now ? "background:linear-gradient(transparent 62%,var(--yellow) 62%)" : ""}">${w.t}</span>`).join("")}</div><div style="font-size:36px;font-weight:700;opacity:${k}"><span style="color:var(--red)">強い語</span>は、<span style="color:#8A857C">弱い語</span>の約${TL.ratio}倍の長さ<span style="font-size:23px;color:var(--mute);font-weight:500;margin-left:14px">この動画の音声36文で計測</span></div></div>`;
      } else {
        const st = [["1", "字幕なし", "まず耳だけで"], ["2", "強い音だけ", "赤い単語を拾う"], ["3", "ゆっくり", "つぶれた音を確認"], ["4", "もう一度", "声に出してまねる"]];
        html = `<div style="padding-top:20px">` + st.map((s, i) => { const a = back((t - first - .3 - i * .75) / .5); return `<div style="display:flex;align-items:center;gap:34px;background:#fff;border-radius:26px;padding:26px 36px;margin-bottom:24px;opacity:${cl(a)};transform:translateX(${(1 - a) * 80}px);box-shadow:0 8px 22px rgba(60,45,20,.08)"><span style="width:92px;height:92px;border-radius:50%;background:${i === 1 ? "var(--red)" : "var(--navy)"};color:#fff;font-size:52px;font-weight:900;display:flex;align-items:center;justify-content:center">${s[0]}</span><span style="font-size:56px;font-weight:900">${s[1]}</span><span style="font-size:34px;color:#6B665D;font-weight:600">${s[2]}</span></div>`; }).join("") + `</div>`;
      }
      put(bx, html);
      const l = b.en ? b : null; put(sub.children[0], l ? l.en : demo.en); put(sub.children[1], l ? l.jp : demo.jp); shrink(sub.children[0]);
    };
  },
  card(p) {
    const ti = FOUR.map((w, i) => tile(p, w, 1010 + (i % 2) * 420, 190 + (i >> 1) * 360, 396, 336, "360 60 520 440", 1)), b = $(`<div style="position:absolute;left:120px;top:250px;width:850px"></div>`, p);
    return (t, e) => {
      const s = TL.scenes[e.scene], k = out((t - e.start) / .6); ti.forEach((x, i) => { act(x, t, null); x.n.style.transform = `translateY(${(1 - out((t - e.start - i * .09) / .6)) * 60}px)`; });
      put(b, `<div style="transform:translateX(${((1 - k) * -70).toFixed(1)}px);opacity:${k.toFixed(3)}"><div style="font-size:38px;font-weight:800;color:var(--red)">場面 ${e.scene + 1} / 4<span style="margin-left:28px;color:var(--navy)">レベル ${"★".repeat(s.level)}<span style="opacity:.25">${"★".repeat(3 - s.level)}</span></span></div><div style="font-size:92px;font-weight:900;line-height:1.3;margin-top:18px;white-space:nowrap">${s.title}</div><div style="font-size:46px;font-weight:700;color:var(--mute);margin-top:6px">${s.en}</div><div style="font-size:36px;font-weight:600;line-height:1.75;margin-top:44px;width:760px;word-break:auto-phrase">${s.text}</div></div>`);
    };
  },
  q(p) {
    const main = Object.fromEntries(FOUR.map(w => [w, tile(p, w, 60, 36, 1230, 656, "80 10 1080 576")]));
    const side = Object.fromEntries(FOUR.map(w => [w, tile(p, w, 1330, 0, 530, 206, "170 112 900 350", 1)]));
    const badge = $(`<div class="badge"></div>`, p), pn = $(`<div class="panel"><div class="steps"></div><div class="words"><div></div></div><div class="jp"></div><div class="kana"></div><div class="wave" style="top:112px"></div><div class="big" style="bottom:26px;font-size:38px"></div></div>`, p);
    const [st, wd, jp, ka, wv, bg] = pn.children;
    return (t, e) => {
      const L = TL.lines[e.i], P = e.phases; let ph = 0; P.forEach((x, i) => { if (t >= x) ph = i; });
      const v = voiceAt(t), step = Math.min(ph, 3); let r = 0;
      for (const w of FOUR) {
        const on = w === L.who; main[w].n.style.display = on ? "block" : "none"; side[w].n.style.display = on ? "none" : "block";
        if (on) act(main[w], t, v, L.mood); else { side[w].n.style.top = 36 + r++ * 225 + "px"; act(side[w], t, v); }
      }
      put(badge, `Q${e.i + 1}<small> / ${TL.lines.length}</small>`);
      put(st, ["字幕なし", "強い音だけ", "ゆっくり", "もう一度"].map((s, i) => `<b class="${i === step ? "on" : ""}">${i + 1} ${s}</b>`).join(""));
      const last = VO.filter(x => x.line === e.i && x.start >= P[Math.min(ph, 3)] - .01 && x.start < e.end)[0];
      wv.style.display = ph === 0 ? "flex" : "none"; if (ph === 0) wave(wv, v, t);
      put(bg, ph === 0 ? (last && t > last.end + .15 ? "何と言っていましたか?" : "耳だけで聞いてみましょう") : ph === 4 ? `<span style="color:var(--red)">声に出してまねしてみましょう</span>` : ph === 1 ? `<span style="color:var(--mute);font-weight:700">赤い単語だけ拾えれば大丈夫</span>` : "");
      wd.style.visibility = ph ? "visible" : "hidden";
      if (ph) { put(wd.firstElementChild, wordsHTML(L, ph === 1 ? "strong" : "all", last && t >= last.start ? last : null, t)); fit(wd, 1690); const a = out((t - P[Math.min(ph, 3)]) / .35); wd.style.opacity = ph === 3 || ph === 4 ? 1 : a; }
      put(jp, ph === 2 ? L.ch.split(" / ").join("<em>/</em>") : ph === 3 ? L.jp : ""); jp.className = "jp" + (ph === 2 ? " ch" : "");
      ka.style.display = ph >= 2 ? "block" : "none"; put(ka, `${L.key}<span style="margin:0 12px;opacity:.5">→</span><b>${L.kana}</b>`);
    };
  },
  bridge(p) {
    const h = tile(p, "host", 430, 60, 1060, 720, "150 10 940 640"), sub = $(`<div class="sub" style="top:840px"><div class="e"></div><div class="j" style="font-size:44px;color:var(--ink)"></div></div>`, p);
    return (t, e) => { act(h, t, voiceAt(t), "smile"); put(sub.children[0], e.en); put(sub.children[1], e.jp); shrink(sub.children[0]); };
  },
  outro(p) {
    const h = tile(p, "host", 60, 60, 780, 760, "250 20 740 680"), b = $(`<div style="position:absolute;left:900px;top:130px;width:950px"></div>`, p), sub = $(`<div class="sub" style="top:862px"><div class="e" style="font-size:46px"></div><div class="j" style="font-size:42px;color:var(--ink)"></div></div>`, p);
    return (t, e) => {
      act(h, t, voiceAt(t), "smile"); let x = e.beats[0]; for (const c of e.beats) if (t >= c.start - .1) x = c;
      put(b, `<div style="font-size:52px;font-weight:800">あなたの点数は?</div><div style="font-size:190px;font-weight:900;color:var(--red);line-height:1.25">?<span style="font-size:100px;color:var(--ink)"> / 36</span></div>` + [["0〜12", "まずは「強い音」だけを追う"], ["13〜24", "つぶれた音のかたまりに慣れる"], ["25〜36", "字幕なしの通し聞きを毎日"]].map(([a, c], i) => `<div style="display:flex;gap:28px;align-items:center;font-size:38px;font-weight:700;background:#fff;border-radius:20px;padding:20px 30px;margin-top:20px;opacity:${out((t - e.start - .6 - i * .3) / .5).toFixed(3)}"><span style="color:var(--red);width:150px">${a}</span>${c}</div>`).join(""));
      put(sub.children[0], x.en); put(sub.children[1], x.jp); shrink(sub.children[0]);
    };
  },
};
const KIND = { cold: "meet", full: "meet" };
window.load = tl => {
  TL = tl; VO = tl.voice; STAGE = document.getElementById("stage");
  for (const k of Object.keys(MAKE)) { const n = $(`<div class="view"></div>`); VIEWS[k] = { n, draw: MAKE[k](n) }; }
  window._bar = $(`<div class="bar"></div>`);
};
window.seek = t => {
  const e = TL.events.find(e => t < e.end) || TL.events.at(-1), k = KIND[e.type] || e.type;
  for (const x in VIEWS) VIEWS[x].n.style.display = x === k ? "block" : "none";
  VIEWS[k].draw(t, e);
  const q = e.type === "q"; VIEWS[k].n.style.opacity = q || e.type === "cold" ? 1 : cl((t - e.start) / .25 + .15);
  _bar.style.width = 1920 * t / TL.total + "px";
};
