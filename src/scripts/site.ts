import { enhanceSiteSearch } from "./site-search.ts";
import { enhanceQuickSearch } from "./quick-search.ts";
import { enhanceMobileNavigation } from "./mobile-navigation.ts";
import { enhanceCodeExplorer } from "./code-explorer.ts";
import { enhanceCopyButtons } from "./code-copy.ts";
import { enhanceLatestDownload } from "./latest-download.ts";
import { enhanceTheme, themeColors, themeStorageKey } from "./theme.ts";

const announcement = document.querySelector<HTMLElement>('[data-announcement]');
const announce = (text: string) => { if (announcement) announcement.textContent = text; };

const theme = document.querySelector<HTMLButtonElement>('[data-theme-toggle]');
if (theme) {
  const system = matchMedia("(prefers-color-scheme: dark)");
  const color = document.querySelector('meta[name="theme-color"]');
  enhanceTheme({
    read: () => localStorage.getItem(themeStorageKey),
    write: (choice) => localStorage.setItem(themeStorageKey, choice),
    isSystemDark: () => system.matches,
    render: (choice, next) => {
      document.documentElement.dataset.theme = choice;
      color?.setAttribute("content", themeColors[choice]);
      theme.setAttribute("aria-label", `Switch to ${next} theme`);
    },
    onToggle: (listener) => theme.addEventListener("click", listener),
    onSystemChange: (listener) => system.addEventListener("change", listener),
    onStorageChange: (listener) => window.addEventListener("storage", (event) => {
      // Ignore session storage and other keys, but accept localStorage.clear().
      if (event.key !== null && event.key !== themeStorageKey) return;
      try {
        if (event.storageArea !== window.localStorage) return;
      } catch { return; }
      listener();
    }),
  });
  theme.hidden = false;
}

enhanceMobileNavigation({
  menu: document.querySelector<HTMLButtonElement>("[data-menu]"),
  nav: document.getElementById("main-nav"),
  doc: document,
  viewport: matchMedia("(max-width: 950px)"),
});

document.querySelectorAll<HTMLElement>('[data-code-explorer]').forEach(enhanceCodeExplorer);

enhanceCopyButtons(document.querySelectorAll<HTMLButtonElement>("[data-copy]"), navigator.clipboard, announce);

enhanceSiteSearch(document, window);
enhanceQuickSearch(document, window);

// Only performs a network request on a permanent latest-download route.
enhanceLatestDownload();
