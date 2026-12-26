import type { Prisma } from "@prisma/client";
import { executeAutomation } from "@/lib/automation/engine";
import { followGateSettings } from "@/lib/automation/follow-gate-config";
import { getDb } from "@/lib/db";
import { fetchFollowsBusiness } from "@/lib/instagram/contact-profile";

/**
 * "Follow first, then I send it." Meta has no event for a new follower, and only tells whether
 * somebody follows once that person has sent a message. So:
 * - people who wrote before are checked again and again until they follow;
 * - people who only commented get a private reply with a button. Tapping it counts as writing to us,
 *   so from then on they are checked again and again as well.
 * One queued job per waiting person and automation holds the state.
 */
export const FOLLOW_CHECK_JOB = "follow_check";

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
// Meta accepts a private reply for 7 days after the comment, and messages for 24 hours after a DM.
const COMMENT_WINDOW_MS = 6.5 * 24 * HOUR;
const MESSAGE_WINDOW_MS = 23.5 * HOUR;
const MAX_REMINDERS = 3;

type FollowGate = {
  automationId: string;
  contactId: string;
  conversationId: string;
  text: string;
  /** False while Meta cannot say whether the person follows, because they never wrote to us. */
  checkable: boolean;
  startedAt: number;
  deadline: number;
  reminders: number;
};

function nextCheckAt(gate: FollowGate) {
  if (!gate.checkable) return gate.deadline;
  const waited = Date.now() - gate.startedAt;
  return Date.now() + (waited < HOUR ? MINUTE : waited < 24 * HOUR ? 10 * MINUTE : HOUR);
}

const waitingFor = (contactId: string) => ({
  type: FOLLOW_CHECK_JOB,
  status: "queued" as const,
  payloadJson: { path: ["contactId"], equals: contactId },
});

async function saveGate(workspaceId: string, gate: FollowGate) {
  await getDb().job.create({
    data: {
      workspaceId,
      type: FOLLOW_CHECK_JOB,
      status: "queued",
      runAt: new Date(nextCheckAt(gate)),
      payloadJson: gate as unknown as Prisma.InputJsonValue,
    },
  });
}

/** Starts waiting for a commenter to follow. A newer comment replaces an older wait, so they get the content once. */
export async function waitForFollow(input: {
  workspaceId: string;
  automationId: string;
  contactId: string;
  conversationId: string;
  text: string;
  checkable: boolean;
}) {
  const { workspaceId, ...rest } = input;
  await getDb().job.deleteMany({
    where: {
      workspaceId,
      type: FOLLOW_CHECK_JOB,
      status: "queued",
      AND: [
        { payloadJson: { path: ["contactId"], equals: input.contactId } },
        { payloadJson: { path: ["automationId"], equals: input.automationId } },
      ],
    },
  });
  const now = Date.now();
  await saveGate(workspaceId, { ...rest, startedAt: now, deadline: now + COMMENT_WINDOW_MS, reminders: 0 });
}

async function loadGate(workspaceId: string, gate: FollowGate) {
  const db = getDb();
  const [automation, contact] = await Promise.all([
    db.automation.findFirst({
      where: { id: gate.automationId, workspaceId, enabled: true },
      include: { steps: { orderBy: { order: "asc" } } },
    }),
    db.contact.findFirst({
      where: { id: gate.contactId, channel: { workspaceId, enabled: true } },
      select: { externalId: true, channel: { select: { configJson: true } } },
    }),
  ]);
  return automation && contact ? { automation, contact } : null;
}

function sendContent(automation: NonNullable<Awaited<ReturnType<typeof loadGate>>>["automation"], gate: FollowGate) {
  return executeAutomation({
    automation,
    contactId: gate.contactId,
    conversationId: gate.conversationId,
    inboundText: gate.text,
    skipTriggerDelay: true,
  });
}

/** Run by the worker: sends the content if the person follows by now, otherwise looks again later. */
export async function checkWaitingFollow(workspaceId: string, payload: unknown) {
  const gate = payload as FollowGate;
  if (!gate.checkable || Date.now() >= gate.deadline) return;
  const loaded = await loadGate(workspaceId, gate);
  if (!loaded) return;
  if (await fetchFollowsBusiness(loaded.contact.channel, loaded.contact.externalId)) await sendContent(loaded.automation, gate);
  else await saveGate(workspaceId, gate);
}

async function checkableWaits(workspaceId: string, contactId: string) {
  const jobs = await getDb().job.findMany({ where: { workspaceId, ...waitingFor(contactId) } });
  return jobs.filter((job) => (job.payloadJson as unknown as FollowGate).checkable);
}

export async function isWaitingForFollow(workspaceId: string, contactId: string) {
  return (await checkableWaits(workspaceId, contactId)).length > 0;
}

/**
 * Most people follow within seconds of tapping the button, so look more often than the worker does.
 * Whoever claims the job first sends the content, so this can run next to the worker.
 */
export async function watchForFollow(input: { workspaceId: string; contactId: string; budgetMs: number; everyMs?: number }) {
  const db = getDb();
  const everyMs = input.everyMs ?? 7_000;
  const until = Date.now() + input.budgetMs;
  let jobs = await checkableWaits(input.workspaceId, input.contactId);
  while (jobs.length && Date.now() + everyMs < until) {
    await new Promise((resolve) => setTimeout(resolve, everyMs));
    jobs = await checkableWaits(input.workspaceId, input.contactId);
    for (const job of jobs) {
      const gate = job.payloadJson as unknown as FollowGate;
      const loaded = await loadGate(input.workspaceId, gate);
      if (!loaded || !(await fetchFollowsBusiness(loaded.contact.channel, loaded.contact.externalId))) continue;
      const claimed = await db.job.updateMany({ where: { id: job.id, status: "queued" }, data: { status: "completed" } });
      if (claimed.count === 1) await sendContent(loaded.automation, gate);
    }
  }
}

/**
 * Called when somebody writes to us. Returns true when the message answered a "please follow first"
 * request, so it must not start other automations as well.
 */
export async function answerWaitingFollow(input: { workspaceId: string; contactId: string; conversationId: string }) {
  const db = getDb();
  const jobs = await db.job.findMany({ where: { workspaceId: input.workspaceId, ...waitingFor(input.contactId) }, orderBy: { createdAt: "asc" } });
  let answered = false;
  for (const job of jobs) {
    // The worker may be looking at the same wait right now; whoever claims it answers.
    const claimed = await db.job.updateMany({ where: { id: job.id, status: "queued" }, data: { status: "completed" } });
    if (claimed.count !== 1) continue;
    const now = Date.now();
    const gate: FollowGate = {
      ...(job.payloadJson as unknown as FollowGate),
      conversationId: input.conversationId,
      checkable: true,
      startedAt: now,
      deadline: now + MESSAGE_WINDOW_MS,
    };
    const loaded = await loadGate(input.workspaceId, gate);
    if (!loaded) continue;

    const follows = await fetchFollowsBusiness(loaded.contact.channel, loaded.contact.externalId);
    if (follows) {
      await sendContent(loaded.automation, gate);
      answered = true;
      continue;
    }
    const remind = follows === false && !answered && gate.reminders < MAX_REMINDERS;
    await saveGate(input.workspaceId, { ...gate, reminders: gate.reminders + (remind ? 1 : 0) });
    if (remind) {
      const { sendOutboundMessage } = await import("@/lib/messages");
      const settings = followGateSettings((loaded.automation.triggerConfigJson || {}) as Record<string, unknown>);
      try {
        await sendOutboundMessage(input.conversationId, settings.followReminder, { source: "automation", eventType: "auto_dm_sent" });
      } catch (error) {
        // Only a courtesy: they are being watched already and get the content once they follow.
        console.warn(`[instagram] follow reminder not sent: ${error instanceof Error ? error.message : "unknown error"}`);
      }
      answered = true;
    }
  }
  return answered;
}
