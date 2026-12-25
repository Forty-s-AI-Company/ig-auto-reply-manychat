import type { MetaChannelConfig } from "@/lib/channels/meta";
import { getSafeChannelActionMessage } from "@/lib/channels/channel-action-feedback";
import { getMetaChannelConfig, toPrismaJson } from "@/lib/channels/meta";
import { getDb } from "@/lib/db";
import { subscribeInstagramLoginWebhooks } from "@/lib/instagram/webhook-subscription";

type InstagramTokenResponse = {
  access_token?: string;
  expires_in?: number;
  error?: {
    message?: string;
    code?: number;
    fbtrace_id?: string;
  };
};

const REFRESH_WINDOW_DAYS = 14;

export function isInstagramTokenRefreshable(config: MetaChannelConfig) {
  if (config.loginProvider !== "instagram") return false;
  if (!config.userAccessToken && !config.pageAccessToken) return false;
  if (!config.userTokenExpiresAt) return true;

  const expiresAt = new Date(config.userTokenExpiresAt).getTime();
  if (!Number.isFinite(expiresAt)) return true;
  return expiresAt - Date.now() <= REFRESH_WINDOW_DAYS * 24 * 60 * 60 * 1000;
}

/**
 * The login returns a token that dies within about an hour; this swaps it for a 60-day one.
 * Meta only accepts GET here. Throws instead of falling back: a short-lived token looks connected
 * at first, then DMs, comments and replies stop without any sign in the app.
 */
export async function exchangeForLongLivedInstagramToken(shortLivedToken: string, appSecret: string) {
  const url = new URL("https://graph.instagram.com/access_token");
  url.searchParams.set("grant_type", "ig_exchange_token");
  url.searchParams.set("client_secret", appSecret);
  url.searchParams.set("access_token", shortLivedToken);

  const response = await fetch(url, { cache: "no-store" });
  const data = (await response.json().catch(() => ({}))) as InstagramTokenResponse;
  if (!response.ok || data.error || !data.access_token || !data.expires_in) {
    console.error(`[instagram] long-lived token exchange failed: http_${response.status} code_${data.error?.code ?? "none"}`);
    throw new Error("無法取得 Instagram 的長期授權，這次沒有完成連接。請稍後再試一次。");
  }
  return { accessToken: data.access_token, expiresAt: new Date(Date.now() + data.expires_in * 1000) };
}

export async function refreshInstagramLongLivedToken(config: MetaChannelConfig): Promise<MetaChannelConfig> {
  const accessToken = config.userAccessToken || config.pageAccessToken;
  if (!accessToken) throw new Error("這個 IG 帳號沒有可用 token，請重新登入 Instagram。");

  const url = new URL("https://graph.instagram.com/refresh_access_token");
  url.searchParams.set("grant_type", "ig_refresh_token");
  url.searchParams.set("access_token", accessToken);

  const response = await fetch(url, { cache: "no-store" });
  const data = (await response.json().catch(() => ({}))) as InstagramTokenResponse;
  if (!response.ok || data.error || !data.access_token) {
    const trace = data.error?.fbtrace_id ? ` fbtrace_id=${data.error.fbtrace_id}` : "";
    throw new Error(`${data.error?.message || "Instagram token refresh failed."}${trace}`);
  }

  const expiresIn = data.expires_in || 60 * 24 * 60 * 60;
  return {
    ...config,
    userAccessToken: data.access_token,
    pageAccessToken: data.access_token,
    userTokenExpiresAt: new Date(Date.now() + expiresIn * 1000).toISOString(),
  };
}

/**
 * Repeating the subscription is harmless. Doing it daily covers accounts connected before the
 * login flow subscribed them, and earlier attempts that failed.
 */
async function keepWebhooksSubscribed(
  channel: { id: string; workspaceId: string | null },
  config: MetaChannelConfig,
  results: { webhooksSubscribed: number; webhooksFailed: number },
) {
  const accessToken = config.userAccessToken || config.pageAccessToken;
  const instagramUserId = config.instagramBusinessAccountId || config.instagramOauthUserId;
  if (!accessToken || !instagramUserId || !channel.workspaceId) return;

  const subscribed = await subscribeInstagramLoginWebhooks({
    workspaceId: channel.workspaceId,
    channelId: channel.id,
    instagramUserId,
    accessToken,
  });
  if (subscribed) results.webhooksSubscribed += 1;
  else results.webhooksFailed += 1;
}

export async function refreshDueInstagramTokens() {
  const db = getDb();
  const channels = await db.channel.findMany({
    where: { type: "instagram", enabled: true },
    orderBy: { updatedAt: "asc" },
    select: { id: true, name: true, workspaceId: true, configJson: true },
  });

  const results = {
    scanned: channels.length,
    skipped: 0,
    refreshed: 0,
    failed: 0,
    webhooksSubscribed: 0,
    webhooksFailed: 0,
    failures: [] as Array<{ channelId: string; channelName: string; reason: string }>,
  };

  for (const channel of channels) {
    const config = getMetaChannelConfig(channel.configJson);
    if (config.loginProvider !== "instagram") {
      results.skipped += 1;
      continue;
    }
    if (!isInstagramTokenRefreshable(config)) {
      results.skipped += 1;
      await keepWebhooksSubscribed(channel, config, results);
      continue;
    }

    try {
      const refreshed = await refreshInstagramLongLivedToken(config);
      await db.channel.update({
        where: { id: channel.id },
        data: { configJson: toPrismaJson(refreshed) },
      });
      results.refreshed += 1;
      await keepWebhooksSubscribed(channel, refreshed, results);
    } catch (error) {
      results.failed += 1;
      results.failures.push({
        channelId: channel.id,
        channelName: channel.name,
        reason: getSafeChannelActionMessage("token", error),
      });
    }
  }

  return results;
}
