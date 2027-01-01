const NO_BREAK_SPACE = "\u00a0";

/** Keeps quotation marks and ? ! : ; on the same line as the word they belong to. */
export function withFrenchSpacing<T>(value: T): T {
  if (typeof value === "string") {
    return value
      .replace(/« /g, `«${NO_BREAK_SPACE}`)
      .replace(/ ([»?!:;])/g, `${NO_BREAK_SPACE}$1`) as T;
  }
  if (Array.isArray(value)) {
    return value.map(withFrenchSpacing) as T;
  }
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [key, withFrenchSpacing(item)]),
    ) as T;
  }
  return value;
}
