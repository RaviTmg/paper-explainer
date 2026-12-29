// Paper cut-out drawing helpers. Everything depends only on the time t.
const g = c.getContext("2d"),
  W = 1080,
  H = 1920,
  L = T.lines,
  ln = (i) => L.find((l) => l.id === i),
  anc = (i) => (T.anchors || []).find((a) => a.id === i),
  // start of line i, or of one of its parts (0 is the first)
  A = (i, part = 0) => {
    const l = ln(i);
    if (l) return l.p ? l.p[part] : l.a;
    const a = anc(i);
    if (!a) throw new Error("Unknown line id " + i);
    const b = ln(a.line);
    return b.a + a.at * (b.b - b.a);
  },
  Z = (i) => ln(i).b;
const K = {
  cream: "#F6E9D0",
  red: "#E2452C",
  mus: "#F3B233",
  ink: "#1D2242",
  teal: "#1E7C78",
  pink: "#F3A48C",
  sky: "#A9D3C6",
  dk: "#143F46",
  wh: "#FFF9EC",
  br: "#8A4B2D",
};
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)),
  lerp = (a, b, p) => a + (b - a) * p;
const p = (t, a, d = 0.4) => cl((t - a) / d),
  eo = (x) => 1 - (1 - x) ** 3,
  ei = (x) => x * x * x,
  io = (x) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2);
const back = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : 1 + 2.4 * (x - 1) ** 3 + 1.4 * (x - 1) ** 2);
const pop = (t, a, d = 0.42) => back(p(t, a, d));
const rnd = (s) => {
  let x = Math.sin(s * 127.1 + 3.7) * 43758.5453;
  return x - Math.floor(x);
};
let now = 0;
const wob = (s, a = 0.006) => (rnd(s + Math.floor(now * 6) * 1.7) - 0.5) * a;
// paper grain
const tex = document.createElement("canvas");
tex.width = W;
tex.height = H;
{
  const x = tex.getContext("2d"),
    d = x.createImageData(W, H);
  let s = 7;
  for (let i = 0; i < d.data.length; i += 4) {
    s = (s * 16807) % 2147483647;
    const v = 236 + (s % 20);
    d.data[i] = d.data[i + 1] = d.data[i + 2] = v;
    d.data[i + 3] = 255;
  }
  x.putImageData(d, 0, 0);
  x.globalAlpha = 0.05;
  for (let i = 0; i < 2600; i++) {
    x.strokeStyle = i % 2 ? "#000" : "#fff";
    x.beginPath();
    const a = rnd(i) * W,
      b = rnd(i + 0.3) * H,
      k = rnd(i + 0.6) * 6.3;
    x.moveTo(a, b);
    x.lineTo(a + Math.cos(k) * 22, b + Math.sin(k) * 22);
    x.stroke();
  }
}
function sh(d) {
  g.shadowColor = "rgba(15,14,35,.38)";
  g.shadowBlur = d * 1.3;
  g.shadowOffsetX = d * 0.45;
  g.shadowOffsetY = d;
}
function ns() {
  g.shadowColor = "transparent";
  g.shadowBlur = g.shadowOffsetX = g.shadowOffsetY = 0;
}
function at(x, y, s, r, f) {
  if (s <= 0) return;
  g.save();
  g.translate(x, y);
  g.rotate(r || 0);
  if (Array.isArray(s)) g.scale(...s);
  else g.scale(s, s);
  f();
  g.restore();
}
function poly(P, col, d = 10) {
  sh(d);
  g.fillStyle = col;
  g.beginPath();
  P.forEach((q, i) => (i ? g.lineTo(...q) : g.moveTo(...q)));
  g.closePath();
  g.fill();
  ns();
}
// rectangle cut by hand: edges wander slightly
function cut(x, y, w, h, col, d = 10, seed = 1, j = 5) {
  const P = [],
    n = 5;
  for (let i = 0; i < n; i++) P.push([x + (w * i) / n, y + (rnd(seed + i) - 0.5) * j]);
  for (let i = 0; i < n; i++) P.push([x + w + (rnd(seed + i + 9) - 0.5) * j, y + (h * i) / n]);
  for (let i = 0; i < n; i++) P.push([x + w - (w * i) / n, y + h + (rnd(seed + i + 19) - 0.5) * j]);
  for (let i = 0; i < n; i++) P.push([x + (rnd(seed + i + 29) - 0.5) * j, y + h - (h * i) / n]);
  poly(P, col, d);
}
function torn(x, y, w, h, col, seed = 1) {
  const P = [[x, y + h]];
  for (let i = 0; i <= 40; i++)
    P.push([x + (w * i) / 40, y + (rnd(seed + i) - 0.5) * 34 + Math.sin(i * 0.5 + seed) * 12]);
  P.push([x + w, y + h]);
  const e = P.map((q) => [q[0], q[1] - 13]);
  e[0][1] = e[e.length - 1][1] = y + h;
  poly(e, K.wh, 24);
  poly(P, col, 0);
}
function blob(x, y, rx, ry, col, d = 8, r = 0) {
  sh(d);
  g.fillStyle = col;
  g.beginPath();
  g.ellipse(x, y, rx, ry, r, 0, 7);
  g.fill();
  ns();
}
function txt(s, x, y, z, col, al = "center") {
  g.font = `800 ${z}px B`;
  g.textAlign = al;
  g.textBaseline = "middle";
  g.fillStyle = col;
  g.fillText(s, x, y);
}
const tw = (s, z) => {
  g.font = `800 ${z}px B`;
  return g.measureText(s).width;
};
function label(s, x, y, z, bg, fg, k, r = 0, seed = 1) {
  at(x, y, k, r + wob(seed), () => {
    const w = tw(s, z) + z * 0.9;
    cut(-w / 2, -z * 0.78, w, z * 1.56, bg, 12, seed, 7);
    txt(s, 0, z * 0.03, z, fg);
  });
}
function limb(P, w, col, d = 6) {
  sh(d);
  g.strokeStyle = col;
  g.lineWidth = w;
  g.lineCap = "round";
  g.lineJoin = "round";
  g.beginPath();
  g.moveTo(...P[0]);
  P.length > 2 ? g.quadraticCurveTo(...P[1], ...P[2]) : g.lineTo(...P[1]);
  g.stroke();
  ns();
}
// person, feet at origin, ~560 tall. hands in local coords
function man(x, y, s, o = {}) {
  const t = now,
    b = Math.sin(t * 2.2 + (o.id || 0)) * 3,
    sl = o.slump || 0,
    sk = o.skin || "#D98E63",
    sr = o.shirt || K.mus;
  at(x, y, [s * (o.flip ? -1 : 1), s], wob(o.id || 3, 0.008), () => {
    g.fillStyle = "rgba(15,14,35,.2)";
    g.beginPath();
    g.ellipse(0, 6, 120, 18, 0, 0, 7);
    g.fill();
    const st = o.walk ? Math.sin(o.walk) * 46 : 0;
    limb(
      [
        [-28, -230],
        [-34 - st, -14],
      ],
      50,
      o.pants || K.ink,
    );
    limb(
      [
        [28, -230],
        [34 + st, -14],
      ],
      50,
      o.pants || K.ink,
    );
    cut(-68 - st, -24, 66, 28, K.br, 4, 2, 3);
    cut(6 + st, -24, 66, 28, K.br, 4, 3, 3);
    const ty = b + sl * 26,
      hl = o.hl || [-112, -230 + sl * 30],
      hr = o.hr || [112, -230 + sl * 30];
    if (!o.front) limb([[-66, -400 + ty], [-120, -320 + ty], hl], 38, sr);
    if (!o.front) blob(hl[0], hl[1], 23, 23, sk, 4);
    poly(
      [
        [-84, -425 + ty],
        [-40, -446 + ty],
        [40, -446 + ty],
        [84, -425 + ty],
        [74, -205],
        [-74, -205],
      ],
      sr,
      10,
    );
    poly(
      [
        [-24, -446 + ty],
        [24, -446 + ty],
        [0, -396 + ty],
      ],
      sk,
      0,
    );
    if (o.tie)
      poly(
        [
          [-10, -400 + ty],
          [10, -400 + ty],
          [16, -290 + ty],
          [0, -268 + ty],
          [-16, -290 + ty],
        ],
        o.tie,
        4,
      );
    limb([[66, -400 + ty], o.er || [122, -320 + ty], hr], 38, sr);
    blob(hr[0], hr[1], 23, 23, sk, 4);
    at(sl * 16, -505 + ty + sl * 14, 1, (o.tilt || 0) + sl * 0.16, () => {
      blob(0, 0, 60, 70, sk, 9);
      const hc = o.hair || K.ink;
      sh(5);
      g.fillStyle = hc;
      g.beginPath();
      if (o.bun) {
        g.arc(0, -84, 30, 0, 7);
        g.fill();
        g.beginPath();
        g.moveTo(-66, 14);
        g.bezierCurveTo(-86, -100, 86, -100, 66, 14);
        g.bezierCurveTo(54, -30, 10, -42, -14, -44);
        g.bezierCurveTo(-40, -36, -58, -20, -66, 14);
      } else {
        g.moveTo(-62, -8);
        g.bezierCurveTo(-84, -96, 44, -112, 64, -44);
        g.lineTo(62, -6);
        g.bezierCurveTo(50, -34, 8, -30, -22, -42);
        g.bezierCurveTo(-44, -36, -54, -26, -62, -8);
      }
      g.fill();
      ns();
      const bl = (t + (o.id || 0) * 0.7) % 3.1 < 0.12;
      g.fillStyle = K.ink;
      for (const e of [-20, 24]) {
        g.beginPath();
        g.ellipse(e, 4, 6.5, bl ? 1.5 : 8, 0, 0, 7);
        g.fill();
      }
      g.strokeStyle = K.ink;
      g.lineWidth = 6;
      g.lineCap = "round";
      g.beginPath();
      const m = o.mood ?? 0.5;
      if (o.talk && Math.sin(t * 17) > -0.2) {
        g.ellipse(4, 33, 12, 9 + 4 * Math.sin(t * 23), 0, 0, 7);
        g.fill();
      } else {
        g.moveTo(-14, 32 - m * 4);
        g.quadraticCurveTo(3, 32 + m * 16, 20, 32 - m * 4);
        g.stroke();
      }
      if (o.brow) {
        g.beginPath();
        g.moveTo(-32, -18);
        g.lineTo(-10, -24);
        g.moveTo(14, -24);
        g.lineTo(36, -18);
        g.stroke();
      }
    });
  });
}
// door, base-left origin; o: 0 shut..1 open
function door(x, y, w, h, col, o = 0, glow = K.wh, kn = 1, panels = 1) {
  cut(x - w * 0.09, y - h - w * 0.09, w * 1.18, h + w * 0.09, K.wh, 16, x * 0.1 + 3, 5);
  g.fillStyle = o > 0 ? glow : K.ink;
  g.fillRect(x, y - h, w, h);
  const q = 1 - o * 0.72,
    k = h * 0.07 * o;
  const P = [
    [x, y - h],
    [x + w * q, y - h - k],
    [x + w * q, y + k],
    [x, y],
  ];
  poly(P, col, 14);
  g.save();
  g.beginPath();
  P.forEach((a, i) => (i ? g.lineTo(...a) : g.moveTo(...a)));
  g.clip();
  g.fillStyle = "rgba(20,15,40,.2)";
  const pn = [
    [0.14, 0.07, 0.72, 0.36],
    [0.14, 0.5, 0.72, 0.42],
  ];
  pn.slice(0, panels >= 1 ? 2 : 0).forEach((r) => {
    g.fillRect(x + w * q * r[0], y - h + h * r[1], w * q * r[2], h * r[3]);
  });
  g.restore();
  if (kn) blob(x + w * q * 0.87, y - h * 0.465, w * 0.052, w * 0.052, col == K.mus ? K.ink : K.mus, 5);
}
function bubble(x, y, w, h, col, k, dir = 1, seed = 1) {
  at(x, y, k, wob(seed), () => {
    sh(10);
    g.fillStyle = col;
    g.beginPath();
    g.roundRect(-w / 2, -h / 2, w, h, 34);
    // same direction as the rectangle, or the overlap is left unfilled
    const tail = [
      [30 * dir, h / 2 - 4],
      [-44 * dir, h / 2 + 46],
      [-26 * dir, h / 2 - 4],
    ];
    (dir > 0 ? tail : tail.reverse()).forEach((q, i) => (i ? g.lineTo(...q) : g.moveTo(...q)));
    g.fill();
    ns();
  });
}
function rays(x, y, col, n, r, a) {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.fillStyle = col;
  for (let i = 0; i < n; i++) {
    g.rotate(6.2832 / n);
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(r, -r * 0.11);
    g.lineTo(r, r * 0.11);
    g.fill();
  }
  g.restore();
}
const bg = (x) => {
  g.fillStyle = x;
  g.fillRect(0, 0, W, H);
};
const cam = (s, x, y, f) => {
  g.save();
  g.translate(540, 850);
  g.scale(s, s);
  g.translate(-540 + x, -850 + y);
  f();
  g.restore();
};
function room(wall, floor) {
  bg(wall);
  g.fillStyle = "rgba(255,255,255,.07)";
  for (let i = 0; i < 8; i++) g.fillRect(i * 160 - 20, -200, 70, 1500);
  cut(-300, 1185, 1700, 34, K.wh, 8, 4, 4);
  cut(-300, 1215, 1700, 1000, floor, 0, 5, 4);
}

// Spotlight look. Draw the room and the people behind, call dim(), then beam(), then the main character, then edges().
const DARKROOM = "#16242C";
function dim(dark = 0.6, blur = 8) {
  g.save();
  g.setTransform(1, 0, 0, 1, 0, 0);
  if (blur > 0.3) {
    g.filter = `blur(${blur}px)`;
    g.drawImage(c, 0, 0);
    g.filter = "none";
  }
  g.fillStyle = `rgba(12,10,26,${dark})`;
  g.fillRect(0, 0, W, H);
  g.restore();
}
function beam(k = 1, x = 540) {
  if (k <= 0) return;
  g.save();
  g.globalCompositeOperation = "screen";
  g.filter = "blur(26px)";
  const l = g.createLinearGradient(0, 0, 0, 1700);
  l.addColorStop(0, `rgba(255,205,120,${0.6 * k})`);
  l.addColorStop(1, `rgba(255,170,80,${0.08 * k})`);
  g.fillStyle = l;
  g.beginPath();
  g.moveTo(x - 90, -80);
  g.lineTo(x + 110, -80);
  g.lineTo(x + 470, 1960);
  g.lineTo(x - 450, 1960);
  g.fill();
  g.restore();
}
function edges(k = 1) {
  if (k <= 0) return;
  const v = g.createRadialGradient(540, 900, 420, 540, 940, 1250);
  v.addColorStop(0, "rgba(8,6,20,0)");
  v.addColorStop(1, `rgba(8,6,20,${0.86 * k})`);
  g.fillStyle = v;
  g.fillRect(0, 0, W, H);
}
// small rounded sign, such as "1 of 6"
function pill(s, x, y, k = 1) {
  at(x, y, k, 0, () => {
    const w = tw(s, 46) + 80;
    sh(8);
    g.fillStyle = K.ink;
    g.beginPath();
    g.roundRect(-w / 2, -37, w, 74, 37);
    g.fill();
    ns();
    g.strokeStyle = K.mus;
    g.lineWidth = 4;
    g.stroke();
    txt(s, 0, 2, 46, K.mus);
  });
}
