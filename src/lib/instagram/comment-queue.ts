import type { Job, Prisma } from "@prisma/client";
import { commentReplyDelaySeconds, executeAutomation, type AutomationWithSteps } from "@/lib/automation/engine";
import { commentGapMs, pickPublicReply, publicReplyOptions } from "@/lib/automation/human-pacing";
import { followGateSettings } from "@/lib/automation/follow-gate-config";
import { likeInstagramComment, replyInstagramComment } from "@/lib/channels/meta";
import { getDb } from "@/lib/db";
import { fetchFollowsBusiness } from "@/lib/instagram/contact-profile";
import { waitForFollow } from "@/lib/instagram/follow-gate";

/** Handled only here, one at a time per Instagram account. The general job runner skips this type. */
export const COMMENT_REPLY_JOB = "comment_reply";

const MAX_ATTEMPTS = 3;
const RETRY_DELAY_MS = 30_000;
const STALE_LOCK_MS = 3 * 60_000;
const MAX_AGE_MS = 24 * 60 * 60_000;
const BUSY_POLL_MS = 500;

type CommentReplyPayload = {
  channelId: string;
  automationId: string;
  contactId: string;
  conversationId: string;
  commentId: string;
  text: string;
  delayMs: number;
  /** Set before each part is sent, so a retry never repeats a part that may have gone out. */
  publicReplyStarted?: boolean;
  publicReplyText?: string;
  messageStarted?: boolean;
  /** Only for automations that require a follow: what Meta said when the comment was answered. */
  follow?: "yes" | "no" | "unknown";
};

type Claim = { kind: "job"; job: Job } | { kind: "wait"; ms: number } | { kind: "busy" } | { kind: "empty" };

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const readPayload = (job: Pick<Job, "payloadJson">) => job.payloadJson as unknown as CommentReplyPayload;
const forChannel = (channelId: string) => ({ payloadJson: { path: ["channelId"], equals: channelId } });

export async function enqueueCommentReply(input: {
  workspaceId: string;
  automation: AutomationWithSteps;
  channelId: string;
  contactId: string;
  conversationId: string;
  commentId: string;
  text: string;
}) {
  const payload: CommentReplyPayload = {
    channelId: input.channelId,
    automationId: input.automation.id,
    contactId: input.contactId,
    conversationId: input.conversationId,
    commentId: input.commentId,
    text: input.text,
    delayMs: commentGapMs(commentReplyDelaySeconds(input.automation)),
  };
  return getDb().job.create({
    data: { workspaceId: input.workspaceId, type: COMMENT_REPLY_JOB, status: "queued", runAt: new Date(), payloadJson: payload },
  });
}

/** Takes the oldest waiting comment of an account, unless another run is answering one or it is too early. */
async function claimNext(workspaceId: string, channelId: string): Promise<Claim> {
  return getDb().$transaction(async (tx) => {
    // Webhooks and the every-minute worker overlap; the lock makes "is one running?" and the claim one step.
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${`${COMMENT_REPLY_JOB}:${channelId}`}))`;
    const now = Date.now();
    const scope = { workspaceId, type: COMMENT_REPLY_JOB, ...forChannel(channelId) };

    const running = await tx.job.findFirst({ where: { ...scope, status: "running" } });
    if (running) {
      if ((running.lockedAt?.getTime() || 0) > now - STALE_LOCK_MS) return { kind: "busy" };
      await tx.job.update({
        where: { id: running.id },
        data: {
          status: running.attempts >= MAX_ATTEMPTS ? "failed" : "queued",
          lockedAt: null,
          lastError: "Comment reply was interrupted.",
        },
      });
    }

    await tx.job.updateMany({
      where: { ...scope, status: "queued", runAt: { lt: new Date(now - MAX_AGE_MS) } },
      data: { status: "failed", lastError: "Comment reply expired before it could be sent." },
    });
    const next = await tx.job.findFirst({ where: { ...scope, status: "queued" }, orderBy: [{ runAt: "asc" }, { id: "asc" }] });
    if (!next) return { kind: "empty" };

    const { delayMs } = readPayload(next);
    const previous = await tx.job.findFirst({
      where: { ...scope, status: { in: ["completed", "failed"] }, attempts: { gt: 0 }, updatedAt: { gt: new Date(now - delayMs) } },
      orderBy: { updatedAt: "desc" },
      select: { updatedAt: true },
    });
    const readyAt = Math.max(next.runAt.getTime(), previous?.updatedAt.getTime() || 0) + delayMs;
    if (readyAt > now) return { kind: "wait", ms: readyAt - now };

    const job = await tx.job.update({
      where: { id: next.id },
      data: { status: "running", lockedAt: new Date(now), attempts: { increment: 1 } },
    });
    return { kind: "job", job };
  });
}

async function answerComment(job: Job) {
  const db = getDb();
  let payload = readPayload(job);
  const saveProgress = async (progress: Partial<CommentReplyPayload>) => {
    payload = { ...payload, ...progress };
    await db.job.update({ where: { id: job.id }, data: { payloadJson: payload as Prisma.InputJsonValue } });
  };

  const automation = await db.automation.findFirst({
    where: { id: payload.automationId, workspaceId: job.workspaceId, enabled: true },
    include: { steps: { orderBy: { order: "asc" } } },
  });
  // Turned off or deleted while the comment was waiting.
  if (!automation) return "Automation is no longer enabled.";

  const config = (automation.triggerConfigJson || {}) as Record<string, unknown>;
  const errors: string[] = [];
  const gate = followGateSettings(config);
  if (gate.requireFollow && !payload.follow) {
    const contact = await db.contact.findFirst({
      where: { id: payload.contactId, channel: { workspaceId: job.workspaceId } },
      select: { externalId: true, channel: { select: { configJson: true } } },
    });
    const follows = contact ? await fetchFollowsBusiness(contact.channel, contact.externalId) : null;
    await saveProgress({ follow: follows === null ? "unknown" : follows ? "yes" : "no" });
  }
  const mustFollow = gate.requireFollow && payload.follow !== "yes";
  if (!payload.publicReplyStarted) {
    let reply = "";
    if (config.publicReplyEnabled !== false) {
      const last = await db.job.findFirst({
        where: {
          workspaceId: job.workspaceId,
          type: COMMENT_REPLY_JOB,
          status: "completed",
          AND: [forChannel(payload.channelId), { payloadJson: { path: ["automationId"], equals: automation.id } }],
        },
        orderBy: { updatedAt: "desc" },
      });
      reply = mustFollow && payload.follow === "no" ? gate.followPublicReply : pickPublicReply(publicReplyOptions(config), last ? readPayload(last).publicReplyText : undefined);
    }
    await saveProgress({ publicReplyStarted: true, publicReplyText: reply });

    if (config.autoLike !== false) {
      try {
        await likeInstagramComment(payload.channelId, payload.commentId);
      } catch (error) {
        errors.push(error instanceof Error ? error.message : "Instagram comment like failed.");
      }
    }
    if (reply) {
      try {
        await replyInstagramComment(payload.channelId, payload.commentId, reply);
      } catch (error) {
        errors.push(error instanceof Error ? error.message : "Instagram comment public reply failed.");
      }
    }
    if (errors.length) console.warn(`[instagram] comment ${payload.commentId} like/public reply failed: ${errors.join(" | ")}`);
  }

  if (!payload.messageStarted) {
    await saveProgress({ messageStarted: true });
    if (mustFollow) {
      const checkable = payload.follow === "no";
      await waitForFollow({
        workspaceId: job.workspaceId,
        automationId: automation.id,
        contactId: payload.contactId,
        conversationId: payload.conversationId,
        text: payload.text,
        checkable,
      });
      // Meta allows one private reply per comment. Someone we can check gets the content with it
      // once they follow; anyone else has to answer first, so it is spent on asking them.
      if (!checkable) {
        const { sendOutboundMessage } = await import("@/lib/messages");
        await sendOutboundMessage(payload.conversationId, gate.followPrompt, {
          source: "automation",
          eventType: "auto_dm_sent",
          button: { title: gate.followButton, payload: gate.followButton, fallback: `（追蹤後回覆「${gate.followButton}」即可）` },
        });
      }
      return errors.join(" | ") || null;
    }
    await executeAutomation({
      automation,
      contactId: payload.contactId,
      conversationId: payload.conversationId,
      inboundText: payload.text,
      skipTriggerDelay: true,
    });
  }
  return errors.join(" | ") || null;
}

async function processCommentReply(job: Job) {
  const db = getDb();
  try {
    const lastError = await answerComment(job);
    await db.job.update({ where: { id: job.id }, data: { status: "completed", lockedAt: null, lastError } });
  } catch (error) {
    const giveUp = job.attempts >= MAX_ATTEMPTS;
    await db.job.update({
      where: { id: job.id },
      data: {
        status: giveUp ? "failed" : "queued",
        lockedAt: null,
        lastError: error instanceof Error ? error.message : "Unknown comment reply error",
        ...(giveUp ? {} : { runAt: new Date(Date.now() + RETRY_DELAY_MS) }),
      },
    });
  }
}

async function drainChannel(workspaceId: string, channelId: string, deadline: number) {
  let answered = 0;
  while (Date.now() < deadline) {
    const claim = await claimNext(workspaceId, channelId);
    if (claim.kind === "empty") break;
    if (claim.kind === "job") {
      await processCommentReply(claim.job);
      answered += 1;
      continue;
    }
    const ms = claim.kind === "wait" ? claim.ms : BUSY_POLL_MS;
    // Whatever does not fit in this run is picked up by the next one.
    if (Date.now() + ms >= deadline) break;
    await sleep(ms);
  }
  return answered;
}

/** Answers waiting comments one by one, with a human-like pause between them, until the time is used up. */
export async function drainCommentReplies(options: { budgetMs: number }) {
  const deadline = Date.now() + options.budgetMs;
  const waiting = await getDb().job.findMany({
    where: { type: COMMENT_REPLY_JOB, status: { in: ["queued", "running"] } },
    orderBy: { runAt: "asc" },
    take: 500,
    select: { workspaceId: true, payloadJson: true },
  });
  const channels = new Map(waiting.map((job) => [readPayload(job).channelId, job.workspaceId]));
  const results = await Promise.allSettled([...channels].map(([channelId, workspaceId]) => drainChannel(workspaceId, channelId, deadline)));
  for (const result of results) {
    if (result.status === "rejected") console.error("[instagram] comment reply queue failed", result.reason);
  }
  return results.reduce((total, result) => total + (result.status === "fulfilled" ? result.value : 0), 0);
}
