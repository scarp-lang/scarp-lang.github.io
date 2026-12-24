import test from "node:test";
import assert from "node:assert/strict";
import {
  firstRunReceipt, guideCards, guideCommands, type GuideCardId,
} from "../src/data/first-run-guide.ts";
import {
  initialSelection, launcherName, normalizeSelection, pickGuideFromFragment, projectCommand,
  projectGuide, readSelection, restrictCommandToCard, sharePath, visibleSymptoms,
} from "../src/lib/first-run-state.ts";
import { initFirstRun } from "../src/scripts/first-run.ts";

test("guide ids, command references, local route links and receipt metadata are bounded", () => {
  const ids = guideCards.map(card => card.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.equal(guideCards.length, 12);
  assert.equal(firstRunReceipt.version, "0.0.8-alpha.6");
  assert.match(firstRunReceipt.windowsArchiveSha256, /^[0-9a-f]{64}$/u);
  for (const card of guideCards) {
    assert.match(card.id, /^[a-z0-9]+(?:-[a-z0-9]+)*$/u);
    assert(card.title.hi !== card.title.en);
    assert(card.checks.length >= 3);
    assert(card.commands.every(id => guideCommands[id].id === id));
    assert(card.guide.href.startsWith("/") && !card.guide.href.startsWith("//"));
  }
});

test("serialized preferences do not reflect unknown text, fragments or duplicate parameters", () => {
  const invalid = readSelection("?language=hi&language=en&launcher=cmd%3Bno&symptom=javascript%3Afake&terminal=bad");
  assert.deepEqual(invalid, initialSelection);
  const normalized = readSelection("?language=hi&group=setup&symptom=test-filter&private-text=do-not-share");
  assert.equal(normalized.language, "hi");
  assert.equal(normalized.symptom, "all");
  assert.equal(sharePath(normalized), "/first-run/?language=hi&group=setup");
  assert.equal(sharePath(initialSelection), "/first-run/");
  assert.equal(pickGuideFromFragment("#guide-test-filter"), "test-filter");
  assert.equal(pickGuideFromFragment("#guide-<svg>"), undefined);
  assert.equal(readSelection("?" + "x".repeat(2200)).language, "en");
});

test("every command renders only its audited argument list for a finite pair of launcher choices", () => {
  assert.equal(launcherName("powershell", "beside"), ".\\scarp.exe");
  assert.equal(launcherName("posix", "beside"), "./scarp");
  for (const command of Object.values(guideCommands)) {
    for (const terminal of ["powershell", "posix"] as const) {
      for (const launcher of ["path", "beside"] as const) {
        const selection = normalizeSelection({ terminal, launcher });
        const preview = projectCommand(command.id, selection);
        assert.equal(preview.text, [launcherName(terminal, launcher), ...command.args].join(" "));
        assert.equal(preview.effect, command.effect);
        assert(preview.condition.length > 0);
        assert.doesNotMatch(preview.text, /[;&|<>\r\n]/u);
      }
    }
  }
});

test("inspection and code execution are distinct and foreign commands cannot become copyable", () => {
  const verified = projectCommand("verify-file", initialSelection);
  const executed = projectCommand("exec-file", initialSelection);
  assert.equal(verified.effect, "read-only");
  assert.equal(executed.effect, "runs-code");
  assert.equal(projectCommand("run-tests", initialSelection).effect, "runs-code");
  assert.equal(restrictCommandToCard("not-found", "run-tests", initialSelection), undefined);
  assert.equal(restrictCommandToCard("test-filter", "list-filter", initialSelection)?.text,
    "scarp test --list --json --filter addition.srp .");
});

test("localized guide choices project the exact allowed subset", () => {
  const full = projectGuide(initialSelection);
  assert.equal(full.shown.length, guideCards.length);
  assert.equal(full.commands.length, 0);
  const tests = projectGuide(normalizeSelection({ group: "tests" }));
  assert.equal(tests.shown.length, visibleSymptoms("tests").length);
  const one = projectGuide(normalizeSelection({ group: "tests", symptom: "test-filter", language: "hi" }));
  assert.equal(one.shown.length, 1);
  assert.equal(one.highlighted?.id, "test-filter");
  assert.match(one.count, /गाइड/u);
  assert(one.commands.some(command => command.label.includes("फ़िल्टर")));
});

class FixtureNode {
  textContent = "";
  value = "";
  hidden = false;
  disabled = false;
  scrolls = 0;
  readonly dataset: Record<string, string> = {};
  readonly attrs = new Map<string, string>();
  readonly children = new Map<string, FixtureNode>();
  readonly collections = new Map<string, FixtureNode[]>();
  readonly events = new Map<string, EventListener>();
  options: FixtureNode[] = [];

  querySelector(selector: string): FixtureNode | null { return this.children.get(selector) ?? null; }
  querySelectorAll(selector: string): FixtureNode[] { return this.collections.get(selector) ?? []; }
  setAttribute(name: string, value: string): void { this.attrs.set(name, value); }
  removeAttribute(name: string): void { this.attrs.delete(name); }
  addEventListener(name: string, listener: EventListener): void { this.events.set(name, listener); }
  removeEventListener(name: string): void { this.events.delete(name); }
  scrollIntoView(): void { this.scrolls += 1; }
  emit(name: string): void { this.events.get(name)?.(new Event(name, { cancelable: true })); }
}

function option(value: string): FixtureNode {
  const node = new FixtureNode();
  node.value = value;
  node.dataset.frEn = value;
  node.dataset.frHi = value;
  return node;
}

function fixture(launchSearch = "", launchHash = "") {
  const root = new FixtureNode();
  const required = [
    "controls", "status", "group-label", "reset", "share",
    "language", "terminal", "launcher", "group", "symptom",
  ];
  for (const key of required) { root.children.set("[data-fr-" + key + "]", new FixtureNode()); }
  const get = (choice: string): FixtureNode => root.children.get("[data-fr-" + choice + "]")!;
  get("controls").hidden = true;
  get("symptom").options = ["all", ...guideCards.map(card => card.id)].map(option);
  get("group").options = ["all", "setup", "tests", "project", "output"].map(option);
  const controls = new Map<string, FixtureNode>();
  const buttons = new Map<string, FixtureNode>();
  const commandText = new Map<string, FixtureNode>();
  const links = new Map<string, FixtureNode>();
  for (const card of guideCards) {
    const item = new FixtureNode();
    controls.set(card.id, item);
    root.children.set('[data-fr-card="' + card.id + '"]', item);
    const link = new FixtureNode();
    links.set(card.id, link);
    root.children.set('[data-fr-topic="' + card.id + '"]', link);
    const lines = [];
    for (const id of card.commands) {
      const command = new FixtureNode();
      command.dataset.frCommand = id;
      const text = new FixtureNode();
      const copy = new FixtureNode();
      copy.hidden = true;
      commandText.set(card.id + "/" + id, text);
      buttons.set(card.id + "/" + id, copy);
      command.children.set("[data-fr-copy]", copy);
      command.children.set("[data-fr-command-text]", text);
      command.children.set("[data-fr-command-directory]", new FixtureNode());
      command.children.set("[data-fr-command-condition]", new FixtureNode());
      lines.push(command);
    }
    item.collections.set("[data-fr-command]", lines);
  }
  const versions: [FixtureNode, FixtureNode] = [new FixtureNode(), new FixtureNode()];
  versions[0].dataset.frLang = "en";
  versions[1].dataset.frLang = "hi";
  root.collections.set("[data-fr-lang]", versions);
  const location = { pathname: "/first-run/", search: launchSearch, hash: launchHash };
  const history: string[] = [];
  const writes: string[] = [];
  const events = new Map<string, () => void>();
  const browser = {
    location,
    history: {
      state: null,
      replaceState(_data: unknown, _title: string, url?: string | URL | null) { history.push(String(url)); },
    },
    navigator: {
      clipboard: { async writeText(text: string) { writes.push(text); } },
    },
    addEventListener(name: string, handler: () => void) { events.set(name, handler); },
    removeEventListener(name: string) { events.delete(name); },
  };
  return {
    root, browser, history, writes, events, get, controls, buttons,
    commandText, links, versions,
    init: () => initFirstRun(root as unknown as HTMLElement, browser),
  };
}

test("the progressive controls stay hidden if the authored document is incomplete", () => {
  const guide = fixture();
  guide.root.children.delete("[data-fr-share]");
  assert.equal(guide.init(), undefined);
  assert.equal(guide.get("controls").hidden, true);
  assert(guide.controls.values().next().value);
});

test("launch URL selects Hindi and a literal PowerShell command with no history write", () => {
  const guide = fixture("?symptom=not-found&language=hi&launcher=beside");
  assert.ok(guide.init());
  assert.equal(guide.get("controls").hidden, false);
  assert.equal(guide.versions[0].hidden, true);
  assert.equal(guide.versions[1].hidden, false);
  assert.equal(guide.controls.get("not-found")?.hidden, false);
  assert.equal(guide.controls.get("manifest")?.hidden, true);
  assert.equal(guide.commandText.get("not-found/version")?.textContent, ".\\scarp.exe version");
  assert.equal(guide.history.length, 0);
});

test("navigation and reset change visible cards and produce only canonical share choices", () => {
  const guide = fixture("?group=output");
  const applied = guide.init();
  assert.ok(applied);
  guide.links.get("test-filter")?.emit("click");
  assert.equal(guide.get("group").value, "tests");
  assert.equal(guide.get("symptom").value, "test-filter");
  assert.equal(guide.controls.get("test-filter")?.scrolls, 1);
  const [firstNavigation] = guide.history;
  assert.ok(firstNavigation);
  assert.match(firstNavigation, /group=tests&symptom=test-filter#guide-test-filter/u);
  guide.get("reset").emit("click");
  assert.equal(guide.get("share").attrs.get("href"), "/first-run/");
  assert.equal(guide.controls.get("manifest")?.hidden, false);
  applied.dispose();
  assert.equal(guide.events.size, 0);
});

test("normal clipboard action copies exact displayed command and never executes it", async () => {
  const guide = fixture("?symptom=wrong-version&terminal=posix&launcher=beside");
  guide.init();
  guide.buttons.get("wrong-version/version")?.emit("click");
  await Promise.resolve();
  assert.deepEqual(guide.writes, ["./scarp version"]);
  assert.equal(guide.get("status").textContent, "Command copied.");
  guide.buttons.get("manifest/project-info")?.emit("click");
  assert.equal(guide.writes.length, 1);
});

test("missing clipboard leaves explicit copy controls hidden and manual commands visible", () => {
  const guide = fixture("?symptom=manifest");
  assert.ok(initFirstRun(guide.root as unknown as HTMLElement, { location: guide.browser.location }));
  assert.equal(guide.buttons.get("manifest/project-info")?.hidden, true);
  assert.equal(guide.commandText.get("manifest/project-info")?.textContent, "scarp project info --json .");
});

test("popstate and a static fragment restore choices without mutating history", () => {
  const guide = fixture("", "#guide-manifest");
  assert.ok(guide.init());
  assert.equal(guide.get("symptom").value, "manifest");
  guide.browser.location.search = "?language=hi";
  guide.browser.location.hash = "#guide-test-filter";
  guide.events.get("popstate")?.();
  assert.equal(guide.get("symptom").value, "test-filter");
  assert.equal(guide.get("language").value, "hi");
  assert.equal(guide.history.length, 0);
});

test("all fragment identifiers round-trip values without arbitrary markup", () => {
  for (const one of guideCards.map(card => card.id as GuideCardId)) {
    assert.equal(pickGuideFromFragment("#guide-" + one), one);
    assert.match(sharePath(normalizeSelection({ symptom: one }), one), /^\/first-run\/\?symptom=[a-z-]+#guide-[a-z-]+$/u);
  }
});

test("clipboard and history failures leave the tutorial usable and never change the selected recipe", async () => {
  const guide = fixture("?symptom=manifest");
  guide.browser.history.replaceState = () => { throw new Error("read-only history"); };
  guide.browser.navigator.clipboard.writeText = async () => { throw new Error("clipboard denied"); };
  assert.ok(guide.init());
  guide.get("terminal").value = "posix";
  guide.get("launcher").value = "beside";
  assert.doesNotThrow(() => guide.get("launcher").emit("change"));
  const field = guide.commandText.get("manifest/project-info");
  assert.equal(field?.textContent, "./scarp project info --json .");
  guide.buttons.get("manifest/project-info")?.emit("click");
  await Promise.resolve();
  await Promise.resolve();
  assert.match(guide.get("status").textContent, /visible command and copy it manually/u);
  assert.equal(field?.textContent, "./scarp project info --json .");
  assert.equal(guide.controls.get("manifest")?.hidden, false);
});

test("a clipboard completion cannot overwrite the announcement for a newer selection", async () => {
  const guide = fixture("?symptom=manifest");
  let finish!: () => void;
  guide.browser.navigator.clipboard.writeText = () => new Promise<void>(resolve => { finish = resolve; });
  assert.ok(guide.init());
  guide.buttons.get("manifest/project-info")?.emit("click");
  guide.get("reset").emit("click");
  const latestNotice = guide.get("status").textContent;
  finish();
  await Promise.resolve();
  await Promise.resolve();
  assert.equal(guide.get("status").textContent, latestNotice);
  assert.match(latestNotice, /Showing 12 guides/u);
});
