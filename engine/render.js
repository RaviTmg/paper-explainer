// node engine/render.js <episode> scenes [0,3]   -> one mp4 per scene
// node engine/render.js <episode> stills 0.5,12  -> jpg stills
const { chromium } = require("playwright");
const { spawn } = require("child_process");
const { pathToFileURL } = require("url");
const fs = require("fs"),
  path = require("path");
const [ep, mode, list] = process.argv.slice(2);
const FPS = 30,
  WORKERS = +(process.env.WORKERS || 2);
const out = path.join(__dirname, "..", "build", ep);

(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROME || undefined,
    args: ["--allow-file-access-from-files"],
  });
  const open = async () => {
    const page = await browser.newPage(),
      errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(pathToFileURL(path.join(__dirname, "stage.html")).href + "?ep=" + encodeURIComponent(ep));
    if (errors.length) throw new Error("Error in the episode's code: " + errors.join("; "));
    await page.evaluate(() => document.fonts.load("800 50px B"));
    return page;
  };
  const shot = async (page, t) =>
    Buffer.from((await page.evaluate((t) => (draw(t), c.toDataURL("image/jpeg", 0.92)), t)).slice(23), "base64");

  const first = await open();
  const cuts = await first.evaluate(() => cutT);
  if (mode === "stills") {
    for (const t of list.split(","))
      fs.writeFileSync(path.join(out, `still_${(+t).toFixed(2).padStart(6, "0")}.jpg`), await shot(first, +t));
  } else {
    const queue = list ? list.split(",").map(Number) : cuts.slice(1).map((_, i) => i);
    const film = async (page) => {
      while (queue.length) {
        const i = queue.shift(),
          a = Math.ceil(cuts[i] * FPS),
          z = Math.ceil(cuts[i + 1] * FPS);
        const file = path.join(out, `scene${String(i).padStart(2, "0")}.mp4`),
          tmp = file.replace(".mp4", ".tmp.mp4");
        const ff = spawn(
          "ffmpeg",
          [
            "-y",
            "-loglevel",
            "error",
            "-f",
            "image2pipe",
            "-c:v",
            "mjpeg",
            "-framerate",
            String(FPS),
            "-i",
            "-",
            "-vf",
            "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p",
            "-c:v",
            "libx264",
            "-crf",
            "19",
            "-preset",
            "veryfast",
            "-colorspace",
            "bt709",
            "-color_primaries",
            "bt709",
            "-color_trc",
            "bt709",
            "-video_track_timescale",
            "15360",
            tmp,
          ],
          { stdio: ["pipe", "inherit", "inherit"] },
        );
        const done = new Promise((r) => ff.on("close", r));
        for (let n = a; n < z; n++)
          if (!ff.stdin.write(await shot(page, n / FPS))) await new Promise((r) => ff.stdin.once("drain", r));
        ff.stdin.end();
        if ((await done) !== 0) throw new Error("ffmpeg failed on scene " + i);
        fs.renameSync(tmp, file);
        console.log(`scene ${i}: ${z - a} frames`);
      }
    };
    await Promise.all([first, ...(await Promise.all(Array.from({ length: WORKERS - 1 }, open)))].map(film));
  }
  await browser.close();
})().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
