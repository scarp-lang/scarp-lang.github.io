import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { project } from "../src/data/project.ts";
import { developmentAssets } from "../src/site/context.ts";
import { findPage, pages } from "../src/site/pages.ts";
import { renderPage, renderRequest } from "../src/site/render.tsx";

test("root robots advertises each independently hosted official sitemap", async () => {
  const robots = readFileSync("public/robots.txt", "utf8");
  const urlset = await renderRequest("/sitemap.xml", developmentAssets);
  assert.equal(urlset?.status, 200);
  const listed = [...robots.matchAll(/^Sitemap:\s*(\S+)\s*$/gmi)].map((item) => item[1]);
  assert.deepEqual(listed, [
    project.origin + "/sitemap.xml",
    project.docs + "sitemap.xml",
    project.origin + "/scarp-by-example/sitemap.xml",
  ]);
  const urls = [...urlset.body.matchAll(/<loc>([^<]+)<\/loc>/g)].map((item) => item[1]);
  assert.deepEqual(urls, pages.filter((page) => !page.noindex).map((page) => project.origin + page.path));
});

test("homepage identifies the programming language and its reviewed alpha in crawlable HTML", () => {
  const home = findPage("/");
  assert(home);
  const html = renderPage(home, developmentAssets);
  assert.match(html, /<title>Scarp Programming Language[^<]*<\/title>/);
  assert.match(html, /property="og:title" content="Scarp Programming Language/);
  assert.match(html, /class="pill-label">Website-reviewed alpha</);
  assert.doesNotMatch(html, /class="pill-label">Latest published alpha</);
  const h1 = /<h1>([\s\S]*?)<\/h1>/.exec(html)?.[1];
  assert.equal(h1?.replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim(), "Build beyond boundaries.");
});

test("first-program commands show the exact reviewed release rather than a stale caption", () => {
  const learn = findPage("/learn/");
  assert(learn);
  const html = renderPage(learn, developmentAssets);
  assert(html.includes("Terminal · reviewed "));
  assert(!html.includes("Terminal · published alpha.18"));
  assert(html.includes("https://github.com/scarp-lang/scarp/releases"));
});

test("ecosystem projects distinguish reviewed artifacts from a live release feed", () => {
  const ecosystem = findPage("/ecosystem/");
  assert(ecosystem);
  const html = renderPage(ecosystem, developmentAssets);
  assert(html.includes('id="studio"'));
  assert(html.includes("Scarp Studio"));
  assert(html.includes("https://github.com/scarp-lang/scarp-studio/releases/tag/v0.0.2-alpha.1"));
  assert(html.includes("https://github.com/scarp-lang/scarp-vscode/releases"));
  assert(html.includes("Reviewed release:"));
  assert(!html.includes("https://scarp-lang.github.io/scarp-studio/"));
  assert(html.includes('datetime="2026-12-21">21 December 2026') || html.includes('dateTime="2026-12-21">21 December 2026'));
});

test("ecosystem links the official Hugging Face identity and identifies dataset status", () => {
  const ecosystem = findPage("/ecosystem/");
  assert(ecosystem);
  const html = renderPage(ecosystem, developmentAssets);
  const research = /<section\b[^>]*aria-labelledby="ecosystem-hugging-face-title"[^>]*>([\s\S]*?)<\/section>/.exec(html)?.[1];
  assert(research, "Hugging Face section must be visible in server-rendered ecosystem HTML");
  assert.match(research, /<a href="https:\/\/huggingface\.co\/ScarpLang">ScarpLang on Hugging Face<\/a>/);
  assert.match(research, /<a href="https:\/\/huggingface\.co\/datasets\/ScarpLang\/scarp-ai-data">Scarp AI Data dataset card<\/a>/);
  assert.match(research, /A training dataset has not been published\./);
  assert.match(research, /<a href="\/ai\/#scarp-ai-data">/);
});

test("generated crawl contracts catch route, index, and sitemap regressions", async () => {
  const { assertWebsiteCrawlContracts } = await import("./website-crawl-contracts.ts");
  const { outputPath } = await import("../src/site/pages.ts");
  const built = new Map(pages.map((page) => [outputPath(page), renderPage(page, developmentAssets)]));
  const sitemap = (await renderRequest("/sitemap.xml", developmentAssets))!.body;
  const robots = readFileSync("public/robots.txt", "utf8");
  assert.doesNotThrow(() => assertWebsiteCrawlContracts(built, sitemap, robots));

  const root = "index.html";
  const broken = (mutate: (html: string) => string) => {
    const clone = new Map(built);
    clone.set(root, mutate(clone.get(root)!));
    return clone;
  };
  assert.throws(() => assertWebsiteCrawlContracts(broken((html) =>
    html.replace('rel="canonical" href="https://scarp-lang.github.io/"',
      'rel="canonical" href="https://scarp-lang.github.io/scarp-docs/"')), sitemap, robots), /Canonical URL mismatch/);
  assert.throws(() => assertWebsiteCrawlContracts(broken((html) =>
    html.replace("<head>", '<head><meta name="googlebot" content="none"/>')), sitemap, robots), /Unexpected indexing directive/);
  assert.throws(() => assertWebsiteCrawlContracts(broken((html) =>
    html.replace('property="og:url" content="https://scarp-lang.github.io/"',
      'property="og:url" content="https://scarp-lang.github.io/index.html"')), sitemap, robots), /Open Graph URL mismatch/);
  const homeEntry = "<url><loc>https://scarp-lang.github.io/</loc></url>";
  assert.throws(() => assertWebsiteCrawlContracts(built, sitemap.replace(homeEntry, ""), robots), /match exactly/);
  assert.throws(() => assertWebsiteCrawlContracts(built, sitemap.replace(homeEntry, homeEntry.repeat(2)), robots), /Duplicate URLs/);
  assert.throws(() => assertWebsiteCrawlContracts(built, sitemap.replace(homeEntry,
    "<url><loc>https://scarp-lang.github.io/downloads/windows/latest/</loc></url>"), robots), /match exactly/);
});

test("Vite serves built directory indexes in preview while retaining custom dev SSR", async () => {
  const { resolveConfig } = await import("vite");
  const preview = await resolveConfig({ logLevel: "silent" }, "serve", "production", "production", true);
  assert.equal(preview.appType, "mpa");
  const development = await resolveConfig({ logLevel: "silent" }, "serve");
  assert.equal(development.appType, "custom");
});
