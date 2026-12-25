import { beforeEach, describe, expect, it, vi } from "vitest";

const findUnique = vi.hoisted(() => vi.fn());
vi.mock("@/lib/db", () => ({ getDb: () => ({ channel: { findUnique } }) }));

import { likeInstagramComment } from "@/lib/channels/meta";

describe("liking an Instagram comment", () => {
  const fetchMock = vi.fn();
  beforeEach(() => {
    fetchMock.mockReset().mockResolvedValue(Response.json({ success: true }));
    vi.stubGlobal("fetch", fetchMock);
  });

  it("is skipped for Instagram Login, which has no such API", async () => {
    findUnique.mockResolvedValue({ configJson: { loginProvider: "instagram", userAccessToken: "t", instagramBusinessAccountId: "ig-1" } });
    await expect(likeInstagramComment("channel-1", "comment-1")).resolves.toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("uses the account's likes endpoint for Facebook Page connections", async () => {
    findUnique.mockResolvedValue({
      configJson: { loginProvider: "facebook", userAccessToken: "user-token", pageAccessToken: "page-token", instagramBusinessAccountId: "ig-1" },
    });
    await likeInstagramComment("channel-1", "comment-1");

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toMatch(/^https:\/\/graph\.facebook\.com\/v[\d.]+\/ig-1\/likes$/);
    expect(Object.fromEntries(init.body)).toEqual({ comment_id: "comment-1", access_token: "user-token" });
  });
});
