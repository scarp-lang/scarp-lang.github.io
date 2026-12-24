/** Pure state and command projection for the local first-run guide. */
import {
  guideCards,
  guideCommands,
  guideGroups,
  type GuideCard,
  type GuideCardId,
  type GuideCommand,
  type GuideCommandId,
  type GuideGroup,
  type GuideLanguage,
  type LauncherChoice,
  type LocalText,
  type TerminalChoice,
} from "../data/first-run-guide.ts";

export type FilterGroup = GuideGroup | "all";

export interface FirstRunSelection {
  readonly language: GuideLanguage;
  readonly terminal: TerminalChoice;
  readonly launcher: LauncherChoice;
  readonly group: FilterGroup;
  readonly symptom: GuideCardId | "all";
}

export const initialSelection: FirstRunSelection = {
  language: "en",
  terminal: "powershell",
  launcher: "path",
  group: "all",
  symptom: "all",
};

export interface GuidedCommand {
  readonly id: GuideCommandId;
  readonly text: string;
  readonly label: string;
  readonly effect: GuideCommand["effect"];
  readonly workingDirectory: string;
  readonly condition: string;
}

export interface GuideProjection {
  readonly selected: FirstRunSelection;
  readonly shown: readonly GuideCard[];
  readonly highlighted?: GuideCard;
  readonly group: string;
  readonly count: string;
  readonly commands: readonly GuidedCommand[];
}

const cardsById = new Map(guideCards.map(card => [card.id, card] as const));
const choiceKeys = ["language", "terminal", "launcher", "group", "symptom"] as const;

function value<T extends string>(choice: unknown, permitted: readonly T[], otherwise: T): T {
  return typeof choice === "string" && permitted.includes(choice as T) ? choice as T : otherwise;
}

function symptomValue(choice: unknown): GuideCardId | "all" {
  return typeof choice === "string" && cardsById.has(choice as GuideCardId)
    ? choice as GuideCardId : "all";
}

export function normalizeSelection(input: Partial<Record<keyof FirstRunSelection, unknown>>): FirstRunSelection {
  const group = value(input.group, ["all", "setup", "project", "tests", "output"], "all");
  const symptom = symptomValue(input.symptom);
  const card = symptom === "all" ? undefined : cardsById.get(symptom);
  return {
    language: value(input.language, ["en", "hi"], "en"),
    terminal: value(input.terminal, ["powershell", "posix"], "powershell"),
    launcher: value(input.launcher, ["path", "beside"], "path"),
    group,
    symptom: !!card && (group === "all" || card.group === group) ? symptom : "all",
  };
}

export function readSelection(search: string): FirstRunSelection {
  // A duplicated value is ambiguous. Never select one duplicate implicitly.
  const query = new URLSearchParams(search.length <= 2048 ? search : "");
  const raw: Partial<Record<keyof FirstRunSelection, string>> = {};
  for (const key of choiceKeys) {
    const options = query.getAll(key);
    const [value] = options;
    if (options.length === 1 && value !== undefined && value.length <= 45) {
      raw[key] = value;
    }
  }
  return normalizeSelection(raw);
}

export function sharePath(choice: FirstRunSelection, anchor?: GuideCardId): string {
  const selected = normalizeSelection(choice);
  const query = new URLSearchParams();
  for (const key of choiceKeys) {
    if (selected[key] !== initialSelection[key]) {
      query.set(key, selected[key]);
    }
  }
  const filter = query.toString();
  const fragment = anchor && cardsById.has(anchor) ? "#guide-" + anchor : "";
  return "/first-run/" + (filter ? "?" + filter : "") + fragment;
}

export function translated(text: LocalText, language: GuideLanguage): string {
  return language === "hi" ? text.hi : text.en;
}

export function launcherName(terminal: TerminalChoice, launcher: LauncherChoice): string {
  if (launcher === "path") { return "scarp"; }
  return terminal === "powershell" ? ".\\scarp.exe" : "./scarp";
}

export function contextLabel(context: GuideCommand["context"], language: GuideLanguage): string {
  const labels = {
    extracted: { en: "A terminal with the verified interpreter available", hi: "सत्यापित इंटरप्रेटर वाला टर्मिनल" },
    file: { en: "The folder containing the saved hello.srp", hi: "सहेजी hello.srp वाला फ़ोल्डर" },
    project: { en: "The folder containing scarp.project", hi: "scarp.project वाला फ़ोल्डर" },
  };
  return translated(labels[context], language);
}

function conditionFor(command: GuideCommand, choice: FirstRunSelection): string {
  const contextual = command.context === "extracted"
    ? { en: "Use the exact archive and executable you intend to check.", hi: "ठीक वही आर्काइव और एक्ज़ीक्यूटेबल इस्तेमाल करें जिसकी जाँच करनी है।" }
    : command.context === "file"
      ? { en: "Save hello.srp in this folder before using the example command.", hi: "उदाहरण कमांड चलाने से पहले इसी फ़ोल्डर में hello.srp सहेजें।" }
      : { en: "Run the example from the intended project root, not a sibling folder.", hi: "उदाहरण इच्छित प्रोजेक्ट फ़ोल्डर से चलाएँ, पास के दूसरे फ़ोल्डर से नहीं।" };
  if (choice.launcher === "beside" && command.context !== "extracted") {
    return translated(contextual, choice.language) + " " + translated({
      en: "This launcher refers to a binary beside the working directory; switch to the PATH launcher if yours is elsewhere.",
      hi: "यह लॉन्चर मौजूदा फ़ोल्डर के पास की बाइनरी दिखाता है। आपकी बाइनरी कहीं और हो तो PATH लॉन्चर चुनें।",
    }, choice.language);
  }
  return translated(contextual, choice.language);
}

export function projectCommand(id: GuideCommandId, choice: FirstRunSelection): GuidedCommand {
  const selected = normalizeSelection(choice);
  const command = guideCommands[id];
  const text = [launcherName(selected.terminal, selected.launcher), ...command.args].join(" ");
  return {
    id,
    text,
    label: translated(command.title, selected.language),
    effect: command.effect,
    workingDirectory: contextLabel(command.context, selected.language),
    condition: conditionFor(command, selected),
  };
}

function countMessage(count: number, lang: GuideLanguage): string {
  if (lang === "hi") { return count + " गाइड दिख रहे हैं।"; }
  return count === 1 ? "Showing one guide." : "Showing " + count + " guides.";
}

export function projectGuide(raw: FirstRunSelection): GuideProjection {
  const selected = normalizeSelection(raw);
  const shown: readonly GuideCard[] = guideCards.filter(card =>
    (selected.group === "all" || card.group === selected.group) &&
    (selected.symptom === "all" || card.id === selected.symptom)
  );
  const highlighted = selected.symptom === "all" ? undefined : shown[0];
  const grouping = selected.group === "all"
    ? translated({ en: "All topics", hi: "सभी विषय" }, selected.language)
    : translated(guideGroups[selected.group], selected.language);
  return {
    selected,
    shown,
    highlighted,
    group: grouping,
    count: countMessage(shown.length, selected.language),
    commands: highlighted?.commands.map(id => projectCommand(id, selected)) ?? [],
  };
}

export function visibleSymptoms(group: FilterGroup): readonly GuideCard[] {
  return guideCards.filter(card => group === "all" || card.group === group);
}

export function pickGuideFromFragment(value: string): GuideCardId | undefined {
  if (value.length > 70 || !value.startsWith("#guide-")) { return undefined; }
  const name = value.slice("#guide-".length);
  return cardsById.has(name as GuideCardId) ? name as GuideCardId : undefined;
}

export function restrictCommandToCard(
  cardId: GuideCardId, commandId: string, choice: FirstRunSelection,
): GuidedCommand | undefined {
  const card = cardsById.get(cardId);
  if (!card || !(card.commands as readonly string[]).includes(commandId)) { return undefined; }
  return projectCommand(commandId as GuideCommandId, choice);
}
