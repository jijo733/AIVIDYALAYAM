export type FormState = { error?: string; ok?: string } | null;

export const str = (fd: FormData, k: string, max = 500): string => String(fd.get(k) ?? "").trim().slice(0, max);

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Redirect target with a flash message, e.g. /admin/users?err=Something */
export function withMsg(path: string, kind: "err" | "ok", msg: string) {
  const sep = path.includes("?") ? "&" : "?";
  return `${path}${sep}${kind}=${encodeURIComponent(msg)}`;
}
