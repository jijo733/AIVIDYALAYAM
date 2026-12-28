/** 19900 paise -> "₹199" */
export function formatINR(paise: number): string {
  const rupees = paise / 100;
  return "₹" + (Number.isInteger(rupees) ? rupees.toLocaleString("en-IN") : rupees.toFixed(2));
}

export function formatDateTime(d: Date | string): string {
  return new Date(d).toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function formatDate(d: Date | string): string {
  return new Date(d).toLocaleDateString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/** Convert a value typed in rupees ("199" or "199.5") to paise. */
export function rupeesToPaise(input: string | null | undefined, fallback = 0): number {
  const n = Number(String(input ?? "").replace(/[^0-9.]/g, ""));
  return Number.isFinite(n) && n > 0 ? Math.round(n * 100) : fallback;
}

export function slugify(s: string): string {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

/** Value for <input type="datetime-local"> in IST. */
export function toLocalInput(d: Date): string {
  const ist = new Date(d.getTime() + 5.5 * 3600 * 1000);
  return ist.toISOString().slice(0, 16);
}

/** Parse a datetime-local value that the user typed as IST. */
export function fromLocalInputIST(v: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(v)) return null;
  const d = new Date(v + ":00+05:30");
  return Number.isNaN(d.getTime()) ? null : d;
}
