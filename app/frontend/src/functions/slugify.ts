export function slugify(text: string): string {
  return text
    .normalize("NFD") // split letter and accentuation
    .replace(/[\u0300-\u036f]/g, "") // replace invisible accentuation by nothing
    .toLowerCase() // lower
    .trim() // remove space before and after only string
    .replace(/[^a-z0-9]+/g, "-") // replace everything that is not a letter or a number by -
    .replace(/^-+|-+$/g, ""); // replace - at start and end of string
}
