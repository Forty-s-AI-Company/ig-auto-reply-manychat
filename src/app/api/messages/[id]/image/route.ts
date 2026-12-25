import { requireApiUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { readInstagramAttachment } from "@/lib/instagram/attachments";
import { proxyInstagramImage } from "@/lib/instagram/image-proxy";
import { getCurrentWorkspaceId } from "@/lib/workspaces";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireApiUser();
  if (auth.response) return auth.response;

  const { id } = await params;
  const message = await getDb().message.findFirst({
    where: { id, channel: { workspaceId: await getCurrentWorkspaceId() } },
    select: { payloadJson: true },
  });
  const attachment = readInstagramAttachment(message?.payloadJson);
  return proxyInstagramImage(attachment?.type === "image" ? attachment.url : null);
}
