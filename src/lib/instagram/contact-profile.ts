import type { Channel } from "@prisma/client";
import { getMetaChannelConfig } from "@/lib/channels/meta";
import { getDb } from "@/lib/db";

const PROFILE_TIMEOUT_MS = 3_000;

/**
 * Message webhooks only carry a numeric sender id. Look up the sender's name the first time
 * they write, so the inbox shows a person instead of an id. Best effort: returns null on failure.
 */
export async function getInstagramContactProfile(channel: Pick<Channel, "id" | "configJson">, externalId: string) {
  const existing = await getDb().contact.findUnique({
    where: { channelId_externalId: { channelId: channel.id, externalId } },
    select: { displayName: true },
  });
  if (existing && existing.displayName !== externalId) return null;

  const config = getMetaChannelConfig(channel.configJson);
  const accessToken = config.pageAccessToken || config.userAccessToken;
  if (!accessToken) return null;

  const host = config.loginProvider === "instagram" ? "graph.instagram.com" : "graph.facebook.com";
  const version = process.env.META_GRAPH_API_VERSION || "v25.0";
  try {
    const response = await fetch(`https://${host}/${version}/${encodeURIComponent(externalId)}?fields=name,username`, {
      headers: { authorization: `Bearer ${accessToken}` },
      cache: "no-store",
      signal: AbortSignal.timeout(PROFILE_TIMEOUT_MS),
    });
    const data = (await response.json().catch(() => null)) as { name?: string; username?: string } | null;
    const displayName = data?.name?.trim() || data?.username?.trim();
    if (!response.ok || !displayName) return null;
    return { displayName, username: data?.username?.trim() || undefined };
  } catch {
    return null;
  }
}
