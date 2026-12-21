import assert from "node:assert/strict";
import { isAbsolute, relative, sep } from "node:path";
import { project } from "../src/data/project.ts";

// Read only tags from the deterministic HTML head emitted by the compiler.
// This is a check of our build output, not a general-purpose HTML parser.
function tags(head: string, name: "link" | "meta"): Map<string, string>[] {
  const all = head.matchAll(new RegExp("<" + name + "\\b([^>]*)>", "gi"));
  return [...all].map((tag) => new Map(
    [...(tag[1] ?? "").matchAll(/([\w:-]+)="([^"]*)"/g)]
      .map((attribute) => [attribute[1]!.toLowerCase(), attribute[2]!] as const),
  ));
}

const noindexRoutes = new Set([
  "/404.html", "/downloads/windows/latest/", "/downloads/linux/latest/", "/downloads/macos/latest/",
]);
const expectedSitemaps = [
  project.origin + "/sitemap.xml",
  project.docs + "sitemap.xml",
  project.origin + "/scarp-by-example/sitemap.xml",
];

export function portableRelative(root: string, path: string): string {
  const result = relative(root, path);
  assert(!isAbsolute(result) && result !== ".." && !result.startsWith(".." + sep), "Escaping build path: " + path);
  return result.split(sep).join("/");
}

export function assertWebsiteCrawlContracts(
  generated: ReadonlyMap<string, string>,
  sitemap: string,
  robots: string,
): void {
  const titles = new Map<string, string>();
  const expected = new Set<string>();
  for (const [file, html] of generated) {
    assert(file === "404.html" || file === "index.html" || file.endsWith("/index.html"), "Unexpected built HTML path: " + file);
    const route = "/" + file.replace(/(^|\/)index\.html$/, "$1");
    const canonical = project.origin + route;
    const head = /<head>([\s\S]*?)<\/head>/i.exec(html)?.[1];
    assert(head, "Missing HTML head: " + file);
    const canonicalTags = tags(head, "link").filter((tag) => tag.get("rel") === "canonical");
    assert.deepEqual(canonicalTags.map((tag) => tag.get("href")), [canonical], "Canonical URL mismatch: " + file);

    const meta = tags(head, "meta");
    const descriptions = meta.filter((tag) => tag.get("name") === "description");
    assert(descriptions.length === 1 && descriptions[0]?.get("content")?.trim(), "Missing or duplicate description: " + file);
    assert.deepEqual(meta.filter((tag) => tag.get("property") === "og:url").map((tag) => tag.get("content")),
      [canonical], "Open Graph URL mismatch: " + file);
    assert.deepEqual(meta.filter((tag) => tag.get("property") === "og:description").map((tag) => tag.get("content")),
      [descriptions[0]?.get("content")], "Open Graph description mismatch: " + file);

    const robotsMeta = meta.filter((tag) => /^(robots|googlebot|bingbot)$/i.test(tag.get("name") ?? ""));
    const blocksIndexing = (tag: Map<string, string>) =>
      (tag.get("content") ?? "").toLowerCase().split(/[\s,]+/).some((rule) => /^(none|noindex)$/.test(rule));
    const indexable = !noindexRoutes.has(route);
    assert(indexable
      ? !robotsMeta.some(blocksIndexing)
      : robotsMeta.some((tag) => tag.get("name") === "robots" && blocksIndexing(tag)),
    "Unexpected indexing directive: " + file);

    const title = [...head.matchAll(/<title>([^<]+)<\/title>/gi)].map((tag) => tag[1]?.trim());
    assert(title.length === 1 && title[0], "Missing or duplicate title: " + file);
    if (indexable) {
      assert(!titles.has(title[0]), "Duplicate indexable title: " + file + " and " + titles.get(title[0]));
      titles.set(title[0], file);
      expected.add(canonical);
    }
  }
  for (const route of noindexRoutes) {
    const path = route === "/404.html" ? "404.html" : route.slice(1) + "index.html";
    assert(generated.has(path), "Missing expected nonindexable page: " + route);
  }

  const contents = /^<\?xml version="1\.0" encoding="UTF-8"\?>\s*<urlset xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9">([\s\S]*)<\/urlset>\s*$/.exec(sitemap)?.[1];
  assert(contents, "Invalid root sitemap document");
  const entry = /<url>\s*<loc>([^<]+)<\/loc>\s*<\/url>/g;
  const urls = [...contents.matchAll(entry)].map((match) => match[1]);
  assert.equal(contents.replace(entry, "").trim(), "", "Unexpected markup in generated root sitemap");
  assert.equal(urls.length, new Set(urls).size, "Duplicate URLs in root sitemap");
  assert.deepEqual(new Set(urls), expected, "Root sitemap and indexable canonical HTML must match exactly");
  assert.deepEqual(
    [...robots.matchAll(/^Sitemap:\s*(\S+)\s*$/gmi)].map((match) => match[1]).sort(),
    [...expectedSitemaps].sort(),
    "Root robots.txt should advertise each official sitemap once",
  );
}
