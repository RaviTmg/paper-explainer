// node engine/check.js [episode ...]  -> draws every scene of the named episodes (default: all) and fails on any error.
// It needs no voice model or build: line times are estimated from the script.
const { chromium } = require("playwright");
const { pathToFileURL } = require("url");
const fs = require("fs"),
  path = require("path");
const EPISODES = path.join(__dirname, "..", "episodes");
const STEP = 0.25; // seconds between test frames; pictures that pop in late in a scene must be drawn too

// Same shape as the timing.js that voice.py writes.
function estimate(script) {
  let t = 0.1;
  const lines = script.lines.map((l, i) => {
    if (typeof l.text !== "string" || !l.text.trim() || !(l.pause >= 0) || !Number.isInteger(l.scene))
      throw new Error(`script.json line ${i + 1} needs a scene, a text and a pause`);
    const a = t,
      b = a + 0.3 + l.text.length * 0.06;
    t = b + l.pause;
    return { s: l.scene, id: l.id, x: l.text, a, b };
  });
  return { dur: t, anchors: script.anchors || [], lines };
}

async function check(browser, ep) {
  const timing = estimate(JSON.parse(fs.readFileSync(path.join(EPISODES, ep, "script.json"), "utf8")));
  const page = await browser.newPage(),
    errors = [];
  try {
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("requestfailed", (r) => errors.push("Could not load " + path.basename(r.url())));
    // Never read a real build: the result must be the same on every computer.
    await page.route("**/timing.js", (r) =>
      r.fulfill({ contentType: "text/javascript", body: "const T=" + JSON.stringify(timing) }),
    );
    await page.goto(pathToFileURL(path.join(__dirname, "stage.html")).href + "?ep=" + encodeURIComponent(ep));
    if (errors.length) return errors;
    await page
      .evaluate(() => document.fonts.load("800 50px B"))
      .catch(() => Promise.reject(new Error("Could not load the caption font. Run: npm install")));
    const result = await page.evaluate((step) => {
      const bad = [];
      let frames = 0;
      for (let i = 0; i < S.length; i++) {
        const times = [];
        for (let t = cutT[i]; t < cutT[i + 1] - 0.01; t += step) times.push(t);
        times.push(cutT[i + 1] - 0.01);
        for (const t of times) {
          try {
            draw(t);
            frames++;
          } catch (e) {
            const line = L.filter((l) => l.a <= t).pop() || L[0];
            bad.push(`scene ${i}, near line ${line.id} ("${line.x}"): ${e && e.message ? e.message : e}`);
            break; // one error per scene is enough; go on to the next scene
          }
        }
      }
      c.toDataURL("image/jpeg", 0.5); // the same export that render.js uses
      return { bad, frames, scenes: S.length };
    }, STEP);
    if (!result.bad.length && !errors.length)
      console.log(`ok    ${ep}: ${result.scenes} scenes, ${result.frames} frames`);
    return [...result.bad, ...errors];
  } finally {
    await page.close();
  }
}

(async () => {
  const named = process.argv.slice(2);
  const eps = named.length
    ? named
    : fs
        .readdirSync(EPISODES, { withFileTypes: true })
        .filter((d) => d.isDirectory())
        .map((d) => d.name);
  if (!eps.length) throw new Error("No episodes found");
  const browser = await chromium.launch({
    executablePath: process.env.CHROME || undefined,
    args: ["--allow-file-access-from-files"],
  });
  let failed = 0;
  for (const ep of eps) {
    const errors = await check(browser, ep).catch((e) => [e.message]);
    if (errors.length) failed++;
    for (const e of errors) console.error(`FAIL  ${ep}: ${e}`);
  }
  await browser.close();
  if (failed) process.exit(1);
})().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
