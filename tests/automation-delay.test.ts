import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { runKeywordAutomations } from "@/lib/automation/triggers";
import { getDb } from "@/lib/db";
import { processDueJobs } from "@/lib/jobs";
import { findOrCreateOpenConversation } from "@/lib/messages";
import { ensureDefaultWorkspace } from "@/lib/workspaces";

const db = getDb();

type Step = { type: "wait" | "send_message"; configJson: Record<string, string | number> };

async function trigger(triggerConfig: Record<string, unknown>, steps: Step[] = []) {
  const workspace = await ensureDefaultWorkspace();
  const channel = await db.channel.create({
    data: { workspaceId: workspace.id, type: "mock", name: "Mock", enabled: true, configJson: {} },
  });
  const contact = await db.contact.create({
    data: { channelId: channel.id, externalId: "delay-user", displayName: "Delay User", metadataJson: {} },
  });
  const conversation = await findOrCreateOpenConversation(contact.id, channel.id);
  await db.automation.create({
    data: {
      workspaceId: workspace.id,
      name: "delay",
      enabled: true,
      triggerType: "keyword",
      triggerConfigJson: { keywords: ["價格"], ...triggerConfig },
      steps: {
        create: [...steps, { type: "send_message" as const, configJson: { text: "報價單" } }].map((step, index) => ({ ...step, order: index + 1 })),
      },
    },
  });
  const startedAt = Date.now();
  await runKeywordAutomations({ contactId: contact.id, conversationId: conversation.id, text: "請問價格" });
  return Date.now() - startedAt;
}

const sent = () => db.message.count({ where: { direction: "outbound" } });
const queued = () => db.job.findMany({ where: { type: "automation_continue", status: "queued" } });

describe("automation delays", () => {
  beforeEach(async () => {
    await db.job.deleteMany();
    await db.automation.deleteMany();
    await db.message.deleteMany();
    await db.conversation.deleteMany();
    await db.contact.deleteMany();
    await db.channel.deleteMany();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("holds the reply for a long trigger delay and sends it once when due", async () => {
    await trigger({ delayEnabled: true, delaySeconds: 300 });
    expect(await sent()).toBe(0);
    const [job] = await queued();
    expect(job.runAt.getTime()).toBeGreaterThan(Date.now() + 280_000);

    await processDueJobs(10);
    expect(await sent()).toBe(0);

    await db.job.updateMany({ data: { runAt: new Date() } });
    await processDueJobs(10);
    await processDueJobs(10);
    expect(await sent()).toBe(1);
  });

  it("waits a few seconds in place instead of until the next queue run", async () => {
    vi.spyOn(Math, "random").mockReturnValue(0.5);
    const elapsed = await trigger({ delayEnabled: true, delaySeconds: 1 });
    expect(elapsed).toBeGreaterThanOrEqual(1000);
    expect(await sent()).toBe(1);
    expect(await queued()).toHaveLength(0);
  });

  it("ignores the delay when it is switched off", async () => {
    await trigger({ delayEnabled: false, delaySeconds: 300 });
    expect(await sent()).toBe(1);
  });

  it("does not wait twice when the builder already added the delay as a step", async () => {
    await trigger({ delayEnabled: true, delaySeconds: 300 }, [{ type: "wait", configJson: { title: "等待私訊送達", seconds: 300 } }]);
    await db.job.updateMany({ data: { runAt: new Date() } });
    await processDueJobs(10);
    expect(await sent()).toBe(1);
  });

  it("does not wait for a zero-second step", async () => {
    await trigger({}, [{ type: "wait", configJson: { seconds: 0 } }]);
    expect(await sent()).toBe(1);
    expect(await queued()).toHaveLength(0);
  });
});
