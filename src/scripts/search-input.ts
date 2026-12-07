/**
 * Keep drafts from an input method editor (IME) out of result announcements
 * and shared URLs. Some engines dispatch a final input after compositionend;
 * others only dispatch compositionend, so both events use the same callback.
 */
export function observeSearchInput(input: HTMLInputElement, onChange: () => void) {
  let composing = false;
  input.addEventListener("compositionstart", () => { composing = true; });
  input.addEventListener("compositionend", () => {
    composing = false;
    onChange();
  });
  input.addEventListener("input", event => {
    if (!composing && !(event as InputEvent).isComposing) onChange();
  });
  return {
    isComposing: () => composing,
    // WebKit can report isComposing=false on the key that commits composition.
    ownsKey: (event: KeyboardEvent) => composing || event.isComposing || event.keyCode === 229,
  };
}
