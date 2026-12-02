import { readFile, writeFile, rm } from "node:fs/promises";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const dist = resolve(root, ".portable");
let html = await readFile(resolve(dist, "index.html"), "utf8");
const script = html.match(/<script\b[^>]*src="([^"]+)"[^>]*><\/script>/);
if (!script) throw new Error("Built HTML is missing its script entry.");
const code = await readFile(resolve(dist, script[1].replace(/^\.\//, "")), "utf8");
// The production build deliberately bundles dynamic imports into one entry.
html = html.replace(script[0], () => `<script type="module">${code.replace(/<\/script/gi, "<\\/script")}</script>`);
for (const style of [...html.matchAll(/<link\b[^>]*href="([^"]+\.css)"[^>]*>/g)]) {
  const css = await readFile(resolve(dist, style[1].replace(/^\.\//, "")), "utf8");
  html = html.replace(style[0], () => `<style>${css.replace(/<\/style/gi, "<\\/style")}</style>`);
}
await writeFile(resolve(root, "前端处方.html"), html);
await writeFile(resolve(root, "dist", "portable.html"), html);
await rm(dist, { recursive: true });
console.log("Portable HTML: 前端处方.html");
