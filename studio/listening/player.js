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
// a silent h is drawn pale
const word = w => w.h ? `<span style="opacity:.32">${w.t[0]}</span>${w.t.slice(1)}` : w.t;
// words of a line; mode: "strong" | "all"; v = voice clip for the running highlight
function wordsHTML(line, mode, v, t) {
  let now = -1;
  if (v && v.words) v.words.forEach(([a], i) => { if (t - v.start >= a) now = i; });
  if (v && t > v.end + .1) now = -1;
  return line.words.map((w, i) => `<span class="w ${w.s ? "s" : ""} ${mode === "strong" && !w.s ? "dot" : ""} ${i === now && !(mode === "strong" && !w.s) ? "now" : ""}">${word(w)}</span>`).join("");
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
  meet(p) { // the full meeting
    const g = gallery(p), sub = $(`<div class="sub" style="top:926px"><div class="e"></div><div class="j"></div></div>`, p), wv = $(`<div class="wave" style="top:925px"></div>`, p);
    return (t, e) => {
      const v = voiceAt(t), L = v && TL.lines[v.line]; g.forEach(x => act(x, t, v, L && L.mood));
            wv.style.display = e.subs ? "none" : "flex"; wave(wv, v, t);
      let cur = null; if (e.subs) for (const b of e.beats) if (t >= b.start - .12) cur = b;
      sub.style.display = cur ? "block" : "none";
      if (cur) { const l = TL.lines[cur.line]; put(sub.children[0], l.words.map(w => w.s ? `<span style="color:var(--red)">${w.t}</span>` : `<span style="color:#77726A;font-weight:600">${word(w)}</span>`).join(" ")); put(sub.children[1], l.jp); shrink(sub.children[0]); }
    };
  },
  hook(p) {
    const full = w => tile(p, w, 0, 0, 1920, 1080, "0 0 1240 697"), G = full(TL.hook.who), H = full("haru"), g = gallery(p);
    for (const x of [G, H]) { x.n.style.borderRadius = 0; x.n.style.boxShadow = "none"; x.n.querySelector(".name").remove(); }
    if (TL.hook.mishear) { const s = H.n.querySelector("svg"); s.querySelector("g").remove(); s.querySelector("rect").remove(); s.lastElementChild.remove(); H.n.style.background = "#FFD84D"; } // bright backdrop
    const paper = $(`<div style="position:absolute;inset:0;background:var(--paper)"></div>`, p), nina = tile(p, "host", 70, 700, 300, 300, "330 60 580 580"); nina.n.style.borderRadius = "50%";
    const ov = $(`<div style="position:absolute;inset:0"></div>`, p), cap = $(`<div style="position:absolute;white-space:nowrap;font-weight:900"></div>`, p), wv = $(`<div class="wave" style="top:900px;background:#fff;border-radius:99px;padding:0 60px;height:130px;box-shadow:0 10px 30px rgba(0,0,0,.2)"></div>`, p);
    const show = (n, on) => n.style.display = on ? (n === wv ? "flex" : "block") : "none", W = TL.hook.words, mis = TL.hook.mishear || { text: "レタス?", art: "lettuce" }, join = TL.hook.join;
    const plate = (h, s, y, k, bg = "#fff", c = "var(--ink)") => `<div style="position:absolute;left:0;right:0;top:${y}px;text-align:center"><span style="display:inline-block;transform:scale(${(.7 + .3 * k).toFixed(3)});background:${bg};color:${c};font-size:${s}px;font-weight:900;line-height:1.25;padding:14px 54px 20px;border-radius:26px;box-shadow:0 14px 40px rgba(0,0,0,.22)">${h}</span></div>`;
    return (t, e) => {
      let b = e.beats[0]; for (const x of e.beats) if (t >= x.start) b = x;
      const first = e.beats.find(x => x.show === b.show).start, u = t - first, v = voiceAt(t), s = b.show === "mishear" ? "lettuce" : b.show, k = back(u / .32), card = ["reveal", "squeeze", "again"].includes(s);
      show(G.n, s === "test"); show(H.n, s === "lettuce"); g.forEach(x => show(x.n, s === "stakes")); show(paper, card || s === "plan"); show(nina.n, card || s === "plan"); show(wv, s === "test");
      if (s === "test") { act(G, t, v, "neutral"); wave(wv, v, t); G.n.firstChild.style.transform = `scale(${1 + .05 * u / 3})`; G.n.classList.remove("on"); }
      if (s === "lettuce") { H.draw(t, { mood: "worry", look: 1.2 }); H.n.classList.remove("on"); }
      if (s === "stakes") g.forEach(x => x.who === "haru" ? x.draw(t, { mood: "worry", look: Math.sin(t * 2.2) * 1.3 }) : act(x, t, v && v.who !== "host" ? v : null, "worry"));
      if (card || s === "plan") act(nina, t, v && v.who === "host" ? v : null, "smile");
      let h = "";
      if (s === "test") h = plate(`この英語、<span style="color:var(--red)">聞き取れますか?</span>`, 104, 56, 1);
      if (s === "lettuce") h = `<svg viewBox="0 0 1920 1080" style="position:absolute;inset:0"><g transform="translate(1440 330) scale(${k.toFixed(3)})"><ellipse rx="330" ry="235" fill="#fff"/><circle cx="-300" cy="200" r="38" fill="#fff"/><circle cx="-365" cy="258" r="21" fill="#fff"/><g transform="scale(2.05) rotate(${(Math.sin(t * 5) * 5).toFixed(1)})">${mis.art === "cola" ? cola : lettuce}</g></g></svg>` + `<div style="position:absolute;left:60px;top:250px;font-size:180px;font-weight:900;color:#fff;-webkit-text-stroke:26px #14161F;paint-order:stroke;transform:scale(${k.toFixed(3)}) rotate(-4deg)">${mis.text}</div>`;
      if (card && join) { // two words that melt into one: the h fades and the gap closes
        const q = s === "reveal" ? 0 : s === "squeeze" ? out(u / .7) : 1, z = s === "squeeze" ? out((u - .7) / .6) : q; let now = -1; const lv = s === "again" && VO.filter(x => x.line === -1)[1];
        if (lv && t >= lv.start && t < lv.end + .1) lv.words.forEach(([a], i) => { if (t - lv.start >= a) now = i; });
        const n = s === "reveal" ? Math.floor(u / .11) : 99, S = 118 + 70 * q, bg = i => i === now ? "background:linear-gradient(transparent 60%,var(--yellow) 60%);" : "";
        const span = (w, i) => { const j = join.includes(i); return `<span style="visibility:${i <= n ? "visible" : "hidden"};font-weight:900;letter-spacing:-.02em;font-size:${j ? S : 118 - 50 * q}px;color:${j ? "var(--red)" : q ? "#9A9388" : "var(--ink)"};${bg(i)}${i === join[1] ? `margin-left:${-30 * z}px` : ""}">${w.h ? `<span style="display:inline-block;overflow:hidden;vertical-align:bottom;opacity:${1 - .8 * q};width:${(.62 - .1 * z).toFixed(3)}em">${w.t[0]}</span>${w.t.slice(1)}` : w.t}</span>`; };
        const row = (a, y) => `<div style="display:flex;justify-content:center;align-items:baseline;gap:30px;height:215px">${W.slice(a, y).map((w, i) => span(w, i + a)).join("")}</div>`;
        h = `<div style="position:absolute;left:0;right:0;top:120px">${row(0, join[1] + 1)}${row(join[1] + 1, W.length)}</div>` + (q ? `<div style="position:absolute;left:0;right:0;top:572px;text-align:center;font-size:56px;font-weight:900;color:var(--ink);opacity:${z}">${TL.hook.note}</div>` : "");
      } else if (card) {
        const q = s === "reveal" ? 0 : s === "squeeze" ? out(u / .6) : 1; let now = -1; const lv = s === "again" && VO.filter(x => x.line === -1)[1];
        if (lv && t >= lv.start && t < lv.end + .1) lv.words.forEach(([a], i) => { if (t - lv.start >= a) now = i; });
        const n = s === "reveal" ? Math.floor(u / .11) : 99;
        const row = (a, z) => `<div style="display:flex;justify-content:center;align-items:baseline;gap:30px;height:215px">${W.slice(a, z).map((w, i) => { i += a; return `<span style="visibility:${i <= n ? "visible" : "hidden"};font-weight:900;letter-spacing:-.02em;font-size:${w.s ? 118 + 62 * q : 118 - 62 * q}px;color:${q ? (w.s ? "var(--red)" : "#9A9388") : "var(--ink)"};${i === now ? "background:linear-gradient(transparent 60%,var(--yellow) 60%)" : ""}">${w.t}</span>`; }).join("")}</div>`;
        h = `<div style="position:absolute;left:0;right:0;top:120px">${row(0, 5)}${row(5, 11)}</div>` + (q ? `<div style="position:absolute;left:0;right:0;top:572px;text-align:center;font-size:32px;font-weight:700;color:#6B665D;opacity:${q}">赤い単語は、灰色の単語の約${TL.ratio}倍の長さ<span style="font-size:24px;margin-left:16px">この動画の練習36文で計測</span></div>` : "");
      }
      if (s === "plan") {
        const st = ["字幕なし", "強い音だけ", "ゆっくり", "もう一度"];
        h = `<div style="position:absolute;left:0;right:0;top:90px;text-align:center;font-size:104px;font-weight:900;transform:scale(${(.8 + .2 * k).toFixed(3)})">会議まるごと <span style="color:var(--red);font-size:150px">36</span>問</div><div style="position:absolute;left:130px;right:130px;top:350px;display:flex;gap:26px">` + st.map((x, i) => { const a = back((u - .35 - i * .28) / .35); return `<div style="flex:1;background:#fff;border-radius:28px;padding:30px 0 34px;text-align:center;box-shadow:0 10px 26px rgba(60,45,20,.1);opacity:${cl(a)};transform:translateY(${((1 - a) * 60).toFixed(1)}px)"><div style="font-size:64px;font-weight:900;color:${i === 1 ? "var(--red)" : "var(--navy)"}">${i + 1}</div><div style="font-size:54px;font-weight:900">${x}</div></div>`; }).join("") + `</div>`;
      }
      put(ov, h);
      // one big Japanese line, small English under it
      const side = card || s === "plan";
      if (b.jp) put(cap, `<div style="font-size:${side ? 58 : 62}px">${b.jp}</div><div style="font-size:36px;font-weight:600;opacity:.75;margin-top:8px">${b.en}</div>`);
      else put(cap, s === "stakes" ? `<div style="font-size:68px">これが、<span style="color:var(--red)">ずっと</span>続きます</div>` : "");
      show(cap, !!cap._h);
      cap.style.cssText += side ? ";left:420px;right:60px;top:780px;text-align:left;color:var(--ink);background:none;transform:none;padding:0" : s === "stakes" ? ";left:0;right:0;top:918px;text-align:center;color:var(--ink);background:none;transform:none;padding:0" : ";right:auto;left:50%;top:880px;transform:translateX(-50%);text-align:center;color:var(--ink);background:#fff;border-radius:26px;padding:18px 54px";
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
const KIND = { full: "meet" };
window.load = tl => {
  TL = tl; VO = tl.voice; STAGE = document.getElementById("stage");
  for (const k of Object.keys(MAKE)) { const n = $(`<div class="view"></div>`); VIEWS[k] = { n, draw: MAKE[k](n) }; }
  window._bar = $(`<div class="bar"></div>`);
};
window.seek = t => {
  const e = TL.events.find(e => t < e.end) || TL.events.at(-1), k = KIND[e.type] || e.type;
  for (const x in VIEWS) VIEWS[x].n.style.display = x === k ? "block" : "none";
  VIEWS[k].draw(t, e);
  const q = e.type === "q"; VIEWS[k].n.style.opacity = q || e.type === "hook" ? 1 : cl((t - e.start) / .25 + .15);
  _bar.style.width = 1920 * t / TL.total + "px";
};
