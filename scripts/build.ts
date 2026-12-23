import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { build, type Manifest } from "vite";
import { pages, outputPath } from "../src/site/pages.ts";
import { dataRoutes, renderPage } from "../src/site/render.tsx";
import type { SiteAssets } from "../src/site/context.ts";
import { publishedCompiler } from "../src/data/releases.ts";

await build({
  configFile: false,
  input: {
    site: resolve("src/scripts/site.ts"),
    support: resolve("src/scripts/support.ts"),
    firstRun: resolve("src/scripts/first-run.ts"),
  },
  build: {
    outDir: "dist",
    emptyOutDir: true,
    manifest: true,
    modulePreload: false,
  },
});

const manifest = JSON.parse(
  await readFile("dist/.vite/manifest.json", "utf8"),
) as Manifest;
function scriptFor(source: string): string {
  const entry = manifest[source];
  assert(
    entry?.isEntry && entry.file.endsWith(".js"),
    `Missing browser entry: ${source}`,
  );
  return "/" + entry.file;
}
async function stylesheet(name: string): Promise<string> {
  const css = await readFile(`src/styles/${name}.css`);
  const hash = createHash("sha256").update(css).digest("hex").slice(0, 12);
  const path = `assets/${name}-${hash}.css`;
  await mkdir("dist/assets", { recursive: true });
  await writeFile(join("dist", path), css);
  return "/" + path;
}
const assets: SiteAssets = {
  siteScript: scriptFor("src/scripts/site.ts"),
  supportScript: scriptFor("src/scripts/support.ts"),
  globalStyle: await stylesheet("global"),
  supportStyle: await stylesheet("support"),
  firstRunScript: scriptFor("src/scripts/first-run.ts"),
  firstRunStyle: await stylesheet("first-run"),
};
const commit = process.env.GITHUB_SHA ?? null;
assert(commit === null || /^[0-9a-f]{40}$/.test(commit), "GITHUB_SHA must be a 40-character commit");
for (const page of pages) {
  const path = join("dist", outputPath(page));
  await mkdir(dirname(path), { recursive: true });
  const html = renderPage(page, assets);
  assert(html.includes("<head>"), `Missing HTML head for ${page.path}`);
  const provenance = commit === null ? "" : `<meta name="scarp-build-commit" content="${commit}"/>`;
  await writeFile(path, html.replace("<head>", "<head>" + provenance));
}
for (const route of dataRoutes) {
  await writeFile(
    join("dist", route.path.slice(1)),
    await route.create().text(),
  );
}
await writeFile("dist/deployment.json", JSON.stringify({
  schemaVersion: 1,
  repository: "scarp-lang/scarp-lang.github.io",
  commit,
  compilerTag: publishedCompiler.tag,
}, null, 2) + "\n");

console.log(
  `Rendered ${pages.length} static pages from TypeScript/TSX and ${dataRoutes.length} data endpoints.`,
);
