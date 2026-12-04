import assert from "node:assert/strict";
import test from "node:test";
import { news, project } from "../src/data/project.ts";
import { parseNewsDate, formatNewsDate } from "../src/lib/date.ts";
import { GET as getFeed } from "../src/pages/feed.xml.ts";

test("news dates preserve leap days and deterministic UTC formatting", () => {
  assert.equal(parseNewsDate("2024-02-29").toISOString(), "2024-02-29T00:00:00.000Z");
  assert.equal(parseNewsDate("2026-12-01").toUTCString(), "Tue, 01 Dec 2026 00:00:00 GMT");
  assert.equal(formatNewsDate("2026-12-01"), "1 December 2026");
  assert.equal(formatNewsDate("2024-02-29"), "29 February 2024");
});

test("invalid or noncanonical dates cannot roll over into another publication day", () => {
  for (const value of [
    "2026-02-29", "2026-02-30", "2026-04-31", "2026-11-31",
    "2024-02-30", "2026-00-01", "2026-13-01", "2026-01-00",
    "2026-01-32", "2026-1-01", "2026-01-1", "2026/01/01",
    "2026-01-01T00:00:00Z", "2026-01-01\n", "not-a-date", "",
  ]) {
    assert.throws(() => parseNewsDate(value), RangeError, value);
    assert.throws(() => formatNewsDate(value), RangeError, value);
  }
});

test("reviewed news entries are unique, valid, and reverse chronological", () => {
  assert(news.length > 0);
  const routes = new Set<string>();
  let previousDate = "9999-12-31";
  for (const item of news) {
    assert.equal(parseNewsDate(item.date).toISOString().slice(0, 10), item.date);
    assert(item.date <= previousDate, "News entries must be newest first: " + item.href);
    assert(!routes.has(item.href), "Duplicate news route: " + item.href);
    assert.match(item.href, /^\/news\/[a-z0-9-]+\/$/);
    routes.add(item.href);
    previousDate = item.date;
  }
});

test("RSS dates and canonical URLs agree with the validated news directory", async () => {
  const response = getFeed();
  assert.match(response.headers.get("content-type") ?? "", /application\/rss\+xml/);
  const xml = await response.text();
  assert.equal((xml.match(/<item>/g) ?? []).length, news.length);
  for (const item of news) {
    const url = project.origin + item.href;
    assert(xml.includes("<link>" + url + "</link>"), item.href);
    assert(xml.includes('<guid isPermaLink="true">' + url + "</guid>"), item.href);
    assert(xml.includes("<pubDate>" + parseNewsDate(item.date).toUTCString() + "</pubDate>"), item.href);
  }
});
