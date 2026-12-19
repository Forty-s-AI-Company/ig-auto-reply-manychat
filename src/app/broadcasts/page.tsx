import { AdminShell } from "@/components/AdminShell";
import { BroadcastsClient } from "@/components/BroadcastsClient";
import { requireUser } from "@/lib/auth";
import { getWorkspaceEntitlement } from "@/lib/billing/entitlements";
import { getBroadcastsPageData } from "@/lib/inbox-data";
import { getCurrentWorkspaceId } from "@/lib/workspaces";

export default async function BroadcastsPage() {
  await requireUser();
  const workspaceId = await getCurrentWorkspaceId();
  const [{ broadcasts, tags, segments }, entitlement] = await Promise.all([
    getBroadcastsPageData(workspaceId),
    getWorkspaceEntitlement(workspaceId),
  ]);
  const broadcastLimit = entitlement.limits.broadcasts;

  return (
    <AdminShell title="廣播活動">
      <BroadcastsClient
        initialBroadcasts={JSON.parse(JSON.stringify(broadcasts))}
        tags={JSON.parse(JSON.stringify(tags))}
        segments={JSON.parse(JSON.stringify(segments))}
        quota={{
          planName: entitlement.planName,
          limit: typeof broadcastLimit === "number" ? broadcastLimit : null,
          used: entitlement.usage.broadcasts,
        }}
      />
    </AdminShell>
  );
}
