// One function per scene, in the same order as script.json.
const WIPES = [K.mus, K.red, K.ink];
const S = [
  (t) => {
    bg(K.teal);
    rays(540, 850, "rgba(255,255,255,.1)", 16, 1900, t * 0.12);
    label("Your hook", 540, 400, 130, K.wh, K.ink, 1, -0.03, 3);
    man(540, 1380, 1.4, { id: 1, shirt: K.mus, brow: 1, mood: -0.4 });
  },
  (t) => {
    room(K.red, "#A92E20");
    door(120, 1200, 290, 600, K.mus, 0);
    man(720, 1350, 1.1, { id: 1, shirt: K.mus, talk: t < Z(2) });
    label("One idea", 540, 380, 120, K.wh, K.red, pop(t, A(2) + 0.4), 0.03, 4);
  },
  (t) => {
    bg(K.ink);
    label("Your turn", 540, 820, 150, K.mus, K.ink, pop(t, A(3) + 0.2), -0.03, 5);
  },
];
