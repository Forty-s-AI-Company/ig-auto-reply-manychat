import { AdminShell } from "@/components/AdminShell";
import { InboxHeaderSearch } from "@/components/InboxHeaderSearch";
import { InboxClient } from "@/components/InboxClient";
import { getSelectedInstagramChannelId } from "@/lib/account-scope";
import { requireUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { ensureInboxDefaultTags, getConversationList, getInboxReferenceData } from "@/lib/inbox-data";
import { getCurrentReleaseChannel } from "@/lib/release-mode";
import { getCurrentWorkspaceId } from "@/lib/workspaces";

export default async function InboxPage() {
  const user = await requireUser();
  const workspaceId = await getCurrentWorkspaceId();
  const selectedChannelId = await getSelectedInstagramChannelId();
  const releaseChannel = await getCurrentReleaseChannel();

  await ensureInboxDefaultTags(workspaceId);

  const [conversations, referenceData, connectedInstagramChannels] = await Promise.all([
    getConversationList({ workspaceId, selectedChannelId }),
    getInboxReferenceData(workspaceId),
    getDb().channel.count({ where: { workspaceId, type: "instagram", enabled: true } }),
  ]);
  const { tags, teamMembers, contactFields } = referenceData;
  const uniqueTags = Array.from(new Map(tags.map((tag) => [tag.id, tag])).values());

  return (
    <AdminShell title="收件匣" headerCenter={<InboxHeaderSearch />}>
      <InboxClient
        initialConversations={JSON.parse(JSON.stringify(conversations.map((conversation) => ({
          ...conversation,
          messages: [...conversation.messages].reverse(),
        }))))}
        tags={JSON.parse(JSON.stringify(uniqueTags))}
        teamMembers={JSON.parse(JSON.stringify(teamMembers.map((member) => member.user)))}
        contactFields={JSON.parse(JSON.stringify(contactFields))}
        currentUserId={user.id}
        allowSequenceSubscription={releaseChannel === "full"}
        hasConnectedInstagram={connectedInstagramChannels > 0}
      />
    </AdminShell>
  );
}
