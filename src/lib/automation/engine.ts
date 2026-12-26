import type { Automation, AutomationStep, Prisma } from "@prisma/client";
import { generateFaqReply } from "@/lib/ai/faq";
import { humanDelayMs } from "@/lib/automation/human-pacing";
import { MATCH_ALL_KEYWORD } from "@/lib/automation/keywords";
import { MAX_RATE_LIMIT_WAIT_MS, MetaRateLimitError } from "@/lib/channels/meta-errors";
import { recordMessageEvent } from "@/lib/billing/usage-service";
import { getDb } from "@/lib/db";
import { enqueueJob } from "@/lib/queue";
import { sendOutboundMessage } from "@/lib/messages";
import { getDefaultWorkspaceId } from "@/lib/workspaces";

export type AutomationWithSteps = Automation & { steps: AutomationStep[] };
type StepResult =
  | { status: "completed" }
  | { status: "paused" }
  | { status: "stop" }
  | { status: "skip"; nextOrder: number };
type ConditionContact = {
  consentStatus: string;
  tags: Array<{ tag: { name: string } }>;
} | null;

function asRecord(value: unknown) {
  return (value || {}) as Record<string, unknown>;
}

function interpolate(text: string) {
  return text.replaceAll("{{demo_link}}", process.env.DEMO_LINK || "https://example.com/demo-download");
}

/** Queued jobs run once a minute, so a wait of a few seconds would turn into up to a minute. */
const MAX_INLINE_WAIT_SECONDS = 5;

/** Returns true when the rest of the run was queued for later, false when it can go on now. */
async function waitOrQueue(input: { runId: string; workspaceId: string; inboundText: string; seconds: number }) {
  if (!(input.seconds > 0)) return false;
  const delayMs = humanDelayMs(input.seconds);
  if (input.seconds <= MAX_INLINE_WAIT_SECONDS) {
    await new Promise((resolve) => setTimeout(resolve, delayMs));
    return false;
  }
  await enqueueJob({
    workspaceId: input.workspaceId,
    type: "automation_continue",
    status: "queued",
    runAt: new Date(Date.now() + delayMs),
    payloadJson: { runId: input.runId, inboundText: input.inboundText },
  });
  return true;
}

/** The builder copies the trigger delay into this step; applying both would wait twice. */
const DELAY_STEP_TITLE = "等待私訊送達";

function triggerDelaySeconds(automation: AutomationWithSteps) {
  const config = asRecord(automation.triggerConfigJson);
  if (config.delayEnabled !== true) return 0;
  if (automation.steps.some((step) => step.type === "wait" && asRecord(step.configJson).title === DELAY_STEP_TITLE)) return 0;
  return Number(config.delaySeconds) || 0;
}

/** Comments spend the trigger delay in the comment queue instead, where it also separates them. */
export const commentReplyDelaySeconds = triggerDelaySeconds;

async function appendRunLog(runId: string, log: Prisma.JsonObject) {
  const db = getDb();
  const run = await db.automationRun.findUnique({ where: { id: runId } });
  const logs = Array.isArray(run?.logsJson) ? (run.logsJson as Prisma.JsonArray) : [];
  await db.automationRun.update({
    where: { id: runId },
    data: {
      logsJson: [...logs, { at: new Date().toISOString(), ...log }] as Prisma.InputJsonValue,
    },
  });
}

async function runStep(input: {
  runId: string;
  step: AutomationStep;
  contactId: string;
  conversationId: string;
  inboundText: string;
}): Promise<StepResult> {
  const db = getDb();
  const config = asRecord(input.step.configJson);
  const contact = await db.contact.findUnique({
    where: { id: input.contactId },
    include: { channel: { select: { workspaceId: true } }, tags: { include: { tag: true } } },
  });
  const workspaceId = contact?.channel.workspaceId || (await getDefaultWorkspaceId());

  if (input.step.type === "send_message") {
    const text = interpolate(String(config.text || ""));
    if (text) await sendOutboundMessage(input.conversationId, text, { source: "automation", eventType: "auto_dm_sent" });
  }

  if (input.step.type === "add_tag") {
    const tagName = String(config.tagName || "");
    const tagId = String(config.tagId || "");
    const tag = tagId
      ? await db.tag.findFirst({ where: { id: tagId, workspaceId } })
      : tagName
        ? await db.tag.upsert({
            where: { workspaceId_name: { workspaceId, name: tagName } },
            update: {},
            create: { workspaceId, name: tagName, color: "#2563eb" },
          })
        : null;
    if (tag) {
      await db.contactTag.upsert({
        where: { contactId_tagId: { contactId: input.contactId, tagId: tag.id } },
        update: {},
        create: { contactId: input.contactId, tagId: tag.id },
      });
    }
  }

  if (input.step.type === "remove_tag") {
    const tagName = String(config.tagName || "");
    const tagId = String(config.tagId || "");
    const tag = tagId
        ? await db.tag.findFirst({ where: { id: tagId, workspaceId } })
      : tagName
        ? await db.tag.findUnique({ where: { workspaceId_name: { workspaceId, name: tagName } } })
        : null;
    if (tag) {
      await db.contactTag.deleteMany({
        where: { contactId: input.contactId, tagId: tag.id },
      });
    }
  }

  if (input.step.type === "wait") {
    const seconds = Number(config.seconds ?? 5) || 0;
    if (await waitOrQueue({ runId: input.runId, workspaceId, inboundText: input.inboundText, seconds })) {
      await appendRunLog(input.runId, { step: input.step.order, type: input.step.type, queued: true });
      return { status: "paused" };
    }
  }

  if (input.step.type === "condition") {
    const passed = evaluateCondition({
      config,
      inboundText: input.inboundText,
      contact,
    });
    await appendRunLog(input.runId, {
      step: input.step.order,
      type: input.step.type,
      passed,
    });

    if (passed) return { status: "completed" };

    const falseAction = String(config.falseAction || "stop");
    if (falseAction === "continue") return { status: "completed" };
    if (falseAction === "skip") {
      const nextOrder = Math.max(1, Number(config.skipToOrder || input.step.order + 1));
      return { status: "skip", nextOrder };
    }
    return { status: "stop" };
  }

  if (input.step.type === "ai_reply") {
    await recordMessageEvent({
      workspaceId,
      contactId: input.contactId,
      type: "ai_faq_executed",
      source: "automation:ai_reply",
      metadata: { runId: input.runId, stepId: input.step.id },
    });
    const reply = await generateFaqReply(input.inboundText, String(config.prompt || ""), workspaceId);
    await sendOutboundMessage(input.conversationId, reply, { source: "automation", eventType: "dm_auto_replied" });
  }

  if (input.step.type === "set_field") {
    const field = String(config.field || "");
    const value = String(config.value || "");
    const allowed = ["displayName", "username", "email", "phone", "locale", "timezone"];
    if (allowed.includes(field)) {
      await db.contact.update({
        where: { id: input.contactId },
        data: { [field]: value },
      });
    }
  }

  await appendRunLog(input.runId, { step: input.step.order, type: input.step.type, completed: true });
  return { status: "completed" };
}

function evaluateCondition(input: {
  config: Record<string, unknown>;
  inboundText: string;
  contact: ConditionContact;
}) {
  const source = String(input.config.source || "inboundText");
  const operator = String(input.config.operator || "contains");
  const value = String(input.config.value || "");
  const values = value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

  function textMatches(text: string) {
    const normalizedText = text.toLowerCase();
    const candidates = values.length ? values : [value.trim()];
    if ((operator === "contains" || operator === "equals") && candidates.includes(MATCH_ALL_KEYWORD)) {
      return normalizedText.trim().length > 0;
    }
    if (operator === "equals") return candidates.some((item) => normalizedText.trim() === item.toLowerCase());
    if (operator === "not_contains") return candidates.every((item) => !normalizedText.includes(item.toLowerCase()));
    if (operator === "not_equals") return candidates.every((item) => normalizedText.trim() !== item.toLowerCase());
    return candidates.some((item) => normalizedText.includes(item.toLowerCase()));
  }

  // Templates name the source after their trigger; all of them mean the text that came in.
  if (["inboundText", "commentText", "storyReply", "liveComment"].includes(source)) {
    return textMatches(input.inboundText);
  }

  if (source === "tag") {
    const tagNames = input.contact?.tags.map((item) => item.tag.name) || [];
    const hasTag = tagNames.includes(value);
    return operator === "not_equals" ? !hasTag : hasTag;
  }

  if (source === "consentStatus") {
    const status = input.contact?.consentStatus || "unknown";
    return operator === "not_equals" ? status !== value : status === value;
  }

  return false;
}

export async function executeAutomation(input: {
  automation: AutomationWithSteps;
  contactId: string;
  conversationId: string;
  inboundText: string;
  skipTriggerDelay?: boolean;
  throwOnRateLimit?: boolean;
}) {
  const db = getDb();
  const run = await db.automationRun.create({
    data: {
      automationId: input.automation.id,
      contactId: input.contactId,
      conversationId: input.conversationId,
      status: "running",
      currentStep: 0,
      logsJson: [],
    },
  });

  const seconds = input.skipTriggerDelay ? 0 : triggerDelaySeconds(input.automation);
  if (seconds > 0) {
    const workspaceId = input.automation.workspaceId || (await getDefaultWorkspaceId());
    if (await waitOrQueue({ runId: run.id, workspaceId, inboundText: input.inboundText, seconds })) {
      await appendRunLog(run.id, { type: "trigger_delay", queued: true });
      return run;
    }
  }

  return continueAutomationRun(run.id, input.inboundText, { throwOnRateLimit: input.throwOnRateLimit });
}

/** Thrown to callers that pause their own queue. The run stays open; continue it with its id. */
export class AutomationRateLimitedError extends Error {
  constructor(
    readonly runId: string,
    readonly retryAfterMs: number,
    message: string,
  ) {
    super(message);
    this.name = "AutomationRateLimitedError";
  }
}

/** When Meta's limit is hit, the step that was refused runs again later; steps already done do not. */
export async function continueAutomationRun(runId: string, inboundText = "", options: { throwOnRateLimit?: boolean } = {}) {
  const db = getDb();
  const run = await db.automationRun.findUnique({
    where: { id: runId },
    include: { automation: { include: { steps: { orderBy: { order: "asc" } } } } },
  });

  if (!run || run.status !== "running") return run;

  let doneStep = run.currentStep;
  try {
    let currentStep = run.currentStep;
    const steps = run.automation.steps;

    while (true) {
      const step = steps.find((item) => item.order > currentStep);
      if (!step) break;

      await db.automationRun.update({
        where: { id: run.id },
        data: { currentStep: step.order },
      });
      currentStep = step.order;

      const result = await runStep({
        runId: run.id,
        step,
        contactId: run.contactId,
        conversationId: run.conversationId,
        inboundText,
      });

      doneStep = currentStep;
      if (result.status === "paused") return run;
      if (result.status === "stop") break;
      if (result.status === "skip") {
        currentStep = result.nextOrder - 1;
        doneStep = currentStep;
        await db.automationRun.update({
          where: { id: run.id },
          data: { currentStep },
        });
      }
    }

    return db.automationRun.update({
      where: { id: run.id },
      data: { status: "completed" },
    });
  } catch (error) {
    if (error instanceof MetaRateLimitError && Date.now() - run.createdAt.getTime() < MAX_RATE_LIMIT_WAIT_MS) {
      await db.automationRun.update({ where: { id: run.id }, data: { currentStep: doneStep } });
      await appendRunLog(run.id, { type: "rate_limited", retryInSeconds: Math.round(error.retryAfterMs / 1000) });
      if (options.throwOnRateLimit) throw new AutomationRateLimitedError(run.id, error.retryAfterMs, error.message);
      await enqueueJob({
        workspaceId: run.automation.workspaceId || (await getDefaultWorkspaceId()),
        type: "automation_continue",
        status: "queued",
        runAt: new Date(Date.now() + error.retryAfterMs),
        payloadJson: { runId: run.id, inboundText },
      });
      return run;
    }
    await appendRunLog(run.id, {
      error: error instanceof Error ? error.message : "Unknown automation error",
    });
    return db.automationRun.update({
      where: { id: run.id },
      data: { status: "failed" },
    });
  }
}
