type Theme = "light" | "dark";

export const themeColors = { light: "#f9fbfd", dark: "#0d1625" } as const;
export const themeStorageKey = "scarp-theme";

/** Browser effects kept separate from preference resolution. */
interface ThemeControls {
  read(): string | null;
  write(theme: Theme): void;
  isSystemDark(): boolean;
  render(theme: Theme, nextTheme: Theme): void;
  onToggle(listener: () => void): void;
  onSystemChange(listener: () => void): void;
  onStorageChange(listener: () => void): void;
}

export function enhanceTheme(controls: ThemeControls): void {
  let preference: Theme | null = null;
  const readPreference = () => {
    try {
      const saved = controls.read();
      preference = saved === "dark" || saved === "light" ? saved : null;
    } catch {
      // A storage policy must not discard a choice made in this page.
    }
  };
  const currentTheme = (): Theme => preference ?? (controls.isSystemDark() ? "dark" : "light");
  const opposite = (theme: Theme): Theme => theme === "dark" ? "light" : "dark";
  const render = () => {
    const theme = currentTheme();
    controls.render(theme, opposite(theme));
  };

  readPreference();
  render();
  controls.onToggle(() => {
    preference = opposite(currentTheme());
    try { controls.write(preference); } catch {
      // The explicit in-memory choice still wins over system changes.
    }
    render();
  });
  controls.onSystemChange(() => {
    if (preference === null) render();
  });
  controls.onStorageChange(() => {
    // Use the current storage value, not a potentially stale queued event.
    readPreference();
    render();
  });
}
