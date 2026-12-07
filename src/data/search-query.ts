/** Match the inputs' maxlength without leaving half of a UTF-16 surrogate pair. */
export const searchQueryMaxLength = 120;
export function normalizeSearchQuery(value: string): string {
  const trimmed = value.trim();
  const cutsPair = (trimmed.codePointAt(searchQueryMaxLength - 1) ?? 0) > 0xFFFF;
  return trimmed.slice(0, searchQueryMaxLength - Number(cutsPair)).trimEnd()
    .replace(/[\uD800-\uDFFF]/gu, "\uFFFD");
}
