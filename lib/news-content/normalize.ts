// Replace HTML nonbreaking-space entities and characters with regular spaces.
export function normalizeNonbreakingSpaces(value: string): string {
  return value
    .replace(/&(?:amp;)?nbsp;/gi, ' ')
    .replace(/\u00a0/g, ' ');
}
