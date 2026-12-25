import { readFileSync } from "node:fs";
import { beforeEach, describe, expect, it, vi } from "vitest";

const commentSync = vi.hoisted(() => vi.fn(async () => []));
vi.mock("@/lib/instagram/comments-sync", () => ({ syncInstagramCommentsFromWorker: commentSync }));

import { GET as runWorkerCron } from "@/app/api/cron/worker/route";
import { getDb } from "@/lib/db";
import { processDueJobs, processDueReminders, queueBroadcast } from "@/lib/jobs";
import { findOrCreateOpenConversation } from "@/lib/messages";
import { subscribeContactToSequence } from "@/lib/sequences";
import { ensureDefaultWorkspace } from "@/lib/workspaces";

const db = getDb();
const HOUR = 60 * 60 * 1000;
const hoursAgo = (hours: number) => new Date(Date.now() - hours * HOUR);

async function cleanDb() {
  await db.job.deleteMany();
  await db.broadcast.deleteMany();
  await db.sequence.deleteMany();
  await db.automation.deleteMany();
  await db.message.deleteMany();
  await db.conversation.deleteMany();
  await db.contact.deleteMany();
  await db.tag.deleteMany();
  await db.channel.deleteMany();
}

async function seed(channelEnabled = true) {
  const workspace = await ensureDefaultWorkspace();
  const channel = await db.channel.create({
    data: { workspaceId: workspace.id, type: "mock", name: "Mock", enabled: channelEnabled, configJson: {} },
  });
  const tag = await db.tag.create({ data: { workspaceId: workspace.id, name: "VIP" } });
  const contact = await db.contact.create({
    data: {
      channelId: channel.id,
      externalId: "jobs-user",
      displayName: "Jobs User",
      consentStatus: "opted_in",
      metadataJson: {},
      tags: { create: { tagId: tag.id } },
    },
  });
  return { workspaceId: workspace.id, channel, tag, contact };
}

function createBroadcast(workspaceId: string, tagId: string, scheduledAt?: Date) {
  return db.broadcast.create({
    data: { workspaceId, name: "Promo", scheduledAt, targetConfigJson: { tagId }, messageJson: { text: "促銷訊息" } },
  });
}

function createSequence(workspaceId: string) {
  return db.sequence.create({
    data: {
      workspaceId,
      name: "welcome",
      steps: {
        create: [
          { order: 1, delaySeconds: 0, messageJson: { text: "第一封" } },
          { order: 2, delaySeconds: 3600, messageJson: { text: "第二封" } },
        ],
      },
    },
  });
}

const sentTexts = async () =>
  (await db.message.findMany({ where: { direction: "outbound" }, orderBy: { createdAt: "asc" } })).map((m) => m.text);

/** Runs the queue until it is idle, skipping over retry back-off. */
async function drain(rounds = 6) {
  for (let i = 0; i < rounds; i += 1) {
    await processDueJobs(10);
    await db.job.updateMany({ where: { status: "queued", type: "broadcast_send" }, data: { runAt: new Date() } });
  }
}

describe("scheduled job reliability", () => {
  beforeEach(async () => {
    vi.unstubAllEnvs();
    commentSync.mockClear();
    await cleanDb();
  });

  it("drops a backlog of overdue jobs instead of messaging customers late", async () => {
    const { workspaceId, contact, tag } = await seed();
    const broadcast = await createBroadcast(workspaceId, tag.id, hoursAgo(24 * 60));
    await queueBroadcast(broadcast.id);
    const sequence = await createSequence(workspaceId);
    const subscription = await subscribeContactToSequence({ workspaceId, sequenceId: sequence.id, contactId: contact.id });
    await db.job.updateMany({ where: { type: "sequence_send" }, data: { runAt: hoursAgo(25) } });

    await drain(3);

    expect(await sentTexts()).toEqual([]);
    expect((await db.broadcast.findUniqueOrThrow({ where: { id: broadcast.id } })).status).toBe("failed");
    expect((await db.sequenceSubscription.findUniqueOrThrow({ where: { id: subscription.id } })).active).toBe(false);
  });

  it("still sends jobs that are only a few hours late", async () => {
    const { workspaceId, tag } = await seed();
    const broadcast = await createBroadcast(workspaceId, tag.id, hoursAgo(3));
    await queueBroadcast(broadcast.id);

    await drain(3);

    expect(await sentTexts()).toEqual(["促銷訊息"]);
    const finished = await db.broadcast.findUniqueOrThrow({ where: { id: broadcast.id } });
    expect(finished).toMatchObject({ status: "sent", sentCount: 1, failedCount: 0 });
  });

  it("counts a recipient as failed once, after the last retry", async () => {
    const { workspaceId, tag } = await seed(false);
    const broadcast = await createBroadcast(workspaceId, tag.id);
    await queueBroadcast(broadcast.id);

    await drain();

    const finished = await db.broadcast.findUniqueOrThrow({ where: { id: broadcast.id } });
    expect(finished).toMatchObject({ status: "failed", sentCount: 0, failedCount: 1 });
  });

  it("reports a broadcast as sent when a retry succeeds", async () => {
    const { workspaceId, channel, tag } = await seed(false);
    const broadcast = await createBroadcast(workspaceId, tag.id);
    await queueBroadcast(broadcast.id);
    await processDueJobs(10);
    await processDueJobs(10);
    const retried = await db.job.findFirstOrThrow({ where: { type: "broadcast_send" } });
    expect(retried.runAt.getTime()).toBeGreaterThan(Date.now());

    await db.channel.update({ where: { id: channel.id }, data: { enabled: true } });
    await drain(2);
    await processDueJobs(10);

    const finished = await db.broadcast.findUniqueOrThrow({ where: { id: broadcast.id } });
    expect(finished).toMatchObject({ status: "sent", sentCount: 1, failedCount: 0 });
  });

  it("does not let a deleted broadcast send or block other jobs", async () => {
    const { workspaceId, contact, tag } = await seed();
    const deleted = await createBroadcast(workspaceId, tag.id);
    await queueBroadcast(deleted.id);
    await db.broadcast.delete({ where: { id: deleted.id } });
    await db.job.create({
      data: {
        workspaceId,
        type: "broadcast_send",
        attempts: 2,
        payloadJson: { broadcastId: deleted.id, contactId: contact.id },
      },
    });
    const sequence = await createSequence(workspaceId);
    await subscribeContactToSequence({ workspaceId, sequenceId: sequence.id, contactId: contact.id });

    await processDueJobs(10);
    await processDueJobs(10);

    expect(await sentTexts()).toEqual(["第一封"]);
  });

  it("sends a sequence once when the contact is subscribed twice", async () => {
    const { workspaceId, contact } = await seed();
    const sequence = await createSequence(workspaceId);
    const input = { workspaceId, sequenceId: sequence.id, contactId: contact.id };
    await subscribeContactToSequence(input);
    await subscribeContactToSequence(input);

    await processDueJobs(10);
    await processDueJobs(10);

    expect(await sentTexts()).toEqual(["第一封"]);
  });

  it.each([
    ["the sequence is turned off", (ids: { sequence: string }) => db.sequence.update({ where: { id: ids.sequence }, data: { enabled: false } })],
    ["the contact opts out", (ids: { contact: string }) => db.contact.update({ where: { id: ids.contact }, data: { consentStatus: "opted_out" } })],
  ])("stops a sequence when %s", async (_label, stop) => {
    const { workspaceId, contact } = await seed();
    const sequence = await createSequence(workspaceId);
    const subscription = await subscribeContactToSequence({ workspaceId, sequenceId: sequence.id, contactId: contact.id });
    await stop({ sequence: sequence.id, contact: contact.id });

    await processDueJobs(10);

    expect(await sentTexts()).toEqual([]);
    expect((await db.sequenceSubscription.findUniqueOrThrow({ where: { id: subscription.id } })).active).toBe(false);
    expect(await db.job.count({ where: { status: "queued" } })).toBe(0);
  });

  it("keeps the customer's message for steps that run after a wait", async () => {
    const { workspaceId, channel, contact } = await seed();
    const { runKeywordAutomations } = await import("@/lib/automation/triggers");
    const conversation = await findOrCreateOpenConversation(contact.id, channel.id);
    await db.automation.create({
      data: {
        workspaceId,
        name: "wait then check",
        enabled: true,
        triggerType: "keyword",
        triggerConfigJson: { keywords: ["價格"], match: "contains" },
        steps: {
          create: [
            { order: 1, type: "wait", configJson: { seconds: 1 } },
            { order: 2, type: "condition", configJson: { source: "inboundText", operator: "contains", value: "價格" } },
            { order: 3, type: "send_message", configJson: { text: "報價在這裡" } },
          ],
        },
      },
    });
    await runKeywordAutomations({ contactId: contact.id, conversationId: conversation.id, text: "請問價格" });
    await db.job.updateMany({ data: { runAt: new Date() } });

    await processDueJobs(10);

    expect(await sentTexts()).toEqual(["報價在這裡"]);
  });

  it("posts a reminder once when two worker runs overlap", async () => {
    const { channel, contact } = await seed();
    const conversation = await findOrCreateOpenConversation(contact.id, channel.id);
    await db.conversation.update({ where: { id: conversation.id }, data: { reminderAt: hoursAgo(1) } });

    await Promise.all([processDueReminders(), processDueReminders(), processDueReminders()]);

    expect(await db.message.count({ where: { conversationId: conversation.id } })).toBe(1);
  });
});

describe("worker cron", () => {
  beforeEach(async () => {
    vi.unstubAllEnvs();
    commentSync.mockClear();
    await cleanDb();
  });

  const request = (token?: string) =>
    new Request("http://localhost/api/cron/worker?limit=2", { headers: token ? { authorization: `Bearer ${token}` } : {} });

  it("is scheduled every minute", () => {
    const { crons } = JSON.parse(readFileSync("vercel.json", "utf8")) as { crons: Array<{ path: string; schedule: string }> };
    expect(crons).toContainEqual({ path: "/api/cron/worker", schedule: "* * * * *" });
  });

  it("drains several batches in one run without polling old comments", async () => {
    vi.stubEnv("CRON_SECRET", "test-cron-secret");
    const { workspaceId } = await seed();
    await db.job.createMany({
      data: Array.from({ length: 5 }, () => ({ workspaceId, type: "sequence_send", payloadJson: { subscriptionId: "gone" } })),
    });

    const response = await runWorkerCron(request("test-cron-secret"));

    expect(await response.json()).toMatchObject({ ok: true, processed: 5 });
    expect(await db.job.count({ where: { status: "completed" } })).toBe(5);
    expect(commentSync).not.toHaveBeenCalled();
  });

  it("rejects callers without the cron secret", async () => {
    vi.stubEnv("CRON_SECRET", "test-cron-secret");
    expect((await runWorkerCron(request())).status).toBe(401);
    expect((await runWorkerCron(request("wrong"))).status).toBe(401);
  });
});
