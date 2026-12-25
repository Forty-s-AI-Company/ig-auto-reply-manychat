import { cookies } from "next/headers";
import { getCurrentUser } from "@/lib/auth";
import { isPlatformAdmin } from "@/lib/platform-admin";

export const ADMIN_VIEW_COOKIE = "ip_admin_view";

/**
 * Whether to show features that are not released yet. Only a platform admin can turn this on,
 * so the cookie alone gives nobody anything. It starts on; the account switcher turns it off
 * to show the admin what ordinary users see. It changes what is displayed, never permissions.
 */
export async function isAdminView() {
  if (!isPlatformAdmin(await getCurrentUser())) return false;
  return (await cookies()).get(ADMIN_VIEW_COOKIE)?.value !== "off";
}
