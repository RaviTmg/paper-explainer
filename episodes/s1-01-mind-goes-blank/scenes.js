// Season 1, episode 1 pictures. S holds one function per scene; A(id)/Z(id) = start/end of a spoken line.
const WIPES = [K.ink, K.ink, K.ink, K.ink, K.ink, K.mus, K.pink, K.mus]; // color of the paper sheet before each scene
// strong words in the captions
const HOT = {};
"perfect jake. mountains. beach. had judged. test. plain simple reason. back. nobody heard almost why?".split(" ").forEach((w) => (HOT[w] = K.mus));
"blank. no no, boring. obvious.".split(" ").forEach((w) => (HOT[w] = "#FF5A40"));
// dark while Jake is frozen, bright once he relaxes
const dark = (k = 1) => (bg(DARKROOM), dim(0.55, 0), beam(k));
const WALL = "#24524E", FLOOR = "#122E36"; // the friends' room
const point = { er: [138, -575], hr: [185, -700] }; // an open hand to the side
const open2 = { ...point, el: [-138, -575], hl: [-185, -700] };
const lamps = () => {
  for (const x of [250, 830]) {
    g.fillStyle = K.ink;
    g.fillRect(x - 3, -60, 6, 130);
    poly([[x - 28, 70], [x + 28, 70], [x + 62, 130], [x - 62, 130]], K.mus, 8);
  }
};
// a picture card that gets crumpled into a ball: k 0 card, 1 ball
const crumple = (k, card) => {
  if (k < 0.6) at(0, 0, 1 - k * 1.1, k * 0.5, card);
  if (k > 0.3) CAST.paper(0, 0, lerp(1.5, 1, p(k, 0.3, 0.7)), lerp(0.35, 0, p(k, 0.3, 0.7)));
};

// his first idea: a small paper picture of mountains, centered on the origin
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
// his second idea: a beach, same size and style as the mountains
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
    // hook: he searches for the perfect answer, throws every one away, and then there is nothing left
    const a = A(1),
      step = (A(1, 1) + 0.25 - a) / 3,
      blank = lerp(A(1, 1), Z(1), 0.74),
      n = eo(p(t, blank, 0.35)),
      hit = (i) => a + 0.1 + i * step + step * 0.62,
      jolt = t > blank && t < blank + 0.3 ? Math.sin((t - blank) * 50) * 10 * (1 - (t - blank) / 0.3) : 0,
      z = 1 + 0.03 * t,
      zoom = (f) => {
        g.save();
        g.translate(540 + jolt, 900);
        g.scale(z, z);
        g.translate(-540, -900);
        f();
        g.restore();
      };
    dark(1.1 - 0.55 * n);
    zoom(() => CAST.jake(520, 3480, 3.1, { freeze: eo(p(t, blank - 0.3, 0.5)), mood: -0.2, worry: 0.8, look: [Math.sin(t * 3.2), -0.9] }));
    edges(0.8 + 0.15 * n);
    zoom(() => {
      // the answers he tries, one after another
      ["Maybe...", "I think...", "What if..."].forEach((w, i) => {
        const k = p(t, hit(i), 0.22),
          d = io(p(t, hit(i) + 0.08, 0.35)),
          s = i ? pop(t, hit(i - 1) + 0.12, 0.28) : pop(t, a + 0.02, 0.28);
        CAST.paper(lerp(540, [140, 940, 150][i], d), lerp(520, [600, 570, 850][i], d) + 1500 * ei(p(t, blank - 0.05, 0.6)), lerp(0.8, 0.95, k) * s, 1 - eo(k), 0, d * (i % 2 ? 1 : -1));
        if (k < 0.15) at(540, 520, s, 0, () => txt(w, 0, 5, 96, K.ink));
      });
      label("Perfect answer?", 540, 315, 98, K.wh, K.ink, 1 - ei(p(t, blank - 0.15, 0.2)), -0.02, 4);
      at(540, 420, pop(t, blank, 0.25), -0.03 + wob(3), () => {
        cut(-420, -165, 840, 330, K.wh, 26, 4, 10);
        g.setLineDash([26, 20]);
        g.strokeStyle = "#C9BC9E";
        g.lineWidth = 7;
        g.strokeRect(-385, -130, 770, 260);
        g.setLineDash([]);
        txt("...", 0, -22, 190, K.ink);
      });
    });
  },
  (t) => {
    // the question. The camera moves in, his friends blur, and the light closes in on him
    const f = eo(p(t, Z(5) - 0.6, 0.55)),
      push = io(p(t, A(5, 1) - 0.2, 1.1)),
      size = lerp(1.05, 1.3, push),
      talk = t > A(5, 1) && t < Z(5) - 0.1;
    bg(DARKROOM);
    lamps();
    CAST.marcus(lerp(800, 850, push), 1560 + 190 * push, size * 0.92, { mood: 0.2, look: [-1, 0.2] });
    CAST.hana(lerp(170, 105, push), 1600 + 230 * push, size, { mood: 0.5, talk, look: [1, 0.2] });
    CAST.zoe(lerp(1010, 1035, push), 1680 + 260 * push, size, { flip: 1, mood: 0.3, look: [1, 0.2] });
    dim(lerp(0.42, 0.68, f), lerp(5, 9, push));
    beam(0.7 + 0.35 * f);
    CAST.jake(540, lerp(1960, 2590, push), lerp(1.45, 2.25, push), { freeze: f, mood: 0.2, look: [0, 0] });
    edges();
    pill("1 of 6", 540, 259, pop(t, A(4) - 0.1));
    label("Stop freezing", 540, 368, 72, K.wh, K.ink, pop(t, A(4)), -0.012, 3);
  },
  (t) => {
    // inside his head: every idea gets a no, and ends up crumpled beside him
    const um = A(10, 1),
      cloud = pop(t, A(6) - 0.15) * (1 - ei(p(t, um - 0.3, 0.25)));
    dark();
    const no = (a, b) => p(t, a, 0.3) * (1 - p(t, b, 0.3)),
      f = Math.max(1 - p(t, A(6, 1) - 0.1, 0.4), no(A(7), A(8)), no(A(9), um - 0.35), 0.55 * p(t, Z(10) - 0.3, 0.4));
    CAST.jake(540, 1850, 1.28, { hood: 1, freeze: f, mood: t > um ? -0.4 : 0.5, worry: t > um ? 0.8 : 0, look: t > um ? [0.2, 0.6] : [0.3, -1], talk: t > um && t < Z(10) });
    edges(0.8);
    thought(540, 440, cloud * 1.3, 0, 172, () => {});
    [
      [6, 7, A(6, 1) - A(6), mountains, 150, "Too boring"],
      [8, 9, 0.1, beach, 930, "Too obvious"],
    ].forEach(([a, b, d, pic, x, why], i) => {
      const c = p(t, Z(b) - 0.12, 0.3),
        q = p(t, Z(b) + 0.1, 0.5),
        k = pop(t, A(a) + d);
      at(lerp(540, x, eo(q)), lerp(430, i ? 900 : 980, ei(q)), k, (i ? 2 : -2) * q + wob(i + 2), () =>
        crumple(c, () => {
          pic(430, 290);
          cross(330, 200, p(t, A(b) + 0.1, 0.35));
        }),
      );
      label(why, 540, 625, 92, K.red, K.wh, pop(t, A(b, 1)) * (1 - p(t, Z(b) - 0.05, 0.18)), i ? 0.03 : -0.03, i + 4);
    });
    say(["Um...", "anything", "is fine"], 540, 465, 600, 390, 106, pop(t, um), 1);
  },
  (t) => {
    // the surprise: the answers were there. The balls open again
    const up = eo(p(t, A(12) - 0.1, 0.5)),
      un = 1 - p(t, A(12) + 0.1, 0.35);
    dark();
    const n = p(t, A(13) + 0.35, 0.4);
    CAST.jake(540, 1900, 1.28, { hood: 1, freeze: 0.55 * (1 - up), mood: lerp(0.4, -0.6, n), worry: n, look: [lerp(0.6, 0, n), lerp(-1, 0.6, n)], ...(up > 0.5 ? open2 : {}) });
    edges(0.8);
    [
      [mountains, 150, 285, -1],
      [beach, 930, 795, 1],
    ].forEach(([pic, x0, x1, d], i) => {
      at(lerp(x0, x1, up), lerp(i ? 900 : 980, 575, up), 1, d * lerp(2, 0.04, up) + wob(i + 2), () => {
        crumple(un, () => pic(430, 290));
        at(0, 10, pop(t, A(13) + 0.35 + i * 0.45, 0.25), -0.16, () => {
          cut(-135, -85, 270, 170, K.ink, 14, i + 5, 6);
          txt("NO", 0, 6, 150, K.wh);
        });
      });
    });
    label("He had answers", 540, 325, 108, K.wh, K.ink, pop(t, A(12) + 0.15), 0.02, 6);
  },
  (t) => {
    // he treated a chat like a test; where the idea comes from
    const m = io(p(t, A(17) - 0.35, 0.5)),
      test = pop(t, A(15) + 0.1),
      chat = (a) => m > 0.9 && Math.sin(t * 3.2 + a) > 0.1;
    // the lights come on when he sees that they were just talking
    room(lerp(0, 1, m) > 0 ? WALL : DARKROOM, FLOOR);
    CAST.hana(lerp(-260, 175, m), 1700, 1.07, { mood: 1, talk: chat(0), look: [1, 0], ...point });
    CAST.marcus(lerp(1340, 905, m), 1700, 1.07, { flip: 1, mood: 1, talk: chat(3.14), look: [1, 0], ...point });
    if (m < 1) dim(0.72 * (1 - m), 0);
    beam(1 - m);
    CAST.jake(540, 1730, 1.1, { hood: 1 - p(t, A(17) - 0.1, 0.5), freeze: 0.9 * test * (1 - m), mood: lerp(-0.3, 1, m), worry: 1 - m, look: [0.2, lerp(-0.6, 0, m)] });
    edges(0.8 * (1 - m));
    at(540, 470, pop(t, A(14) + 0.02, 0.3) * (1 - ei(p(t, A(15) - 0.2, 0.2))), -0.05 + wob(3), () => {
      cut(-300, -150, 600, 300, K.wh, 22, 4, 10);
      txt("WHY?", 0, 10, 180, K.ink);
    });
    at(540, 450 - m * 1000, test * 0.95, -0.03 + wob(4), () => {
      cut(-330, -245, 660, 490, K.wh, 22, 4, 9);
      g.fillStyle = K.ink;
      g.fillRect(-326, -241, 652, 130);
      txt("TEST", 0, -172, 104, K.wh);
      txt("Your answer:", 0, -35, 84, K.ink);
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
    at(540, 400, pop(t, A(17) - 0.05), 0.012 + wob(7), () => {
      cut(-440, -135, 880, 270, K.wh, 16, 7, 7);
      txt("An idea from", 0, -82, 58, K.red);
      txt("Think Faster, Talk Smarter", 0, -4, 63, K.ink);
      txt("Matt Abrahams", 0, 74, 58, K.teal);
    });
  },
  (t) => {
    // three steps, said to his friends, who react to each one
    const n = [A(19), A(21), A(23)],
      on = t < n[0] - 0.15 ? 0 : t < n[1] - 0.15 ? 1 : t < n[2] - 0.15 ? 2 : 3,
      out = (i) => (i < 3 ? 1 - ei(p(t, n[i] - 0.25, 0.22)) : 1),
      says = [20, 22, 24].some((i) => t > A(i) && t < Z(i)),
      heard = p(t, A(20) + 0.6, 0.3),
      nice = pop(t, Z(22) - 0.1) * out(2),
      asked = eo(p(t, A(24) + 0.35, 0.35)),
      up = (a) => (asked > 0 ? { er: [lerp(106, 142, asked), lerp(-545, -590, asked)], hr: [lerp(92, 135, asked), lerp(-440, -775 + 14 * Math.sin(t * 7 + a), asked)] } : {}),
      g1 = on ? eo(p(t, n[0], 0.35)) : 0,
      w = 12 * Math.sin(t * 6);
    room("#E8CFA0", K.teal);
    CAST.hana(455, 1590, 0.9, { mood: lerp(0, 1, heard), look: [-1, 0], ...up(0) });
    CAST.zoe(690, 1570, 0.88, { mood: lerp(0, 1.2, heard), look: [-1, 0], talk: nice > 0.5 && t < Z(22) + 0.5 });
    CAST.marcus(925, 1590, 0.9, { mood: lerp(0, 1, heard), look: [-1, 0], ...up(2) });
    CAST.jake(190, 1640, 0.95, { mood: on ? 0.9 : 0.3, look: [1, 0], talk: says, er: [lerp(106, 138, g1), lerp(-545, -575, g1)], hr: [lerp(92, 180, g1), lerp(-440, -690 + w, g1)] });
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
      label(w, 540, 445, i ? 98 : 84, K.ink, K.cream, pop(t, n[i] + 0.3) * out(i + 1), [-0.02, 0.02, -0.02][i], i + 4);
    });
    // the crumpled words open up and get said
    CAST.paper(lerp(210, 350, eo(p(t, A(20) - 0.1, 0.4))), 640, 0.84 * pop(t, A(20) - 0.2, 0.3) * out(1), eo(p(t, A(20) - 0.05, 0.4)), ["Let's go to", "the mountains"]);
    say(["It's quiet", "there"], 330, 645, 530, 215, 90, pop(t, A(22) + 0.05) * out(2), 1);
    say(["Nice!"], 765, 665, 270, 130, 84, nice, 1, K.wh);
    say(["What do", "you think?"], 340, 645, 550, 215, 90, pop(t, A(24) + 0.05), 1);
  },
  (t) => {
    // the same group, a different ending
    const h = eo(p(t, A(29) + 0.1, 0.4)),
      off = 1 - ei(p(t, A(27) - 0.2, 0.22)),
      no = pop(t, A(27) + 0.35) * (1 - ei(p(t, A(29) - 0.15, 0.25))),
      busy = eo(p(t, A(26) - 0.1, 0.3)) * (1 - p(t, A(27) - 0.1, 0.3)),
      b2 = Math.max(busy, eo(p(t, A(27) + 0.2, 0.3)) * (1 - p(t, A(29) - 0.15, 0.3)));
    room(K.pink, K.red);
    if (h > 0) rays(425, 900, `rgba(255,255,255,${0.16 * h})`, 16, 1500, t * 0.1);
    const turn = (a) => busy > 0.5 && Math.sin(t * 3 + a) > 0,
      wave = (a, k) => ({ er: [lerp(106, 138, k), lerp(-545, -575, k)], hr: [lerp(92, 175, k), lerp(-440, -700 + 22 * Math.sin(t * 5 + a), k)] });
    CAST.zoe(690, 1590, 0.92, { mood: 1, look: [h ? -1 : 1, 0], talk: turn(3) });
    CAST.hana(150, 1605, 0.94, { mood: 1, look: [1, 0], talk: turn(0), ...wave(0, busy) });
    CAST.marcus(940, 1605, 0.94, { flip: 1, mood: 0.8, look: [1, 0], talk: turn(1.5) || (no > 0 && t < Z(27)), ...wave(1, b2) });
    CAST.jake(415, 1630, 0.96, { mood: h > 0 || t > A(28) ? 1.2 : 0.8, look: [no > 0.5 ? 1 : 0.3, 0], er: [lerp(106, 150, h), lerp(-545, -700, h)], hr: [lerp(92, 150, h), lerp(-440, -900, h)] });
    label("Nobody is staring", 540, 340, 100, K.ink, K.cream, pop(t, A(25) + 0.35) * off, -0.02, 4);
    [
      ["Yes!", 165, 640, 215, 1, K.wh],
      ["When?", 640, 640, 300, 1, K.sky],
      ["How far?", 820, 490, 395, -1, K.wh],
    ].forEach(([w, x, y, bw, d, c], i) => say([w], x, y, bw, 135, 80, pop(t, A(26) + 0.05 + i * 0.28) * off, d, c));
    bubble(790, 580, 420, 290, K.wh, no, -1, 6);
    at(790, 580, no, wob(6), () => beach(345, 220));
    label("That's fine", 360, 320, 104, K.mus, K.ink, pop(t, A(28) + 0.05) * (1 - ei(p(t, A(29) - 0.15, 0.25))), -0.03, 8);
    label("They heard his idea", 540, 315, 92, K.ink, K.cream, pop(t, A(29, 1) + 0.1), -0.02, 7);
    at(540, 545, pop(t, A(29) + 0.15), 0.02 + wob(5), () => mountains(450, 290));
  },
  (t) => {
    // try it, then the end card
    const e = io(p(t, A(32) - 0.45, 0.5));
    bg(K.teal);
    rays(540, 800, "rgba(255,255,255,.08)", 18, 1700, t * 0.08);
    cut(-40, 1250, 1160, 900, K.dk, 14, 6, 8);
    if (e < 1) {
      at(700, 700, pop(t, A(30) + 0.05), 0.03 + wob(4), () => {
        cut(-315, -350, 630, 700, K.wh, 22, 4, 9);
        g.fillStyle = K.red;
        g.fillRect(-311, -346, 622, 150);
        txt("This week", 0, -268, 104, K.wh);
        at(0, -85, pop(t, A(30, 1) - 0.3), 0, () => txt("Say one", 0, 0, 98, K.ink));
        at(0, 20, pop(t, A(30, 1) + 0.05), 0, () => txt("plain answer", 0, 0, 88, K.ink));
        at(0, 195, pop(t, A(30, 1) + 1.0), -0.03, () => {
          cut(-285, -95, 570, 190, K.mus, 8, 6, 6);
          txt("before you", 0, -40, 78, K.ink);
          txt("judge it", 0, 44, 78, K.ink);
        });
      });
      CAST.jake(205, 1690, 1.1, { mood: 1, look: [1, 0], rfront: 1, er: [135, -565], hr: [195, -665] });
    }
    if (e > 0) {
      torn(-20, lerp(2000, -60, e), 1120, 2100, K.red, 5);
      if (e > 0.9) {
        const a = A(32) + 0.1,
          q = A(32, 1),
          tap = Z(32) + 0.15,
          press = t > tap ? 1 - 0.1 * Math.sin(Math.PI * p(t, tap, 0.3)) : 1;
        label("Follow", 540, 325, 150, t > tap + 0.15 ? K.teal : K.mus, t > tap + 0.15 ? K.wh : K.ink, pop(t, a) * press, -0.025, 7);
        label("What You Almost Said", 540, 482, 80, K.ink, K.cream, pop(t, a + 0.2), 0.012, 5);
        CAST.jake(560, 1910, 1.15, { mood: 0.9, look: [0, 0], talk: t > A(32) && t < Z(32), ...point });
        CAST.paper(540, 690, 1.12 * pop(t, a + 0.1, 0.3), eo(p(t, q - 0.1, 0.45)), ["What did you", "almost say?"]);
        label("Season 1: Stop freezing, 1 of 6", 540, 1235, 56, K.ink, K.cream, pop(t, a + 0.5), 0, 3);
      }
    }
  },
];
