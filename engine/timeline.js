// Scene cuts, captions and the final draw(t).
const cutT = [0];
for (let i = 1; i < L.length; i++) if (L[i].s != L[i - 1].s) cutT.push((L[i - 1].b + L[i].a) / 2);
cutT.push(T.dur);
// captions
const caps = [];
L.forEach((l) => {
  const w = l.x.split(" "),
    wt = w.map((x) => x.length + 1.5 + (/[.,]$/.test(x) ? 4 : 0)),
    tot = wt.reduce((a, b) => a + b) - 4;
  const real = l.w && l.w.length == w.length; // word times from the voice; estimated if missing
  let u = l.a,
    ph = [[]];
  w.forEach((x, i) => {
    ph[ph.length - 1].push({ x, a: real ? l.w[i] : u });
    u += (wt[i] / tot) * (l.b - l.a);
    const n = ph[ph.length - 1].map((q) => q.x).join(" ").length;
    if (i < w.length - 1 && (/[.]$/.test(x) || (/,$/.test(x) && n > 8))) ph.push([]);
  });
  ph.forEach((c, pi) => {
    const len = c.map((q) => q.x).join(" ").length,
      n = Math.ceil(len / 21),
      out = [];
    let k = 0;
    for (let m = 0; m < n; m++) {
      const left =
        c
          .slice(k)
          .map((q) => q.x)
          .join(" ").length /
        (n - m);
      const o = [];
      while (
        k < c.length &&
        (m == n - 1 || !o.length || o.map((q) => q.x).join(" ").length + c[k].x.length / 2 + 1 <= left)
      )
        o.push(c[k++]);
      if (o.length) out.push(o);
    }
    out.forEach((o, m) =>
      caps.push({ w: o, a: o[0].a, b: out[m + 1] ? out[m + 1][0].a : ph[pi + 1] ? ph[pi + 1][0].a : l.b + 0.12 }),
    );
  });
});
// Big captions: an episode turns them on with const HOT = { word: color } in scenes.js (words in lower case, as written).
const big = [];
if (typeof HOT !== "undefined")
  L.forEach((l) => {
    const w = l.x.split(" ");
    let b = [];
    w.forEach((x, i) => {
      b.push({ x: x.toUpperCase(), col: HOT[x.toLowerCase()] || K.wh, a: l.w && l.w.length == w.length ? l.w[i] : lerp(l.a, l.b, i / w.length) });
      const len = b.map((q) => q.x).join(" ").length;
      if (i == w.length - 1 || /[.,?]$/.test(x) || len + 1 + w[i + 1].length > 14) {
        if (big.length) big[big.length - 1].b = Math.min(big[big.length - 1].b, b[0].a - 0.04);
        big.push({ w: b, a: b[0].a, b: l.b + 0.3 });
        b = [];
      }
    });
  });
function bigCap(t) {
  const k = big.find((q) => t >= q.a - 0.04 && t < q.b);
  if (!k) return;
  const z = 132,
    gap = 34,
    ws = k.w.map((q) => tw(q.x, z)),
    w = ws.reduce((a, b) => a + b) + gap * (ws.length - 1),
    fit = Math.min(1, 920 / w);
  at(540, 1420, fit * lerp(0.82, 1, back(p(t, k.a - 0.04, 0.16))), 0, () => {
    const each = (f) => k.w.reduce((x, q, i) => (f(q, x), x + ws[i] + gap), -w / 2);
    each((q, x) => {
      g.font = `800 ${z}px B`;
      g.textAlign = "left";
      g.textBaseline = "middle";
      g.lineJoin = "round";
      g.lineWidth = 30;
      g.strokeStyle = "#120E1E";
      sh(10);
      g.strokeText(q.x, x, 0);
      ns();
    });
    each((q, x) => txt(q.x, x, 0, z, q.col, "left"));
  });
}
function cap(t) {
  if (big.length) return bigCap(t);
  const k = caps.find(
    (q, i) => t >= q.a - 0.04 && t < (caps[i + 1] && caps[i + 1].a - q.b < 0.35 ? caps[i + 1].a - 0.04 : q.b + 0.1),
  );
  if (!k) return;
  const z = 76,
    sp = 20,
    ws = k.w.map((q) => tw(q.x, z)),
    w = ws.reduce((a, b) => a + b) + sp * (ws.length - 1);
  at(540, 1500, lerp(0.92, 1, eo(p(t, k.a - 0.04, 0.12))), 0, () => {
    cut(-w / 2 - 38, -66, w + 76, 132, K.wh, 12, Math.floor(k.a * 7), 6);
    let x = -w / 2;
    k.w.forEach((q, i) => {
      const on = t >= q.a && (!k.w[i + 1] || t < k.w[i + 1].a);
      txt(q.x, x, 4, z, on ? K.red : K.ink, "left");
      x += ws[i] + sp;
    });
  });
}
function draw(t) {
  now = t;
  ns();
  g.setTransform(1, 0, 0, 1, 0, 0);
  let i = 0;
  while (i < S.length - 1 && t >= cutT[i + 1]) i++;
  S[i](t);
  for (let j = 1; j < cutT.length - 1; j++) {
    const u = (t - cutT[j]) / 0.3;
    if (u > -1 && u < 1) {
      const y = u < 0 ? lerp(1990, -60, eo(u + 1)) : lerp(-60, -2120, ei(u));
      if (u < 0) torn(-20, y, 1120, 2200, WIPES[j % WIPES.length], j);
      else {
        g.save();
        g.translate(0, y + 2060);
        g.scale(1, -1);
        torn(-20, 0, 1120, 2200, WIPES[j % WIPES.length], j);
        g.restore();
      }
    }
  }
  cap(t);
  g.globalCompositeOperation = "multiply";
  g.drawImage(tex, 0, 0);
  g.globalCompositeOperation = "source-over";
}

if (S.length !== cutT.length - 1)
  throw new Error(`script.json has ${cutT.length - 1} scenes but scenes.js has ${S.length}`);
