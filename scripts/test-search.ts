import test from "node:test";
import assert from "node:assert/strict";
import { searchEntries, searchEntriesFor } from "../src/data/search.ts";
import { news } from "../src/data/project.ts";
import { hindiSearchAliases } from "../src/data/search-hi.ts";

test("site search data contains distinct, canonical page paths", () => {
  const corePaths = [
    "/", "/ecosystem/", "/features/", "/development/", "/roadmap/", "/compatibility/",
    "/migration/", "/releases/", "/downloads/", "/learn/", "/ai/", "/community/",
    "/contribute/", "/faq/", "/support/", "/news/",
  ];
  assert.deepEqual(searchEntries.map(entry => entry.path).sort(),
    [...corePaths, ...news.map(item => item.href)].sort());
  assert.equal(new Set(searchEntries.map(entry => entry.path)).size, searchEntries.length);
  for (const entry of searchEntries) {
    assert(entry.path.startsWith("/"));
    assert(entry.path === "/" || entry.path.endsWith("/"));
    assert(entry.title && entry.summary && entry.section);
  }
});

test("blank queries preserve the complete directory order", () => {
  assert.deepEqual(searchEntriesFor("   "), searchEntries);
  assert.deepEqual(searchEntriesFor(""), searchEntries);
});

test("keywords, casing, prefixes, and multiple terms find relevant pages", () => {
  assert.equal(searchEntriesFor("INSTALL")[0]?.path, "/downloads/");
  assert.equal(searchEntriesFor("playground")[0]?.path, "/ecosystem/");
  assert.equal(searchEntriesFor("compatibility")[0]?.path, "/compatibility/");
  assert.equal(searchEntriesFor("migrate cli")[0]?.path, "/migration/");
  assert.equal(searchEntriesFor("offline project")[0]?.path, "/news/offline-projects/");
  assert.equal(searchEntriesFor("C11 embedding")[0]?.path, "/news/alpha5-project-inspection/");
  assert.equal(searchEntriesFor("root mean square")[0]?.path, "/news/alpha6-symbol-navigation/");
  assert.equal(searchEntriesFor("कंपाइलर कैश")[0]?.path, "/news/alpha6-cache-apis/");
  assert.equal(searchEntriesFor("syntax cache")[0]?.path, "/news/alpha6-cache-apis/");
  assert.equal(searchEntriesFor("softmax_temp")[0]?.path, "/news/alpha6-ranking-temperature/");
  assert.equal(searchEntriesFor("topk_values")[0]?.path, "/news/alpha6-ranking-temperature/");
  assert.equal(searchEntriesFor("read_line")[0]?.path, "/news/alpha6-input-tuples/");
  assert.equal(searchEntriesFor("array_get_or")[0]?.path, "/news/alpha17-arrays-input/");
  assert.equal(searchEntriesFor("array_set")[0]?.path, "/news/alpha18-exec-lifetime/");
  assert.equal(searchEntriesFor("अल्फा अठारह")[0]?.path, "/news/alpha18-exec-lifetime/");
  assert.equal(searchEntriesFor("input_boolean")[0]?.path, "/news/alpha17-arrays-input/");
  assert.equal(searchEntriesFor("अल्फा सत्रह")[0]?.path, "/news/alpha17-arrays-input/");
  assert.equal(searchEntriesFor("quantile")[0]?.path, "/news/alpha16-order-statistics/");
  assert.equal(searchEntriesFor("अल्फा सोलह")[0]?.path, "/news/alpha16-order-statistics/");
  assert.equal(searchEntriesFor("checked shift")[0]?.path, "/news/alpha15-runtime-kernels/");
  assert.equal(searchEntriesFor("अल्फा पंद्रह")[0]?.path, "/news/alpha15-runtime-kernels/");
  assert.equal(searchEntriesFor("checked integer kernel")[0]?.path, "/news/alpha14-patterns-native/");
  assert.equal(searchEntriesFor("अल्फा चौदह")[0]?.path, "/news/alpha14-patterns-native/");
  assert.equal(searchEntriesFor("workspace generation")[0]?.path, "/news/alpha13-editor-caches/");
  assert.equal(searchEntriesFor("अल्फा तेरह")[0]?.path, "/news/alpha13-editor-caches/");
  assert.equal(searchEntriesFor("typed records")[0]?.path, "/news/alpha12-records-collections/");
  assert.equal(searchEntriesFor("अल्फा बारह")[0]?.path, "/news/alpha12-records-collections/");
  assert.equal(searchEntriesFor("exact decimal")[0]?.path, "/news/alpha11-exact-decimal/");
  assert.equal(searchEntriesFor("सटीक दशमलव")[0]?.path, "/news/alpha11-exact-decimal/");
  assert.equal(searchEntriesFor("interactive input")[0]?.path, "/news/alpha10-interactive-arrays/");
  assert.equal(searchEntriesFor("fixed array")[0]?.path, "/news/alpha10-interactive-arrays/");
  assert.equal(searchEntriesFor("अल्फा दस")[0]?.path, "/news/alpha10-interactive-arrays/");
  assert(searchEntriesFor("bigint").some(entry => entry.path === "/news/alpha9-bigint-reports/"));
  assert.equal(searchEntriesFor("json v2")[0]?.path, "/news/alpha9-bigint-reports/");
  assert(searchEntriesFor("बड़े पूर्णांक").some(entry => entry.path === "/news/alpha9-bigint-reports/"));
  assert.equal(searchEntriesFor("elif")[0]?.path, "/news/alpha6-conditional-unicode/");
  assert.equal(searchEntriesFor("यूनिकोड")[0]?.path, "/news/alpha6-conditional-unicode/");
  assert.equal(searchEntriesFor("टपल")[0]?.path, "/news/alpha6-input-tuples/");
  assert.equal(searchEntriesFor("pearson_correlation")[0]?.path, "/news/alpha6-nucleus-correlation/");
  assert.equal(searchEntriesFor("न्यूक्लियस चयन")[0]?.path, "/news/alpha6-nucleus-correlation/");
  assert.equal(searchEntriesFor("स्कोर रैंकिंग")[0]?.path, "/news/alpha6-ranking-temperature/");
  assert(searchEntriesFor("अल्फा छह").some(entry => entry.path === "/news/alpha6-symbol-navigation/"));
  assert.equal(searchEntriesFor("सोर्स नेविगेशन")[0]?.path, "/news/alpha6-symbol-navigation/");
  assert.equal(searchEntriesFor("roadmap")[0]?.path, "/roadmap/");
  assert.equal(searchEntriesFor("module import")[0]?.path, "/news/source-modules/");
  assert.equal(searchEntriesFor("bug report")[0]?.path, "/support/");
  assert.equal(searchEntriesFor("ARTIFICIAL INTELLIGENCE")[0]?.path, "/ai/");
});

test("new release functions and Hindi native-loop alias are discoverable", () => {
  const route = "/news/v007-alpha1-native-loops/";
  for (const query of ["array_concat", "softplus", "integer_hcf", "नेटिव लूप"]) {
    assert(searchEntriesFor(query).some(entry => entry.path === route), query);
  }
});

test("Hindi aliases cover the entire published page directory without orphan paths", () => {
  assert.deepEqual(Object.keys(hindiSearchAliases).sort(), searchEntries.map(entry => entry.path).sort());
});

test("Hindi discovery works across downloads, learning, help, and project resources", () => {
  assert.equal(searchEntriesFor("डाउनलोड")[0]?.path, "/downloads/");
  assert.equal(searchEntriesFor("विंडोज इंस्टॉल")[0]?.path, "/downloads/");
  assert.equal(searchEntriesFor("हिंदी में सीखें")[0]?.path, "/learn/");
  assert.equal(searchEntriesFor("कृत्रिम बुद्धिमत्ता")[0]?.path, "/ai/");
  assert.equal(searchEntriesFor("समुदाय")[0]?.path, "/community/");
  assert.equal(searchEntriesFor("मदद")[0]?.path, "/support/");
  assert.equal(searchEntriesFor("रोडमैप")[0]?.path, "/roadmap/");
  assert.equal(searchEntriesFor("फ़ंक्शन")[0]?.path, "/features/");
  assert.deepEqual(searchEntriesFor("डाउनलोड अज्ञातशब्द"), []);
});

test("Latin diacritics still normalize, while Indic vowel signs remain distinct", () => {
  const fixture = [{ path: "/test/", title: "Café", section: "Demo", summary: "Test", keywords: [] }];
  assert.equal(searchEntriesFor("cafe", fixture)[0]?.path, "/test/");
  assert.equal(searchEntriesFor("सीखें")[0]?.path, "/learn/");
  assert.deepEqual(searchEntriesFor("सख")[0]?.path, undefined);
});

test("missing terms do not produce broad or partial-word false positives", () => {
  assert.deepEqual(searchEntriesFor("unknown-super-unique-phrase"), []);
  assert.deepEqual(searchEntriesFor("roadmap nonexistent"), []);
  assert(!searchEntriesFor("ai").some(entry => entry.path === "/downloads/"));
});

test("search does not mutate the website directory", () => {
  const original = searchEntries.map(entry => entry.path);
  searchEntriesFor("source");
  searchEntriesFor("ai");
  assert.deepEqual(searchEntries.map(entry => entry.path), original);
});

test("quick search uses existing ranking and encodes only local directory links", async () => {
  const { quickSearchLimit, previewSearch, searchDirectoryHref } =
    await import("../src/data/quick-search.ts");
  assert.equal(quickSearchLimit, 6);
  assert.deepEqual(previewSearch(""), searchEntries.slice(0, quickSearchLimit));
  assert.equal(previewSearch("डाउनलोड")[0]?.path, "/downloads/");
  assert.equal(previewSearch("root mean square")[0]?.path, "/news/alpha6-symbol-navigation/");
  assert.deepEqual(previewSearch("unlikely-no-results-987"), []);
  assert.equal(searchDirectoryHref(""), "/search/");
  assert.equal(searchDirectoryHref("  roadmap  "), "/search/?q=roadmap");
  assert.equal(searchDirectoryHref("मदद"), "/search/?q=%E0%A4%AE%E0%A4%A6%E0%A4%A6");
  assert.equal(searchDirectoryHref("a&redirect=https://example.com"), "/search/?q=a%26redirect%3Dhttps%3A%2F%2Fexample.com");
});

test("systems programming roadmap is discoverable in English and Hindi", () => {
  for (const query of ["operating system", "freestanding", "kernel", "सिस्टम प्रोग्रामिंग", "ऑपरेटिंग सिस्टम", "कर्नेल"]) {
    assert(searchEntriesFor(query).some(entry => entry.path === "/development/"), query);
  }
});

 test("alpha.3 generic features and Hindi aliases are discoverable", () => {
  for (const query of ["generic specialization", "contextual inference", "जेनेरिक फंक्शन"]) {
    assert(searchEntriesFor(query).some(entry => entry.path === "/news/v007-alpha3-generics-native/"), query);
  }
});


test("alpha.5 tensor release is discoverable in English and Hindi", () => {
  for (const query of ["batched matmul", "autodiff", "AdamW", "SCBIGV01", "टेंसर", "स्वचालित अवकलन"]) {
    assert(searchEntriesFor(query).some(entry => entry.path === "/news/v007-alpha5-tensors-native/"), query);
  }
});

test("v0.0.8-alpha.1 collection release is discoverable in English and Hindi", () => {
  for (const query of ["MapKey", "map_get", "array_get", "list_get", "vector-Jacobian product", "मैप कुंजी", "टेंसर अवकलन"]) {
    assert(searchEntriesFor(query).some(entry => entry.path === "/news/v008-alpha1-collections-runtime/"), query);
  }
});

test("alpha.4 release is discoverable in English and Hindi", () => {
  for (const query of ["native recursion", "file-backed BigInt", "scarp bigint", "रिकर्शन", "बड़े पूर्णांक"]) {
    assert(searchEntriesFor(query).some(entry => entry.path === "/news/v007-alpha4-recursion-bigint/"), query);
  }
});

test("search handoff never emits malformed UTF-16 or cuts a complete emoji", async () => {
  const { searchDirectoryHref } = await import("../src/data/quick-search.ts");
  const prefix = "a".repeat(119);
  assert.equal(searchDirectoryHref(prefix + "😀"), "/search/?q=" + prefix);
  assert.equal(searchDirectoryHref(prefix.slice(1) + "😀"), "/search/?q=" + prefix.slice(1) + "%F0%9F%98%80");
  assert.equal(searchDirectoryHref("a\uD800b"), "/search/?q=a%EF%BF%BDb");
  assert.equal(searchDirectoryHref("a\uDC00"), "/search/?q=a%EF%BF%BD");
});
