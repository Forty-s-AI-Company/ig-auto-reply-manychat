import type { UserRole } from "@prisma/client";

/**
 * Platform admins can see and change every customer's billing and payouts. User.role is not
 * enough to decide this: accounts created by public signup were stored with role "admin".
 * The email must also be listed in PLATFORM_ADMIN_EMAILS (comma separated), or be ADMIN_EMAIL
 * when that is not set. With neither configured, nobody is a platform admin.
 */
export function isPlatformAdmin(user: { email: string; role: UserRole } | null | undefined) {
  if (!user || user.role !== "admin") return false;
  const configured = process.env.PLATFORM_ADMIN_EMAILS?.trim() || process.env.ADMIN_EMAIL || "";
  const emails = configured
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);
  return emails.includes(user.email.toLowerCase());
}
