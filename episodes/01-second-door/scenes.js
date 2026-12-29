// Episode 1 pictures. S holds one function per scene; A(id)/Z(id) = start/end of a spoken line.
const WIPES = [K.mus, K.ink, K.ink, K.mus, K.red, K.pink, K.mus, K.red]; // color of the paper sheet before each scene
const boss = { id: 5, shirt: "#4A4F7A", tie: K.red, hair: "#D8D2C6", skin: "#C98A5E" };
const S = [
  (t) => {
    // hook
    if (t < A(-2) - 0.08) {
      const h = p(t, A(-3) + 0.32, 0.16),
        im = p(t, A(-3) + 0.48, 0.4),
        q = im > 0 && im < 1 ? Math.sin(im * 26) * (1 - im) * 26 : 0,
        z = 1 + 0.05 * t;
      g.save();
      g.translate(540 + q, 900);
      g.scale(z, z);
      g.translate(-540, -900 + q * 0.6);
      bg(K.teal);
      rays(540, 850, "rgba(255,255,255,.1)", 16, 1900, t * 0.12);
      man(540, 2060, 2.45, { id: 1, shirt: K.mus, mood: h > 0 ? -1.1 : 0, brow: 1 });
      label("You already lost", 540, 345, 104, K.wh, K.ink, 1, -0.035, 3);
      if (h > 0)
        at(540, 985, lerp(3.2, 1, ei(h)), -0.1, () => {
          cut(-400, -125, 800, 250, K.red, 26, 4, 10);
          g.strokeStyle = K.wh;
          g.lineWidth = 9;
          g.strokeRect(-368, -94, 736, 188);
          txt("DENIED", 0, 8, 186, K.wh);
        });
      g.restore();
    } else if (t < A(-1) - 0.08) {
      const u = t - A(-2) + 0.08,
        z = 1 + 0.06 * u;
      g.save();
      g.translate(540, 700);
      g.scale(z, z);
      g.translate(-540, -700);
      bg(K.red);
      rays(660, 640, "rgba(255,255,255,.09)", 16, 1900, t * 0.12);
      man(690, 1640, 1.95, { ...boss, mood: 0.7 });
      cut(-100, 1130, 1300, 90, K.br, 20, 3, 6);
      cut(-60, 1210, 1220, 900, "#6E3A22", 8, 4, 6);
      man(205, 1360, 0.72, { id: 1, shirt: K.mus, mood: -1, slump: 0.6, brow: 1 });
      const k = pop(t, A(-2) + 0.35);
      at(255, 480, k, wob(4), () => {
        blob(150, 215, 20, 20, K.wh, 6);
        blob(110, 165, 32, 32, K.wh, 6);
        blob(0, -20, 205, 190, K.wh, 14);
        txt("No other", 0, -55, 82, K.red);
        txt("option", 0, 32, 82, K.red);
      });
      g.restore();
    } else {
      const u = t - A(-1) + 0.08,
        z = 1 + 0.05 * u;
      g.save();
      g.translate(540, 900);
      g.scale(z, z);
      g.translate(-540, -900);
      room("#2A3160", "#1D2242");
      [
        ["Another job", K.mus, K.ink],
        ["A new client", K.sky, K.ink],
        ["Savings", K.pink, K.ink],
      ].forEach(([w, c, f], i) => {
        const y = 335 + i * 165;
        label(w, 540, y, 92, c, f, 1, [-0.02, 0.02, -0.015][i], i + 3);
        const k = p(t, A(-1) + 0.1 + i * 0.3, 0.18);
        if (k > 0)
          limb(
            [
              [190, y + 18],
              [190 + 700 * k, y - 16 * k],
            ],
            15,
            K.red,
            8,
          );
      });
      man(540, 1350, 0.96, { id: 1, shirt: K.mus, mood: -1, slump: 0.7 * p(t, A(-1) + 0.6, 0.5), brow: 1 });
      g.restore();
    }
  },
  (t) => {
    // two people
    const yes = pop(t, A(2) + 0.35),
      no = pop(t, A(3) + 0.45);
    bg(K.teal);
    rays(270, 820, "rgba(255,255,255,.07)", 14, 1500, t * 0.06);
    poly(
      [
        [556, -20],
        [1100, -20],
        [1100, 1940],
        [524, 1940],
      ],
      K.red,
      30,
    );
    cut(-20, 1190, 556, 800, K.dk, 14, 3, 6);
    poly(
      [
        [532, 1190],
        [1100, 1190],
        [1100, 1940],
        [524, 1940],
      ],
      "#A92E20",
      0,
    );
    const j = yes > 0 ? Math.abs(Math.sin((t - A(2)) * 7)) * 40 * (1 - p(t, A(2) + 1, 0.9)) : 0;
    man(270, 1210 - j, 1.02, {
      id: 2,
      shirt: K.sky,
      skin: "#A8623E",
      bun: 1,
      mood: yes > 0 ? 1.3 : 0.4,
      talk: t > A(0) && t < Z(0),
      hr: yes > 0 ? [130, -560] : [118, -300],
      hl: yes > 0 ? [-130, -560] : undefined,
      er: yes > 0 ? [140, -420] : undefined,
    });
    man(800, 1210, 1.02, {
      id: 1,
      shirt: K.mus,
      mood: no > 0 ? -1 : 0.4,
      slump: eo(p(t, A(3) + 0.4, 0.6)),
      talk: t > A(0) && t < Z(0),
      hr: [118, -300],
    });
    const b = t < A(1) ? 1 : 1 - ei(p(t, A(1) - 0.12, 0.25));
    for (const [x, d] of [
      [270, 0.3],
      [800, 0.45],
    ]) {
      const k = pop(t, A(0) + d) * b;
      bubble(x, 505, 310, 140, K.wh, k, 1, x);
      at(x, 508, k, 0, () => txt("A raise?", 0, 0, 66, K.ink));
    }
    const o = 1 - ei(p(t, A(2) - 0.1, 0.25));
    ["Skills", "Results"].forEach((s, i) => {
      for (const x of [270, 800]) {
        const k = pop(t, A(1) + 0.1 + i * 0.85) * o;
        at(x, 395 + i * 150, k, wob(x + i), () => {
          cut(-190, -62, 380, 124, K.wh, 12, x + i, 6);
          txt(s, -162, -20, 42, K.ink, "left");
          g.fillStyle = "#E3D5B8";
          g.fillRect(-162, 16, 324, 24);
          g.fillStyle = K.teal;
          g.fillRect(-162, 16, 280 * eo(p(t, A(1) + 0.3 + i * 0.85, 0.6)), 24);
        });
      }
    });
    at(270, 480, yes * (1 + 0.4 * (1 - p(t, A(2) + 0.35, 0.25))), -0.08 + wob(8), () => {
      cut(-190, -115, 380, 230, K.mus, 18, 8, 9);
      txt("YES", 0, 6, 170, K.ink);
    });
    at(800, 480, no, 0.05 + wob(9), () => {
      cut(-200, -115, 400, 230, K.wh, 18, 9, 9);
      txt("Maybe", 0, -42, 84, K.red);
      txt("next year", 0, 48, 72, K.red);
    });
  },
  (t) => {
    // why
    bg(K.mus);
    rays(540, 800, "rgba(255,255,255,.2)", 18, 1700, t * 0.1);
    cut(-40, 1210, 1160, 900, K.pink, 14, 6, 8);
    const m = io(p(t, A(5) - 0.3, 0.45)),
      of = pop(t, A(5) + 0.75),
      no = pop(t, A(30) + 0.15);
    at(540, 720, pop(t, A(4) - 0.05, 0.3) * (1 - m), -0.06 + wob(3), () => {
      cut(-360, -190, 720, 380, K.ink, 22, 4, 10);
      txt("WHY?", 0, 12, 225, K.cream);
    });
    if (m > 0) {
      const y = (1 - m) * 900;
      man(285, 1260 + y, 1.08, {
        id: 2,
        shirt: K.sky,
        skin: "#A8623E",
        bun: 1,
        mood: of > 0 ? 1.2 : 0.4,
        hr: of > 0 ? [128, -520] : undefined,
        er: of > 0 ? [150, -400] : undefined,
      });
      man(800, 1260 + y, 1.08, {
        id: 1,
        shirt: K.mus,
        mood: no > 0 ? -1 : 0,
        slump: no > 0 ? eo(p(t, A(30) + 0.15, 0.5)) * 0.8 : 0,
        brow: no > 0,
      });
      at(320, 505, of, -0.04 + wob(8), () => {
        cut(-215, -140, 430, 280, K.wh, 18, 8, 7);
        txt("Another", 0, -58, 80, K.teal);
        txt("job offer", 0, 32, 80, K.teal);
        g.fillStyle = K.teal;
        g.fillRect(-160, 88, 320, 12);
      });
      at(810, 525, no, 0.04 + wob(9), () => {
        cut(-190, -95, 380, 190, K.red, 18, 9, 7);
        txt("Nothing", 0, 4, 78, K.wh);
      });
    }
  },
  (t) => {
    // nervous
    cam(lerp(1, 1.07, io(p(t, A(6), 8))), 0, 0, () => {
      room("#2A3160", "#1D2242");
      const nv = p(t, A(6) + 1.7, 0.4),
        go = io(p(t, A(8) + 0.5, 0.5)),
        sk = nv * (1 - go) * Math.sin(t * 38) * 5;
      man(790, 1290, 1.12, { ...boss, flip: 1, mood: 0.4, hr: go > 0 ? [112, -230] : undefined });
      cut(560, 1040, 620, 60, K.br, 14, 3, 5);
      cut(610, 1096, 560, 260, "#6E3A22", 8, 4, 5);
      man(265 + sk, 1350, 1.05, {
        id: 1,
        shirt: K.mus,
        mood: -0.5 - 0.5 * nv,
        slump: 0.25 + 0.4 * nv,
        brow: 1,
        hr: [lerp(112, 165, go), lerp(-225, -330, go)],
        er: [140, -300],
      });
      if (nv > 0 && go < 1)
        for (let i = 0; i < 4; i++) {
          const u = (t * 1.1 + i * 0.25) % 1;
          g.globalAlpha = (1 - u) * nv * (1 - go);
          blob(
            265 + [-95, -70, 100, 78][i] * (1 + u * 0.5),
            800 - u * 60 + (i % 2) * 40,
            10,
            17,
            "#8FD0EA",
            4,
            [0.5, 0.3, -0.5, -0.3][i],
          );
          g.globalAlpha = 1;
        }
      const n = pop(t, A(7) + 0.1) * (1 - ei(p(t, A(8) - 0.1, 0.25)));
      at(330, 520, n, wob(4), () => {
        blob(-10, 205, 22, 20, K.wh, 6);
        blob(20, 168, 34, 28, K.wh, 6);
        blob(0, 0, 220, 150, K.wh, 14);
        txt("NO?", 0, 8, 160, K.red);
      });
      if (go > 0 || t > A(8) + 0.1)
        at(lerp(800, 505, go), lerp(1000, 975, go), pop(t, A(8) + 0.1), 0.05 + wob(7), () => {
          cut(-112, -80, 224, 160, K.wh, 16, 7, 7);
          txt("Low", 0, -28, 62, K.red);
          txt("offer", 0, 32, 62, K.red);
        });
    });
    label("Only 1 option", 540, 370, 98, K.red, K.wh, pop(t, A(6) + 0.8) * (1 - p(t, A(7) - 0.15, 0.2)), -0.03, 2);
    label("Yes, okay...", 330, 560, 84, K.wh, K.ink, pop(t, A(8) + 1.1), -0.03, 3);
  },
  (t) => {
    // options are doors
    if (t < A(10) - 0.12) {
      room(K.teal, K.dk);
      label("Option = door", 540, 350, 112, K.wh, K.ink, pop(t, A(9) + 0.3), -0.025, 8);
      [
        ["This job", K.red],
        ["New job", K.mus],
        ["Savings", K.pink],
      ].forEach(([w, c], i) => {
        const a = A(9) + 0.25 + i * 0.38,
          d = p(t, a, 0.32);
        if (d > 0) {
          const x = 55 + i * 345,
            y = lerp(-50, 1200, ei(d));
          door(x, y, 280, 560, c, 0);
          label(w, x + 140, y - 300, 56, K.wh, K.ink, pop(t, a + 0.3), [-0.05, 0.04, -0.03][i], i + 3);
        }
      });
    } else {
      const d = p(t, A(11) + 0.25, 0.32),
        on = d >= 1,
        op = eo(p(t, A(11) + 0.75, 0.7)) * 0.8,
        im = p(t, A(11) + 0.57, 0.4),
        q = im > 0 && im < 1 ? Math.sin(im * 22) * (1 - im) * 14 : 0;
      g.save();
      g.translate(q * 0.4, q);
      room(on ? K.teal : "#2A3160", on ? K.dk : "#1D2242");
      door(110, 1200, 260, 560, K.red, 0);
      label("This job", 240, 560, 54, K.wh, K.ink, 1, -0.03, 3);
      if (d > 0) {
        const y = lerp(-100, 1200, ei(d));
        if (op > 0) {
          g.fillStyle = "rgba(243,190,80,.6)";
          g.beginPath();
          g.moveTo(690, 1200);
          g.lineTo(980, 1200);
          g.lineTo(900, 1940);
          g.lineTo(330, 1940);
          g.fill();
        }
        door(690, y, 290, 600, K.mus, op, "#FFF3C9");
        label("New job", 835, y - 680, 54, K.wh, K.ink, on ? 1 : 0, 0.03, 4);
      }
      man(520, 1370, 1.02, {
        id: 1,
        shirt: K.mus,
        mood: on ? 1 : -0.9,
        brow: !on,
        slump: (1 - eo(p(t, A(11) + 0.65, 0.5))) * 0.7,
        hr: on ? [135, -330] : undefined,
      });
      g.restore();
      label("Stuck", 540, 350, 140, K.red, K.wh, pop(t, A(10) + 0.75) * (1 - p(t, A(11) - 0.05, 0.2)), -0.04, 5);
      label("You choose", 540, 330, 130, K.mus, K.ink, pop(t, A(11) + 0.95), -0.03, 6);
    }
  },
  (t) => {
    // build it
    bg(K.sky);
    cut(-40, 1270, 1160, 900, K.teal, 14, 6, 8);
    const n = [13, 14, 15, 16].map(A);
    const k1 = pop(t, n[0] + 0.2, 0.5),
      k2 = eo(p(t, n[1] + 0.3, 0.5)),
      k3 = eo(p(t, n[2] + 0.3, 0.5)),
      k4 = pop(t, n[3] + 0.4, 0.4);
    const s = io(p(t, n[1] - 0.35, 0.5)),
      ex = 0;
    cam(lerp(1.15, 1, s), 0, 0, () => {
      at(lerp(540, 275, s), 1290, [lerp(1, 0.86, s) * k1, lerp(1, 0.86, s) * k1], 0, () => {
        cut(-215, -845, 430, 845, K.wh, 16, 3, 6);
        g.fillStyle = "#CFE6DC";
        g.fillRect(-185, -812, 370, 812);
        g.setLineDash([22, 18]);
        g.strokeStyle = K.teal;
        g.lineWidth = 6;
        g.strokeRect(-160, -790, 320, 770);
        g.setLineDash([]);
        if (k2 > 0)
          (cut(-185 + (1 - k2) * -700, -408, 370, 408, K.mus, 14, 4, 5),
            (g.fillStyle = "rgba(20,15,40,.2)"),
            g.fillRect(-130 + (1 - k2) * -700, -350, 260, 290));
        if (k3 > 0)
          (cut(-185, -812 - (1 - k3) * 900, 370, 408, K.mus, 14, 5, 5),
            (g.fillStyle = "rgba(20,15,40,.2)"),
            g.fillRect(-130, -755 - (1 - k3) * 900, 260, 300));
        if (k4 > 0)
          at(135, -395, k4, 0, () => {
            blob(0, 0, 30, 30, K.red, 8);
          });
      });
      // step cards
      const card = (i, f) => {
        const a = n[i],
          e = i < 3 ? 1 - ei(p(t, n[i + 1] - 0.3, 0.3)) : 1,
          k = eo(p(t, a + 0.05, 0.45));
        if (k > 0 && e > 0)
          at(730 + (1 - k) * 700 + (1 - e) * 600, 730, 1, 0.02 + wob(i + 4), () => {
            cut(-240, -340, 480, 680, K.wh, 20, i + 5, 8);
            at(-165, -265, pop(t, a + 0.2), -0.08, () => {
              blob(0, 0, 70, 70, K.red, 8);
              txt(i, 0, 4, 92, K.wh);
            });
            f(t - a);
          });
      };
      card(1, (u) => {
        for (const [x, c, f, bun] of [
          [-105, K.mus, 0, 0],
          [105, K.teal, 1, 1],
        ])
          at(x, 205, 1, 0, () =>
            man(0, 0, 0.52, {
              id: x,
              shirt: c,
              flip: f,
              bun,
              skin: f ? "#A8623E" : "#D98E63",
              mood: 1,
              talk: Math.floor(u * 1.4) % 2 == f,
              hr: [80, -330],
            }),
          );
        const w = Math.floor(u * 1.4) % 2;
        bubble(w ? 75 : -60, -205, 150, 82, w ? K.sky : K.pink, 1, w ? -1 : 1, 3);
        txt("Every week", 0, 265, 68, K.ink);
      });
      card(2, (u) => {
        cut(-165, -165, 330, 370, K.cream, 8, 3, 4);
        for (let i = 0; i < 3; i++) {
          const k = p(u, 0.9 + i * 0.4, 0.3);
          g.strokeStyle = K.teal;
          g.lineWidth = 17;
          g.lineCap = "round";
          g.beginPath();
          g.moveTo(-130, -95 + i * 115);
          if (k > 0) g.lineTo(-130 + 24 * cl(k * 2), -95 + i * 115 + 24 * cl(k * 2));
          if (k > 0.5) g.lineTo(-106 + 50 * (k * 2 - 1), -71 + i * 115 - 62 * (k * 2 - 1));
          if (k > 0) g.stroke();
          g.fillStyle = K.ink;
          g.fillRect(-20, -102 + i * 115, [150, 110, 135][i] * eo(p(u, 0.7 + i * 0.4, 0.4)), 22);
        }
        txt("Proof", 0, 268, 72, K.ink);
      });
      card(3, (u) => {
        const k = eo(p(u, 0.9, 0.8));
        cut(-170, -150, 340, 350, K.cream, 8, 9, 4);
        [70, -10].forEach((y, i) => {});
        g.fillStyle = K.teal;
        g.fillRect(-130, -110, 260, 100);
        txt("Yes", 0, -58, 64, K.wh);
        g.fillStyle = K.pink;
        g.fillRect(-130, 72, 260, 100);
        txt("No", 0, 124, 64, K.ink);
        g.strokeStyle = K.red;
        g.lineWidth = 16;
        g.lineCap = "round";
        g.beginPath();
        g.moveTo(-185, 32);
        g.lineTo(-185 + 370 * k, 28);
        if (k > 0) g.stroke();
        if (k > 0)
          at(-185 + 370 * k, 28, 1, 0.5, () => {
            cut(-14, -150, 28, 130, K.mus, 8, 3, 2);
            poly(
              [
                [-14, -24],
                [14, -24],
                [0, 0],
              ],
              K.ink,
              0,
            );
          });
        txt("Your lowest", 0, 268, 64, K.ink);
      });
    });
    label(
      "Build it first",
      540,
      330,
      100,
      K.ink,
      K.cream,
      pop(t, n[0] + 0.6) * (1 - p(t, n[1] - 0.35, 0.25)),
      -0.04,
      4,
    );
  },
  (t) => {
    // bluff vs real
    const m = io(p(t, A(19) - 0.35, 0.55));
    g.save();
    g.translate(-m * W, 0);
    bg(K.pink);
    cut(-40, 1240, 1160, 900, K.red, 14, 6, 8);
    man(790, 1270, 1.12, { ...boss, flip: 1, mood: -0.6, brow: 1 });
    cut(560, 1020, 620, 60, K.br, 14, 3, 5);
    cut(610, 1076, 560, 260, "#6E3A22", 8, 4, 5);
    man(270, 1330, 1.1, {
      id: 1,
      shirt: K.mus,
      mood: -0.6,
      talk: t < A(17) + 1.6,
      hr: [165, -440 + 14 * Math.sin(t * 13)],
      er: [150, -330],
    });
    bubble(330, 520, 500, 190, K.wh, pop(t, A(17) + 0.15), 1, 4);
    at(330, 524, pop(t, A(17) + 0.15), 0, () => txt("I'll quit!", 0, 0, 112, K.ink));
    const kx = p(t, A(17) + 1.35, 0.35);
    if (kx > 0) {
      limb(
        [
          [110, 430],
          [110 + 440 * cl(kx * 2), 430 + 190 * cl(kx * 2)],
        ],
        34,
        K.red,
        10,
      );
      if (kx > 0.5)
        limb(
          [
            [550, 430],
            [550 - 440 * (kx * 2 - 1), 430 + 190 * (kx * 2 - 1)],
          ],
          34,
          K.red,
          10,
        );
    }
    g.restore();
    if (m > 0) {
      g.save();
      g.translate((1 - m) * W, 0);
      g.beginPath();
      g.rect(0, 0, W, H);
      g.clip();
      g.fillStyle = K.teal;
      g.fillRect(0, 0, W, H);
      rays(735, 850, "rgba(255,255,255,.08)", 16, 1700, t * 0.07);
      cut(0, 1240, 1160, 900, K.dk, 0, 6, 8);
      g.fillStyle = "rgba(243,190,80,.6)";
      g.beginPath();
      g.moveTo(560, 1250);
      g.lineTo(920, 1250);
      g.lineTo(860, 1940);
      g.lineTo(200, 1940);
      g.fill();
      door(560, 1250, 360, 740, K.mus, 0.55, "#FFF3C9");
      man(340, 1370, 1.12, { id: 1, shirt: K.mus, mood: 1, hr: [70, -215], hl: [-70, -215] });
      label("Calm", 330, 400, 150, K.wh, K.teal, pop(t, A(19) + 1.9), -0.05, 5);
      g.restore();
    }
  },
  (t) => {
    // final
    const e = io(p(t, Z(21) + 1.25, 0.6));
    bg(K.red);
    rays(540, 800, "rgba(255,255,255,.08)", 18, 1700, t * 0.08);
    cut(-40, 1230, 1160, 900, K.ink, 14, 6, 8);
    if (e < 1) {
      g.save();
      g.translate(0, e * 1500);
      const w = p(t, A(20) + 0.1, 2.2),
        x = lerp(330, 430, io(w));
      door(90, 1240, 270, 560, K.mus, 0.6, "#FFF3C9");
      man(840, 1310, 1, { ...boss, flip: 1, mood: t > Z(21) - 0.5 ? 1 : 0.1 });
      cut(640, 1090, 460, 56, K.br, 14, 3, 5);
      cut(690, 1140, 360, 190, "#6E3A22", 8, 4, 5);
      man(x, 1350, 1.04, {
        id: 1,
        shirt: K.mus,
        mood: 1,
        talk: t > A(31) && t < Z(31),
        walk: w > 0 && w < 1 ? t * 9 : 0,
        hr: [125, -330 + 10 * Math.sin(t * 5)],
      });
      label("He built his door", 540, 285, 92, K.wh, K.ink, pop(t, A(20) + 0.2), -0.025, 3);
      label("Asked again", 380, 445, 88, K.mus, K.ink, pop(t, A(31) + 0.2), 0.03, 4);
      label("YES", 810, 625, 150, K.teal, K.wh, pop(t, Z(21) - 0.4), -0.08, 6);
      g.restore();
    }
    if (e > 0) {
      torn(-20, lerp(2000, -60, e), 1120, 2100, K.ink, 5);
      if (e > 0.9) {
        const a = Z(21) + 1.7;
        door(395, 1000, 290, 560, K.mus, eo(p(t, a, 0.8)) * 0.65, "#FFF3C9");
        label("What's yours?", 540, 320, 120, K.mus, K.ink, pop(t, A(22) + 0.5), 0.025, 9);
        label("Second Door", 540, 1160, 128, K.red, K.wh, pop(t, a + 0.1), -0.02, 7);
        at(540, 1310, pop(t, a + 0.35), 0, () => txt("Episode 1: Leverage at work", 0, 0, 56, K.cream));
      }
    }
  },
];
