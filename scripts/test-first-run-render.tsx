import test from "node:test";
import assert from "node:assert/strict";
import { guideCards } from "../src/data/first-run-guide.ts";
import { developmentAssets } from "../src/site/context.ts";
import { findPage, pages } from "../src/site/pages.ts";
import { renderPage } from "../src/site/render.tsx";

function renderGuide(): string {
  const page = findPage("/first-run/?symptom=test-filter#guide-test-filter");
  assert(page);
  return renderPage(page, developmentAssets);
}

test("first-run page ships all guides and their literal commands in static HTML", () => {
  const html = renderGuide();
  assert.match(html, /<link rel="canonical" href="https:\/\/scarp-lang\.github\.io\/first-run\//u);
  assert.match(html, /<h1>[\s\S]*Scarp first-run help[\s\S]*पहली बार Scarp चलाने की मदद/u);
  for (const card of guideCards) {
    assert(html.includes('id="guide-' + card.id + '"'));
    assert(html.includes('href="#guide-' + card.id + '"'));
    assert(html.includes('data-fr-card="' + card.id + '"'));
  }
  assert.match(html, /<noscript>[\s\S]*PATH commands/u);
  assert.match(html, /scarp test --list --json --filter addition\.srp \./u);
  assert.match(html, /scarp test --require-tests --json=v2 \./u);
  assert.equal((html.match(/data-fr-card=/gu) ?? []).length, guideCards.length);
});

test("the exact route has accessible controls, hidden progressive modes, and honest execution labels", () => {
  const html = renderGuide();
  for (const id of ["fr-language", "fr-area", "fr-terminal", "fr-launcher", "fr-symptom"]) {
    assert(html.includes('for="' + id + '"'), "Missing visible label for " + id);
    assert(html.includes('id="' + id + '"'), "Missing own control " + id);
  }
  assert.match(html, /<section[^>]*data-fr-controls=""[^>]*hidden=""/u);
  assert.match(html, /<p id="fr-status"[^>]*role="status"[^>]*aria-live="polite"/u);
  assert.match(html, /<button[^>]*data-fr-copy=""[^>]*hidden=""/u);
  assert.match(html, /Inspection only/u);
  assert.match(html, /Runs Scarp code/u);
  const main = /<main\b[^>]*id="main"[^>]*>([\s\S]*?)<\/main>/u.exec(html)?.[1];
  assert(main, "Missing first-run main content");
  assert.doesNotMatch(main, /<form\b/u, "The troubleshooting controls must not submit a form");
  assert.doesNotMatch(html, /<input\b[^>]*type="file"/u, "The route must not solicit a file upload");
});

test("page-only scripts and styles do not change the existing homepage and support scripts", () => {
  const route = renderGuide();
  assert.match(route, /\/src\/scripts\/first-run\.ts/u);
  assert.match(route, /\/src\/styles\/first-run\.css/u);
  for (const path of ["/", "/downloads/", "/support/", "/search/", "/learn/"]) {
    const found = pages.find(candidate => candidate.path === path);
    assert(found);
    const html = renderPage(found, developmentAssets);
    assert.doesNotMatch(html, /\/src\/scripts\/first-run\.ts|\/src\/styles\/first-run\.css/u);
    if (path === "/learn/") {
      assert.match(html, /href="\/first-run\/">Choose a first-run troubleshooting guide/u);
    }
  }
});

test("older reviewed downloads and newly verified troubleshooting snapshot remain distinct", () => {
  const guide = renderGuide();
  assert.match(guide, /0\.0\.8-alpha\.6/u);
  const released = findPage("/releases/");
  assert(released);
  const existing = renderPage(released, developmentAssets);
  assert.match(existing, /0\.0\.8-alpha\.1/u);
  assert.equal(pages.filter(page => page.path === "/first-run/").length, 1);
});
