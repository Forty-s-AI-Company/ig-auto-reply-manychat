import { requireApiUser } from "@/lib/auth";
import { getInstagramContactPictureUrl } from "@/lib/instagram/contact-profile";
import { proxyInstagramImage } from "@/lib/instagram/image-proxy";
import { getCurrentWorkspaceId } from "@/lib/workspaces";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireApiUser();
  if (auth.response) return auth.response;

  const { id } = await params;
  return proxyInstagramImage(await getInstagramContactPictureUrl(id, await getCurrentWorkspaceId()));
}
