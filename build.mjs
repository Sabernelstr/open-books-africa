// Builds the public static bundle into ../deploy/assets.
// Run with: bun build.mjs   (from this directory)
import { rm, readdir } from "node:fs/promises";
import { join, basename } from "node:path";
import tailwindPlugin from "bun-plugin-tailwind";

const OUT = join(import.meta.dir, "..", "deploy", "assets");
await rm(OUT, { recursive: true, force: true });

const result = await Bun.build({
  entrypoints: [join(import.meta.dir, "src", "main.tsx")],
  outdir: OUT,
  minify: true,
  target: "browser",
  define: { "process.env.NODE_ENV": JSON.stringify("production") },
  naming: {
    asset: "[name]-[hash].[ext]",
    chunk: "[name]-[hash].[ext]",
    entry: "[name]-[hash].[ext]",
  },
  plugins: [tailwindPlugin],
});
if (!result.success) {
  for (const log of result.logs) console.error(log);
  process.exit(1);
}
// Imported asset URLs are emitted as bare ./<file>; the files live in
// /assets/, so re-prefix to absolute /assets/<file> (works from any path).
const files = await readdir(OUT);
const assetFiles = result.outputs.filter((o) => o.kind === "asset").map((o) => basename(o.path));
for (const output of result.outputs) {
  if (!/\.(js|css)$/.test(output.path)) continue;
  let text = await output.text();
  let changed = false;
  for (const name of assetFiles) {
    const bare = `./${name}`;
    if (text.includes(bare)) {
      text = text.split(bare).join(`/assets/${name}`);
      changed = true;
    }
  }
  if (changed) await Bun.write(output.path, text);
}
console.log("built:", files.length, "files");
for (const o of result.outputs) console.log(o.kind, basename(o.path), o.size);
