// Season 1, episode 1 pictures. S holds one function per scene; A(id)/Z(id) = start/end of a spoken line.
const WIPES = [K.red, K.mus, K.ink, K.mus, K.ink, K.mus, K.pink, K.mus]; // color of the paper sheet before each scene
const maya = { id: 2, shirt: K.mus, skin: "#A8623E", bun: 1 };
const ben = { id: 1, shirt: K.sky, skin: "#D98E63", hair: K.br };
const lena = { id: 5, shirt: K.pink, skin: "#E8B088", hair: "#5B2A1C", bun: 1 };
const omar = { id: 7, shirt: "#7C86C6", skin: "#C98A5E" };

// Maya's idea: a small paper picture of mountains, centered on the origin
function mountains(w, h) {
  cut(-w / 2, -h / 2, w, h, K.sky, 12, 6, 6);
  g.save();
  g.beginPath();
  g.rect(-w / 2 + 8, -h / 2 + 8, w - 16, h - 16);
  g.clip();
  blob(w * 0.28, -h * 0.22, h * 0.12, h * 0.12, K.mus, 4);
  const hill = (x, top, half, col) => {
    poly(
      [
        [x - half, h / 2],
        [x, top],
        [x + half, h / 2],
      ],
      col,
      6,
    );
    const k = 0.26;
    poly(
      [
        [x - half * k, lerp(top, h / 2, k)],
        [x, top],
        [x + half * k, lerp(top, h / 2, k)],
        [x + half * 0.08, lerp(top, h / 2, k * 0.75)],
        [x - half * 0.08, lerp(top, h / 2, k * 1.15)],
      ],
      K.wh,
      0,
    );
  };
  hill(w * 0.18, -h * 0.12, w * 0.36, K.teal);
  hill(-w * 0.14, -h * 0.34, w * 0.4, K.dk);
  g.restore();
}
// thought cloud above a head; the small dots lead down to (dx, dy)
function thought(x, y, k, dx, dy, f) {
  at(x, y, k, wob(4), () => {
    blob(dx, dy, 15, 15, K.wh, 5);
    blob(dx * 0.75, dy * 0.8, 25, 23, K.wh, 5);
    sh(12);
    g.fillStyle = K.wh;
    g.beginPath();
    for (const [a, b, r] of [
      [-150, 20, 95],
      [-70, -65, 110],
      [70, -70, 115],
      [155, 15, 95],
      [60, 70, 100],
      [-65, 72, 100],
    ]) {
      g.moveTo(a + r, b);
      g.arc(a, b, r, 0, 7);
    }
    g.fill();
    ns();
    f();
  });
}
const say = (words, x, y, w, h, z, k, dir = 1, col = K.wh, ink = K.ink) => {
  bubble(x, y, w, h, col, k, dir, x);
  at(x, y, k, wob(x), () => words.forEach((s, i) => txt(s, 0, (i - (words.length - 1) / 2) * z * 1.08 + 3, z, ink)));
};
// paper rings that grow and shrink like a slow breath
function breath(x, y, t, a, k) {
  const r = 1 + 0.16 * Math.sin((t - a) * 2.6);
  for (const [q, c] of [
    [400, "rgba(255,249,236,.16)"],
    [310, "rgba(255,249,236,.24)"],
    [220, "rgba(255,249,236,.34)"],
  ])
    blob(x, y, q * r * k, q * r * k, c, 0);
}

const S = [
  (t) => {
    // hook: the question, then nothing
    const b = A(2) + 0.62,
      k = t >= b,
      im = p(t, b, 0.4),
      q = im > 0 && im < 1 ? Math.sin(im * 26) * (1 - im) * 22 : 0,
      z = 1 + 0.035 * t;
    g.save();
    g.translate(540 + q, 900);
    g.scale(z, z);
    g.translate(-540, -900);
    if (!k) {
      bg(K.red);
      rays(540, 900, "rgba(255,255,255,.1)", 16, 1900, t * 0.12);
      man(540, 2080, 2.35, { ...maya, mood: -0.2, brow: 1 });
      say(["What do", "you think?"], 540, 385, 800, 330, 142, 1 + 0.03 * Math.sin(t * 9), 1);
    } else {
      bg("#EFE6D2");
      man(540, 2080, 2.35, { ...maya, mood: -1.2, brow: 1 });
      at(540, 400, lerp(1.5, 1, eo(p(t, b, 0.18))), -0.03, () => {
        cut(-420, -165, 840, 330, K.wh, 26, 4, 10);
        g.setLineDash([26, 20]);
        g.strokeStyle = "#C9BC9E";
        g.lineWidth = 7;
        g.strokeRect(-385, -130, 770, 260);
        g.setLineDash([]);
        txt("...", 0, -22, 190, K.ink);
      });
    }
    g.restore();
  },
  (t) => {
    // the trip, the idea, the stares
    const m = pop(t, A(3) + 0.15) * (1 - ei(p(t, A(4) - 0.2, 0.25))),
      i = pop(t, A(4) + 0.3),
      l = eo(p(t, A(5) + 0.45, 0.35)),
      z = io(p(t, A(5) + 0.3, 1.1));
    cam(1 + 0.1 * z, -20 * z, 0, () => {
      room(K.teal, K.dk);
      if (l > 0) {
        g.fillStyle = `rgba(255,243,201,${0.3 * l})`;
        g.beginPath();
        g.moveTo(520, 100);
        g.lineTo(680, 100);
        g.lineTo(790, 1400);
        g.lineTo(410, 1400);
        g.fill();
      }
      const look = l > 0 ? { hr: [lerp(112, 158, l), lerp(-230, -390, l)], er: [132, -350] } : {};
      man(150, 1340, 0.92, { ...ben, mood: 0.8, talk: t > A(3) && t < Z(3), ...look });
      man(365, 1310, 0.88, { ...lena, mood: 0.8, ...look });
      man(925, 1340, 0.92, { ...omar, flip: 1, mood: 0.8, ...look });
      man(605, 1360, 0.95, {
        ...maya,
        mood: l > 0 ? -1 : i > 0 ? 1.2 : 0.4,
        brow: l > 0,
        slump: 0.35 * l,
      });
    });
    at(540, 470, m, -0.02 + wob(2), () => {
      cut(-330, -185, 660, 370, K.cream, 18, 3, 8);
      txt("Where to?", 0, -95, 104, K.ink);
      g.setLineDash([20, 18]);
      g.strokeStyle = K.red;
      g.lineWidth = 9;
      g.beginPath();
      g.moveTo(-240, 110);
      g.bezierCurveTo(-120, -40, 60, 170, 220, 55);
      g.stroke();
      g.setLineDash([]);
      blob(-240, 110, 20, 20, K.teal, 4);
      blob(220, 55, 26, 26, K.red, 5);
    });
    const shr = lerp(1, 0.72, l),
      j = l * Math.sin(t * 34) * 5;
    thought(620 + j, 470, i * shr, -10, 235, () => mountains(300, 210));
  },
  (t) => {
    // the missed moment
    const later = t >= A(7) - 0.1,
      say2 = pop(t, A(7) + 1.35),
      love = pop(t, A(8) + 0.1),
      j = love > 0 ? Math.abs(Math.sin((t - A(8)) * 7)) * 34 * (1 - p(t, A(8) + 1.2, 0.8)) : 0;
    room("#2A3160", "#1D2242");
    const up = love > 0 ? { hr: [130, -560], hl: [-130, -560], er: [140, -420] } : {};
    man(600, 1330 - j, 0.92, { ...ben, mood: love > 0 ? 1.3 : 0.4, ...up });
    man(890, 1350 - j * 0.6, 0.95, {
      ...omar,
      mood: love > 0 ? 1.3 : 0.6,
      talk: say2 > 0 && t < Z(7),
      hr: [105, -300],
    });
    man(235, 1370, 1.05, {
      ...maya,
      mood: later ? -1 : -0.4,
      brow: 1,
      talk: t > A(6) + 0.6 && t < Z(6),
      slump: later ? 0.25 + 0.55 * eo(p(t, A(8), 0.6)) : 0.25,
    });
    const u = pop(t, A(6) + 0.65) * (1 - ei(p(t, A(7) - 0.2, 0.25)));
    say(["Um...", "anything", "is fine"], 350, 465, 580, 400, 104, u, 1);
    label("2 minutes later", 540, 330, 96, K.mus, K.ink, pop(t, A(7) + 0.05) * (1 - p(t, A(8) - 0.1, 0.2)), -0.03, 5);
    bubble(800, 585, 380, 270, K.wh, say2, -1, 6);
    at(800, 585, say2, wob(6), () => mountains(310, 205));
    label("Love it!", 540, 325, 140, K.red, K.wh, love, -0.04, 7);
    label("Her idea", 235, 690, 66, K.wh, K.ink, pop(t, A(8) + 0.75), 0.04, 8);
  },
  (t) => {
    // why she froze
    const s1 = p(t, A(10) - 0.2, 0.3),
      s2 = io(p(t, A(11) - 0.25, 0.4)),
      ice = 1 - s1;
    bg(K.red);
    rays(540, 850, "rgba(255,255,255,.08)", 18, 1700, t * 0.08);
    cut(-40, 1230, 1160, 900, "#A92E20", 14, 6, 8);
    man(540, 1380, 1.12, {
      ...maya,
      mood: -0.8,
      brow: 1,
      slump: 0.2 * s1,
      hl: s1 > 0 ? [-150, -330 + 26 * Math.sin(t * 9) * (1 - s2)] : undefined,
      hr: s1 > 0 ? [150, -330 - 26 * Math.sin(t * 9) * (1 - s2)] : undefined,
      er: s1 > 0 ? [150, -390] : undefined,
    });
    if (ice > 0) {
      g.globalAlpha = 0.62 * ice;
      cut(330, 650, 420, 750, "#BFE6F2", 14, 3, 14);
      g.globalAlpha = 0.8 * ice;
      limb([[385, 760], [450, 700]], 14, K.wh, 0);
      limb([[385, 840], [520, 715]], 14, K.wh, 0);
      g.globalAlpha = 1;
    }
    at(540, 430, pop(t, A(9) + 0.05, 0.3) * ice, -0.05 + wob(3), () => {
      cut(-300, -150, 600, 300, K.ink, 22, 4, 10);
      txt("WHY?", 0, 10, 180, K.cream);
    });
    // answers she throws away
    if (s1 > 0 && s2 < 1)
      [
        ["Too simple", 290, 500, -0.07, K.wh],
        ["Too silly", 800, 560, 0.06, K.sky],
        ["Wrong?", 230, 715, 0.05, K.pink],
        ["Boring?", 850, 760, -0.05, K.wh],
      ].forEach(([w, x, y, r, c], i) => {
        const a = A(10) + 0.25 + i * 0.36;
        label(w, x, y, 68, c, K.ink, pop(t, a) * (1 - s2), r, i + 3);
      });
    label("Perfect answer?", 540, 325, 100, K.ink, K.cream, pop(t, A(10) + 0.05) * (1 - s2), -0.02, 9);
    // two jobs at once
    const a = pop(t, A(11) + 0.35),
      b = pop(t, A(11) + 1.25),
      f = ei(p(t, Z(11) - 0.75, 0.6));
    label("Search", 285, 560 + 14 * Math.sin(t * 5), 100, K.teal, K.wh, a, -0.05, 4);
    at(0, f * 640, 1, 0, () => label("Talk", 815, 560 - 14 * Math.sin(t * 5), 100, K.wh, K.ink, b, 0.05 + f * 0.5, 5));
    label("Both at once?", 540, 325, 100, K.ink, K.cream, pop(t, A(11) + 0.1), 0.02, 6);
  },
  (t) => {
    // what her friends wanted, and where the idea comes from
    const m = io(p(t, A(13) - 0.35, 0.5)),
      x = p(t, A(12) + 1.25, 0.35);
    room(K.teal, K.dk);
    man(190, 1340, 0.95, { ...ben, mood: 1, hr: m > 0 ? [150, -300] : undefined });
    man(890, 1340, 0.95, { ...omar, flip: 1, mood: 1, talk: t > A(13) && t < Z(13), hr: m > 0 ? [150, -300] : undefined });
    man(540, 1370, 1.02, { ...maya, mood: lerp(-0.4, 1, m) });
    at(540, 480 - m * 900, 1, -0.03 + wob(3), () => {
      cut(-360, -185, 720, 370, K.mus, 22, 4, 9);
      txt("Perfect", 0, -68, 150, K.ink);
      txt("answer", 0, 72, 150, K.ink);
      const l = (P, k) => k > 0 && limb([P[0], [lerp(P[0][0], P[1][0], k), lerp(P[0][1], P[1][1], k)]], 34, K.red, 10);
      l([[-330, -140], [330, 140]], cl(x * 2));
      l([[330, -140], [-330, 140]], cl(x * 2 - 1));
    });
    const c = pop(t, A(13) + 0.15);
    at(540, 345, c, 0.012 + wob(7), () => {
      cut(-425, -125, 850, 250, K.wh, 16, 7, 7);
      txt("An idea from", 0, -78, 54, K.red);
      txt("Think Faster, Talk Smarter", 0, -6, 60, K.ink);
      txt("Matt Abrahams", 0, 68, 54, K.teal);
    });
    say(["What do YOU", "think?"], 735, 600, 600, 215, 84, pop(t, A(13) + 1.1), -1, K.mus);
  },
  (t) => {
    // three steps
    const n = [A(15), A(16), A(17)],
      on = t < n[0] - 0.15 ? 0 : t < n[1] - 0.15 ? 1 : t < n[2] - 0.15 ? 2 : 3;
    bg(K.sky);
    cut(-40, 1270, 1160, 900, K.teal, 14, 6, 8);
    if (on == 1) breath(540, 1010, t, n[0], eo(p(t, n[0] + 0.1, 0.6)));
    const stop = pop(t, A(-2) + 0.05) * (1 - ei(p(t, A(27) - 0.1, 0.2)));
    man(540, 1400, 0.9, {
      ...maya,
      mood: on ? 0.9 : 0.4,
      talk: (t > A(26) && t < Z(26)) || (t > A(27) && t < Z(27)),
      hl: on == 1 ? [-45, -330] : undefined,
      hr: on == 1 ? [45, -330] : on > 1 ? [150, -360 + 12 * Math.sin(t * 6)] : undefined,
      er: on == 1 ? [120, -300] : on > 1 ? [140, -330] : undefined,
    });
    // step counter
    [1, 2, 3].forEach((i) => {
      const a = on == i;
      at(540 + (i - 2) * 200, 300, pop(t, A(14) + 0.55 + i * 0.2) * (a ? 1.18 : 0.9), wob(i), () => {
        blob(0, 0, 66, 66, a ? K.red : i < on ? K.teal : K.wh, 9);
        txt(i, 0, 5, 88, a || i < on ? K.wh : K.ink);
      });
    });
    ["Take a breath", "Say your point", "Give one reason"].forEach((w, i) => {
      const o = i < 2 ? 1 - ei(p(t, n[i + 1] - 0.25, 0.22)) : 1;
      label(w, 540, 470, 104, K.ink, K.cream, pop(t, n[i] + 0.3) * o, [-0.02, 0.02, -0.02][i], i + 4);
    });
    const o1 = 1 - ei(p(t, n[1] - 0.25, 0.22)),
      o2 = 1 - ei(p(t, n[2] - 0.25, 0.22));
    label("Pausing is fine", 540, 660, 76, K.wh, K.teal, pop(t, A(25) + 0.15) * o1, 0.02, 8);
    const k2 = pop(t, A(26) + 0.05) * o2;
    bubble(540, 675, 420, 240, K.wh, k2, 1, 3);
    at(540, 675, k2, wob(3), () => mountains(350, 180));
    say(["We need", "some quiet"], 540, 675, 610, 230, 92, pop(t, A(27) + 0.05), 1);
    at(850, 860, stop, 0.06, () => {
      const P = [];
      for (let i = 0; i < 8; i++) P.push([Math.cos((i + 0.5) * 0.7854) * 130, Math.sin((i + 0.5) * 0.7854) * 130]);
      poly(P, K.red, 16);
      txt("Stop", 0, 4, 90, K.wh);
    });
  },
  (t) => {
    // the same group, a different ending
    const br = eo(p(t, A(18) + 1.0, 0.6)) * (1 - p(t, A(19) - 0.15, 0.2)),
      p1 = pop(t, A(19) + 0.1),
      p2 = pop(t, A(-1) + 0.05),
      off = 1 - ei(p(t, A(20) - 0.15, 0.25)),
      no = pop(t, A(20) + 0.2) * (1 - ei(p(t, A(21) - 0.1, 0.25))),
      h = p(t, A(21) + 0.1, 0.4);
    cam(1 + 0.05 * io(h), 0, 0, () => {
      room(K.pink, K.red);
      if (br > 0) breath(605, 980, t, A(18), br * 0.85);
      if (h > 0) rays(605, 900, `rgba(255,255,255,${0.16 * h})`, 16, 1500, t * 0.1);
      const near = h > 0 ? { hr: [118, -300] } : {};
      man(150, 1340, 0.92, { ...ben, shirt: K.teal, mood: h > 0 ? 1 : 0.6, ...near });
      man(365, 1310, 0.88, { ...lena, shirt: K.wh, mood: h > 0 ? 1 : 0.6, ...near });
      man(925, 1340, 0.92, {
        ...omar,
        flip: 1,
        mood: h > 0 ? 0.7 : no > 0 ? -0.5 : 0.6,
        brow: no > 0,
        talk: (t > A(18) + 0.1 && t < A(18) + 1) || (no > 0 && t < Z(20)),
        hr: no > 0 ? [60, -420] : undefined,
        er: no > 0 ? [140, -330] : undefined,
      });
      man(605, 1360, 0.95, {
        ...maya,
        mood: h > 0 ? 1.3 : 0.7,
        talk: t > A(19) && t < Z(19),
        hr: p1 > 0 && off > 0 ? [140, -380 + 12 * Math.sin(t * 7)] : undefined,
        er: p1 > 0 && off > 0 ? [140, -330] : undefined,
      });
    });
    say(["What do", "you think?"], 745, 520, 570, 260, 96, pop(t, A(18) + 0.1) * (1 - ei(p(t, A(18) + 1.0, 0.25))), -1);
    at(330, 480, p1 * off, -0.04 + wob(5), () => {
      cut(-215, -190, 430, 380, K.wh, 18, 5, 8);
      at(0, -42, 1, 0, () => mountains(360, 220));
      txt("1 point", 0, 130, 78, K.ink);
    });
    at(780, 480, p2 * off, 0.04 + wob(6), () => {
      cut(-215, -190, 430, 380, K.wh, 18, 6, 8);
      txt("Quiet", 0, -50, 130, K.teal);
      txt("1 reason", 0, 130, 78, K.ink);
    });
    say(["I like", "beaches"], 765, 520, 520, 260, 100, no, -1, K.mus);
    label("They heard her", 540, 400, 112, K.ink, K.cream, pop(t, A(21) + 0.75), -0.03, 7);
  },
  (t) => {
    // try it, then the end card
    const e = io(p(t, A(23) - 0.4, 0.55));
    bg(K.teal);
    rays(540, 800, "rgba(255,255,255,.08)", 18, 1700, t * 0.08);
    cut(-40, 1230, 1160, 900, K.dk, 14, 6, 8);
    if (e < 1) {
      man(250, 1370, 1.02, { ...maya, mood: 1, hr: [150, -400], er: [140, -340] });
      at(660, 720, pop(t, A(22) + 0.05), 0.03 + wob(4), () => {
        cut(-330, -400, 660, 800, K.wh, 22, 4, 9);
        g.fillStyle = K.red;
        g.fillRect(-326, -396, 652, 150);
        txt("This week", 0, -318, 104, K.wh);
        ["Breathe", "One point", "One reason", "Stop"].forEach((w, i) => {
          const y = -165 + i * 148,
            k = p(t, A(22) + 0.45 + i * 0.22, 0.25);
          cut(-285, y - 36, 72, 72, K.cream, 5, i + 3, 4);
          txt(w, -180, y + 3, 84, K.ink, "left");
          if (k > 0) {
            limb([[-272, y], [-272 + 20 * cl(k * 2), y + 20 * cl(k * 2)]], 14, K.teal, 0);
            if (k > 0.5) limb([[-252, y + 20], [-252 + 48 * (k * 2 - 1), y + 20 - 58 * (k * 2 - 1)]], 14, K.teal, 0);
          }
        });
      });
    }
    if (e > 0) {
      torn(-20, lerp(2000, -60, e), 1120, 2100, K.red, 5);
      if (e > 0.9) {
        const a = A(23) + 0.2,
          q = pop(t, A(24) + 0.45);
        label("Find your voice", 540, 330, 112, K.mus, K.ink, pop(t, a), -0.025, 7);
        man(540, 1290, 1, { ...maya, mood: 1.1, talk: t > A(23) && t < Z(23), hr: [140, -400 + 12 * Math.sin(t * 5)], er: [140, -340] });
        say(["When did you", "stay quiet?"], 540, 560, 740, 240, 94, q, 1);
        at(540, 1375, pop(t, a + 0.5), 0, () => txt("Season 1: Stop freezing, 1 of 6", 0, 0, 56, K.cream));
      }
    }
  },
];
