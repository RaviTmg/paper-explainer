// Season 1, episode 1 pictures. S holds one function per scene; A(id)/Z(id) = start/end of a spoken line.
const WIPES = [K.red, K.mus, K.ink, K.mus, K.ink, K.mus, K.pink, K.mus]; // color of the paper sheet before each scene
const maya = { id: 2, shirt: K.mus, skin: "#A8623E", bun: 1 };
const ben = { id: 1, shirt: K.sky, skin: "#D98E63", hair: K.br };
const lena = { id: 5, shirt: K.wh, skin: "#E8B088", hair: "#5B2A1C", bun: 1 };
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
// her second idea: a beach, same size and style as the mountains
function beach(w, h) {
  cut(-w / 2, -h / 2, w, h, K.sky, 12, 8, 6);
  g.save();
  g.beginPath();
  g.rect(-w / 2 + 8, -h / 2 + 8, w - 16, h - 16);
  g.clip();
  blob(-w * 0.27, -h * 0.22, h * 0.13, h * 0.13, K.red, 4);
  cut(-w, 0, w * 2, h, K.teal, 4, 3, 6);
  blob(w * 0.05, h * 0.56, w * 0.62, h * 0.32, K.mus, 5);
  limb([[w * 0.2, h * 0.34], [w * 0.13, -h * 0.12]], h * 0.035, K.br, 0);
  poly([[-w * 0.08, -h * 0.02], [w * 0.02, -h * 0.24], [w * 0.16, -h * 0.28], [w * 0.29, -h * 0.17], [w * 0.36, h * 0.0]], K.pink, 5);
  g.restore();
}
// a red cross drawn over something, k from 0 to 1
function cross(w, h, k, z = 26) {
  const l = (a, b, q) => q > 0 && limb([a, [lerp(a[0], b[0], q), lerp(a[1], b[1], q)]], z, K.red, 8);
  l([-w / 2, -h / 2], [w / 2, h / 2], cl(k * 2));
  l([w / 2, -h / 2], [-w / 2, h / 2], cl(k * 2 - 1));
}
const S = [
  (t) => {
    // hook: it was not blank. There were answers, and each one got a no
    const go = A(2) - 0.12,
      z = 1 + 0.03 * t,
      hit = (i) => A(2, 1) - 0.4 + i * 0.35,
      q = [0, 1, 2].reduce((a, i) => a + (t > hit(i) && t < hit(i) + 0.25 ? Math.sin((t - hit(i)) * 50) * 12 * (1 - (t - hit(i)) / 0.25) : 0), 0);
    bg(K.red);
    rays(540, 900, "rgba(255,255,255,.1)", 16, 1900, t * 0.12);
    g.save();
    g.translate(540 + q, 900);
    g.scale(z, z);
    g.translate(-540, -900);
    man(540, 2080, 2.35, { ...maya, mood: t > hit(0) ? -1.1 : -0.3, brow: 1 });
    at(540, 435 - 900 * ei(p(t, go - 0.1, 0.3)), 1, -0.03 + wob(3), () => {
      cut(-420, -165, 840, 330, K.wh, 26, 4, 10);
      g.setLineDash([26, 20]);
      g.strokeStyle = "#C9BC9E";
      g.lineWidth = 7;
      g.strokeRect(-385, -130, 770, 260);
      g.setLineDash([]);
      txt("Blank?", 0, 8, 200, K.ink);
      cross(640, 170, p(t, lerp(A(1), Z(1), 0.32), 0.35), 34);
    });
    [
      ["Maybe...", 295, 305, -0.05],
      ["I think...", 735, 325, 0.05],
      ["What if...", 500, 505, -0.02],
    ].forEach(([w, x, y, r], i) =>
      at(x, y, pop(t, go + 0.1 + i * 0.14), r + wob(i + 4), () => {
        cut(-215, -85, 430, 170, K.wh, 16, i + 3, 7);
        txt(w, 0, 6, 92, K.ink);
        at(150, 78, 0.75 * pop(t, hit(i), 0.22), -0.16, () => {
          cut(-120, -72, 240, 144, K.ink, 14, i + 5, 6);
          txt("NO", 0, 6, 128, K.wh);
        });
      }),
    );
    g.restore();
  },
  (t) => {
    // the question, from the start
    const z = lerp(1.8, 1, io(p(t, A(4) + 0.1, 0.9))),
      ask = pop(t, A(5, 1)),
      l = eo(p(t, Z(5) - 0.95, 0.35));
    cam(z, -65 * p(z, 1, 0.8), -30 * p(z, 1, 0.8), () => {
      room(K.teal, K.dk);
      if (l > 0) {
        g.fillStyle = `rgba(255,243,201,${0.3 * l})`;
        poly([[530, -60], [670, -60], [790, 1400], [410, 1400]], g.fillStyle, 0);
      }
      const look = l > 0 ? { hr: [lerp(112, 158, l), lerp(-230, -390, l)], er: [132, -350] } : {};
      man(168, 1340, 0.92, { ...ben, mood: 0.8, talk: t > A(5, 1) && t < Z(5) - 0.1, ...look });
      man(365, 1310, 0.88, { ...lena, mood: 0.8, ...look });
      man(908, 1340, 0.92, { ...omar, flip: 1, mood: 0.8, ...look });
      man(605, 1360, 0.95, { ...maya, mood: l > 0 ? -0.8 : 0.3, brow: l > 0, slump: 0.3 * l });
    });
    label("Watch Maya", 540, 400, 120, K.mus, K.ink, pop(t, A(4) + 0.05) * (1 - ei(p(t, A(5, 1) - 0.25, 0.22))), -0.03, 5);
    say(["Where should", "we go?"], 440, 480, 740, 280, 100, ask, 1);
  },
  (t) => {
    // inside her head: every idea gets a no
    const um = A(10, 1),
      cloud = pop(t, A(6) - 0.15) * (1 - ei(p(t, um - 0.3, 0.25)));
    bg("#2A3160");
    rays(540, 560, "rgba(255,255,255,.05)", 16, 1700, t * 0.06);
    cut(-40, 1230, 1160, 900, "#4A5596", 14, 6, 8);
    const ideas = [
      [6, 7, A(6, 1) - A(6), mountains, 205, "Too boring"],
      [8, 9, 0.1, beach, 875, "Too obvious"],
    ];
    const no = (t > A(7) && t < A(8)) || t > A(9);
    man(540, 1395, 1, {
      ...maya,
      mood: no ? -0.8 : 0.9,
      brow: no,
      talk: t > um && t < Z(10),
      slump: 0.3 * p(t, um, 0.4),
      hl: t > A(7) && t < A(7) + 0.8 ? [-165, -350] : undefined,
      hr: t > A(9) && t < A(9) + 0.8 ? [165, -350] : undefined,
    });
    thought(540, 465, cloud * 1.35, 0, 172, () => {});
    ideas.forEach(([a, b, d, pic, x, why], i) => {
      const q = p(t, Z(b) - 0.05, 0.5),
        f = eo(q),
        fall = ei(q),
        k = pop(t, A(a) + d);
      at(lerp(540, x, f), lerp(455, 1235, fall), k * lerp(1, 0.66, f), (i ? 0.16 : -0.16) * f + wob(i + 2), () => {
        pic(430, 290);
        cross(330, 200, p(t, A(b) + 0.1, 0.35));
      });
      label(why, 540, 668, 96, K.red, K.wh, pop(t, A(b, 1)) * (1 - p(t, Z(b) + 0.1, 0.2)), i ? 0.03 : -0.03, i + 4);
    });
    say(["Um...", "anything", "is fine"], 540, 480, 600, 400, 108, pop(t, um), 1);
  },
  (t) => {
    // the surprise: the answers were there
    const up = eo(p(t, A(12) - 0.1, 0.5));
    bg(K.red);
    rays(540, 850, "rgba(255,255,255,.08)", 18, 1700, t * 0.08);
    cut(-40, 1230, 1160, 900, "#A92E20", 14, 6, 8);
    man(540, 1390, 1.08, {
      ...maya,
      mood: t > A(13) ? -0.7 : up > 0 ? 0.3 : -0.4,
      brow: 1,
      hl: up > 0 ? [-165, -340] : undefined,
      hr: up > 0 ? [165, -340] : undefined,
      er: up > 0 ? [150, -330] : undefined,
    });
    [
      [mountains, 205, 285, -1],
      [beach, 875, 795, 1],
    ].forEach(([pic, x0, x1, d], i) => {
      at(lerp(x0, x1, up), lerp(1235, 580, up), lerp(0.66, 1, up), d * lerp(0.16, 0.04, up) + wob(i + 2), () => {
        pic(430, 290);
        if (up < 1) {
          g.globalAlpha = 1 - up;
          cross(330, 200, 1);
          g.globalAlpha = 1;
        }
        at(0, 10, pop(t, A(13) + 0.35 + i * 0.45, 0.25), -0.16, () => {
          cut(-135, -85, 270, 170, K.red, 14, i + 5, 6);
          txt("NO", 0, 6, 150, K.wh);
        });
      });
    });
    label("She had answers", 540, 330, 104, K.ink, K.cream, pop(t, A(12) + 0.15), 0.02, 6);
  },
  (t) => {
    // she treated a chat like a test; where the idea comes from
    const m = io(p(t, A(17) - 0.35, 0.5)),
      test = pop(t, A(15) + 0.1);
    room(K.teal, K.dk);
    const chat = (a, b) => m > 0.9 && Math.sin(t * 3.2 + a) > b;
    man(lerp(-200, 175, m), 1340, 0.95, { ...ben, mood: 1, talk: chat(0, 0.1), hr: [150, -300] });
    man(lerp(1280, 905, m), 1340, 0.95, { ...omar, flip: 1, mood: 1, talk: chat(3.14, 0.1), hr: [150, -300] });
    man(540, 1385, 1, {
      ...maya,
      mood: lerp(-0.8, 1, m),
      brow: m < 0.5,
      hl: test > 0 && m < 0.5 ? [-55, -400] : undefined,
    });
    at(540, 470, pop(t, A(14) + 0.02, 0.3) * (1 - ei(p(t, A(15) - 0.2, 0.2))), -0.05 + wob(3), () => {
      cut(-300, -150, 600, 300, K.ink, 22, 4, 10);
      txt("WHY?", 0, 10, 180, K.cream);
    });
    at(540, 455 - m * 1000, test * 0.95, -0.03 + wob(4), () => {
      cut(-330, -245, 660, 490, K.wh, 22, 4, 9);
      g.fillStyle = K.ink;
      g.fillRect(-326, -241, 652, 130);
      txt("TEST", 0, -172, 104, K.wh);
      txt("Great answer:", 0, -35, 84, K.ink);
      g.setLineDash([24, 18]);
      g.strokeStyle = "#B8A987";
      g.lineWidth = 8;
      for (const y of [90, 175]) {
        g.beginPath();
        g.moveTo(-260, y);
        g.lineTo(260, y);
        g.stroke();
      }
      g.setLineDash([]);
      cross(560, 390, p(t, A(16) + 0.45, 0.4), 36);
    });
    at(540, 345, pop(t, A(17) - 0.05), 0.012 + wob(7), () => {
      cut(-425, -125, 850, 250, K.wh, 16, 7, 7);
      txt("An idea from", 0, -78, 54, K.red);
      txt("Think Faster, Talk Smarter", 0, -6, 60, K.ink);
      txt("Matt Abrahams", 0, 68, 54, K.teal);
    });
  },
  (t) => {
    // three steps, said to her friends, who react to each one
    const n = [A(19), A(21), A(23)],
      on = t < n[0] - 0.15 ? 0 : t < n[1] - 0.15 ? 1 : t < n[2] - 0.15 ? 2 : 3,
      out = (i) => (i < 3 ? 1 - ei(p(t, n[i] - 0.25, 0.22)) : 1),
      says = [20, 22, 24].some((i) => t > A(i) && t < Z(i)),
      heard = p(t, A(20) + 0.6, 0.3),
      nice = pop(t, Z(22) - 0.1) * out(2),
      asked = eo(p(t, A(24) + 0.35, 0.35)),
      up = (a) => (asked > 0 ? { hr: [lerp(112, 135, asked), lerp(-230, -540 + 14 * Math.sin(t * 7 + a), asked)], er: [140, -400] } : {});
    room("#E8CFA0", K.teal);
    man(490, 1340, 0.85, { ...ben, mood: lerp(0.2, 1, heard), ...up(0) });
    man(700, 1320, 0.83, { ...lena, mood: lerp(0.2, 1.2, heard), talk: nice > 0.5 && t < Z(22) + 0.5 });
    man(905, 1345, 0.85, { ...omar, flip: 1, mood: lerp(0.2, 1, heard), ...up(2) });
    man(235, 1400, 0.92, {
      ...maya,
      mood: on ? 0.9 : 0.4,
      talk: says,
      hr: on ? [165, -340 + 12 * Math.sin(t * 6)] : undefined,
      er: on ? [140, -330] : undefined,
    });
    // step counter
    [1, 2, 3].forEach((i) => {
      const a = on == i;
      at(540 + (i - 2) * 200, 280, pop(t, A(18) + 0.7 + i * 0.2) * (a ? 1.18 : 0.9), wob(i), () => {
        blob(0, 0, 66, 66, a ? K.red : i < on ? K.teal : K.wh, 9);
        txt(i, 0, 5, 88, a || i < on ? K.wh : K.ink);
      });
    });
    label("Plain answer", 540, 520, 124, K.mus, K.ink, pop(t, A(18, 1) + 0.1) * out(0), -0.03, 9);
    ["Say the simple thing", "Give one reason", "Ask them back"].forEach((w, i) => {
      label(w, 540, 455, i ? 98 : 84, K.ink, K.cream, pop(t, n[i] + 0.3) * out(i + 1), [-0.02, 0.02, -0.02][i], i + 4);
    });
    const k = pop(t, A(20) + 0.05) * out(1);
    bubble(275, 680, 400, 220, K.wh, k, 1, 3);
    at(275, 680, k, wob(3), () => mountains(330, 170));
    say(["It's quiet", "there"], 330, 680, 530, 220, 92, pop(t, A(22) + 0.05) * out(2), 1);
    say(["Nice!"], 745, 688, 270, 130, 84, nice, 1, K.mus);
    say(["What do", "you think?"], 340, 680, 550, 220, 92, pop(t, A(24) + 0.05), 1);
  },
  (t) => {
    // the same group, a different ending
    const h = p(t, A(29) + 0.1, 0.4),
      off = 1 - ei(p(t, A(27) - 0.2, 0.22)),
      no = pop(t, A(27) + 0.35) * (1 - ei(p(t, A(29) - 0.15, 0.25)));
    room(K.pink, K.red);
    if (h > 0) rays(605, 900, `rgba(255,255,255,${0.16 * h})`, 16, 1500, t * 0.1);
    const turn = (a) => t > A(26) - 0.1 && t < A(27) - 0.1 && Math.sin(t * 3 + a) > 0,
      wave = (a) => ({ hr: [140, -330 + 22 * Math.sin(t * 5 + a)], er: [140, -320] }),
      busy = t > A(26) - 0.1 && t < A(27) - 0.1;
    man(168, 1340, 0.92, { ...ben, mood: 1, talk: turn(0), ...(busy ? wave(0) : {}) });
    man(365, 1310, 0.88, { ...lena, flip: 1, mood: 1, talk: turn(3), ...(busy ? wave(2) : {}) });
    man(908, 1340, 0.92, {
      ...omar,
      flip: 1,
      mood: 0.8,
      talk: turn(1.5) || (no > 0 && t < Z(27)),
      ...(busy || no > 0 ? wave(1) : {}),
    });
    man(605, 1360, 0.95, { ...maya, mood: h > 0 || t > A(28) ? 1.3 : 0.9, ...(h > 0 ? { hr: [120, -560], er: [140, -420] } : {}) });
    label("Nobody is staring", 540, 340, 100, K.ink, K.cream, pop(t, A(25) + 0.35) * off, -0.02, 4);
    [
      ["Yes!", 172, 600, 215, 1, K.wh],
      ["When?", 445, 580, 300, 1, K.mus],
      ["How far?", 820, 600, 395, -1, K.wh],
    ].forEach(([w, x, y, bw, d, c], i) => say([w], x, y, bw, 135, 80, pop(t, A(26) + 0.05 + i * 0.28) * off, d, c));
    bubble(790, 595, 420, 290, K.wh, no, -1, 6);
    at(790, 595, no, wob(6), () => beach(345, 220));
    label("That's fine", 360, 320, 104, K.mus, K.ink, pop(t, A(28) + 0.05) * (1 - ei(p(t, A(29) - 0.15, 0.25))), -0.03, 8);
    label("They heard her idea", 540, 320, 90, K.ink, K.cream, pop(t, A(29, 1) + 0.1), -0.02, 7);
    at(540, 570, pop(t, A(29) + 0.15), 0.02 + wob(5), () => mountains(450, 300));
  },
  (t) => {
    // try it, then the end card
    const e = io(p(t, A(32) - 0.45, 0.5));
    bg(K.teal);
    rays(540, 800, "rgba(255,255,255,.08)", 18, 1700, t * 0.08);
    cut(-40, 1230, 1160, 900, K.dk, 14, 6, 8);
    if (e < 1) {
      man(225, 1370, 1.02, { ...maya, mood: 1, hr: [150, -400], er: [140, -340] });
      at(680, 700, pop(t, A(30) + 0.05), 0.03 + wob(4), () => {
        cut(-325, -350, 650, 700, K.wh, 22, 4, 9);
        g.fillStyle = K.red;
        g.fillRect(-321, -346, 642, 150);
        txt("This week", 0, -268, 104, K.wh);
        at(0, -85, pop(t, A(30, 1) - 0.3), 0, () => txt("Say one", 0, 0, 98, K.ink));
        at(0, 20, pop(t, A(30, 1) + 0.05), 0, () => txt("plain answer", 0, 0, 88, K.ink));
        at(0, 195, pop(t, A(30, 1) + 1.0), -0.03, () => {
          cut(-285, -95, 570, 190, K.mus, 8, 6, 6);
          txt("before you", 0, -40, 78, K.ink);
          txt("judge it", 0, 44, 78, K.ink);
        });
      });
    }
    if (e > 0) {
      torn(-20, lerp(2000, -60, e), 1120, 2100, K.red, 5);
      if (e > 0.9) {
        const a = A(32) + 0.1,
          q = pop(t, A(32, 1) + 0.05),
          tap = Z(32) + 0.15,
          press = t > tap ? 1 - 0.1 * Math.sin(Math.PI * p(t, tap, 0.3)) : 1;
        label("Follow", 540, 325, 150, t > tap + 0.15 ? K.teal : K.mus, t > tap + 0.15 ? K.wh : K.ink, pop(t, a) * press, -0.025, 7);
        label("What You Almost Said", 540, 482, 80, K.ink, K.cream, pop(t, a + 0.2), 0.012, 5);
        man(540, 1310, 0.78, { ...maya, mood: 1.1, talk: t > A(32) && t < Z(32), hr: [140, -400 + 12 * Math.sin(t * 5)], er: [140, -340] });
        say(["What did you", "almost say?"], 540, 672, 740, 205, 90, q, 1);
        at(540, 1375, pop(t, a + 0.5), 0, () => txt("Season 1: Stop freezing, 1 of 6", 0, 0, 56, K.cream));
      }
    }
  },
];
