import type { Channel, Prisma } from "@prisma/client";
import { getMetaChannelConfig } from "@/lib/channels/meta";
import { getDb } from "@/lib/db";

const PROFILE_TIMEOUT_MS = 3_000;
// Meta's picture links stop working after a few days, so look again well before that.
const PROFILE_MAX_AGE_MS = 24 * 60 * 60 * 1000;
const RETRY_AFTER_FAILURE_MS = 60 * 60 * 1000;

export type InstagramContactProfile = {
  pictureUrl?: string;
  followerCount?: number;
  verified?: boolean;
  followsYou?: boolean;
  fetchedAt?: string;
  failedAt?: string;
};

type GraphProfile = {
  name?: string;
  username?: string;
  profile_pic?: string;
  follower_count?: number;
  is_verified_user?: boolean;
  is_user_follow_business?: boolean;
};

export function readInstagramContactProfile(metadata: unknown): InstagramContactProfile | null {
  const profile = metadata && typeof metadata === "object" ? (metadata as Record<string, unknown>).instagramProfile : null;
  return profile && typeof profile === "object" ? (profile as InstagramContactProfile) : null;
}

const isRecent = (timestamp: string | undefined, maxAgeMs: number) =>
  Boolean(timestamp && Date.now() - Date.parse(timestamp) < maxAgeMs);

/** Meta only answers once the person has sent a message; for people who just commented this returns null. */
async function fetchGraphProfile(channel: Pick<Channel, "configJson">, externalId: string) {
  const config = getMetaChannelConfig(channel.configJson);
  const accessToken = config.pageAccessToken || config.userAccessToken;
  if (!accessToken) return null;

  const host = config.loginProvider === "instagram" ? "graph.instagram.com" : "graph.facebook.com";
  const version = process.env.META_GRAPH_API_VERSION || "v25.0";
  const fields = "name,username,profile_pic,follower_count,is_verified_user,is_user_follow_business";
  try {
    const response = await fetch(`https://${host}/${version}/${encodeURIComponent(externalId)}?fields=${fields}`, {
      headers: { authorization: `Bearer ${accessToken}` },
      cache: "no-store",
      signal: AbortSignal.timeout(PROFILE_TIMEOUT_MS),
    });
    const data = (await response.json().catch(() => null)) as GraphProfile | null;
    const username = data?.username?.trim() || undefined;
    const displayName = data?.name?.trim() || username;
    if (!response.ok || !data || !displayName) return null;
    const instagramProfile: InstagramContactProfile = {
      pictureUrl: data.profile_pic || undefined,
      followerCount: data.follower_count,
      verified: data.is_verified_user,
      followsYou: data.is_user_follow_business,
      fetchedAt: new Date().toISOString(),
    };
    return { displayName, username, instagramProfile };
  } catch {
    return null;
  }
}

/** Asks Meta right now. Null when it does not say, which is always so for people who never wrote to us. */
export async function fetchFollowsBusiness(channel: Pick<Channel, "configJson">, externalId: string) {
  const profile = await fetchGraphProfile(channel, externalId);
  return profile?.instagramProfile.followsYou ?? null;
}

/**
 * Message webhooks only carry a numeric sender id. Look up who it is when they first write, and
 * again once the stored details are a day old. Best effort: returns null on failure.
 */
export async function getInstagramContactProfile(channel: Pick<Channel, "id" | "configJson">, externalId: string) {
  const existing = await getDb().contact.findUnique({
    where: { channelId_externalId: { channelId: channel.id, externalId } },
    select: { displayName: true, metadataJson: true },
  });
  const stored = readInstagramContactProfile(existing?.metadataJson);
  if (existing && existing.displayName !== externalId && isRecent(stored?.fetchedAt, PROFILE_MAX_AGE_MS)) return null;
  return fetchGraphProfile(channel, externalId);
}

/** The picture to show for a contact, refreshed when its link may have expired. */
export async function getInstagramContactPictureUrl(contactId: string, workspaceId: string) {
  const db = getDb();
  const contact = await db.contact.findFirst({
    where: { id: contactId, channel: { workspaceId, type: "instagram" } },
    select: { externalId: true, metadataJson: true, channel: { select: { configJson: true } } },
  });
  if (!contact) return null;

  const stored = readInstagramContactProfile(contact.metadataJson);
  if (isRecent(stored?.fetchedAt, PROFILE_MAX_AGE_MS)) return stored?.pictureUrl || null;
  if (isRecent(stored?.failedAt, RETRY_AFTER_FAILURE_MS)) return stored?.pictureUrl || null;

  const fresh = await fetchGraphProfile(contact.channel, contact.externalId);
  const instagramProfile = fresh?.instagramProfile || { ...stored, failedAt: new Date().toISOString() };
  const metadata = contact.metadataJson && typeof contact.metadataJson === "object" ? contact.metadataJson : {};
  await db.contact.update({
    where: { id: contactId },
    data: { metadataJson: { ...metadata, instagramProfile } as Prisma.InputJsonValue },
  });
  return instagramProfile.pictureUrl || null;
}
