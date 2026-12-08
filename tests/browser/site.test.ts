import assert from "node:assert/strict";
import { createServer, type Server } from "node:http";
import { mkdir, readFile, stat } from "node:fs/promises";
import { extname, join, resolve, sep } from "node:path";
import { before, after, test } from "node:test";
import { chromium, type Browser, type BrowserContextOptions, type Page } from "playwright-core";

let origin: string;
let server: Server;
let browser: Browser;
const distRoot = resolve("dist");
const mimeTypes: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".webp": "image/webp",
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".json": "application/json",
  ".xml": "application/xml",
};

async function startStaticServer(): Promise<void> {
  // Serve the exact production dist/ output, without a development-server fallback.
  server = createServer(async (request, response) => {
    try {
      const pathname = new URL(request.url ?? "/", "http://localhost").pathname;
      const relative = decodeURIComponent(pathname).replace(/^\/+/, "");
      const requested = resolve(distRoot, relative || "index.html");
      if (!requested.startsWith(distRoot + sep)) {
        response.writeHead(403).end();
        return;
      }
      const info = await stat(requested);
      const filePath = info.isDirectory() ? join(requested, "index.html") : requested;
      const content = await readFile(filePath);
      response.writeHead(200, {
        "Content-Type": mimeTypes[extname(filePath)] ?? "application/octet-stream",
        "Cache-Control": "no-store",
      }).end(content);
    } catch {
      response.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" }).end("Not found");
    }
  });
  await new Promise<void>((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", () => {
      server.off("error", reject);
      resolve();
    });
  });
  const address = server.address();
  if (!address || typeof address === "string") throw new Error("Missing HTTP test port");
  origin = "http://127.0.0.1:" + address.port;
}

before(async () => {
  await startStaticServer();
  browser = await chromium.launch({ channel: "chrome", headless: true, args: ["--no-sandbox"] });
}, { timeout: 45_000 });

after(async () => {
  if (browser) await browser.close();
  if (server?.listening) await new Promise<void>((resolve, reject) => {
    server.close(error => error ? reject(error) : resolve());
  });
});

async function inPage(
  name: string,
  options: BrowserContextOptions,
  run: (page: Page) => Promise<void>,
): Promise<void> {
  const context = await browser.newContext(options);
  const page = await context.newPage();
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  try {
    await run(page);
    assert.deepEqual(errors, [], name + ": browser script exceptions");
  } catch (error) {
    await mkdir("test-results/browser", { recursive: true });
    await page.screenshot({
      path: "test-results/browser/" + name + ".png",
      fullPage: true,
      timeout: 6000,
    }).catch(() => undefined);
    throw error;
  } finally {
    await context.close();
  }
}

// All latest-download tests stub GitHub at the network boundary: never download
// an executable or rely on live release contents during browser CI.
const latestReleaseApiPath = "/repos/scarp-lang/scarp/releases";
const testLatestTag = "v0.0.6-alpha.99";
const latestPlatformAssets = {
  windows: "x86_64-pc-windows-msvc.zip",
  linux: "x86_64-unknown-linux-gnu.tar.gz",
  macos: "aarch64-apple-darwin.tar.gz",
} as const;
type LatestBrowserPlatform = keyof typeof latestPlatformAssets;
function latestReleaseAsset(platform: LatestBrowserPlatform, tag = testLatestTag) {
  const file = `scarp-${tag.slice(1)}-${latestPlatformAssets[platform]}`;
  return {
    name: file,
    browser_download_url: `https://github.com/scarp-lang/scarp/releases/download/${tag}/${file}`,
    state: "uploaded",
    size: 12345,
  };
}
function latestMockRelease(platforms: LatestBrowserPlatform[]) {
  return [{
    tag_name: testLatestTag,
    published_at: "2026-11-22T12:00:00Z",
    draft: false,
    prerelease: true,
    assets: platforms.map(platform => latestReleaseAsset(platform)),
  }];
}
async function stubLatestGitHubApi(page: Page, status: number, payload: unknown): Promise<() => number> {
  let requests = 0;
  await page.route(url =>
    url.origin === "https://api.github.com" && url.pathname === latestReleaseApiPath,
  async route => {
    requests++;
    await route.fulfill({
      status,
      contentType: "application/json; charset=utf-8",
      headers: { "Access-Control-Allow-Origin": "*" },
      body: JSON.stringify(payload),
    });
  });
  return () => requests;
}

test("permanent platform links open the exact newest archive in a real browser", async () => {
  for (const platform of ["windows", "linux", "macos"] as const) {
    await inPage("latest-" + platform, { viewport: { width: 390, height: 844 } }, async page => {
      const requestCount = await stubLatestGitHubApi(page, 200,
        // Deliberately place the older release first to catch bad ordering.
        [{
          tag_name: "v0.0.6-alpha.17",
          published_at: "2026-11-21T03:44:23Z",
          draft: false,
          prerelease: true,
          assets: [latestReleaseAsset(platform, "v0.0.6-alpha.17")],
        }, ...latestMockRelease(["windows", "linux", "macos"])]);
      const url = latestReleaseAsset(platform).browser_download_url;
      let assetRequests = 0;
      await page.route(request => request.href === url, async route => {
        assetRequests++;
        await route.fulfill({
          status: 200,
          contentType: "text/html; charset=utf-8",
          body: "<!doctype html><html><head><title>Mocked official archive URL</title></head><body>Mocked download navigation</body></html>",
        });
      });
      await page.goto(origin + `/downloads/${platform}/latest/`, { waitUntil: "domcontentloaded" });
      await page.waitForURL(url, { timeout: 8000 });
      assert.equal(await page.title(), "Mocked official archive URL");
      assert.equal(requestCount(), 1, "Release API fetched exactly once");
      assert.equal(assetRequests, 1, "Only the expected release archive was requested");
    });
  }
});

test("missing newest architecture does not silently download an older archive", async () => {
  await inPage("latest-architecture-missing", { viewport: { width: 390, height: 844 } }, async page => {
    const requestCount = await stubLatestGitHubApi(page, 200, [
      ...latestMockRelease(["windows"]),
      {
        tag_name: "v0.0.6-alpha.17",
        published_at: "2026-11-21T03:44:23Z",
        draft: false,
        prerelease: true,
        assets: [latestReleaseAsset("linux", "v0.0.6-alpha.17")],
      },
    ]);
    await page.goto(origin + "/downloads/linux/latest/", { waitUntil: "domcontentloaded" });
    await page.waitForFunction(() =>
      document.querySelector("[data-latest-status]")?.textContent?.includes("has no matching linux archive yet"),
    );
    assert.equal(new URL(page.url()).pathname, "/downloads/linux/latest/");
    assert.equal(requestCount(), 1);
    assert.equal(await page.locator("[data-latest-release]").getAttribute("href"),
      "https://github.com/scarp-lang/scarp/releases/tag/" + testLatestTag);
    assert.equal(await page.locator("a[href$='x86_64-unknown-linux-gnu.tar.gz']").count(), 1,
      "An independently reviewed fallback stays available");
  });
});

test("GitHub API errors preserve an explicit and safe reviewed-download fallback", async () => {
  await inPage("latest-api-failure", { viewport: { width: 390, height: 844 } }, async page => {
    const requestCount = await stubLatestGitHubApi(page, 403, { message: "rate limit" });
    await page.goto(origin + "/downloads/windows/latest/", { waitUntil: "domcontentloaded" });
    await page.waitForFunction(() =>
      document.querySelector("[data-latest-status]")?.textContent?.includes("Could not check GitHub Releases"),
    );
    assert.equal(requestCount(), 1);
    assert.equal(new URL(page.url()).pathname, "/downloads/windows/latest/");
    assert.equal(await page.locator("a[href$='x86_64-pc-windows-msvc.zip']").count(), 1);
  });
});

test("latest download pages keep an understandable fallback without JavaScript", async () => {
  await inPage("latest-no-javascript", {
    viewport: { width: 390, height: 844 }, javaScriptEnabled: false,
  }, async page => {
    await page.goto(origin + "/downloads/macos/latest/", { waitUntil: "domcontentloaded" });
    assert.equal(await page.locator("noscript").isVisible(), true);
    assert((await page.locator("noscript").textContent() ?? "").includes("JavaScript is needed"));
    assert.equal(await page.locator("a[href$='aarch64-apple-darwin.tar.gz']").count(), 1);
    assert.equal(new URL(page.url()).pathname, "/downloads/macos/latest/");
  });
});

test("mobile menu toggles, Escape restores focus, and navigation follows links", async () => {
  await inPage("mobile-navigation", { viewport: { width: 390, height: 844 } }, async page => {
    await page.goto(origin + "/", { waitUntil: "networkidle" });
    const menu = page.locator("[data-menu]");
    const nav = page.locator("#main-nav");
    assert.equal(await menu.isVisible(), true);
    assert.equal(await menu.getAttribute("aria-expanded"), "false");
    assert.equal(await nav.isVisible(), false);
    await menu.click();
    assert.equal(await menu.getAttribute("aria-expanded"), "true");
    assert.equal(await nav.isVisible(), true);
    await page.keyboard.press("Escape");
    assert.equal(await menu.getAttribute("aria-expanded"), "false");
    assert.equal(await nav.isVisible(), false);
    assert.equal(await menu.evaluate(element => element === document.activeElement), true);
    await menu.click();
    await page.locator('#main-nav a[href="/features/"]').click();
    await page.waitForURL("**/features/");
    assert.equal(await page.locator("#main-nav").isVisible(), false);
  });
});

test("critical pages fit 320, 390, 768, and 1280 pixel viewports", async () => {
  await inPage("responsive-overflow", { viewport: { width: 320, height: 720 } }, async page => {
    for (const width of [320, 390, 768, 1280]) {
      await page.setViewportSize({ width, height: 844 });
      for (const route of ["/", "/search/", "/downloads/", "/support/"]) {
        await page.goto(origin + route, { waitUntil: "networkidle" });
        const metrics = await page.evaluate(() => ({
          document: document.documentElement.scrollWidth,
          viewport: document.documentElement.clientWidth,
        }));
        assert(metrics.document <= metrics.viewport + 1,
          route + " at " + width + "px overflows: document=" + metrics.document +
          ", viewport=" + metrics.viewport);
      }
    }
  });
});

test("quick search opens from header and shortcuts, ranks Hindi results, and restores focus", async () => {
  await inPage("quick-search", { viewport: { width: 390, height: 844 } }, async page => {
    await page.goto(origin + "/", { waitUntil: "networkidle" });
    const dialog = page.locator("#quick-search");
    const trigger = page.locator("[data-quick-trigger]");
    const input = page.locator("#quick-search-input");
    assert.equal(await dialog.isVisible(), false);
    await page.keyboard.press("/");
    assert.equal(await dialog.isVisible(), true);
    assert.equal(await input.evaluate(element => element === document.activeElement), true);
    await input.fill("डाउनलोड");
    assert.equal(await page.locator("[data-quick-item]:visible").count(), 1);
    assert.equal(await page.locator("[data-quick-item]:visible").first().getAttribute("data-quick-path"), "/downloads/");
    assert.equal(await page.locator("[data-quick-count]").textContent(), "1 result.");
    await input.press("ArrowDown");
    assert.equal(await page.locator('[data-quick-item]:visible a').evaluate(element => element === document.activeElement), true);
    await page.keyboard.press("ArrowDown");
    assert.equal(await input.evaluate(element => element === document.activeElement), true);
    await input.fill("no-such-page-123456");
    assert.equal(await page.locator("[data-quick-empty]").isVisible(), true);
    await page.keyboard.press("Escape");
    assert.equal(await dialog.isVisible(), false);
    assert.equal(await trigger.evaluate(element => element === document.activeElement), true);
    await trigger.click();
    assert.equal(await dialog.isVisible(), true);
    await input.fill("roadmap");
    assert.equal(await page.locator("[data-quick-all]").getAttribute("href"), "/search/?q=roadmap");
    await page.locator("[data-quick-all]").click();
    await page.waitForURL(/\/search\/\?q=roadmap/);
    assert.equal(await page.locator("[data-search-item]:visible").first().getAttribute("data-search-path"), "/roadmap/");
  });
});

test("quick-search shortcuts respect editors and the full search directory", async () => {
  await inPage("quick-shortcuts", { viewport: { width: 1280, height: 800 } }, async page => {
    await page.goto(origin + "/features/", { waitUntil: "networkidle" });
    await page.keyboard.press("Control+k");
    assert.equal(await page.locator("#quick-search").isVisible(), true);
    await page.locator("[data-quick-close]").click();
    assert.equal(await page.locator("#quick-search").isVisible(), false);
    await page.goto(origin + "/search/", { waitUntil: "networkidle" });
    await page.keyboard.press("/");
    const input = page.locator("#site-search-input");
    assert.equal(await input.evaluate(element => element === document.activeElement), true);
    assert.equal(await page.locator("#quick-search").isVisible(), false);
    await input.fill("डाउनलोड");
    assert.equal(await page.locator("[data-search-item]:visible").count(), 1);
    assert.equal(await page.locator("[data-search-status]").textContent(), "1 result.");
    await input.press("Escape");
    assert.equal(await input.inputValue(), "");
    await input.fill("notfoundanywhere12345");
    assert.equal(await page.locator("[data-search-empty]").isVisible(), true);
    await page.locator("[data-search-clear]").click();
    assert.equal(await page.locator("[data-search-empty]").isVisible(), false);
    await input.fill("help");
    await page.keyboard.press("Control+k");
    assert.equal(await page.locator("#quick-search").isVisible(), false);
    assert.equal(await input.inputValue(), "help");
  });
});

test("example tabs select panels with arrow and Home/End keys", async () => {
  await inPage("example-tabs", { viewport: { width: 1280, height: 800 } }, async page => {
    await page.goto(origin + "/", { waitUntil: "networkidle" });
    const tabs = page.locator("[data-tab]");
    const panels = page.locator("[data-panel]");
    assert.equal(await tabs.count(), 3);
    assert.equal(await tabs.nth(0).getAttribute("aria-selected"), "true");
    assert.equal(await panels.nth(0).isVisible(), true);
    assert.equal(await panels.nth(1).isVisible(), false);
    await tabs.nth(0).focus();
    await page.keyboard.press("ArrowRight");
    assert.equal(await tabs.nth(1).getAttribute("aria-selected"), "true");
    assert.equal(await panels.nth(1).isVisible(), true);
    assert.equal(await tabs.nth(1).evaluate(element => element === document.activeElement), true);
    await page.keyboard.press("End");
    assert.equal(await tabs.nth(2).getAttribute("aria-selected"), "true");
    await page.keyboard.press("Home");
    assert.equal(await tabs.nth(0).getAttribute("aria-selected"), "true");
  });
});

for (const route of ["/", "/downloads/"] as const) {
  const isCode = route === "/";
  test(`pending ${isCode ? "code" : "checksum"} copy keeps keyboard focus and allows a retry`, async () => {
    await inPage(isCode ? "copy-keyboard-code" : "copy-keyboard-checksum",
      { viewport: { width: 1280, height: 800 } }, async page => {
        // Exercise the production copy controls, but let the test decide
        // when the browser's asynchronous permission/write request settles.
        await page.addInitScript(() => {
          const writes: string[] = [];
          Object.defineProperty(navigator, "clipboard", {
            value: {
              writeText(text: string) {
                writes.push(text);
                document.documentElement.dataset.testClipboardWrites = JSON.stringify(writes);
                return new Promise<void>((resolve, reject) => {
                  document.addEventListener("test-clipboard-finish", event => {
                    if ((event as CustomEvent<boolean>).detail) resolve();
                    else reject(new Error("Clipboard permission denied"));
                  }, { once: true });
                });
              },
            },
          });
        });
        await page.goto(origin + route, { waitUntil: "networkidle" });
        if (!isCode) await page.getByText("Archive checksum", { exact: true }).first().click();
        const button = page.locator(isCode
          ? ".copy-button[data-copy]:visible"
          : ".checksum-copy[data-copy]:visible").first();
        const originalLabel = await button.getAttribute("aria-label");
        assert(originalLabel, "Copy control has an accessible label");
        const text = await button.evaluate((element, code) => code
          ? element.closest(".code-block")?.querySelector("code")?.textContent
          : (element as HTMLButtonElement).dataset.copyText, isCode);
        assert(text, "Original clipboard text");
        const writes = () => page.locator("html").getAttribute("data-test-clipboard-writes");
        const focused = () => button.evaluate(element => element === document.activeElement);
        const finish = (success: boolean) => page.evaluate(detail => {
          document.dispatchEvent(new CustomEvent("test-clipboard-finish", { detail }));
        }, success);

        await button.focus();
        await page.keyboard.press("Enter");
        assert.equal(await writes(), JSON.stringify([text]));
        assert.equal(await focused(), true, "Pending write must not blur the pressed control");
        assert.equal(await button.getAttribute("aria-disabled"), "true");
        assert.equal(await button.getAttribute("disabled"), null);
        await page.keyboard.press("Enter");
        await page.keyboard.press("Space");
        await button.evaluate(element => (element as HTMLButtonElement).click());
        assert.equal(await writes(), JSON.stringify([text]), "Pending gestures cannot duplicate writes");

        await finish(false);
        assert.equal(await button.getAttribute("aria-disabled"), null);
        assert.equal(await focused(), true);
        assert.match((await page.locator("[data-announcement]").textContent()) ?? "", /Could not copy/);
        assert.equal(await button.getAttribute("aria-label"), originalLabel + " — failed");

        await page.keyboard.press("Space");
        assert.equal(await writes(), JSON.stringify([text, text]));
        await finish(true);
        assert.equal(await button.getAttribute("aria-disabled"), null);
        assert.equal(await focused(), true);
        assert.equal(await button.getAttribute("aria-label"), originalLabel + " — copied");
        assert.equal(await page.locator("[data-announcement]").textContent(),
          isCode ? "Code copied to clipboard." : "SHA-256 checksum copied to clipboard.");
        await page.waitForFunction(label =>
          document.activeElement?.getAttribute("aria-label") === label, originalLabel);
      });
  });
}

test("with JavaScript disabled examples, directory, and links remain usable", async () => {
  await inPage("no-javascript", { viewport: { width: 390, height: 844 }, javaScriptEnabled: false }, async page => {
    await page.goto(origin + "/", { waitUntil: "domcontentloaded" });
    assert.equal(await page.locator("[data-panel]:visible").count(), 3);
    assert.equal(await page.locator("[data-tabs]").isVisible(), false);
    await page.goto(origin + "/search/", { waitUntil: "domcontentloaded" });
    assert.equal(await page.locator("[data-search-form]").isVisible(), false);
    assert(await page.locator("[data-search-item]:visible").count() >= 20);
    assert.equal(await page.locator("#main-nav").isVisible(), true);
  });
});

test("skip link reaches main and header loads WebP rather than the original PNG", async () => {
  await inPage("skip-and-logo", { viewport: { width: 390, height: 844 } }, async page => {
    await page.goto(origin + "/", { waitUntil: "networkidle" });
    await page.keyboard.press("Tab");
    assert.equal(await page.locator(".skip-link").evaluate(element => element === document.activeElement), true);
    await page.keyboard.press("Enter");
    assert.equal(new URL(page.url()).hash, "#main");
    assert.equal(await page.locator("main").getAttribute("tabindex"), "-1");
    const loaded = await page.evaluate(() =>
      performance.getEntriesByType("resource").map(entry => new URL(entry.name).pathname));
    assert(loaded.includes("/brand/scarp-logo.webp"), "Optimized WebP logo was not loaded");
    assert(!loaded.includes("/brand/scarp-logo.png"), "Source PNG was fetched for the header");
    assert.equal(await page.locator('link[rel="icon"]').getAttribute("href"), "/brand/scarp-favicon.png");
  });
});


type ColorSample = { foreground: string; background: string; label: string; minimum?: number };

/** Sample actual computed browser colors rather than assuming CSS variables. */
async function requireContrast(page: Page, route: string, samples: ColorSample[]): Promise<void> {
  const results = await page.evaluate((cases) => {
    function channels(css: string): [number, number, number] {
      const match = css.match(/^rgba?\((.+)\)$/);
      if (!match) throw new Error("Unsupported computed color: " + css);
      const components = match[1]!.split(/[\s,/]+/).filter(Boolean).map(Number);
      if (components.length < 3 || components.slice(0, 3).some(v => !Number.isFinite(v)))
        throw new Error("Unparseable computed color: " + css);
      return [components[0]!, components[1]!, components[2]!];
    }
    function luminance(rgb: [number, number, number]): number {
      const [red, green, blue] = rgb.map(value => {
        const linear = value / 255;
        return linear <= 0.04045 ? linear / 12.92 : ((linear + 0.055) / 1.055) ** 2.4;
      });
      return red! * 0.2126 + green! * 0.7152 + blue! * 0.0722;
    }
    return cases.map(sample => {
      const fg = document.querySelector(sample.foreground);
      const bg = document.querySelector(sample.background);
      if (!fg || !bg) return { label: sample.label, error: "Missing foreground/background element" };
      const color = getComputedStyle(fg).color;
      const background = getComputedStyle(bg).backgroundColor;
      const foregroundLuminance = luminance(channels(color));
      const backgroundLuminance = luminance(channels(background));
      const ratio = (Math.max(foregroundLuminance, backgroundLuminance) + 0.05) /
        (Math.min(foregroundLuminance, backgroundLuminance) + 0.05);
      return { label: sample.label, ratio, color, background };
    });
  }, samples);
  for (let i = 0; i < results.length; i++) {
    const sample = samples[i]!;
    const result = results[i]!;
    if ("error" in result) assert.fail(route + " " + sample.label + ": " + result.error);
    assert(result.ratio! >= (sample.minimum ?? 4.5),
      route + " " + sample.label + ": ratio " + result.ratio!.toFixed(2) +
      " is below " + (sample.minimum ?? 4.5) + " (" + result.color +
      " on " + result.background + ")");
  }
}

test("light and dark themes maintain AA text contrast across critical pages", async () => {
  const sampleCases: Array<{ route: string; samples: ColorSample[] }> = [
    { route: "/", samples: [
      { label: "hero heading", foreground: ".hero h1", background: "body" },
      { label: "hero supporting text", foreground: ".hero-detail", background: "body" },
      { label: "primary CTA", foreground: ".hero .primary", background: ".hero .primary" },
      { label: "secondary CTA", foreground: ".hero .secondary", background: ".hero .secondary" },
      { label: "feature description", foreground: ".feature p", background: ".feature" },
      { label: "code panel", foreground: ".code-block", background: ".code-block" },
    ] },
    { route: "/search/", samples: [
      { label: "search input", foreground: ".site-search-controls input", background: ".site-search-controls input" },
      { label: "result card", foreground: ".site-search-results a", background: ".site-search-results a" },
      { label: "result detail", foreground: ".site-search-results p", background: ".site-search-results a" },
    ] },
    { route: "/downloads/", samples: [
      { label: "intro", foreground: ".page-heading .lead", background: "body" },
      { label: "download card", foreground: ".download-card", background: ".download-card" },
      { label: "download details", foreground: ".download-card details", background: ".download-card" },
    ] },
    { route: "/support/", samples: [
      { label: "support intro", foreground: ".page-heading .lead", background: "body" },
      { label: "support topic", foreground: ".support-topic", background: ".support-topic" },
      { label: "support description", foreground: ".support-topic p", background: ".support-topic" },
      { label: "support form input", foreground: ".support-builder input", background: ".support-builder input" },
    ] },
  ];

  for (const theme of ["light", "dark"] as const) {
    await inPage("contrast-" + theme, {
      viewport: { width: 390, height: 844 },
      colorScheme: theme,
      reducedMotion: "reduce",
    }, async page => {
      for (const { route, samples } of sampleCases) {
        await page.goto(origin + route, { waitUntil: "networkidle" });
        assert.equal(await page.locator("html").getAttribute("data-theme"), theme);
        await requireContrast(page, theme + " " + route, samples);
      }
    });
  }
});

test("theme preference survives navigation and reload, and has an accessible toggle label", async () => {
  await inPage("theme-persistence", {
    viewport: { width: 390, height: 844 },
    colorScheme: "light",
  }, async page => {
    await page.goto(origin + "/", { waitUntil: "networkidle" });
    const button = page.locator("[data-theme-toggle]");
    assert.equal(await button.getAttribute("aria-label"), "Switch to dark theme");
    await button.click();
    assert.equal(await page.locator("html").getAttribute("data-theme"), "dark");
    assert.equal(await button.getAttribute("aria-label"), "Switch to light theme");
    assert.equal(await page.evaluate(() => localStorage.getItem("scarp-theme")), "dark");
    await page.goto(origin + "/downloads/", { waitUntil: "networkidle" });
    assert.equal(await page.locator("html").getAttribute("data-theme"), "dark");
    await page.reload({ waitUntil: "networkidle" });
    assert.equal(await page.locator("html").getAttribute("data-theme"), "dark");
    await page.locator("[data-theme-toggle]").click();
    assert.equal(await page.locator("html").getAttribute("data-theme"), "light");
  });
});


test("open tabs sync theme choices and resume following their system after a clear", async () => {
  await inPage("theme-tab-sync", { colorScheme: "light" }, async page => {
    const second = await page.context().newPage();
    await Promise.all([page.goto(origin + "/"), second.goto(origin + "/downloads/")]);
    const toggle = page.locator("[data-theme-toggle]");
    const appearance = second.locator("html");
    const color = second.locator('meta[name="theme-color"]');
    await appearance.waitFor({ state: "attached" });
    await second.locator("[data-theme-toggle]").waitFor();
    assert.equal(await appearance.getAttribute("data-theme"), "light");

    // This changes localStorage in one tab and produces a real storage event in the other.
    await toggle.click();
    await second.locator('html[data-theme="dark"]').waitFor();
    assert.equal(await color.getAttribute("content"), "#0d1625");
    assert.equal(await second.locator("[data-theme-toggle]").getAttribute("aria-label"), "Switch to light theme");

    await page.evaluate(() => localStorage.clear());
    await second.locator('html[data-theme="light"]').waitFor();
    assert.equal(await color.getAttribute("content"), "#f9fbfd");
    await second.emulateMedia({ colorScheme: "dark" });
    await second.locator('html[data-theme="dark"]').waitFor();
    assert.equal(await color.getAttribute("content"), "#0d1625");
    assert.equal(await second.evaluate(() => localStorage.getItem("scarp-theme")), null);
  });
});

test("denied storage does not undo a user theme choice on system changes", async () => {
  await inPage("theme-blocked-storage", { colorScheme: "light" }, async page => {
    await page.addInitScript(() => {
      Object.defineProperty(window, "localStorage", {
        get() { throw new DOMException("Storage unavailable", "SecurityError"); },
      });
    });
    await page.goto(origin + "/");
    await page.locator("[data-theme-toggle]").click();
    const appearance = page.locator("html");
    assert.equal(await appearance.getAttribute("data-theme"), "dark");
    for (const scheme of ["dark", "light"] as const) {
      await page.evaluate(() => {
        const media = matchMedia("(prefers-color-scheme: dark)");
        const state = window as Window & { scarpMediaChanged?: boolean };
        state.scarpMediaChanged = false;
        media.addEventListener("change", () => { state.scarpMediaChanged = true; }, { once: true });
      });
      await page.emulateMedia({ colorScheme: scheme });
      await page.waitForFunction(() => (window as Window & { scarpMediaChanged?: boolean }).scarpMediaChanged === true);
    }
    assert.equal(await appearance.getAttribute("data-theme"), "dark");
    assert.equal(await page.locator('meta[name="theme-color"]').getAttribute("content"), "#0d1625");
  });
});


/**
 * Decode both checked-in baseline and current Chromium PNGs in the browser's
 * own canvas, then count materially different pixels. This intentionally
 * requires baseline files to exist; no CI mode can auto-approve screenshots.
 */
async function verifyVisualBaseline(page: Page, name: string, screenshot: Buffer, saveDiff = true): Promise<void> {
  const file = resolve("tests/browser/baselines", name + ".png");
  const expected = await readFile(file);
  const result = await page.evaluate(async ({ golden, current }) => {
    async function decode(base64: string) {
      const bytes = Uint8Array.from(atob(base64), character => character.charCodeAt(0));
      const bitmap = await createImageBitmap(new Blob([bytes], { type: "image/png" }));
      const canvas = document.createElement("canvas");
      canvas.width = bitmap.width;
      canvas.height = bitmap.height;
      const context = canvas.getContext("2d", { willReadFrequently: true });
      if (!context) throw new Error("Canvas 2D unavailable");
      context.drawImage(bitmap, 0, 0);
      const pixels = context.getImageData(0, 0, canvas.width, canvas.height);
      bitmap.close();
      return { pixels: pixels.data, width: canvas.width, height: canvas.height };
    }
    const baseline = await decode(golden);
    const actual = await decode(current);
    if (baseline.width !== actual.width || baseline.height !== actual.height) {
      return {
        width: actual.width,
        height: actual.height,
        baselineWidth: baseline.width,
        baselineHeight: baseline.height,
        changed: -1,
        total: baseline.width * baseline.height,
        diffPng: null as string | null,
      };
    }
    const changedMap = new Uint8ClampedArray(actual.pixels.length);
    let changed = 0;
    const CHANNEL_THRESHOLD = 40;
    for (let index = 0; index < actual.pixels.length; index += 4) {
      const delta = Math.max(
        Math.abs(actual.pixels[index]! - baseline.pixels[index]!),
        Math.abs(actual.pixels[index + 1]! - baseline.pixels[index + 1]!),
        Math.abs(actual.pixels[index + 2]! - baseline.pixels[index + 2]!),
        Math.abs(actual.pixels[index + 3]! - baseline.pixels[index + 3]!),
      );
      const isDifferent = delta > CHANNEL_THRESHOLD;
      if (isDifferent) changed++;
      // Gray unchanged pixels, bright magenta for real differences.
      const gray = Math.round((
        actual.pixels[index]! + actual.pixels[index + 1]! + actual.pixels[index + 2]!
      ) / 3);
      changedMap[index] = isDifferent ? 255 : gray;
      changedMap[index + 1] = isDifferent ? 0 : gray;
      changedMap[index + 2] = isDifferent ? 180 : gray;
      changedMap[index + 3] = 255;
    }
    const total = actual.width * actual.height;
    let diffPng: string | null = null;
    if (changed / total > 0.0035) {
      const canvas = document.createElement("canvas");
      canvas.width = actual.width;
      canvas.height = actual.height;
      const context = canvas.getContext("2d");
      if (!context) throw new Error("Canvas 2D unavailable");
      context.putImageData(new ImageData(changedMap, actual.width, actual.height), 0, 0);
      diffPng = canvas.toDataURL("image/png").split(",")[1] ?? null;
    }
    return {
      width: actual.width,
      height: actual.height,
      baselineWidth: baseline.width,
      baselineHeight: baseline.height,
      changed,
      total,
      diffPng,
    };
  }, {
    golden: expected.toString("base64"),
    current: screenshot.toString("base64"),
  });

  assert.equal(result.width, result.baselineWidth,
    name + ": screenshot width drifted from the production-verified baseline");
  assert.equal(result.height, result.baselineHeight,
    name + ": screenshot height drifted from the reviewed production baseline");
  if (saveDiff && result.diffPng) {
    await mkdir("test-results/browser/diffs", { recursive: true });
    await import("node:fs/promises").then(({ writeFile }) =>
      writeFile("test-results/browser/diffs/" + name + "-diff.png",
        Buffer.from(result.diffPng!, "base64")));
  }
  const fraction = result.changed / result.total;
  assert(fraction <= 0.0035,
    name + ": " + result.changed + " / " + result.total + " pixels (" +
    (fraction * 100).toFixed(3) + "%) differ from baseline; threshold is 0.35%. " +
    "Review test-results/browser/diffs and update approved reference images only after visual review.");
}

test("pixel comparison rejects intentionally altered screenshots and dimension drift", async () => {
  await inPage("visual-diff-sensitivity", {
    viewport: { width: 1280, height: 800 },
    colorScheme: "light",
    reducedMotion: "reduce",
  }, async page => {
    await page.goto(origin + "/", { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);

    // An incorrectly cropped capture cannot be mistaken for a valid baseline.
    const cropped = await page.screenshot({
      fullPage: false, animations: "disabled", caret: "hide",
    });
    await assert.rejects(
      () => verifyVisualBaseline(page, "home-desktop-light", cropped, false),
      /screenshot height drifted/,
    );

    // Deliberate whole-page visual change must trigger a real pixel mismatch.
    await page.evaluate(() => {
      document.documentElement.style.filter = "invert(1)";
    });
    const modified = await page.screenshot({
      fullPage: true, animations: "disabled", caret: "hide",
    });
    await assert.rejects(
      () => verifyVisualBaseline(page, "home-desktop-light", modified, false),
      /pixels .* differ from baseline|pixels .*differ from baseline|screenshot height drifted/,
    );
  });
});

test("capture reproducible light/dark screenshots for visual review", async () => {
  const views = [
    { name: "home-desktop-light", route: "/", theme: "light", width: 1280, height: 800 },
    { name: "home-mobile-dark", route: "/", theme: "dark", width: 390, height: 844 },
    { name: "search-mobile-light", route: "/search/", theme: "light", width: 390, height: 844 },
    { name: "support-desktop-dark", route: "/support/", theme: "dark", width: 1280, height: 800 },
  ] as const;
  await mkdir("test-results/browser/visual", { recursive: true });
  const visualFailures: string[] = [];
  for (const view of views) {
    try {
      await inPage("visual-" + view.name, {
      viewport: { width: view.width, height: view.height },
      colorScheme: view.theme,
      reducedMotion: "reduce",
    }, async page => {
      await page.goto(origin + view.route, { waitUntil: "networkidle" });
      await page.evaluate(() => document.fonts.ready);
      // Full-page screenshots can include images far below the viewport.
      // Force lazy images to load and decode so visual references do not
      // depend on the timing of scroll-triggered image fetches.
      await page.evaluate(async () => {
        const images = Array.from(document.images);
        for (const image of images) image.loading = "eager";
        await Promise.all(images.map(image => image.decode()));
      });
      assert.equal(await page.locator("html").getAttribute("data-theme"), view.theme);
      const screenshot = await page.screenshot({
        path: "test-results/browser/visual/" + view.name + ".png",
        fullPage: true,
        animations: "disabled",
        caret: "hide",
      });
      // Explicit local/maintainer-only baseline refresh: ordinary CI never sets this.
      // All four captures are still produced and must be visually reviewed.
      if (process.env.SCARP_UPDATE_VISUAL_BASELINES === "1") {
        const { writeFile } = await import("node:fs/promises");
        await writeFile(resolve("tests/browser/baselines", view.name + ".png"), screenshot);
      } else {
        await verifyVisualBaseline(page, view.name, screenshot);
      }
      });
    } catch (error) {
      visualFailures.push(view.name + ": " +
        (error instanceof Error ? error.message : String(error)));
    }
  }
  assert.deepEqual(visualFailures, [],
    "Reviewed screenshot baselines differ. Inspect all four visual review artifacts before updating.");
});
