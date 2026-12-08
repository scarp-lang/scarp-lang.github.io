import assert from "node:assert/strict";
import { test } from "node:test";
import { enhanceTheme } from "../src/scripts/theme.ts";

function environment({
  saved = null,
  dark = false,
  canRead = true,
  canWrite = true,
}: {
  saved?: string | null;
  dark?: boolean;
  canRead?: boolean;
  canWrite?: boolean;
} = {}) {
  let onToggle: () => void = () => { throw Error("missing toggle"); };
  let onSystemChange: () => void = () => { throw Error("missing system handler"); };
  let onStorageChange: () => void = () => { throw Error("missing storage handler"); };
  let rendered: [string, string] | null = null;
  const writes: string[] = [];

  enhanceTheme({
    read: () => { if (!canRead) throw Error("storage blocked"); return saved; },
    write: (theme) => {
      if (!canWrite) throw Error("storage blocked");
      writes.push(theme);
      saved = theme;
    },
    isSystemDark: () => dark,
    render: (theme, next) => { rendered = [theme, next]; },
    onToggle: (listener) => { onToggle = listener; },
    onSystemChange: (listener) => { onSystemChange = listener; },
    onStorageChange: (listener) => { onStorageChange = listener; },
  });
  return {
    render: () => rendered,
    toggle: () => onToggle(),
    system: (next: boolean) => { dark = next; onSystemChange(); },
    storage: (next: string | null) => { saved = next; onStorageChange(); },
    writes,
  };
}

test("only a valid saved theme overrides system appearance", () => {
  const site = environment({ saved: "invalid" });
  assert.deepEqual(site.render(), ["light", "dark"]);
  site.system(true);
  assert.deepEqual(site.render(), ["dark", "light"]);
  site.toggle();
  site.system(false);
  site.system(true);
  assert.deepEqual(site.render(), ["light", "dark"]);
  assert.deepEqual(site.writes, ["light"]);
});

test("unavailable storage does not undo an explicit choice in this page", () => {
  for (const canRead of [false, true]) {
    const site = environment({ canRead, canWrite: false });
    site.toggle();
    site.system(true);
    site.system(false);
    assert.deepEqual(site.render(), ["dark", "light"]);
    site.toggle();
    assert.deepEqual(site.render(), ["light", "dark"]);
    assert.deepEqual(site.writes, []);
  }
});

test("another tab's choice and clearing storage update appearance without writes", () => {
  const site = environment({ saved: "dark", dark: true });
  site.storage("light");
  assert.deepEqual(site.render(), ["light", "dark"]);
  site.storage(null);
  assert.deepEqual(site.render(), ["dark", "light"]);
  site.system(false);
  assert.deepEqual(site.render(), ["light", "dark"]);
  site.storage("unknown");
  site.system(true);
  assert.deepEqual(site.render(), ["dark", "light"]);
  assert.deepEqual(site.writes, []);
});
