/** Helpers for the plain-text course fields that the admin edits. */

export const lines = (t: string): string[] =>
  t
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

export function parsePairs(t: string): { a: string; b: string }[] {
  return lines(t).map((l) => {
    const i = l.indexOf("::");
    return i === -1 ? { a: l, b: "" } : { a: l.slice(0, i).trim(), b: l.slice(i + 2).trim() };
  });
}

export const parseOutline = (t: string) => parsePairs(t).map((p) => ({ title: p.a, description: p.b }));
export const parseFaq = (t: string) => parsePairs(t).map((p) => ({ q: p.a, a: p.b }));
