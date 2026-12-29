// The recurring cast, in the paper style: adults in their early twenties. Use CAST.jake(...), CAST.hana(...), CAST.zoe(...),
// CAST.marcus(...) and CAST.paper(...). See AGENTS.md. Like helpers.js, everything depends only on the time t.
const CAST = (() => {
const path = (f, col, d = 8) => {
  sh(d);
  g.fillStyle = col;
  g.beginPath();
  f();
  g.closePath();
  g.fill();
  ns();
};
const line = (w, col, f) => {
  g.strokeStyle = col;
  g.lineWidth = w;
  g.lineCap = g.lineJoin = "round";
  g.beginPath();
  f();
  g.stroke();
};

const DARK = "#1B1626", SHADE = "rgba(45,15,35,.17)";
const bend = (P, w, col, d = 6) => { sh(d); line(w, col, () => P.forEach((q, i) => (i ? g.lineTo(...q) : g.moveTo(...q)))); ns(); };
const headShape = () => { g.moveTo(-41, -18); g.bezierCurveTo(-44, -78, 44, -78, 42, -18); g.lineTo(40, 18); g.bezierCurveTo(38, 42, 20, 61, 5, 61); g.bezierCurveTo(-14, 61, -36, 40, -39, 14); };
// face turned slightly to the right. lids 0 open..1 lowered
function adultFace(o) {
  const m = o.mood ?? 0.3, lx = (o.look || [0, 0])[0] * 3, ly = (o.look || [0, 0])[1] * 3, lid = o.lids ?? 0.25, w = o.worry || 0;
  for (const [e, q] of [[-13, -1], [24, 1]]) {
    if (o.blink) line(3.5, DARK, () => (g.moveTo(e - 10, -5), g.quadraticCurveTo(e, 0, e + 10, -5)));
    if (!o.blink) path(() => g.ellipse(e, -5, 9.5, 6.5, 0, 0, 7), "#FBF3E4", 0);
    if (!o.blink) blob(e + lx, -5 + ly, 4.6, 5.2, DARK, 0);
    g.fillStyle = o.skin; if (!o.blink) g.fillRect(e - 11, -13, 22, 3 + lid * 9);
    if (!o.blink) line(3, DARK, () => (g.moveTo(e - 10, -9 + lid * 7), g.quadraticCurveTo(e, -13 + lid * 9, e + 10, -8 + lid * 7)));
    line(o.browW || 5, o.brow || DARK, () => (g.moveTo(e - 11, -23 + (q < 0 ? w * 4 : -w * 6)), g.quadraticCurveTo(e, -29 - w, e + 11, -23 + (q < 0 ? -w * 6 : w * 4))));
  }
  path(() => (g.moveTo(8, -8), g.lineTo(18, 15), g.quadraticCurveTo(14, 21, 4, 18)), "rgba(70,20,25,.27)", 0);
  if (o.open) path(() => (g.moveTo(-5, 31), g.quadraticCurveTo(7, 29, 20, 31), g.bezierCurveTo(18, 45, -2, 45, -5, 31)), "#6A1B20", 0);
  else line(4, o.lip || "#6A2A28", () => (g.moveTo(-5, 35 - m * 2), g.quadraticCurveTo(8, 35 + m * 7, 21, 34 - m * 3)));
}
const glass = () => { path(() => (g.moveTo(-13, -34), g.lineTo(13, -34), g.lineTo(10, 14), g.lineTo(-10, 14)), "rgba(255,250,236,.75)", 3); path(() => (g.moveTo(-11, -14), g.lineTo(11, -14), g.lineTo(10, 14), g.lineTo(-10, 14)), "#B5442E", 0); };
// one person, feet at the origin, about 870 tall at scale 1
function person(x, y, s, d, o = {}) {
  o = { ...d, ...o };
  const t = now, f = cl(o.freeze || 0), seed = o.seed || 0,
    mix = (a, b) => [lerp(a[0], b[0], f), lerp(a[1], b[1], f)],
    breath = Math.sin(t * 2 + seed) * 1.6;
  // freezing: worried face, eyes away, head down, a hand at the mouth
  const look = mix(o.look || [0.4, 0], [-1, 0.7]);
  o = { ...o, look, mood: lerp(o.mood ?? 0.4, -0.5, f), worry: lerp(o.worry || 0, 1, f), lids: lerp(o.lids ?? 0.2, 0.45, f), tilt: lerp(o.tilt || 0, 0.07, f),
    open: o.talk && Math.sin(t * 17 + seed) > -0.2, blink: (t + seed * 0.7) % 3.3 < 0.12 };
  const L0 = { e: o.el || [-106, -545], h: o.hl || [-92, -440], front: o.lfront },
    R0 = { e: mix(o.er || [106, -545], [128, -580]), h: mix(o.hr || [92, -440], [42, -712]), front: o.rfront || f > 0.1 || !!o.hold, hold: o.hold };
  const arm = (q, a) => {
    bend([[q * 72, -668], a.e, a.h], 38, o.sleeve || o.top, 6);
    const n = Math.atan2(a.h[1] - a.e[1], a.h[0] - a.e[0]);
    at(a.h[0] + Math.cos(n) * 12, a.h[1] + Math.sin(n) * 12, 1, n, () => {
      path(() => g.ellipse(8, 0, 22, 14, 0, 0, 7), o.skin, a.front ? 9 : 3);
      if (a.front) path(() => g.ellipse(8, 0, 22, 14, 0, 0, 7), "rgba(45,15,35,.09)", 0);
      limb([[2, -7], [18, -17]], 9, o.skin, 0);
    });
    if (a.hold) at(a.h[0] + Math.cos(n) * 24, a.h[1] + Math.sin(n) * 24, 1, 0, a.hold);
  };
  at(x, y, [s * (o.flip ? -1 : 1), s], 0, () => {
    blob(0, 2, 130, 13, "rgba(15,14,35,.22)", 0);
    const st = o.walk ? Math.sin(o.walk) * 0.2 : 0;
    for (const q of [-1, 1])
      at(q * 30, -440, 1, q * st, () => {
        const k = q * 4;
        path(() => (g.moveTo(k - 26, 428), g.lineTo(k + 14, 426), g.quadraticCurveTo(k + 24, 426, k + 46, 433), g.quadraticCurveTo(k + 52, 443, k + 44, 443), g.lineTo(k - 26, 443)), o.shoe, 3);
        poly([[q > 0 ? -34 : -32, 0], [q > 0 ? 32 : 34, 0], [k + 22, 426], [k - 22, 426]], o.legs, 6);
      });
    const sl = f * 14, handUp = f > 0.1;
    at(0, breath, 1, 0, () => {
      if (!L0.front) arm(-1, L0);
      if (!R0.front) arm(1, R0);
      at(0, sl, 1, 0, () => {
        if (o.hairBack) at(0, -790, 1, o.tilt, () => o.hairBack(o));
        path(() => (g.moveTo(-20, -760), g.lineTo(22, -760), g.lineTo(26, -690), g.lineTo(-26, -690)), o.skin, 0);
        path(() => (g.moveTo(-20, -752), g.quadraticCurveTo(8, -722, 24, -738), g.lineTo(24, -760), g.lineTo(-20, -760)), SHADE, 0);
      });
      path(() => (g.moveTo(-26, -706), g.quadraticCurveTo(-88, -694, -92, -655), g.lineTo(-68, -500), g.lineTo(-70, -422), g.lineTo(70, -422), g.lineTo(68, -500), g.lineTo(92, -655), g.quadraticCurveTo(88, -694, 26, -706), g.quadraticCurveTo(0, -680, -26, -706)), o.top, 8);
      o.wear(o);
      if (L0.front) arm(-1, L0);
      if (R0.front && !handUp) arm(1, R0);
      at(0, -790 + sl, 1, o.tilt, () => {
        path(() => g.ellipse(-40, 4, 9, 14, 0, 0, 7), o.skin, 0);
        path(headShape, o.skin, 6);
        g.save(); g.beginPath(); headShape(); g.clip();
        path(() => (g.moveTo(-60, -80), g.lineTo(-14, -80), g.quadraticCurveTo(-34, 0, 0, 70), g.lineTo(-60, 70)), SHADE, 0);
        g.restore();
        adultFace(o);
        o.hair(o);
      });
      if (handUp) arm(1, R0);
    });
  });
}
const openJacket = (inner, edge) => { poly([[-32, -704], [32, -704], [26, -422], [-26, -422]], inner, 0); for (const q of [-1, 1]) line(4, edge, () => (g.moveTo(q * 32, -702), g.lineTo(q * 27, -424))); };
const crew = (sk, rib) => { path(() => (g.moveTo(-27, -708), g.lineTo(27, -708), g.quadraticCurveTo(22, -676, 0, -674), g.quadraticCurveTo(-22, -676, -27, -708)), sk, 0); line(8, rib, () => (g.moveTo(-28, -704), g.quadraticCurveTo(-20, -673, 0, -671), g.quadraticCurveTo(20, -673, 28, -704))); };
const LOOKS = {
  jake: { name: "Jake, 22", skin: "#EBB994", top: "#4E6E93", legs: "#2B2D3A", shoe: "#EFE6D2", lip: "#A4524A", brow: "#5B3A25", browW: 4.5, lids: 0.12,
    wear: () => { openJacket(K.cream, "#3B5674"); crew("#EBB994", "#E2D3B2"); for (const q of [-1, 1]) { poly([[q * 26, -712], [q * 52, -698], [q * 46, -654], [q * 24, -676]], "#5F81A8", 4); g.fillStyle = "#3B5674"; g.fillRect(q * 54 - 15, -620, 30, 5); } },
    hair: () => path(() => (g.moveTo(-45, 0), g.bezierCurveTo(-62, -44, -50, -82, -22, -86), g.quadraticCurveTo(-6, -104, 16, -90), g.quadraticCurveTo(44, -94, 50, -62), g.quadraticCurveTo(58, -38, 44, -14), g.quadraticCurveTo(42, -34, 30, -44), g.quadraticCurveTo(24, -32, 12, -34), g.quadraticCurveTo(8, -44, -2, -48), g.quadraticCurveTo(-12, -30, -26, -30), g.quadraticCurveTo(-36, -22, -36, 0)), "#7A4E2E", 3) },
  hana: { name: "Hana, 23", skin: "#F0C9A4", top: "#8C5A7A", legs: "#3F5476", shoe: "#EFE6D2", lip: "#B5483F", browW: 4, lids: 0.18,
    wear: () => { crew("#F0C9A4", "#75486A"); cut(-71, -444, 142, 22, "#75486A", 0, 3, 2); },
    hairBack: () => path(() => (g.moveTo(-52, -30), g.bezierCurveTo(-60, 10, -58, 40, -50, 52), g.lineTo(48, 52), g.bezierCurveTo(54, 30, 52, 0, 48, -30)), DARK, 5),
    hair: () => { path(() => (g.moveTo(-54, 50), g.bezierCurveTo(-64, -20, -54, -88, 4, -86), g.bezierCurveTo(56, -86, 58, -20, 50, 50), g.quadraticCurveTo(41, 30, 41, -30), g.lineTo(-33, -30), g.quadraticCurveTo(-32, 24, -54, 50)), DARK, 4); } },
  marcus: { name: "Marcus, 23", skin: "#6E422E", top: "#2D5B52", legs: "#2B2D3A", shoe: "#EFE6D2", lip: "#4A1C1C", lids: 0.12, sleeve: "#E9DFCB",
    wear: () => { openJacket("#1F2230", "#E9DFCB"); crew("#6E422E", "#333749"); cut(-71, -442, 45, 20, "#E9DFCB", 0, 3, 2); cut(26, -442, 45, 20, "#E9DFCB", 0, 3, 2); },
    hair: () => { path(() => (g.moveTo(-42, -10), g.bezierCurveTo(-46, -70, 46, -70, 43, -16), g.quadraticCurveTo(36, -40, 18, -42), g.quadraticCurveTo(-20, -42, -35, -28)), DARK, 0); for (const [a, b] of [[-34, -50], [-22, -66], [-4, -74], [14, -74], [30, -64], [39, -46], [-12, -56], [8, -58], [25, -50]]) blob(a, b, 13, 13, DARK, 2); } },
  zoe: { name: "Zoe, 22", skin: "#F2C5A6", top: "#5E7F5B", legs: "#3F5476", shoe: "#8A3B2A", lip: "#B5483F", brow: "#7A3520", browW: 4, lids: 0.14,
    wear: () => { openJacket(K.cream, "#4B6749"); crew("#F2C5A6", "#E2D3B2"); for (const q of [-1, 1]) poly([[q * 26, -710], [q * 50, -698], [q * 42, -660], [q * 25, -678]], "#6F926B", 4); g.fillStyle = "#4B6749"; g.fillRect(34, -620, 28, 34); },
    hairBack: () => { for (const [a, b, r] of [[-46, 10, 24], [-54, 44, 25], [-48, 82, 25], [44, 12, 20], [50, 46, 23], [46, 82, 23]]) blob(a, b, r, r, "#A4482A", 4); path(() => g.rect(-46, 0, 90, 84), "#A4482A", 0); },
    hair: () => path(() => (g.moveTo(-52, 40), g.bezierCurveTo(-72, 0, -60, -86, 0, -88), g.bezierCurveTo(60, -88, 62, -10, 50, 38), g.quadraticCurveTo(44, 10, 40, -16), g.quadraticCurveTo(12, -34, -4, -62), g.quadraticCurveTo(-14, -34, -34, -20), g.quadraticCurveTo(-30, 14, -52, 40)), "#B8532F", 4) },
};
const HD = "#C98B26";
const hoodieFront = (from = -676) => {
  poly([[-44, -520], [44, -520], [60, -440], [-60, -440]], HD, 3);
  cut(-71, -440, 142, 19, HD, 0, 3, 2);
  for (const q of [-1, 1]) { line(4.5, K.wh, () => (g.moveTo(q * 15, from), g.quadraticCurveTo(q * 20, -640, q * 16, -606))); blob(q * 16, -604, 4, 5, K.wh, 0); }
};
const hoodDown = () => {
  path(() => (g.moveTo(-28, -712), g.lineTo(28, -712), g.quadraticCurveTo(20, -678, 0, -672), g.quadraticCurveTo(-20, -678, -28, -712)), "#EBB994", 0);
  for (const q of [-1, 1]) path(() => (g.moveTo(q * 26, -734), g.bezierCurveTo(q * 62, -734, q * 66, -696, q * 40, -678), g.quadraticCurveTo(q * 18, -662, q * -3, -660), g.quadraticCurveTo(q * 20, -690, q * 26, -734)), q < 0 ? "#DDA02F" : K.mus, 5);
};
const JAKES = {
  hoodie: { ...LOOKS.jake, name: "With hoodie", top: K.mus, hairBack: () => path(() => g.ellipse(0, 62, 60, 30, 0, 0, 7), HD, 5), wear: () => { hoodieFront(); hoodDown(); } },
  hood: { ...LOOKS.jake, name: "Hood up", top: K.mus,
    // inside of the hood, in shadow
    hairBack: () => path(() => (g.moveTo(-50, 100), g.bezierCurveTo(-64, 0, -58, -96, -4, -96), g.bezierCurveTo(56, -96, 58, 0, 48, 100)), "#8F5F1C", 0),
    wear: () => {
      hoodieFront(-662);
      path(() => (g.moveTo(-30, -712), g.lineTo(30, -712), g.lineTo(2, -672)), "#EBB994", 0);
      path(() => (g.moveTo(-30, -712), g.quadraticCurveTo(2, -690, 30, -712), g.lineTo(18, -700), g.quadraticCurveTo(0, -684, -20, -700)), SHADE, 0);
    },
    hoodFront: () => {
      // two soft sides that meet in a V at the throat, with a loose point falling back
      path(() => {
        g.moveTo(4, -80);
        g.bezierCurveTo(-26, -82, -43, -58, -42, -12);
        g.bezierCurveTo(-42, 30, -36, 62, -24, 84);
        g.quadraticCurveTo(-12, 104, 2, 124);
        g.quadraticCurveTo(-34, 124, -56, 100);
        g.quadraticCurveTo(-52, 74, -58, 44);
        g.bezierCurveTo(-66, 10, -70, -36, -62, -66);
        g.quadraticCurveTo(-58, -100, -34, -112);
        g.quadraticCurveTo(-10, -112, 4, -104);
      }, "#E3A42C", 6);
      path(() => {
        g.moveTo(-34, -112);
        g.bezierCurveTo(6, -116, 46, -102, 56, -58);
        g.bezierCurveTo(63, -20, 58, 20, 55, 46);
        g.quadraticCurveTo(48, 76, 54, 98);
        g.quadraticCurveTo(34, 124, 2, 124);
        g.quadraticCurveTo(18, 104, 30, 82);
        g.bezierCurveTo(42, 56, 47, 26, 46, -12);
        g.bezierCurveTo(44, -58, 30, -80, 4, -80);
        g.quadraticCurveTo(-22, -84, -34, -112);
      }, K.mus, 5);
      // creases in the cloth
      const fold = (w, a, b, cx, cy, d, e) => path(() => (g.moveTo(a, b), g.quadraticCurveTo(cx, cy, d, e), g.quadraticCurveTo(cx + w, cy + w * 0.4, a, b)), "rgba(140,88,20,.38)", 0);
      fold(13, -57, 48, -42, 70, -47, 101); fold(9, -64, -34, -54, 2, -57, 34); fold(-12, 53, 52, 40, 72, 44, 100); fold(-9, 22, -98, 50, -78, 53, -40);
    } },
};
// the unsaid words: only paper, no face. k 0 crumpled..1 flat
// words show only once it is open
function paper(x, y, s, k, words, r = 0) {
  at(x, y, s, r, () => {
    const w = lerp(74, 300, k), h = lerp(66, 128, k), n = 26, P = [];
    for (let i = 0; i < n; i++) { const a = (i / n) * 6.2832, e = lerp(1, 0.16, k), c1 = Math.cos(a), s1 = Math.sin(a), j = lerp(0.78 + rnd(i + 4) * 0.4, 0.985 + rnd(i) * 0.03, k); P.push([Math.sign(c1) * Math.abs(c1) ** e * w * j, Math.sign(s1) * Math.abs(s1) ** e * h * j]); }
    if (k > 0.6) poly([[-w * 0.5, h * 0.9], [-w * 0.62, h + 60], [-w * 0.26, h * 0.9]], K.wh, 8);
    poly(P, K.wh, 14);
    g.save(); g.globalAlpha = 1 - k * 0.55;
    const fc = ["#E4D6B8", "#F7EEDB", "#D2C09C", "#EFE4CB"];
    for (let i = 0; i < n; i += 2) poly([P[i], P[(i + 2) % n], [(rnd(i) - 0.5) * w, (rnd(i + 7) - 0.5) * h]], fc[(i / 2) % 4], 0);
    g.restore();
    if (words && k > 0.85) words.forEach((l, i) => txt(l, 0, (i - (words.length - 1) / 2) * 88 + 4, 78, K.ink));
  });
}
// Jake. hood: 0 down, 1 up; it follows freeze unless given
function jake(x, y, s, o = {}) {
  // the hood rises behind the head first, then its front edge comes over the hair
  const h = cl(o.hood ?? o.freeze ?? 0), up = h >= 0.6, k = up ? 1 : h / 0.6;
  const rise = () => at(0, 110, [1, lerp(0.3, 1, k)], 0, () => path(() => (g.moveTo(-56, -10), g.bezierCurveTo(-66, -100, -78, -214, -34, -222), g.bezierCurveTo(20, -228, 72, -200, 60, -110), g.lineTo(54, -10)), "#DDA02F", 5));
  const J = up
    ? { ...JAKES.hood, hair: (q) => (LOOKS.jake.hair(q), at(0, 110, 1 + 0.1 * (1 - p(h, 0.6, 0.4)), 0, () => at(0, -110, 1, 0, JAKES.hood.hoodFront))) }
    : h > 0 ? { ...JAKES.hoodie, hairBack: (q) => (rise(), k < 0.5 && JAKES.hoodie.hairBack(q)) } : JAKES.hoodie;
  person(x, y, s, J, { seed: 1, ...o });
}
const friend = (d, seed) => (x, y, s, o = {}) => person(x, y, s, d, { seed, ...o });
return { jake, hana: friend(LOOKS.hana, 2), zoe: friend(LOOKS.zoe, 4), marcus: friend(LOOKS.marcus, 6), glass, paper };
})();
