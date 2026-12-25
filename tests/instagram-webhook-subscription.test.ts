import { readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const recordAuditEvent = vi.hoisted(() => vi.fn());
vi.mock("@/lib/audit", () => ({ recordAuditEvent }));

import { subscribeInstagramLoginWebhooks } from "@/lib/instagram/webhook-subscription";

const input = { workspaceId: "workspace-a", channelId: "channel-a", instagramUserId: "17841400000000000", accessToken: "secret-token" };

describe("Instagram Login webhook subscription", () => {
  beforeEach(() => {
    recordAuditEvent.mockClear();
    vi.spyOn(console, "warn").mockImplementation(() => {});
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("subscribes the account to messages and comments without putting the token in the URL", async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, status: 200, json: async () => ({ success: true }) });
    vi.stubGlobal("fetch", fetchMock);

    await expect(subscribeInstagramLoginWebhooks(input)).resolves.toBe(true);

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toMatch(/^https:\/\/graph\.instagram\.com\/v[\d.]+\/17841400000000000\/subscribed_apps$/);
    expect(init.method).toBe("POST");
    const fields = String(init.body.get("subscribed_fields")).split(",");
    expect(fields).toEqual(expect.arrayContaining(["messages", "comments"]));
    expect(init.body.get("access_token")).toBe("secret-token");
    expect(recordAuditEvent).not.toHaveBeenCalled();
  });

  it("reports a rejected subscription without throwing or leaking the token", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        status: 400,
        json: async () => ({ error: { code: 190, message: "Bad token secret-token" } }),
      }),
    );

    await expect(subscribeInstagramLoginWebhooks(input)).resolves.toBe(false);

    expect(recordAuditEvent).toHaveBeenCalledWith(
      expect.objectContaining({ workspaceId: "workspace-a", resourceId: "channel-a", success: false, metadata: { reason: "http_400_code_190" } }),
    );
    expect(JSON.stringify([recordAuditEvent.mock.calls, vi.mocked(console.warn).mock.calls])).not.toContain("secret-token");
  });

  it("keeps the connection usable when Meta cannot be reached", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("fetch failed")));
    await expect(subscribeInstagramLoginWebhooks(input)).resolves.toBe(false);
  });

  it("runs in both Instagram Login connection flows", () => {
    for (const file of ["src/app/api/meta/oauth/callback/route.ts", "src/lib/oauth/meta-channel-sync.ts"]) {
      expect(readFileSync(file, "utf8")).toContain("await subscribeInstagramLoginWebhooks({");
    }
  });
});
