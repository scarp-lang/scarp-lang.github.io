import test from 'node:test';
import assert from 'node:assert/strict';
import { renderToStaticMarkup } from 'react-dom/server';
import CodeBlock from '../src/components/CodeBlock.tsx';
import { developmentAssets } from '../src/site/context.ts';
import { findPage, outputPath, pages } from '../src/site/pages.ts';
import { renderPage, renderRequest } from '../src/site/render.tsx';
import { searchEntries } from '../src/data/search.ts';
import { ecosystemProjects, ecosystemReviewedOn } from '../src/data/ecosystem.ts';
import { publishedCompiler, publishedDownloads, publishedDownloadUrl } from '../src/data/releases.ts';
import { news, project } from '../src/data/project.ts';
import { formatNewsDate } from '../src/lib/date.ts';
import { exampleCompatibility } from '../src/data/compatibility.ts';
import { cliMilestones, cliMigrations, migrationEvidence } from '../src/data/migration.ts';

test('every registered page renders a complete, distinct static document', () => {
  const coreRoutes = [
    '/', '/features/', '/ecosystem/', '/development/', '/roadmap/', '/releases/',
    '/compatibility/', '/migration/', '/downloads/', '/downloads/windows/latest/',
    '/downloads/linux/latest/', '/downloads/macos/latest/', '/learn/', '/ai/',
    '/community/', '/contribute/', '/faq/', '/support/', '/search/', '/news/', '/404.html',
  ];
  // Keep all required pages and every historical news article registered.
  // Adding a release should not require incrementing a magic page count.
  assert.deepEqual(pages.map(page => page.path).sort(),
    [...coreRoutes, ...news.map(item => item.href)].sort());
  assert.equal(new Set(pages.map(page => page.path)).size, pages.length);
  assert.equal(new Set(pages.map(outputPath)).size, pages.length);
  for (const page of pages) {
    const html = renderPage(page, developmentAssets);
    assert(html.startsWith('<!doctype html>'));
    assert.match(html, /<html lang="en"/);
    assert.match(html, /<main id="main" tabindex="-1">/);
    assert(html.includes(`href="https://scarp-lang.github.io${page.path}"`));
  }
});

test('static pages emit exactly one parseable canonical JSON-LD graph, except noindex pages', () => {
  for (const page of pages) {
    const html = renderPage(page, developmentAssets);
    const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
    assert.equal(blocks.length, page.noindex ? 0 : 1, 'Schema count differs for ' + page.path);
    if (page.noindex) continue;
    const schema = JSON.parse(blocks[0]?.[1] ?? '');
    assert.equal(schema['@context'], 'https://schema.org');
    assert.deepEqual(schema['@graph'].map((item: { '@type': string }) => item['@type']), ['WebSite', 'WebPage']);
    assert.equal(schema['@graph'][1].url, 'https://scarp-lang.github.io' + page.path);
    assert.equal(schema['@graph'][1].isPartOf['@id'], schema['@graph'][0]['@id']);
  }
});

test('all public pages use a small favicon and preserve the original OG artwork', () => {
  for (const page of pages) {
    const html = renderPage(page, developmentAssets);
    assert(html.includes('rel="icon" type="image/png" sizes="64x64" href="/brand/scarp-favicon.png"'));
    assert(html.includes('content="https://scarp-lang.github.io/brand/scarp-logo.png"'));
  }
});

test('brand images retain intrinsic size and defer offscreen decoding', () => {
  const home = findPage('/');
  assert(home);
  const html = renderPage(home, developmentAssets);
  assert.equal((html.match(/src="\/brand\/scarp-logo.webp"/g) ?? []).length, 2);
  assert.equal((html.match(/decoding="async"/g) ?? []).length, 2);
  assert(html.includes('loading="lazy"'));
  assert(html.includes('loading="eager"'));
  assert(html.includes('content="https://scarp-lang.github.io/brand/scarp-logo.png"'));
  assert.equal((html.match(/width="512" height="512"/g) ?? []).length, 2);
});

test('mobile navigation has disclosure semantics and works as static links without JavaScript', () => {
  for (const route of ['/', '/downloads/', '/support/']) {
    const page = findPage(route);
    assert(page);
    const html = renderPage(page, developmentAssets);
    const nav = html.match(/<nav id="main-nav"[\s\S]*?<\/nav>/)?.[0];
    assert(nav, 'Main navigation missing from ' + route);
    assert(!/\shidden(?:=|\s|>)/.test(nav), 'Static navigation must not be hidden');
    assert(html.includes('aria-controls="main-nav"'));
    assert(html.includes('aria-expanded="false"'));
    assert(html.includes('aria-label="Open navigation menu"'));
    assert(html.includes('class="menu-toggle"'));
    assert(html.includes('class="skip-link"'));
  }
});

test('code examples are labelled, visible and navigable without JavaScript', () => {
  const page = findPage('/');
  assert(page);
  const html = renderPage(page, developmentAssets);
  assert.match(html, /class="example-tabs"[^>]*hidden/);
  for (const id of ['hello', 'functions', 'numerics']) {
    assert(html.includes(`id="heading-${id}"`));
    assert(html.includes(`aria-labelledby="heading-${id}"`));
    assert(html.includes(`id="tab-${id}"`));
    assert(html.includes(`aria-controls="example-${id}"`));
    assert(html.includes(`id="example-${id}"`));
  }
  assert.equal((html.match(/class="example-panel-title"/g) ?? []).length, 3);
  assert(html.includes('also checked with ' + publishedCompiler.tag));
});

test('directory and index-file aliases resolve to the canonical page', () => {
  for (const path of ['/', '/index.html', '/?source=test']) assert.equal(findPage(path)?.path, '/');
  for (const path of ['/support', '/support/', '/support/index.html', '/support/?source=test']) assert.equal(findPage(path)?.path, '/support/');
  assert.equal(findPage('/news/source-modules/index.html')?.path, '/news/source-modules/');
  assert.equal(findPage('/not-a-page/'), undefined);
});

test('rendered source examples escape markup instead of executing it', () => {
  const html = renderToStaticMarkup(<CodeBlock code={'print("<script>alert(1)</script>");'} />);
  assert(html.includes('&lt;script&gt;'));
  assert(!html.includes('<script>'));
  assert(html.includes('data-copy'));
});

test('support and examples retain usable static content without JavaScript', () => {
  const support = findPage('/support/');
  const home = findPage('/');
  assert(support && home);
  const html = renderPage(support, developmentAssets);
  assert.match(html, /<form[^>]*hidden/);
  assert.match(html, /<noscript>/);
  assert(html.includes('https://github.com/scarp-lang/scarp/issues'));
  assert(html.includes('hi/tooling/troubleshooting'));
  assert(html.includes('for="support-summary"'));
  const examples = renderPage(home, developmentAssets);
  for (const id of ['hello', 'functions', 'numerics']) assert(examples.includes(`id="example-${id}"`));
});

test('data routes and not-found responses remain distinct from normal pages', async () => {
  const missing = await renderRequest('/404.html', developmentAssets);
  assert.equal(missing?.status, 404);
  assert.match(missing?.body ?? '', /name="robots" content="noindex"/);
  assert.equal(await renderRequest('/not-a-page/', developmentAssets), undefined);
  const snapshot = await renderRequest('/project.json', developmentAssets);
  assert.match(snapshot?.contentType ?? '', /application\/json/);
  assert.equal(JSON.parse(snapshot?.body ?? '{}').baseline.status, 'experimental-prerelease');
  const sitemap = await renderRequest('/sitemap.xml', developmentAssets);
  assert(sitemap?.body.includes('<loc>https://scarp-lang.github.io/support/</loc>'));
  assert(!sitemap?.body.includes('/404.html'));
});


test('search directory lists all canonical, public pages without JavaScript', () => {
  const searchable = pages.filter(page => !page.noindex && page.path !== '/search/').map(page => page.path);
  assert.deepEqual(new Set(searchEntries.map(entry => entry.path)), new Set(searchable));
  const search = findPage('/search/');
  assert(search);
  const html = renderPage(search, developmentAssets);
  assert(html.includes('role="search"'));
  assert.match(html, /<form[^>]*data-search-form=""[^>]*hidden/);
  for (const entry of searchEntries) assert(html.includes('href="' + entry.path + '"'));
  assert(html.includes('data-search-results=""'));
  assert(html.includes('id="site-search-results"'));
  assert(html.includes('aria-controls="site-search-results"'));
  assert(html.includes('aria-describedby="site-search-help"'));
  assert(html.includes('data-search-clear=""'));
  assert.match(html, /<button[^>]*data-search-clear=""[^>]*hidden/);
  assert(html.includes('data-search-status=""'));
  assert(html.includes('role="status"'));
  assert(html.includes('aria-atomic="true"'));
  assert(html.includes('Search in English or हिंदी'));
  assert(html.includes('डाउनलोड'));
  assert(html.includes('कृत्रिम बुद्धिमत्ता'));
});


test('ecosystem route renders all verified project cards and evidence links', () => {
  const ecosystem = findPage('/ecosystem/');
  const home = findPage('/');
  assert(ecosystem && home);
  assert.equal(findPage('/ecosystem/index.html')?.path, '/ecosystem/');
  const html = renderPage(ecosystem, developmentAssets);
  assert(html.includes('id="ecosystem-projects-title"'));
  assert(html.includes(`dateTime="${ecosystemReviewedOn}"`) || html.includes(`datetime="${ecosystemReviewedOn}"`));
  for (const project of ecosystemProjects) {
    assert(html.includes(`id="${project.id}"`));
    assert(html.includes(`href="${project.website}"`));
    assert(html.includes(`href="${project.source}"`));
    assert(html.includes(`href="${project.evidence}"`));
    if (project.version) assert(html.includes(project.version));
  }
  assert(html.includes(publishedCompiler.tag + '</strong>'), 'latest published compiler version must be visible');
  assert(!html.includes('not a published release'), 'stale unpublished compiler claim');
  assert(renderPage(home, developmentAssets).includes('href="/ecosystem/"'));
});


test('published alpha.6 is distinct from the pinned alpha.1 example baseline', async () => {
  const downloadsPage = findPage('/downloads/');
  const releasesPage = findPage('/releases/');
  const home = findPage('/');
  assert(downloadsPage && releasesPage && home);
  const downloadsHtml = renderPage(downloadsPage, developmentAssets);
  const releasesHtml = renderPage(releasesPage, developmentAssets);
  const homeHtml = renderPage(home, developmentAssets);
  for (const html of [downloadsHtml, releasesHtml, homeHtml]) {
    assert(html.includes(publishedCompiler.tag));
    assert(html.includes(project.tag));
  }
  assert(downloadsHtml.includes('create hello-world'));
  assert(downloadsHtml.includes('verify hello-world'));
  assert(downloadsHtml.includes('launch hello-world'));
  assert(downloadsHtml.includes('Get-FileHash'));
  assert(downloadsHtml.includes('sha256sum --check'));
  assert(downloadsHtml.includes('shasum -a ')); // Numeric 256 is highlighted separately.
  assert(downloadsHtml.includes(publishedCompiler.sourceCommit + '/docs/project-workflow.md'));
  for (const item of publishedDownloads) {
    assert(downloadsHtml.includes('id="verify-' + item.platform + '"'));
    assert(downloadsHtml.includes('href="#verify-' + item.platform + '"'));
  }
  for (const item of publishedDownloads) {
    assert(downloadsHtml.includes(publishedDownloadUrl(item.file)), item.file);
    assert(downloadsHtml.includes(publishedDownloadUrl(item.file + '.sha256')), item.file);
    assert(downloadsHtml.includes(item.hash), item.file);
  }
  const response = await renderRequest('/project.json', developmentAssets);
  assert(response);
  const data = JSON.parse(response.body) as {
    baseline?: { tag?: string };
    downloads?: unknown[];
    latestPublished?: { tag?: string; sourceCommit?: string };
    latestDownloads?: unknown[];
  };
  assert.equal(data.baseline?.tag, project.tag);
  assert.equal(data.latestPublished?.tag, publishedCompiler.tag);
  assert.equal(data.latestPublished?.sourceCommit, publishedCompiler.sourceCommit);
  assert.equal(data.downloads?.length, 3);
  assert.equal(data.latestDownloads?.length, 3);
});


test('getting started clearly separates published and legacy CLI commands', () => {
  const page = findPage('/learn/');
  assert(page);
  const html = renderPage(page, developmentAssets);
  for (const token of [publishedCompiler.tag, project.tag, 'scarp verify hello.srp',
    'scarp exec hello.srp', 'scarp run hello.srp', 'scarp check hello.srp',
    'scarp create hello-world', 'scarp launch hello-world',
    'scarp inspect symbols --json hello.srp', 'rms', '2.0',
    'topk_values', 'softmax_temp']) {
    assert(html.includes(token), 'Getting started missing: ' + token);
  }
  assert(html.includes('id="04--explore-new-alpha6-capabilities"'));
  assert(html.includes('id="05--rank-with-alpha63"'));
  assert(html.includes('href="/migration/"'));
  assert(html.includes('href="/downloads/"'));
});

test('compiler compatibility guide exposes only CI-backed fixture coverage', async () => {
  const page = findPage('/compatibility/');
  assert(page);
  const html = renderPage(page, developmentAssets);
  for (const id of ['versions', 'fixtures', 'reproducibility', 'limits']) {
    assert(html.includes('id="' + id + '"'), 'Missing compatibility section ' + id);
  }
  assert(html.includes('href="/releases/"'));
  assert(html.includes('href="/downloads/"'));
  assert(html.includes('github.com/scarp-lang/scarp-lang.github.io/actions/workflows/ci.yml'));
  for (const version of exampleCompatibility.versions) {
    assert(html.includes(version.tag), 'Missing compiler version');
    assert(html.includes(version.sourceCommit), 'Missing source pin');
    assert(html.includes('scarp ' + version.executionCommand + ' hello.srp'));
    assert(html.includes('scarp ' + version.validationCommand + ' hello.srp'));
  }
  for (const fixture of exampleCompatibility.fixtureNames) {
    assert(html.includes('/src/examples/' + fixture));
    assert(html.includes('/src/examples/' + fixture.replace('.srp', '.stdout')));
  }
  for (const fixture of exampleCompatibility.publishedOnlyFixtureNames) {
    assert(html.includes('/src/examples/published/' + fixture));
    assert(html.includes('/src/examples/published/' + fixture.replace('.srp', '.stdout')));
  }
  const response = await renderRequest('/project.json', developmentAssets);
  assert(response);
  const snapshot = JSON.parse(response.body) as {
    exampleCompatibility?: { fixtureNames?: string[]; versions?: { tag: string }[] };
  };
  assert.deepEqual(snapshot.exampleCompatibility?.fixtureNames, [...exampleCompatibility.fixtureNames]);
  assert.deepEqual(snapshot.exampleCompatibility?.versions?.map(v => v.tag),
    exampleCompatibility.versions.map(v => v.tag));
});

test('migration route displays source-backed version guidance with no JavaScript', () => {
  const page = findPage('/migration/');
  assert(page);
  assert.equal(findPage('/migration/index.html')?.path, '/migration/');
  const html = renderPage(page, developmentAssets);
  for (const id of ['release-matrix', 'commands', 'workflow', 'alpha4-example', 'what-to-retest']) {
    assert(html.includes('id="' + id + '"'), 'Missing migration section: ' + id);
  }
  for (const item of cliMilestones) {
    assert(html.includes(item.tag), 'Missing published version');
    assert(html.includes(item.sourceCommit), 'Missing release source commit');
    assert(html.includes(item.evidence), 'Missing published release link');
  }
  for (const entry of cliMigrations) {
    assert(html.includes(entry.previous), 'Missing older command: ' + entry.id);
    assert(html.includes(entry.current), 'Missing new command: ' + entry.id);
  }
  assert(html.includes('Do not automatically substitute'));
  assert(html.includes('not in current CI fixtures'));
  assert(html.includes(migrationEvidence.projectWorkflow));
  assert(html.includes('scarp launch hello-world'));
  for (const route of ['/compatibility/', '/releases/']) {
    const linkedPage = findPage(route);
    assert(linkedPage);
    assert(renderPage(linkedPage, developmentAssets).includes('href="/migration/"'));
  }
  assert(renderPage(findPage('/faq/')!, developmentAssets).includes('href="/migration/"'));
});

test('published alpha.6.5 announcement has immutable source evidence and RSS', async () => {
  const announcement = news.find(item => item.href === '/news/alpha6-nucleus-correlation/');
  assert(announcement);
  assert.equal(announcement.date, '2026-11-09');
  assert.equal(formatNewsDate(announcement.date), '9 November 2026');
  const article = findPage(announcement.href);
  assert(article, 'Latest alpha.6.5 article not registered');
  const html = renderPage(article, developmentAssets);
  for (const token of ['v0.0.6-alpha.5', '205e92f166f186c3905e5880d41c31717b697b8e',
    'top_p_values', 'pearson_correlation', 'ELF64', '/downloads/', '/compatibility/']) {
    assert(html.includes(token), 'Alpha.6.5 article missing evidence: ' + token);
  }
  assert(searchEntries.some(entry => entry.path === announcement.href));
  const feed = await renderRequest('/feed.xml', developmentAssets);
  assert(feed?.body.includes('<link>https://scarp-lang.github.io/news/alpha6-nucleus-correlation/</link>'));
  assert(feed?.body.includes('<pubDate>' + new Date(announcement.date + 'T00:00:00Z').toUTCString() + '</pubDate>'));
});

test('historical alpha.6.3 announcement keeps pinned source, examples, search and RSS', async () => {
  const announcement = news.find(item => item.href === '/news/alpha6-ranking-temperature/');
  assert(announcement);
  assert.equal(announcement.href, '/news/alpha6-ranking-temperature/');
  assert.equal(announcement.date, '2026-11-07', 'Historical alpha.3 announcement date must remain immutable');
  assert.equal(formatNewsDate('2026-11-07'), '7 November 2026');
  assert.throws(() => formatNewsDate('not-a-date'), RangeError);
  for (const route of ['/', '/news/']) {
    const page = findPage(route);
    assert(page);
    const html = renderPage(page, developmentAssets);
    assert(html.includes('href="' + announcement.href + '"'), 'Latest release absent from ' + route);
    assert(html.includes('>7 November 2026</time>'), 'Latest date absent from ' + route);
  }
  const article = findPage(announcement.href);
  assert(article, 'Alpha.6.3 article not registered');
  const html = renderPage(article, developmentAssets);
  for (const token of ['v0.0.6-alpha.3', 'ceff07d9014f466974e0c9e02fc5d23573f55777', 'topk_values',
    'softmax_temp', 'logsoftmax_temp', 'scalar', '/downloads/', '/compatibility/']) {
    assert(html.includes(token), 'Alpha.6.3 article missing evidence: ' + token);
  }
  assert(searchEntries.some(entry => entry.path === announcement.href));
  const feed = await renderRequest('/feed.xml', developmentAssets);
  assert(feed?.body.includes('<link>https://scarp-lang.github.io/news/alpha6-ranking-temperature/</link>'));
  assert(feed?.body.includes('<pubDate>' + new Date(announcement.date + 'T00:00:00Z').toUTCString() + '</pubDate>'));
});

test('historical alpha.6.2 cache announcement stays immutable after alpha.6.3', async () => {
  const announcement = news.find(item => item.href === '/news/alpha6-cache-apis/');
  assert(announcement);
  assert.equal(announcement.href, '/news/alpha6-cache-apis/');
  assert.equal(announcement.date, '2026-11-06');
  for (const route of ['/', '/news/']) {
    const page = findPage(route);
    assert(page);
    const html = renderPage(page, developmentAssets);
    assert(html.includes('href="' + announcement.href + '"'), 'Historical cache update absent from ' + route);
    assert(html.includes('>6 November 2026</time>'), 'Historical date absent from ' + route);
  }
  const article = findPage(announcement.href);
  assert(article);
  const html = renderPage(article, developmentAssets);
  for (const token of ['v0.0.6-alpha.2', '398b8ff705154a02423fe458ce3a427401e81e31',
    'token', 'semantic', 'invalidation', 'eviction', '/downloads/', '/compatibility/']) {
    assert(html.includes(token), 'Historical alpha.6.2 article missing ' + token);
  }
  assert(!html.includes(publishedCompiler.sourceCommit));
  const feed = await renderRequest('/feed.xml', developmentAssets);
  assert(feed?.body.includes('<link>https://scarp-lang.github.io/news/alpha6-cache-apis/</link>'));
});

test('historical alpha.6.1 article stays pinned after release updates', async () => {
  const previous = news.find(item => item.href === '/news/alpha6-symbol-navigation/');
  assert(previous);
  assert.equal(previous.href, '/news/alpha6-symbol-navigation/');
  assert.equal(previous.date, '2026-11-05');
  const article = findPage(previous.href);
  assert(article);
  const html = renderPage(article, developmentAssets);
  for (const token of ['v0.0.6-alpha.1', 'aa329a22cf2bf92d2c9814a26ff9c8b67a72e6e8', 'rms',
    'inspect symbols', 'inspect references', '/compatibility/', '/migration/']) {
    assert(html.includes(token), 'Historical alpha.6.1 article changed: ' + token);
  }
  assert(!html.includes(publishedCompiler.sourceCommit));
  assert(searchEntries.some(entry => entry.path === previous.href));
});

test('historical alpha.5 article keeps its original release and source references', async () => {
  const historical = news.find(item => item.href === '/news/alpha5-project-inspection/');
  assert(historical);
  assert.equal(historical.href, '/news/alpha5-project-inspection/');
  assert.equal(historical.date, '2026-11-04');
  const article = findPage(historical.href);
  assert(article);
  const html = renderPage(article, developmentAssets);
  for (const token of ['v0.0.5-alpha.5', '2eeed0aa52ccb59523307841ad8ffbd83f8911a8',
    'emit_c', 'C11', '/compatibility/']) {
    assert(html.includes(token), 'Historical alpha.5 evidence changed: ' + token);
  }
  assert(!html.includes('Scarp <strong>' + publishedCompiler.tag + '</strong>'),
    'Historical alpha.5 article must not claim to announce the latest release');
});

test('historical alpha.4 article retains original release date and source evidence', async () => {
  const historical = news.find(item => item.href === '/news/offline-projects/');
  assert(historical);
  assert.equal(historical.href, '/news/offline-projects/');
  assert.equal(historical.date, '2026-11-03');
  assert.equal(formatNewsDate(historical.date), '3 November 2026');

  for (const route of ['/', '/news/']) {
    const page = findPage(route);
    assert(page);
    const html = renderPage(page, developmentAssets);
    assert(html.includes('href="' + historical.href + '"'), 'Historical article absent from ' + route);
  }

  const article = findPage(historical.href);
  assert(article, 'Missing historical alpha.4 page');
  const html = renderPage(article, developmentAssets);
  for (const token of ['v0.0.5-alpha.4', 'Scarp.project', 'scarp create hello-world',
    'scarp verify hello-world', 'scarp launch hello-world',
    '79141329176f5dce51457e90a6652902f6432135', '/compatibility/']) {
    assert(html.includes(token), 'Historical article changed unexpectedly: ' + token);
  }
  assert(html.includes('3 November 2026'), 'Historical publication date changed');
  const feed = await renderRequest('/feed.xml', developmentAssets);
  assert(feed?.body.includes('<link>https://scarp-lang.github.io/news/offline-projects/</link>'));
  assert(feed?.body.includes('<pubDate>' + new Date(historical.date + 'T00:00:00Z').toUTCString() + '</pubDate>'));
});


test("download checksum copy controls are exact, accessible, and hidden without JavaScript", () => {
  const page = findPage("/downloads/");
  assert(page);
  const html = renderPage(page, developmentAssets);
  for (const download of publishedDownloads) {
    assert(html.includes(`data-copy-text="${download.hash}"`));
    assert(html.includes(`aria-label="Copy ${download.name} SHA-256 checksum"`));
  }
  assert.equal((html.match(/class="checksum-copy"/g) ?? []).length, publishedDownloads.length);
  assert.equal((html.match(/data-copy-text="[^"]+" aria-label="[^"]+" hidden/g) ?? []).length, publishedDownloads.length);
});

test("native quick search is discoverable on every page with static fallback and reviewed result links", () => {
  for (const page of pages) {
    const html = renderPage(page, developmentAssets);
    assert(html.includes('href="/search/" data-quick-trigger=""'));
    assert(html.includes('id="quick-search" data-quick-search=""'));
    assert(html.includes('aria-labelledby="quick-search-title"'));
    assert(html.includes('role="search"'));
    assert(html.includes('id="quick-search-input"'));
    assert(html.includes('data-quick-results=""'));
    assert.equal((html.match(/data-quick-item=""/g) ?? []).length, searchEntries.length);
    for (const entry of searchEntries) {
      assert(html.includes('data-quick-path="' + entry.path + '"'));
    }
  }
});

test('published alpha.6.6 input and tuple announcement has immutable source evidence and RSS', async () => {
  const announcement = news.find(item => item.href === '/news/alpha6-input-tuples/');
  assert(announcement);
  assert.equal(announcement.date, '2026-11-10');
  assert.equal(formatNewsDate(announcement.date), '10 November 2026');
  const article = findPage(announcement.href);
  assert(article, 'Alpha.6.6 article not registered');
  const html = renderPage(article, developmentAssets);
  for (const token of ['v0.0.6-alpha.6', 'cdf6a3924ec2a36c7beca5a9aec4f01a0bce515e',
    'read_line', 'text_to_integer', 'tuple', 'core_input_tuple.srp', 'redirected',
    '/downloads/', '/compatibility/']) {
    assert(html.includes(token), 'Alpha.6.6 release article missing ' + token);
  }
  assert(searchEntries.some(entry => entry.path === announcement.href));
  for (const route of ['/', '/news/']) {
    const page = findPage(route);
    assert(page);
    assert(renderPage(page, developmentAssets).includes('href="' + announcement.href + '"'));
  }
  const feed = await renderRequest('/feed.xml', developmentAssets);
  assert(feed?.body.includes('<link>https://scarp-lang.github.io/news/alpha6-input-tuples/</link>'));
  assert(feed?.body.includes('<pubDate>' + new Date(announcement.date + 'T00:00:00Z').toUTCString() + '</pubDate>'));
});

test('alpha.6.7 article, release pages and RSS retain verified source evidence', async () => {
  const announcement = news.find(item => item.href === '/news/alpha6-conditional-unicode/');
  assert(announcement);
  assert.equal(announcement.date, '2026-11-11');
  const article = findPage(announcement.href);
  assert(article, 'Alpha.6.7 article route not registered');
  const html = renderPage(article, developmentAssets);
  for (const token of ['v0.0.6-alpha.7', 'b1c1fd232b418267d95520c69ee563ac99ecae30',
    'elif', 'Unicode', 'conditional_unicode.srp', 'नमस्ते', '/downloads/', '/compatibility/']) {
    assert(html.includes(token), 'Alpha.6.7 article missing: ' + token);
  }
  for (const route of ['/', '/news/']) {
    const page = findPage(route);
    assert(page);
    assert(renderPage(page, developmentAssets).includes('href="' + announcement.href + '"'));
  }
  for (const route of ['/downloads/', '/releases/']) {
    const page = findPage(route);
    assert(page);
    const rendered = renderPage(page, developmentAssets);
    assert(rendered.includes('href="/news/alpha6-conditional-unicode/"'));
    assert(rendered.includes(publishedCompiler.tag));
  }
  assert(searchEntries.some(entry => entry.path === announcement.href));
  const feed = await renderRequest('/feed.xml', developmentAssets);
  assert(feed?.body.includes('<link>https://scarp-lang.github.io/news/alpha6-conditional-unicode/</link>'));
});

test('alpha.8 project testing release article has immutable evidence, search and RSS', async () => {
  const path = '/news/alpha8-project-tests/';
  const item = news.find(entry => entry.href === path);
  assert(item && item.date === '2026-11-12');
  const page = findPage(path);
  assert(page);
  const html = renderPage(page, developmentAssets);
  for (const token of ['v0.0.6-alpha.8', '37253e7805c0ca594560700dd1deb3928458e60d', 'scarp.project',
    'assert', '--require-tests', 'stdin', '/downloads/', '/compatibility/']) {
    assert(html.includes(token), 'Alpha.8 article missing ' + token);
  }
  assert(searchEntries.some(entry => entry.path === path));
  const feed = await renderRequest('/feed.xml', developmentAssets);
  assert(feed?.body.includes('<link>https://scarp-lang.github.io/news/alpha8-project-tests/</link>'));
});

test('published alpha.10 release article, archive metadata and discovery are linked', async () => {
  const path = '/news/alpha10-interactive-arrays/';
  const page = findPage(path);
  assert(page);
  const html = renderPage(page, developmentAssets);
  assert(html.includes('v0.0.6-alpha.10'));
  assert(html.includes('44fcd0f77ccb92648cdb1fc7632495c506c87cb3'));
  assert(html.includes('scarp exec --interactive app.srp'));
  assert(html.includes('array'));
  assert(searchEntries.some(item => item.path === path));
  assert(news.some(item => item.href === path));
  const feed = await renderRequest('/feed.xml', developmentAssets);
  assert(feed?.body.includes('<link>https://scarp-lang.github.io/news/alpha10-interactive-arrays/</link>'));
  const downloads = findPage('/downloads/');
  assert(downloads);
  assert(renderPage(downloads, developmentAssets).includes('alpha10-interactive-arrays'));
});


test('alpha.13 announcement, release evidence, compiler limits and discoverability', async () => {
  const path = '/news/alpha13-editor-caches/';
  const announcement = news.find(item => item.href === path);
  assert(announcement);
  assert.equal(announcement.date, '2026-11-17');
  assert(news.some(item => item.href === path));
  const page = findPage(path);
  assert(page);
  const html = renderPage(page, developmentAssets);
  for (const token of [
    'v0.0.6-alpha.13', 'e755fda37cdaeed29434e848cb5dd41f2f2e7eb2',
    'workspace generation', 'semantic caches', 'Option', 'Result',
    'interpreter', 'scarp verify examples/projects/task-board',
    'scarp launch examples/projects/task-board', 'scarp test examples/projects/task-board',
    '/downloads/', '/compatibility/',
  ]) assert(html.includes(token), 'alpha.13 article missing ' + token);
  assert(searchEntries.some(entry => entry.path === path));
  const feed = await renderRequest('/feed.xml', developmentAssets);
  assert(feed?.body.includes('<link>https://scarp-lang.github.io' + path + '</link>'));
  const sitemap = await renderRequest('/sitemap.xml', developmentAssets);
  assert(sitemap?.body.includes('<loc>https://scarp-lang.github.io' + path + '</loc>'));
});

test('alpha.15 announcement, tagged source and bilingual search/feed discovery', async () => {
  const path = '/news/alpha15-runtime-kernels/';
  const announcement = news.find(item => item.href === path);
  assert(announcement);
  assert.equal(announcement.date, '2026-11-19');
  const page = findPage(path);
  assert(page);
  const html = renderPage(page, developmentAssets);
  for (const token of [
    'v0.0.6-alpha.15', 'a21b7b6d942bd1ca9abbbbb522f92f9c8e21e281',
    '1 MiB', '64 UTF-8 bytes', 'RevisionMismatch',
    'CHECKED_KERNEL_INVALID_SHIFT', 'interpreter',
    '/compatibility/', '/downloads/',
  ]) assert(html.includes(token), 'alpha.15 article missing ' + token);
  assert(searchEntries.some(entry => entry.path === path));
  const feed = await renderRequest('/feed.xml', developmentAssets);
  assert(feed?.body.includes('<link>https://scarp-lang.github.io' + path + '</link>'));
  const sitemap = await renderRequest('/sitemap.xml', developmentAssets);
  assert(sitemap?.body.includes('<loc>https://scarp-lang.github.io' + path + '</loc>'));
});

test('alpha.14 announcement, tagged source and search/feed discovery', async () => {
  const path = '/news/alpha14-patterns-native/';
  const announcement = news.find(item => item.href === path);
  assert(announcement);
  assert.equal(announcement.date, '2026-11-18');
  const page = findPage(path);
  assert(page);
  const html = renderPage(page, developmentAssets);
  for (const token of [
    'v0.0.6-alpha.14', '43627b74af5fccccc5e233e98207413983ebafc1',
    'EditorCompilationCache::set_limits', 'emit_elf64_checked_integer_kernel',
    'nested tuple', 'expected closing delimiter', 'docs/native-elf64.md',
    'interpreter', '/compatibility/', '/downloads/',
  ]) assert(html.includes(token), 'alpha.14 article missing ' + token);
  assert(searchEntries.some(entry => entry.path === path));
  const feed = await renderRequest('/feed.xml', developmentAssets);
  assert(feed?.body.includes('<link>https://scarp-lang.github.io' + path + '</link>'));
  const sitemap = await renderRequest('/sitemap.xml', developmentAssets);
  assert(sitemap?.body.includes('<loc>https://scarp-lang.github.io' + path + '</loc>'));
});

test('recent release articles remain source-pinned and discoverable', async () => {
  const articles = [
    { path: '/news/v008-alpha1-collections-runtime/', date: '2026-12-01', source: '1fb543716cdac3ecf99d271a071c3129cfc6ab86', tokens: ['v0.0.8-alpha.1', 'MapKey', 'map_get', 'array_get', 'list_get', 'vector-Jacobian', 'scarp exec'] },
    { path: '/news/v007-alpha5-tensors-native/', date: '2026-11-29', source: 'e36ad4164244742bdfea65465783e274686dacda', tokens: ['v0.0.7-alpha.5', 'broadcasting', 'AdamW', 'Integral', 'SCBIGV01', 'ELF64', 'scarp exec'] },
    { path: '/news/v007-alpha4-recursion-bigint/', date: '2026-11-28', source: 'e620bdcb512fbe909b08f1b4cc625865e4cdf339', tokens: ['v0.0.7-alpha.4', 'mutual recursion', '32 integer or Boolean leaves', 'scarp bigint', 'ELF64', 'scarp exec'] },
    { path: '/news/v007-alpha3-generics-native/', date: '2026-11-27', source: '44a3bb0a91e67570e46ce058a3f6211f8e5db0f5', tokens: ['v0.0.7-alpha.3', 'funcra', 'Option', 'Result', 'native-object', 'ELF64', 'scarp exec'] },
    { path: '/news/v007-alpha1-native-loops/', date: '2026-11-25', source: '996bd5b83c8cb26e98637563729f67bdacc61cd4', tokens: ['v0.0.7-alpha.1', 'ELF64', '16', 'array_concat', 'integer_gcd', 'integer_hcf', 'integer_lcm', 'softplus', 'scarp exec'] },
    { path: '/news/alpha20-native-decimal-tuples/', date: '2026-11-24',
      source: 'b1a9347f93540fdf95b0ddecba4adc55a3b4bb98',
      tokens: ['v0.0.6-alpha.20', 'ELF64', '0.1d', 'lexicographic', 'scarp.project', 'scarp_checked_integer_function'] },
    { path: '/news/alpha19-host-callables/', date: '2026-11-23',
      source: "e534e73a81c9500e3aef9f3d51cafa0bc7bbcf75",
      tokens: ['v0.0.6-alpha.19', 'TypeRegistry::accepts_callable', 'ExecutionUsage', 'HostInvocationLedger', 'Rust embedding', 'closures', 'alpha.18'] },
    { path: '/news/alpha18-exec-lifetime/', date: '2026-11-22',
      source: '84d8de05968a488773e7c5b6eda1376d8957553c',
      tokens: ['v0.0.6-alpha.18', 'scarp exec', 'array_set', 'Lifetime', 'E0063', 'Rust 1.74'] },
    { path: '/news/alpha17-arrays-input/', date: '2026-11-21',
      source: '7831a37939965f557ce746e1d86bf82d3d629f74',
      tokens: ['v0.0.6-alpha.17', 'array_len', 'array_get_or', 'input_boolean', 'E0084', 'E0055', 'E0063'] },
    { path: '/news/alpha16-order-statistics/', date: '2026-11-20',
      source: '244f713b4fa48f02a98b8e3e3c11025363f35260',
      tokens: ['v0.0.6-alpha.16', 'median', 'quantile', 'text_reverse', 'integer_gcd', 'ConstantCache'] },
  ];
  const feed = await renderRequest('/feed.xml', developmentAssets);
  const sitemap = await renderRequest('/sitemap.xml', developmentAssets);
  for (const item of articles) {
    const page = findPage(item.path);
    assert(page, 'Missing route ' + item.path);
    const html = renderPage(page, developmentAssets);
    for (const token of [...item.tokens, item.source]) assert(html.includes(token), item.path + ' missing ' + token);
    assert(news.some(entry => entry.href === item.path && entry.date === item.date));
    assert(searchEntries.some(entry => entry.path === item.path));
    assert(feed?.body.includes('<link>https://scarp-lang.github.io' + item.path + '</link>'));
    assert(sitemap?.body.includes('<loc>https://scarp-lang.github.io' + item.path + '</loc>'));
  }
  assert.equal(news[0]?.href, articles[0]?.path);
  for (let i = 1; i < articles.length; i++) {
    assert(news.findIndex(entry => entry.href === articles[i]!.path) > news.findIndex(entry => entry.href === articles[i - 1]!.path));
  }
});

test('systems programming section distinguishes published evidence from proposed gates', () => {
  const page = findPage('/development/');
  assert(page);
  const html = renderPage(page, developmentAssets);
  assert(html.includes('id="systems-programming"'));
  assert(html.includes('Proposed engineering gates for kernel development'));
  assert(html.includes('no supported kernel-build CLI'));
  assert(html.includes(`${project.repo}/blob/${publishedCompiler.sourceCommit}/docs/native-elf64.md`));
  assert(html.includes(`${project.repo}/blob/${publishedCompiler.sourceCommit}/docs/memory-lifetimes.md`));
});


test('current release entry points link the current and historical articles and preserve interpreter boundary', () => {
  for (const path of ['/releases/', '/downloads/', '/development/', '/features/']) {
    const page = findPage(path);
    assert(page, path);
    const html = renderPage(page, developmentAssets);
    assert(html.includes('href="/news/v008-alpha1-collections-runtime/"'), path);
    assert(html.includes('href="/news/v007-alpha5-tensors-native/"'), path);
  }
  const faq = findPage('/faq/');
  assert(faq);
  const html = renderPage(faq, developmentAssets);
  assert(html.includes('scarp native-object'));
  assert(html.includes('scarp exec'));
});

test('AI data links distinguish the official Hugging Face organization and dataset', () => {
  const ai = findPage('/ai/');
  const ecosystem = findPage('/ecosystem/');
  assert(ai && ecosystem);

  const html = renderPage(ai, developmentAssets);
  assert(html.includes('<h2 id="ai-data">Scarp AI Data</h2>'));
  assert(html.includes('<a href="https://huggingface.co/ScarpLang">official ScarpLang organization on Hugging Face</a>'));
  assert(html.includes('<a href="https://huggingface.co/datasets/ScarpLang/scarp-ai-data">Scarp AI Data dataset card</a>'));
  assert(html.includes('validation status, and terms of use'));
  assert.equal(html.split('href="https://huggingface.co/ScarpLang"').length, 2);
  assert.equal(html.split('href="https://huggingface.co/datasets/ScarpLang/scarp-ai-data"').length, 2);
  assert(renderPage(ecosystem, developmentAssets).includes('href="/ai/#ai-data"'));
});
