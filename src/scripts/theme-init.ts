/** Self-contained so the static renderer can inline it before first paint. */
export function initializeTheme(
  storageKey: string,
  colors: { light: string; dark: string },
): void {
  let preference: string | null = null;
  try { preference = localStorage.getItem(storageKey); } catch {}
  const theme = preference === "dark" || preference === "light"
    ? preference
    : matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  document.documentElement.dataset.theme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", colors[theme]);
}
