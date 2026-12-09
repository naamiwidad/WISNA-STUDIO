// Export d'un épisode :  npm run render -- 5      → out/episode-05.mp4
// Tous les épisodes :    npm run render -- all
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

const arg = process.argv[2] ?? "1";
const src = readFileSync(new URL("../src/config/episodes.ts", import.meta.url), "utf8");
const all = [...src.matchAll(/episodeNumber:\s*(\d+)/g)].map((m) => Number(m[1]));
const list = arg === "all" ? all : [Number(arg)];
if (list.some((n) => !Number.isInteger(n) || n < 1)) {
  console.error("Usage : npm run render -- <numéro d'épisode | all>");
  process.exit(1);
}
const extra = process.env.REMOTION_BROWSER ? [`--browser-executable=${process.env.REMOTION_BROWSER}`] : [];
for (const n of list) {
  const out = `out/episode-${String(n).padStart(2, "0")}.mp4`;
  console.log(`\n▶ Épisode ${n} → ${out}`);
  execFileSync(
    "npx",
    ["remotion", "render", "Generique", out, `--props=${JSON.stringify({ episodeNumber: n })}`, "--codec=h264", "--crf=16", ...extra],
    { stdio: "inherit" },
  );
}
