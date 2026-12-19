// Builds a single self-contained dist/vortex-demo.html (Demo Mode on, no server needed).
import { build } from "esbuild";
import { execSync } from "node:child_process";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import path from "node:path";

const variant = process.env.VORTEX_VARIANT || "";
const palette = process.env.VORTEX_PALETTE || "";
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
mkdirSync(path.join(root, "dist"), { recursive: true });

const js = await build({
  entryPoints: [path.join(root, "static/entry.tsx")],
  bundle: true,
  minify: true,
  write: false,
  format: "iife",
  jsx: "automatic",
  target: "es2020",
  define: { "process.env.NODE_ENV": '"production"' },
  alias: { "@": path.join(root, "src"), "next/dynamic": path.join(root, "static/next-dynamic-shim.tsx") },
  loader: { ".tsx": "tsx", ".ts": "ts" },
  logLevel: "warning",
});
const code = js.outputFiles[0].text.replace(/<\/script/gi, "<\\/script");

execSync(`npx @tailwindcss/cli -i src/app/globals.css -o dist/_tw.css --minify`, { cwd: root, stdio: "inherit" });
const css = readFileSync(path.join(root, "dist/_tw.css"), "utf8");
const fonts = readFileSync(path.join(root, "static/fonts.css"), "utf8");

const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Vortex demo</title>
<style>${fonts}</style>
<style>:root{--font-fraunces:"Fraunces",Georgia,serif;--font-plex-sans:"IBM Plex Sans",system-ui,sans-serif;--font-plex-mono:"IBM Plex Mono",ui-monospace,monospace;}</style>
<style>${css}</style>
</head>
<body class="antialiased">
<div id="root"></div>
${variant ? `<script>window.__VORTEX_VARIANT__=${JSON.stringify(variant)}</script>` : ""}
${palette ? `<script>window.__VORTEX_PALETTE__=${JSON.stringify(palette)}</script>` : ""}
<script>${code}</script>
</body>
</html>`;
const outName = `vortex-demo${variant ? "-" + variant : ""}${palette ? "-" + palette : ""}.html`;
writeFileSync(path.join(root, "dist", outName), html);
console.log(`dist/${outName} ${(html.length / 1024 / 1024).toFixed(2)} MB`);
