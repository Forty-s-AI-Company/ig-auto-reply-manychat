import { beforeEach, describe, expect, it } from "vitest";
import { keywordMatches, runManualAutomation, runWebhookAutomations, triggerScopeAllows } from "@/lib/automation/triggers";
import { getDb } from "@/lib/db";
import { findOrCreateOpenConversation, handleInboundMessage } from "@/lib/messages";
import { ensureDefaultWorkspace } from "@/lib/workspaces";

const db = getDb();

async function cleanDb() {
  await db.sequenceSubscription.deleteMany();
  await db.sequenceStep.deleteMany();
  await db.sequence.deleteMany();
  await db.contactFieldValue.deleteMany();
  await db.contactFieldDefinition.deleteMany();
  await db.job.deleteMany();
  await db.automationRun.deleteMany();
  await db.automationStep.deleteMany();
  await db.automation.deleteMany();
  await db.message.deleteMany();
  await db.conversation.deleteMany();
  await db.contactTag.deleteMany();
  await db.contact.deleteMany();
  await db.tag.deleteMany();
  await db.channel.deleteMany();
  await db.knowledgeBaseItem.deleteMany();
}

describe("automation triggers", () => {
  beforeEach(async () => {
    await cleanDb();
  });

  it("uses the enabled Instagram default reply only when no keyword rule matches", async () => {
    const workspace = await ensureDefaultWorkspace();
    const tag = await db.tag.create({ data: { workspaceId: workspace.id, name: "Default reply ran" } });
    const fallback = await db.automation.create({
      data: {
        workspaceId: workspace.id,
        name: "Instagram Default Reply",
        enabled: true,
        triggerType: "webhook",
        triggerConfigJson: { event: "instagram_default_reply", templateType: "instagram_default_reply" },
        steps: { create: [{ order: 1, type: "add_tag", configJson: { tagId: tag.id } }] },
      },
    });
    await db.automation.create({
      data: {
        workspaceId: workspace.id,
        name: "Keyword override",
        enabled: true,
        triggerType: "keyword",
        triggerConfigJson: { keyword: "help", match: "exact" },
        steps: { create: [{ order: 1, type: "add_tag", configJson: { tagId: tag.id } }] },
      },
    });

    const inbound = { workspaceId: workspace.id, channelType: "instagram" as const, channelName: "Test Instagram", displayName: "Tester" };
    await handleInboundMessage({ ...inbound, externalId: "fallback", text: "hello" });
    await handleInboundMessage({ ...inbound, externalId: "matched", text: "help" });
    await handleInboundMessage({ ...inbound, channelType: "mock", externalId: "mock", text: "hello" });
    const otherWorkspace = await db.workspace.create({
      data: { name: "Other Instagram Workspace", slug: `other-instagram-workspace-${Date.now()}` },
    });
    await handleInboundMessage({ ...inbound, workspaceId: otherWorkspace.id, externalId: "other", text: "hello" });
    await db.automation.update({ where: { id: fallback.id }, data: { enabled: false } });
    await handleInboundMessage({ ...inbound, externalId: "disabled", text: "hello" });

    const runs = await db.automationRun.findMany({ where: { automationId: fallback.id }, include: { contact: true } });
    expect(runs.map((run) => run.contact.externalId)).toEqual(["fallback"]);
  });

  it("matches every non-empty message with the * keyword", () => {
    expect(keywordMatches("隨便問一下", { keywords: ["*"] })).toBe(true);
    expect(keywordMatches("hello", { keywords: ["*"], match: "exact" })).toBe(true);
    expect(keywordMatches("   ", { keywords: ["*"] })).toBe(false);
    expect(keywordMatches("many thanks", { keywords: ["any"] })).toBe(true);
    expect(keywordMatches("你好", { keywords: ["any"] })).toBe(false);
  });

  it("limits keyword automations by triggerScope and keeps unscoped ones firing for both", () => {
    expect(triggerScopeAllows({ triggerScope: "dm" }, "dm")).toBe(true);
    expect(triggerScopeAllows({ triggerScope: "dm" }, "comment")).toBe(false);
    expect(triggerScopeAllows({ triggerScope: "comment" }, "dm")).toBe(false);
    expect(triggerScopeAllows({ triggerScope: "comment" }, "comment")).toBe(true);
    expect(triggerScopeAllows({}, "dm")).toBe(true);
    expect(triggerScopeAllows({ triggerScope: "all" }, "comment")).toBe(true);
  });

  it("replies to every DM with a DM-scoped * automation but skips comment-only rules", async () => {
    const workspace = await ensureDefaultWorkspace();
    const dmTag = await db.tag.create({ data: { workspaceId: workspace.id, name: "dm-all" } });
    const commentTag = await db.tag.create({ data: { workspaceId: workspace.id, name: "comment-only" } });
    const dmAll = await db.automation.create({
      data: {
        workspaceId: workspace.id,
        name: "回覆所有私訊",
        enabled: true,
        triggerType: "keyword",
        triggerConfigJson: { keywords: ["*"], match: "contains", triggerScope: "dm" },
        steps: {
          create: [
            { order: 1, type: "condition", configJson: { source: "inboundText", operator: "contains", value: "*" } },
            { order: 2, type: "add_tag", configJson: { tagId: dmTag.id } },
          ],
        },
      },
    });
    const commentOnly = await db.automation.create({
      data: {
        workspaceId: workspace.id,
        name: "留言才觸發",
        enabled: true,
        triggerType: "keyword",
        triggerConfigJson: { keywords: ["價格"], match: "contains", triggerScope: "comment" },
        steps: { create: [{ order: 1, type: "add_tag", configJson: { tagId: commentTag.id } }] },
      },
    });

    const inbound = { workspaceId: workspace.id, channelType: "instagram" as const, channelName: "Test Instagram", displayName: "Tester" };
    await handleInboundMessage({ ...inbound, externalId: "dm-1", text: "請問價格多少？" });
    await handleInboundMessage({ ...inbound, externalId: "dm-2", text: "嗨" });

    const dmRuns = await db.automationRun.findMany({ where: { automationId: dmAll.id }, include: { contact: true } });
    expect(dmRuns.map((run) => run.contact.externalId).sort()).toEqual(["dm-1", "dm-2"]);
    expect(await db.automationRun.count({ where: { automationId: commentOnly.id } })).toBe(0);
    const tagged = await db.contactTag.findMany({ where: { tagId: dmTag.id }, include: { contact: true } });
    expect(tagged.map((item) => item.contact.externalId).sort()).toEqual(["dm-1", "dm-2"]);
  });

  it("runs new_contact automations only when the contact is first created", async () => {
    const workspace = await ensureDefaultWorkspace();
    await db.automation.create({
      data: {
        workspaceId: workspace.id,
        name: "welcome",
        enabled: true,
        triggerType: "new_contact",
        triggerConfigJson: {},
        steps: {
          create: [{ order: 1, type: "send_message", configJson: { text: "歡迎加入" } }],
        },
      },
    });

    const first = await handleInboundMessage({
      channelType: "mock",
      channelName: "Local Mock",
      externalId: "new-contact-user",
      displayName: "New Contact",
      text: "hello",
      consentStatus: "opted_in",
    });
    await handleInboundMessage({
      channelType: "mock",
      channelName: "Local Mock",
      externalId: "new-contact-user",
      displayName: "New Contact",
      text: "hello again",
      consentStatus: "opted_in",
    });

    const outboundMessages = await db.message.findMany({
      where: { conversationId: first.conversation.id, direction: "outbound" },
    });
    expect(outboundMessages).toHaveLength(1);
    expect(outboundMessages[0].text).toBe("歡迎加入");
  }, 45000);

  it("runs a manual automation for an existing contact", async () => {
    const workspace = await ensureDefaultWorkspace();
    const channel = await db.channel.create({
      data: { workspaceId: workspace.id, type: "mock", name: "Local Mock", enabled: true, configJson: {} },
    });
    const contact = await db.contact.create({
      data: {
        channelId: channel.id,
        externalId: "manual-user",
        displayName: "Manual User",
        consentStatus: "opted_in",
        metadataJson: {},
      },
    });
    const conversation = await findOrCreateOpenConversation(contact.id, channel.id);
    const automation = await db.automation.create({
      data: {
        workspaceId: workspace.id,
        name: "manual follow-up",
        enabled: true,
        triggerType: "manual",
        triggerConfigJson: {},
        steps: {
          create: [{ order: 1, type: "send_message", configJson: { text: "人工啟動流程" } }],
        },
      },
    });

    const matched = await runManualAutomation({
      automationId: automation.id,
      contactId: contact.id,
      conversationId: conversation.id,
    });

    const messages = await db.message.findMany({ where: { conversationId: conversation.id } });
    expect(matched).toBe(1);
    expect(messages.some((message) => message.text === "人工啟動流程")).toBe(true);
  });

  it("runs webhook automations by webhook key", async () => {
    const workspace = await ensureDefaultWorkspace();
    const channel = await db.channel.create({
      data: { workspaceId: workspace.id, type: "mock", name: "Local Mock", enabled: true, configJson: {} },
    });
    const contact = await db.contact.create({
      data: {
        channelId: channel.id,
        externalId: "webhook-user",
        displayName: "Webhook User",
        consentStatus: "opted_in",
        metadataJson: {},
      },
    });
    const conversation = await findOrCreateOpenConversation(contact.id, channel.id);
    await db.automation.create({
      data: {
        workspaceId: workspace.id,
        name: "webhook",
        enabled: true,
        triggerType: "webhook",
        triggerConfigJson: { webhookKey: "abc123456789" },
        steps: {
          create: [{ order: 1, type: "send_message", configJson: { text: "Webhook 已收到" } }],
        },
      },
    });

    const matched = await runWebhookAutomations({
      webhookKey: "abc123456789",
      contactId: contact.id,
      conversationId: conversation.id,
      text: "paid",
    });

    const messages = await db.message.findMany({ where: { conversationId: conversation.id } });
    expect(matched).toBe(1);
    expect(messages.some((message) => message.text === "Webhook 已收到")).toBe(true);
  });
});
