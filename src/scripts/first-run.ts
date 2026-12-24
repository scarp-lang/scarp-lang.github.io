/** Progressive, local-only interaction for the first-run guide. */
import { guideCards, type GuideCardId, type GuideLanguage } from "../data/first-run-guide.ts";
import {
  initialSelection, normalizeSelection, pickGuideFromFragment, projectGuide,
  readSelection, restrictCommandToCard, sharePath, type FirstRunSelection,
} from "../lib/first-run-state.ts";

interface Selectors {
  readonly language: HTMLSelectElement;
  readonly terminal: HTMLSelectElement;
  readonly launcher: HTMLSelectElement;
  readonly group: HTMLSelectElement;
  readonly symptom: HTMLSelectElement;
}

interface BrowserPort {
  readonly location: Pick<Location, "search" | "hash" | "pathname">;
  readonly history?: Pick<History, "replaceState" | "state">;
  readonly navigator?: { readonly clipboard?: Pick<Clipboard, "writeText"> };
  addEventListener?(topic: string, listener: () => void): void;
  removeEventListener?(topic: string, listener: () => void): void;
}

interface CommandNodes {
  readonly id: string;
  readonly text: HTMLElement;
  readonly directory: HTMLElement;
  readonly condition: HTMLElement;
  readonly button: HTMLButtonElement;
}

interface CardNodes {
  readonly id: GuideCardId;
  readonly node: HTMLElement;
  readonly commands: readonly CommandNodes[];
  readonly jump?: HTMLAnchorElement;
}

function findSelectors(root: HTMLElement): Selectors | undefined {
  const language = root.querySelector<HTMLSelectElement>("[data-fr-language]");
  const terminal = root.querySelector<HTMLSelectElement>("[data-fr-terminal]");
  const launcher = root.querySelector<HTMLSelectElement>("[data-fr-launcher]");
  const group = root.querySelector<HTMLSelectElement>("[data-fr-group]");
  const symptom = root.querySelector<HTMLSelectElement>("[data-fr-symptom]");
  return language && terminal && launcher && group && symptom ? { language, terminal, launcher, group, symptom } : undefined;
}

function readCommands(node: HTMLElement): CommandNodes[] | undefined {
  const commands: CommandNodes[] = [];
  for (const line of node.querySelectorAll<HTMLElement>("[data-fr-command]")) {
    const id = line.dataset.frCommand;
    const text = line.querySelector<HTMLElement>("[data-fr-command-text]");
    const directory = line.querySelector<HTMLElement>("[data-fr-command-directory]");
    const condition = line.querySelector<HTMLElement>("[data-fr-command-condition]");
    const button = line.querySelector<HTMLButtonElement>("[data-fr-copy]");
    if (!id || !text || !directory || !condition || !button) { return undefined; }
    commands.push({ id, text, directory, condition, button });
  }
  return commands;
}

function readCards(root: HTMLElement): CardNodes[] | undefined {
  const cards: CardNodes[] = [];
  for (const guide of guideCards) {
    const node = root.querySelector<HTMLElement>('[data-fr-card="' + guide.id + '"]');
    const jump = root.querySelector<HTMLAnchorElement>('[data-fr-topic="' + guide.id + '"]');
    const commands = node && readCommands(node);
    if (!node || !commands || commands.length !== guide.commands.length) { return undefined; }
    cards.push({ id: guide.id, node, jump: jump ?? undefined, commands });
  }
  return cards;
}

function recordOption(element: HTMLOptionElement, language: GuideLanguage): void {
  const label = language === "hi" ? element.dataset.frHi : element.dataset.frEn;
  if (label !== undefined && element.textContent !== label) { element.textContent = label; }
}

function showLocalization(root: HTMLElement, language: GuideLanguage, selectors: Selectors): void {
  for (const line of root.querySelectorAll<HTMLElement>("[data-fr-lang]")) {
    line.hidden = line.dataset.frLang !== language;
  }
  for (const control of [selectors.group, selectors.symptom, selectors.launcher]) {
    for (const option of control.options) { recordOption(option, language); }
  }
}

function announce(target: HTMLElement, message: string): void {
  if (target.textContent !== message) { target.textContent = message; }
}

function chooseFromUrl(browser: BrowserPort): FirstRunSelection {
  const base = readSelection(browser.location.search);
  const anchor = pickGuideFromFragment(browser.location.hash);
  if (!anchor || (base.symptom !== "all" && base.symptom !== anchor)) { return base; }
  const row = guideCards.find(card => card.id === anchor);
  if (!row) { return base; }
  return normalizeSelection({ ...base, group: base.group === "all" ? "all" : row.group, symptom: anchor });
}

function setControls(selectors: Selectors, selection: FirstRunSelection): void {
  selectors.language.value = selection.language;
  selectors.terminal.value = selection.terminal;
  selectors.launcher.value = selection.launcher;
  selectors.group.value = selection.group;
  const valid = new Set(guideCards
    .filter(card => selection.group === "all" || card.group === selection.group)
    .map(card => card.id as string));
  for (const option of selectors.symptom.options) {
    option.disabled = option.value !== "all" && !valid.has(option.value);
    option.hidden = option.disabled;
  }
  selectors.symptom.value = selection.symptom;
}

function fromControls(selectors: Selectors): FirstRunSelection {
  return normalizeSelection({
    language: selectors.language.value,
    terminal: selectors.terminal.value,
    launcher: selectors.launcher.value,
    group: selectors.group.value,
    symptom: selectors.symptom.value,
  });
}

export function initFirstRun(
  root: HTMLElement,
  browser: BrowserPort,
): { dispose(): void } | undefined {
  const controls = root.querySelector<HTMLElement>("[data-fr-controls]");
  const status = root.querySelector<HTMLElement>("[data-fr-status]");
  const groupLabel = root.querySelector<HTMLElement>("[data-fr-group-label]");
  const reset = root.querySelector<HTMLButtonElement>("[data-fr-reset]");
  const share = root.querySelector<HTMLAnchorElement>("[data-fr-share]");
  const selectors = findSelectors(root);
  const cards = readCards(root);
  if (!controls || !status || !groupLabel || !reset || !share || !selectors || !cards) {
    return undefined;
  }

  let selection = chooseFromUrl(browser);
  let revision = 0;
  let inactive = false;
  const undos: (() => void)[] = [];
  const clipboard = browser.navigator?.clipboard;
  const on = (target: HTMLElement, type: string, handler: EventListener): void => {
    target.addEventListener(type, handler);
    undos.push(() => target.removeEventListener(type, handler));
  };

  const draw = (saved: FirstRunSelection, saveUrl: boolean, anchor?: GuideCardId): void => {
    if (inactive) { return; }
    revision += 1;
    const view = projectGuide(saved);
    selection = view.selected;
    setControls(selectors, selection);
    showLocalization(root, selection.language, selectors);
    const visible = new Set<string>(view.shown.map(card => card.id));
    for (const item of cards) {
      item.node.hidden = !visible.has(item.id);
      if (view.highlighted?.id === item.id) { item.jump?.setAttribute("aria-current", "location"); }
      else { item.jump?.removeAttribute("aria-current"); }
      for (const command of item.commands) {
        const expected = restrictCommandToCard(item.id, command.id, selection);
        if (!expected) {
          // Malformed markup must not make an unverified command copyable.
          command.button.hidden = true;
          continue;
        }
        command.text.textContent = expected.text;
        command.directory.textContent = expected.workingDirectory;
        command.condition.textContent = expected.condition;
        command.button.hidden = !clipboard;
      }
    }
    share.setAttribute("href", sharePath(selection, anchor));
    groupLabel.textContent = view.group;
    groupLabel.hidden = false;
    announce(status, view.count);
    if (saveUrl && (browser.location.pathname === "/first-run/" || browser.location.pathname === "/first-run")) {
      try {
        browser.history?.replaceState(browser.history.state, "", sharePath(selection, anchor));
      } catch {
        // A static local file or sandbox may deny History access; controls
        // and the explicit share link still work without it.
      }
    }
    if (anchor) {
      const chosen = cards.find(card => card.id === anchor);
      if (!chosen?.node.hidden) { chosen?.node.scrollIntoView?.({ block: "start" }); }
    }
  };

  for (const select of [selectors.language, selectors.terminal, selectors.launcher, selectors.group, selectors.symptom]) {
    on(select, "change", () => draw(fromControls(selectors), true));
  }
  on(reset, "click", () => draw(initialSelection, true));

  for (const card of cards) {
    if (card.jump) {
      on(card.jump, "click", event => {
        if (event.defaultPrevented || (typeof MouseEvent !== "undefined" && event instanceof MouseEvent &&
            (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button > 0))) {
          return;
        }
        const row = guideCards.find(entry => entry.id === card.id);
        if (!row) { return; }
        event.preventDefault();
        draw({
          ...selection,
          group: selection.group === "all" ? "all" : row.group,
          symptom: row.id,
        }, true, row.id);
      });
    }
    for (const command of card.commands) {
      on(command.button, "click", () => {
        const expected = restrictCommandToCard(card.id, command.id, selection);
        if (!clipboard || !expected || card.node.hidden) { return; }
        const matchingRevision = revision;
        void clipboard.writeText(expected.text).then(() => {
          if (revision !== matchingRevision || inactive) { return; }
          announce(status, selection.language === "hi" ? "कमांड कॉपी हुआ।" : "Command copied.");
        }, () => {
          if (revision !== matchingRevision || inactive) { return; }
          announce(status, selection.language === "hi"
            ? "कॉपी नहीं हुआ। दिख रहे कमांड को चुनकर कॉपी करें।"
            : "Copy was unavailable. Select the visible command and copy it manually.");
        });
      });
    }
  }

  const restore = (): void => draw(chooseFromUrl(browser), false);
  browser.addEventListener?.("popstate", restore);
  browser.addEventListener?.("hashchange", restore);
  controls.hidden = false;
  root.dataset.frReady = "";
  draw(selection, false);
  return {
    dispose() {
      inactive = true;
      delete root.dataset.frReady;
      browser.removeEventListener?.("popstate", restore);
      browser.removeEventListener?.("hashchange", restore);
      undos.splice(0).forEach(stop => stop());
    },
  };
}

if (typeof document !== "undefined" && typeof window !== "undefined") {
  const root = document.querySelector<HTMLElement>("[data-first-run]");
  if (root) { initFirstRun(root, window); }
}
