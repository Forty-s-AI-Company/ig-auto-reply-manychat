import { getDb } from "@/lib/db";
import { executeAutomation } from "@/lib/automation/engine";
import { MATCH_ALL_KEYWORD } from "@/lib/automation/keywords";
import { recordMessageEvent } from "@/lib/billing/usage-service";

export type KeywordTriggerSource = "dm" | "comment";

export function keywordMatches(text: string, config: unknown) {
  const value = String(text || "").toLowerCase();
  const parsed = (config || {}) as { keywords?: string[]; keyword?: string; match?: string };
  const keywords = parsed.keywords?.length ? parsed.keywords : parsed.keyword ? [parsed.keyword] : [];
  const match = parsed.match || "contains";

  return keywords.some((keyword) => {
    if (keyword.trim() === MATCH_ALL_KEYWORD) return value.trim().length > 0;
    const normalized = keyword.toLowerCase();
    if (match === "exact") return value.trim() === normalized.trim();
    return value.includes(normalized);
  });
}

/**
 * Keyword automations can be limited to DMs or comments with triggerConfigJson.triggerScope.
 * Automations saved before the field existed have no scope and keep firing for both.
 */
export function triggerScopeAllows(config: unknown, source: KeywordTriggerSource) {
  const scope = ((config || {}) as { triggerScope?: unknown }).triggerScope;
  if (scope === "dm" || scope === "comment") return scope === source;
  return true;
}

export async function runKeywordAutomations(input: {
  contactId: string;
  conversationId: string;
  text: string;
}) {
  return runAutomationsByType({
    triggerType: "keyword",
    contactId: input.contactId,
    conversationId: input.conversationId,
    text: input.text,
    filter: (automation) =>
      triggerScopeAllows(automation.triggerConfigJson, "dm") && keywordMatches(input.text, automation.triggerConfigJson),
  });
}

async function runAutomationsByType(input: {
  triggerType: "keyword" | "new_contact" | "manual" | "webhook";
  contactId: string;
  conversationId: string;
  text: string;
  automationId?: string;
  webhookKey?: string;
  filter?: (automation: Awaited<ReturnType<typeof getWorkspaceAutomations>>[number]) => boolean;
}) {
  const contact = await getDb().contact.findUnique({
    where: { id: input.contactId },
    include: { channel: { select: { workspaceId: true, type: true } } },
  });
  const workspaceId = contact?.channel.workspaceId;
  if (!workspaceId) return 0;
  if (workspaceId && input.triggerType === "keyword") {
    await recordMessageEvent({
      workspaceId,
      contactId: input.contactId,
      type: "keyword_evaluated",
      source: "automation:keyword",
      metadata: { text: input.text },
    });
  }
  if (workspaceId && input.triggerType === "webhook") {
    await recordMessageEvent({
      workspaceId,
      contactId: input.contactId,
      type: "webhook_triggered",
      source: "automation:webhook",
      metadata: { webhookKey: input.webhookKey || null },
    });
  }
  const automations = await getWorkspaceAutomations({
    workspaceId,
    triggerType: input.triggerType,
    automationId: input.automationId,
  });

  const matched = automations.filter((automation) => {
    if (input.webhookKey) {
      const config = (automation.triggerConfigJson || {}) as { webhookKey?: string };
      if (config.webhookKey !== input.webhookKey) return false;
    }
    return input.filter ? input.filter(automation) : true;
  });

  for (const automation of matched) {
    await executeAutomation({
      automation,
      contactId: input.contactId,
      conversationId: input.conversationId,
      inboundText: input.text,
    });
  }

  if (input.triggerType === "keyword" && matched.length === 0 && contact.channel.type === "instagram") {
    // Existing default replies are stored as webhook rules with an internal event marker.
    const fallback = await getDb().automation.findFirst({
      where: {
        workspaceId,
        enabled: true,
        triggerType: "webhook",
        triggerConfigJson: { path: ["event"], equals: "instagram_default_reply" },
      },
      orderBy: { id: "asc" },
      include: { steps: { orderBy: { order: "asc" } } },
    });
    if (fallback) {
      await executeAutomation({
        automation: fallback,
        contactId: input.contactId,
        conversationId: input.conversationId,
        inboundText: input.text,
      });
    }
  }

  return matched.length;
}

function getWorkspaceAutomations(input: {
  workspaceId: string;
  triggerType: "keyword" | "new_contact" | "manual" | "webhook";
  automationId?: string;
}) {
  return getDb().automation.findMany({
    where: {
      workspaceId: input.workspaceId,
      enabled: true,
      triggerType: input.triggerType,
      ...(input.automationId ? { id: input.automationId } : {}),
    },
    include: { steps: { orderBy: { order: "asc" } } },
  });
}

export async function runNewContactAutomations(input: {
  contactId: string;
  conversationId: string;
  text: string;
}) {
  return runAutomationsByType({
    triggerType: "new_contact",
    contactId: input.contactId,
    conversationId: input.conversationId,
    text: input.text,
  });
}

export async function runManualAutomation(input: {
  automationId: string;
  contactId: string;
  conversationId: string;
  text?: string;
}) {
  return runAutomationsByType({
    triggerType: "manual",
    automationId: input.automationId,
    contactId: input.contactId,
    conversationId: input.conversationId,
    text: input.text || "",
  });
}

export async function runWebhookAutomations(input: {
  webhookKey: string;
  contactId: string;
  conversationId: string;
  text?: string;
}) {
  return runAutomationsByType({
    triggerType: "webhook",
    webhookKey: input.webhookKey,
    contactId: input.contactId,
    conversationId: input.conversationId,
    text: input.text || "",
  });
}
