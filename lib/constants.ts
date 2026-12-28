export const ROLES = ["SUPERUSER", "ADMIN", "TEACHER", "STUDENT"] as const;
export type Role = (typeof ROLES)[number];

export const ADMIN_ROLES: Role[] = ["SUPERUSER", "ADMIN"];
export const STAFF_ROLES: Role[] = ["SUPERUSER", "ADMIN", "TEACHER"];

export const isAdminRole = (r?: string | null) => !!r && (ADMIN_ROLES as string[]).includes(r);
export const isStaffRole = (r?: string | null) => !!r && (STAFF_ROLES as string[]).includes(r);

export const ROLE_LABEL: Record<string, string> = {
  SUPERUSER: "Superuser",
  ADMIN: "Admin",
  TEACHER: "Teacher",
  STUDENT: "Student",
};

/** Where each role lands after login. */
export function homeFor(role?: string | null): string {
  if (isAdminRole(role)) return "/admin";
  if (role === "TEACHER") return "/teacher";
  return "/dashboard";
}

export const ORDER_STATUS = {
  PENDING: "pending",
  SUBMITTED: "payment_submitted",
  VERIFIED: "verified",
  REJECTED: "rejected",
} as const;

export const ORDER_STATUS_LABEL: Record<string, string> = {
  pending: "Awaiting payment",
  payment_submitted: "Payment submitted - verifying",
  verified: "Verified",
  rejected: "Rejected",
};

export const COURSE_STATUS_LABEL: Record<string, string> = {
  live: "Live",
  coming_soon: "Coming soon",
  draft: "Draft (hidden)",
};

export const MATERIAL_TYPES = ["pdf", "video", "link", "file"] as const;
