import { recordAuditEvent } from "@/lib/audit";

const DEFAULT_GRAPH_API_VERSION = "v25.0";
const SUBSCRIBED_FIELDS = "comments,messages,messaging_postbacks,message_reactions,messaging_seen";

/**
 * Accounts connected with Instagram Login get no webhooks until the app is
 * subscribed on the account itself, separately from the app-level webhook setup.
 * Never throws: the connection is saved either way, and callers can report the result.
 */
export async function subscribeInstagramLoginWebhooks(input: {
  workspaceId: string;
  channelId: string;
  instagramUserId: string;
  accessToken: string;
}) {
  const version = process.env.META_GRAPH_API_VERSION || DEFAULT_GRAPH_API_VERSION;
  let reason = "";

  try {
    const response = await fetch(
      `https://graph.instagram.com/${version}/${encodeURIComponent(input.instagramUserId)}/subscribed_apps`,
      {
        method: "POST",
        headers: { "content-type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({ subscribed_fields: SUBSCRIBED_FIELDS, access_token: input.accessToken }),
        signal: AbortSignal.timeout(10_000),
      },
    );
    const data = (await response.json().catch(() => ({}))) as { success?: boolean; error?: { code?: number } };
    if (response.ok && data.success) return true;
    // Keep only the status and Meta error code; messages can echo request details.
    reason = `http_${response.status}${data.error?.code ? `_code_${data.error.code}` : ""}`;
  } catch (error) {
    reason = error instanceof Error ? error.name : "unknown_error";
  }

  console.warn(`[instagram] webhook subscription failed for channel ${input.channelId}: ${reason}`);
  await recordAuditEvent({
    action: "instagram_webhook_subscribe_failed",
    resourceType: "channel",
    resourceId: input.channelId,
    workspaceId: input.workspaceId,
    success: false,
    metadata: { reason },
  });
  return false;
}
