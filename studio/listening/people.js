// The cast, drawn as SVG and animated from the voice: mouth from loudness, plus blinks, breathing, nods and mood.
const SK = {
  grace: { skin: "#8D5A3C", shade: "#75462D", blush: "#B5603F", lip: "#8E3B35", brow: "#2A1B17", iris: "#3A2219" },
  ben:   { skin: "#F3C9A8", shade: "#E0AC88", blush: "#EE9C82", lip: "#C46F60", brow: "#8A4B28", iris: "#4B7A8C" },
  emma:  { skin: "#F9D9C2", shade: "#EABF9F", blush: "#F3A38F", lip: "#CF5F5C", brow: "#A9793F", iris: "#5B7F5E" },
  haru:  { skin: "#F2CBA5", shade: "#DDAD84", blush: "#EB9C7C", lip: "#BE6B58", brow: "#1D1C22", iris: "#2C1E18" },
  host:  { skin: "#F7D3B5", shade: "#E5B592", blush: "#F29C88", lip: "#C9504C", brow: "#4B2A1E", iris: "#5A3A26" },
};
const HAIR = {
  grace: {
    back: `<g fill="#231714"><circle cx="620" cy="205" r="150"/><circle cx="500" cy="250" r="82"/><circle cx="740" cy="250" r="82"/><circle cx="495" cy="340" r="66"/><circle cx="745" cy="340" r="66"/><circle cx="535" cy="145" r="80"/><circle cx="705" cy="145" r="80"/><circle cx="620" cy="105" r="80"/></g>
      <g fill="none" stroke="#4A322B" stroke-width="7" stroke-linecap="round" opacity=".75"><path d="M470 215q14-34 44-40"/><path d="M520 120q22-30 58-32"/><path d="M640 62q36 0 58 26"/><path d="M728 128q32 20 38 54"/><path d="M462 300q-6 30 10 54"/><path d="M782 290q8 28-6 56"/></g>`,
    front: `<path fill="#231714" d="M520 262c-6-62 32-112 100-112s106 50 100 112c-10-34-26-58-48-66-16 14-34 8-50 2-18 10-34 8-50-4-24 12-42 34-52 68z"/>`,
    extra: `<g fill="none" stroke="#E9B44C" stroke-width="7"><circle cx="514" cy="372" r="17"/><circle cx="726" cy="372" r="17"/></g>`,
  },
  ben: {
    back: `<path fill="#8F4A26" d="M508 300c-18-110 26-180 114-180s130 70 110 180z"/>`,
    front: `<path fill="#A85A2E" d="M506 268c-14-84 22-150 104-156 86-8 140 50 124 156-8-22-14-44-20-58-44 6-96-2-132-26-8 22-38 40-58 46-8 12-14 24-18 38z"/><path fill="none" stroke="#C9773F" stroke-width="7" stroke-linecap="round" d="M560 150q50-26 104-10M556 176q30-8 48-24"/>
      <path fill="#A85A2E" opacity=".92" d="M518 330c4 62 40 112 102 112s98-50 102-112c-10 22-20 34-36 40-24-14-46-14-66-6-20-8-42-8-66 6-16-6-26-18-36-40z"/>`,
    extra: `<path d="M500 300C492 160 556 92 620 92s128 68 120 208" fill="none" stroke="#2B3440" stroke-width="15"/><rect x="484" y="272" width="34" height="76" rx="16" fill="#2B3440"/><rect x="722" y="272" width="34" height="76" rx="16" fill="#2B3440"/><path d="M500 344q4 66 74 76" fill="none" stroke="#2B3440" stroke-width="7"/><rect x="566" y="411" width="30" height="15" rx="7" fill="#2B3440"/>`,
  },
  emma: {
    back: `<path fill="#D09A4A" d="M490 460c-34-60-34-200 0-262 26-50 74-78 130-78s104 28 130 78c34 62 34 202 0 262-24 18-60 20-84 10H574c-24 10-60 8-84-10z"/><path fill="#B98238" d="M506 452c-20-52-22-120-14-170l34 60v120zM734 452c20-52 22-120 14-170l-34 60v120z"/>`,
    front: `<path fill="#E2B163" d="M500 330c-18-120 26-196 112-200 92-6 146 74 128 200-14-46-36-86-62-112-44 34-104 46-146 44-14 18-26 42-32 68z"/><path fill="none" stroke="#F3CF8E" stroke-width="7" stroke-linecap="round" d="M548 180q40-34 92-28M534 214q50-2 96-26"/>`,
    extra: `<g fill="rgba(255,255,255,.16)" stroke="#5A2E35" stroke-width="7"><rect x="538" y="274" width="70" height="56" rx="24"/><rect x="632" y="274" width="70" height="56" rx="24"/></g><path d="M608 296q12-8 24 0M538 294l-22-6M702 294l22-6" stroke="#5A2E35" stroke-width="7" fill="none"/>`,
  },
  haru: {
    back: `<path fill="#17171D" d="M504 320c-26-120 22-204 116-204s142 84 116 204z"/>`,
    front: `<path fill="#1F1F28" d="M500 300c-24-116 24-190 118-192 98-2 146 74 122 192-6-22-14-40-22-54-12-8-22-20-28-34-6 18-18 30-30 38 0-16-4-30-10-42-16 26-42 42-70 48 4-12 6-24 4-36-20 20-42 32-56 40-14 12-22 24-28 40z"/><path fill="none" stroke="#43434F" stroke-width="7" stroke-linecap="round" d="M546 160q36-28 84-26M664 142q30 10 44 34"/>`,
    extra: "",
  },
  host: {
    back: `<circle cx="694" cy="112" r="54" fill="#4A2A1F"/><path fill="none" stroke="#6E4333" stroke-width="7" d="M668 96q24-20 52-4"/><path fill="#4A2A1F" d="M500 330c-26-130 26-206 120-206s146 76 120 206z"/>`,
    front: `<path fill="#5A3527" d="M502 336c-24-126 22-202 118-204 96 0 142 78 118 204-10-50-30-88-58-108-40-6-84-24-110-50-8 40-44 84-68 158z"/><path fill="none" stroke="#7E5140" stroke-width="7" stroke-linecap="round" d="M590 160q46-14 88 14M552 200q12-20 28-34"/>`,
    extra: `<circle cx="517" cy="366" r="8" fill="#E9B44C"/><circle cx="723" cy="366" r="8" fill="#E9B44C"/>`,
  },
};
const BODY = {
  grace: `<path fill="#D79A2B" d="M330 700c4-128 60-178 190-204h200c130 26 186 76 190 204z"/><path fill="#FBF4E8" d="M548 494h144l-72 130z"/><path fill="#C08520" d="M540 492l80 150-46 58h-50l-44-176zM700 492l-80 150 46 58h50l44-176z"/>`,
  ben: `<path fill="#5B8DB8" d="M318 700c4-130 66-182 200-206h204c134 24 196 76 200 206z"/><path fill="#F7F9FB" d="M572 492h96l-48 74z"/><path fill="#7BA9CF" d="M560 484l60 84-52 36-40-104zM680 484l-60 84 52 36 40-104z"/><path stroke="#48769F" stroke-width="5" d="M620 570v130"/><g fill="#EAF1F7"><circle cx="620" cy="604" r="6"/><circle cx="620" cy="650" r="6"/></g>`,
  emma: `<path fill="#3F7F6B" d="M346 700c4-124 58-172 184-198h180c126 26 180 74 184 198z"/><path fill="#4C9480" d="M556 446h128c10 24 10 50 4 70-40 20-96 20-136 0-6-20-6-46 4-70z"/><path fill="none" stroke="#3A7462" stroke-width="4" d="M556 470q64 18 128 0"/>`,
  haru: `<path fill="#2B3A5B" d="M318 700c4-130 66-182 200-206h204c134 24 196 76 200 206z"/><path fill="#fff" d="M550 490h140l-70 150z"/><path fill="#E9EDF3" d="M560 484l60 78-46 34-34-98zM680 484l-60 78 46 34 34-98z"/><path fill="#22304D" d="M532 494l88 170-34 36h-52l-54-186zM708 494l-88 170 34 36h52l54-186z"/><path fill="none" stroke="#D9472B" stroke-width="9" d="M556 498q20 104 64 156q44-52 64-156"/>`,
  host: `<path fill="#D9472B" d="M346 700c4-124 58-172 184-198h180c126 26 180 74 184 198z"/><path fill="#F7D3B5" d="M556 490h128q-10 50-64 54-54-4-64-54z"/><path fill="none" stroke="#B93820" stroke-width="7" d="M546 494q14 62 74 66q60-4 74-66"/>`,
};
const plant = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0c-14-60-54-84-84-92 4 48 34 84 84 92zM0 0c12-70 48-102 86-112 0 54-32 96-86 112zM0 0c-10-70-4-116 6-146 24 40 22 100-6 146z" fill="#5C9270"/><path d="M0 0c-10-70-4-116 6-146" stroke="#437657" stroke-width="4" fill="none"/><path d="M-36 0h72l-10 66h-52z" fill="#C9775A"/></g>`;
const books = (x, y) => [["#D9472B", 62], ["#22314F", 76], ["#E9B44C", 58], ["#6D9C86", 70], ["#F5EEE2", 64], ["#8C6A8F", 78]].map(([c, h], i) => `<rect x="${x + i * 21}" y="${y - h}" width="18" height="${h}" rx="2" fill="${c}"/>`).join("");
const ROOM = {
  grace: `<rect width="1240" height="700" fill="#E9DCCB"/><rect x="70" y="50" width="330" height="430" rx="8" fill="#BFE0EE"/><g fill="#8FB4C8"><rect x="90" y="250" width="54" height="230"/><rect x="150" y="190" width="46" height="290"/><rect x="204" y="280" width="60" height="200"/><rect x="270" y="150" width="42" height="330"/><rect x="318" y="240" width="66" height="240"/></g><g fill="#F6E3A8" opacity=".9"><rect x="160" y="210" width="8" height="12"/><rect x="176" y="240" width="8" height="12"/><rect x="282" y="180" width="8" height="12"/><rect x="296" y="220" width="8" height="12"/><rect x="334" y="270" width="8" height="12"/><rect x="104" y="280" width="8" height="12"/></g><path d="M70 50h330v430H70zM235 50v430M70 265h330" fill="none" stroke="#fff" stroke-width="14"/><rect x="860" y="170" width="320" height="14" fill="#A67C55"/>${books(900, 170)}<rect x="1060" y="96" width="92" height="74" fill="#fff"/><path d="M1068 160l26-38 20 24 14-18 18 32z" fill="#D9472B" opacity=".8"/>${plant(1080, 470, 1.25)}<rect x="960" y="552" width="250" height="200" fill="#B98C62"/>`,
  ben: `<rect width="1240" height="700" fill="#D8E2E4"/><g fill="#C5D3D6"><rect x="0" y="0" width="1240" height="80"/></g><rect x="80" y="130" width="300" height="190" rx="6" fill="#fff"/><path d="M110 280l60-50 50 26 60-70 70 22" fill="none" stroke="#D9472B" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><path d="M110 296h240" stroke="#9AAAB0" stroke-width="4"/><rect x="850" y="100" width="310" height="16" fill="#8D6B4C"/>${books(870, 100)}<rect x="850" y="290" width="310" height="16" fill="#8D6B4C"/>${plant(930, 232, .85)}<circle cx="1090" cy="238" r="44" fill="#E9B44C"/><path d="M1090 194v88M1046 238h88" stroke="#B98620" stroke-width="5"/><rect x="60" y="470" width="260" height="260" rx="30" fill="#7E95A0"/>`,
  emma: `<rect width="1240" height="700" fill="#C98F76"/><g stroke="#DDAE98" stroke-width="5">${Array.from({ length: 13 }, (_, r) => `<path d="M0 ${r * 54}h1240"/>` + Array.from({ length: 12 }, (_, c) => `<path d="M${c * 110 + (r % 2) * 55} ${r * 54}v54"/>`).join("")).join("")}</g><rect x="80" y="70" width="280" height="330" rx="140" fill="#DDE7EA"/><path d="M80 210a140 140 0 01280 0v190H80zM220 70v330M80 240h280" fill="none" stroke="#fff" stroke-width="13"/><g stroke="#A9BDC6" stroke-width="4" stroke-linecap="round"><path d="M130 160l-10 30M180 130l-10 30M270 150l-10 30M310 210l-10 30M150 290l-10 30M280 310l-10 30"/></g><rect x="880" y="200" width="290" height="16" fill="#5F4130"/>${books(1010, 200)}<path d="M910 150h56v34a16 16 0 01-16 16h-24a16 16 0 01-16-16z" fill="#fff"/><path d="M966 158q24 2 14 24-6 8-14 6" stroke="#fff" stroke-width="7" fill="none"/>${plant(1090, 470, 1.2)}`,
  haru: `<rect width="1240" height="700" fill="#26324A"/><rect x="50" y="40" width="1140" height="430" fill="#3A4A70"/><g fill="#1E2A44"><rect x="90" y="220" width="90" height="250"/><rect x="200" y="150" width="70" height="320"/><rect x="290" y="260" width="110" height="210"/><rect x="820" y="200" width="100" height="270"/><rect x="1060" y="240" width="110" height="230"/></g><path d="M985 470l26-250 8-60 8 60 26 250z" fill="#E2593B"/><path d="M1000 340h38M994 400h50" stroke="#fff" stroke-width="6"/><g fill="#F7D27A">${[[104, 240], [130, 240], [104, 280], [156, 310], [212, 170], [240, 200], [212, 250], [240, 300], [306, 280], [340, 310], [374, 280], [836, 220], [870, 250], [836, 300], [896, 340], [1076, 260], [1110, 300], [1140, 260], [1076, 360]].map(([x, y]) => `<rect x="${x}" y="${y}" width="13" height="17"/>`).join("")}</g><path d="M50 40h1140v430H50zM430 40v430M810 40v430" fill="none" stroke="#101A2E" stroke-width="14"/><rect y="484" width="1240" height="216" fill="#1D273C"/>${plant(150, 520, 1.1)}`,
  host: `<rect width="1240" height="700" fill="#F3E3CF"/><circle cx="620" cy="300" r="290" fill="#FBF1E2"/>${plant(180, 500, 1.4)}<rect x="60" y="590" width="260" height="120" fill="#B98C62"/><rect x="900" y="210" width="270" height="14" fill="#B98C62"/>${books(930, 210)}<rect x="1080" y="140" width="66" height="70" rx="8" fill="#22314F"/><path d="M1096 176h34M1096 188h20" stroke="#fff" stroke-width="5"/>`,
};
let PID = 0;
function person(who, svg) {
  const c = SK[who], h = HAIR[who], id = "p" + (PID++), dark = who === "haru";
  svg.innerHTML = `<defs><clipPath id="${id}m"><path data-k="clip" d=""/></clipPath><clipPath id="${id}f"><path d="M516 262c0-86 44-122 104-122s104 36 104 122c0 104-36 184-104 184s-104-80-104-184z"/></clipPath>
    <linearGradient id="${id}l" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".28"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#1A1420" stop-opacity=".16"/></linearGradient></defs>
  <g>${ROOM[who]}</g><rect width="1240" height="700" fill="${dark ? "#0E1626" : "#fff"}" opacity="${dark ? .12 : .16}"/>
  <g data-k="all"><g data-k="hb">${h.back}</g>
   <g data-k="body"><path fill="${c.shade}" d="M572 400h96v86c0 40-96 40-96 0z"/>${BODY[who]}<path d="M572 430q48 44 96 0v40q-48 34-96 0z" fill="#000" opacity=".12"/></g>
   <g data-k="head"><ellipse cx="514" cy="312" rx="19" ry="31" fill="${c.shade}"/><ellipse cx="726" cy="312" rx="19" ry="31" fill="${c.shade}"/>
    <path fill="${c.skin}" d="M516 262c0-86 44-122 104-122s104 36 104 122c0 104-36 184-104 184s-104-80-104-184z"/>
    <g clip-path="url(#${id}f)"><path d="M680 130c30 110 10 240-70 320h140V130z" fill="${c.shade}" opacity=".5"/><g fill="${c.blush}" opacity=".42"><ellipse cx="556" cy="352" rx="27" ry="16"/><ellipse cx="684" cy="352" rx="27" ry="16"/></g></g>
    ${who === "ben" ? h.front.slice(h.front.lastIndexOf("<path")) : ""}
    <g data-k="eyes">${[572, 668].map((x, i) => `<g data-k="eye${i}"><ellipse cx="${x}" cy="303" rx="20" ry="17" fill="#fff"/><g data-k="iris${i}"><circle cx="${x}" cy="304" r="13" fill="${c.iris}"/><circle cx="${x}" cy="304" r="6.5" fill="#120C0C"/><circle cx="${x + 5}" cy="298" r="4.4" fill="#fff"/></g><path d="M${x - 23} 298q23-23 46 0" fill="none" stroke="#221514" stroke-width="7" stroke-linecap="round"/></g>
      <path data-k="lid${i}" d="M${x - 22} 305q22 12 44 0" fill="none" stroke="#221514" stroke-width="7" stroke-linecap="round" opacity="0"/>`).join("")}</g>
    <path data-k="b0" fill="none" stroke="${c.brow}" stroke-width="10" stroke-linecap="round"/><path data-k="b1" fill="none" stroke="${c.brow}" stroke-width="10" stroke-linecap="round"/>
    <path d="M622 316q12 24-2 32-6 2-11-1" fill="none" stroke="${c.shade}" stroke-width="6" stroke-linecap="round"/>
    <path data-k="mo" fill="#5A1C20"/><g clip-path="url(#${id}m)"><rect data-k="teeth" x="580" y="370" width="80" height="13" fill="#fff"/><ellipse data-k="tongue" cx="620" cy="420" rx="26" ry="14" fill="#D9736C"/></g><path data-k="lip" fill="none" stroke="${c.lip}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
    ${who === "ben" ? h.front.slice(0, h.front.lastIndexOf("<path")) : h.front}${h.extra}
   </g></g><rect width="1240" height="700" fill="url(#${id}l)"/>`;
  const k = {}; svg.querySelectorAll("[data-k]").forEach(n => k[n.dataset.k] = n);
  const seed = who.length * 1.7 + who.charCodeAt(0) * .13;
  return (t, o = {}) => {
    const amp = o.amp || 0, talk = o.talk || 0, mood = o.mood || "neutral";
    const nod = talk ? Math.sin(t * 5.1 + seed) * 2.6 * talk + amp * 5 : Math.sin(t * .9 + seed) * 1.6 + (o.nod || 0) * 11;
    const dx = Math.sin(t * .7 + seed) * 5 + (talk ? Math.sin(t * 2.3 + seed) * 5 : 0), rot = Math.sin(t * .8 + seed * 2) * 1.3 + (talk ? Math.sin(t * 1.9) * 1.5 : 0) + (mood === "worry" ? 1.8 : 0);
    const br = Math.sin(t * 1.6 + seed) * 2.2;
    const hd = `translate(${dx.toFixed(2)} ${(nod + br * .5).toFixed(2)}) rotate(${rot.toFixed(2)} 620 440)`;
    k.head.setAttribute("transform", hd); k.hb.setAttribute("transform", hd);
    k.body.setAttribute("transform", `translate(${(dx * .3).toFixed(2)} ${br.toFixed(2)})`);
    const per = 3.1 + (seed % 1.3), ph = (t + seed) % per, bl = ph < .14 ? Math.sin(ph / .14 * Math.PI) : 0;
    for (const i of [0, 1]) {
      const x = i ? 668 : 572, sy = Math.max(.02, 1 - bl) * (mood === "smile" ? .93 : 1);
      k["eye" + i].setAttribute("transform", `translate(${x} 303) scale(1 ${sy.toFixed(3)}) translate(${-x} -303)`);
      k["eye" + i].setAttribute("opacity", bl > .75 ? 0 : 1); k["lid" + i].setAttribute("opacity", bl > .75 ? 1 : 0);
      const gx = (o.look || 0) * 5 + Math.sin(Math.floor(t * .55 + seed) * 9.7) * 2.4; k["iris" + i].setAttribute("transform", `translate(${gx.toFixed(2)} 0)`);
    }
    const up = (mood === "smile" ? -3 : 0) - amp * 6, w = mood === "worry" ? 9 : 0;
    k.b0.setAttribute("d", `M546 ${266 + up + w * .7}Q570 ${254 + up} 595 ${265 + up - w}`); k.b1.setAttribute("d", `M645 ${265 + up - w}Q670 ${254 + up} 694 ${266 + up + w * .7}`);
    const sm = mood === "smile" ? 11 : mood === "worry" ? -5 : 4, W = 31 - amp * 5 + (mood === "smile" ? 4 : 0), H = amp * 36, y = 383;
    const up2 = `M${620 - W} ${y - sm * .5}Q620 ${y + sm * .75 - H * .12} ${620 + W} ${y - sm * .5}`;
    const full = `${up2}Q${620 + W * .72} ${y + sm * .8 + H} 620 ${y + sm * .8 + H}Q${620 - W * .72} ${y + sm * .8 + H} ${620 - W} ${y - sm * .5}Z`;
    const open = amp > .09;
    k.mo.setAttribute("d", open ? full : ""); k.clip.setAttribute("d", open ? full : "M0 0"); k.lip.setAttribute("d", open ? full : up2);
    k.teeth.setAttribute("y", y - 8); k.tongue.setAttribute("cy", y + sm + H * 1.02 + 2);
  };
}

// a glass of cola with ice and a straw, about 190 x 200, centred on 0,0
const cola = `<path d="M22-52L44-104l34-8" fill="none" stroke="#D9472B" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/><path d="M-62-70H62L46 92q-2 10-12 10h-68q-10 0-12-10z" fill="#DDEBF2"/><path d="M-57-40H57L44 86q-1 8-9 8h-70q-8 0-9-8z" fill="#4A1E12"/><path d="M-57-40H57l-2 17q-14 10-28 0t-28 0-28 0-26 0z" fill="#E9C79B"/><g fill="#A9603C" stroke="#D9A07A" stroke-width="4"><rect x="-36" y="-14" width="32" height="32" rx="7" transform="rotate(-12 -20 2)"/><rect x="6" y="-4" width="32" height="32" rx="7" transform="rotate(14 22 12)"/></g><g fill="#C98A62"><circle cx="-18" cy="52" r="5"/><circle cx="10" cy="66" r="4"/><circle cx="24" cy="48" r="5"/><circle cx="-6" cy="78" r="4"/></g><path d="M-44-24l9 96" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".55"/><path d="M-62-70H62L46 92q-2 10-12 10h-68q-10 0-12-10z" fill="none" stroke="#8FB0BF" stroke-width="6" stroke-linejoin="round"/>`;

// a frilly lettuce, 200 x 180, centred on 0,0
const lettuce = (() => { const fr = (r, n, a, c, dy) => { let d = ""; for (let i = 0; i <= n * 6; i++) { const th = i / (n * 6) * Math.PI * 2, q = r + Math.sin(th * n) * a; d += (i ? "L" : "M") + (Math.cos(th) * q * 1.1).toFixed(1) + " " + (Math.sin(th) * q * .92 + dy).toFixed(1); } return `<path d="${d}Z" fill="${c}"/>`; };
  return fr(86, 17, 7, "#4E9A3B", 4) + fr(74, 15, 7, "#6DB84A", 0) + fr(58, 13, 6, "#93D063", -4) + fr(41, 11, 5, "#B9E588", -7) + `<g fill="none" stroke="#DDF5B8" stroke-width="5" stroke-linecap="round"><path d="M0 74Q-4 20 0-22M-4 40Q-34 24-50-8M2 40Q34 22 50-10M-2 10Q-16-6-22-26M2 10Q16-6 22-26"/></g>`; })();
