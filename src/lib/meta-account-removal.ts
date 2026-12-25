import { recordAuditEvent } from "@/lib/audit";
import { getMetaChannelConfig, toPrismaJson } from "@/lib/channels/meta";
import { getDb } from "@/lib/db";

/** Every connection of this Meta user, in any workspace. */
async function findConnections(userId: string) {
  const db = getDb();
  const [channels, accounts] = await Promise.all([
    db.channel.findMany({
      where: { type: { in: ["instagram", "messenger"] } },
      select: { id: true, workspaceId: true, configJson: true },
    }),
    db.connectedAccount.findMany({
      where: { provider: { in: ["meta-instagram", "meta-facebook"] }, providerAccountId: userId },
      select: { id: true, workspaceId: true, connectedAt: true },
    }),
  ]);
  return {
    accounts,
    channels: channels
      .map((channel) => ({ ...channel, config: getMetaChannelConfig(channel.configJson) }))
      .filter(({ config }) => config.instagramOauthUserId === userId || config.instagramBusinessAccountId === userId),
  };
}

/** The user removed the app: forget the tokens, keep the workspace's conversation history. */
export async function revokeMetaAccount(userId: string, issuedAt: Date | null) {
  const db = getDb();
  const { channels, accounts } = await findConnections(userId);
  // A late or repeated callback must not cut off an account that was connected again since.
  const isOlder = (connectedAt?: string | Date) => !issuedAt || !connectedAt || new Date(connectedAt) <= issuedAt;

  let revoked = 0;
  for (const channel of channels) {
    if (!isOlder(channel.config.connectedAt)) continue;
    await db.channel.update({
      where: { id: channel.id },
      data: {
        configJson: toPrismaJson({
          ...channel.config,
          userAccessToken: undefined,
          pageAccessToken: undefined,
          profileReadWarning: "The access token was revoked by the user.",
        }),
      },
    });
    await recordAuditEvent({
      action: "meta_account_deauthorized",
      resourceType: "channel",
      resourceId: channel.id,
      workspaceId: channel.workspaceId,
    });
    revoked += 1;
  }
  await db.connectedAccount.updateMany({
    where: { id: { in: accounts.filter((account) => isOlder(account.connectedAt)).map((account) => account.id) } },
    data: { encryptedAccessToken: null, encryptedRefreshToken: null },
  });
  return revoked;
}

/** The user asked Meta to have their data deleted. Removing a channel also removes its contacts and messages. */
export async function deleteMetaAccountData(userId: string, confirmationCode: string) {
  const db = getDb();
  const { channels, accounts } = await findConnections(userId);
  await db.$transaction([
    db.channel.deleteMany({ where: { id: { in: channels.map((channel) => channel.id) } } }),
    db.connectedAccount.deleteMany({ where: { id: { in: accounts.map((account) => account.id) } } }),
  ]);
  await recordAuditEvent({
    action: "meta_data_deletion_completed",
    resourceType: "channel",
    resourceId: confirmationCode,
    workspaceId: channels[0]?.workspaceId ?? accounts[0]?.workspaceId ?? null,
    metadata: { channels: channels.length, connectedAccounts: accounts.length },
  });
  return channels.length;
}
