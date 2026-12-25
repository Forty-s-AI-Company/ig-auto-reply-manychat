const ALLOWED_HOSTS = ["cdninstagram.com", "fbcdn.net", "fbsbx.com"];
const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif", "image/avif", "image/heic"];
const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
const MAX_REDIRECTS = 3;

function isMetaImageHost(url: URL) {
  return url.protocol === "https:" && ALLOWED_HOSTS.some((host) => url.hostname === host || url.hostname.endsWith(`.${host}`));
}

/**
 * Meta's CDN refuses to be embedded by other sites, so images go through our server. Only Meta's
 * own hosts are allowed, on every redirect too: the address comes from outside.
 */
export async function proxyInstagramImage(source: string | null | undefined) {
  // 204 rather than 404: "no picture" is normal and should not fill the browser console with errors.
  const missing = () => new Response(null, { status: 204, headers: { "cache-control": "private, max-age=300" } });
  try {
    let url = new URL(source || "");
    for (let hop = 0; hop <= MAX_REDIRECTS; hop += 1) {
      if (!isMetaImageHost(url)) return missing();
      const response = await fetch(url, { redirect: "manual", cache: "no-store", signal: AbortSignal.timeout(8_000) });
      const location = response.headers.get("location");
      if (response.status >= 300 && response.status < 400 && location) {
        url = new URL(location, url);
        continue;
      }
      const type = response.headers.get("content-type")?.split(";")[0].trim().toLowerCase() || "";
      if (!response.ok || !IMAGE_TYPES.includes(type) || Number(response.headers.get("content-length") || 0) > MAX_IMAGE_BYTES) return missing();
      const body = await response.arrayBuffer();
      if (body.byteLength > MAX_IMAGE_BYTES) return missing();
      return new Response(body, {
        headers: { "content-type": type, "cache-control": "private, max-age=3600", "x-content-type-options": "nosniff" },
      });
    }
  } catch {
    // Expired links, timeouts and malformed addresses all mean the same: nothing to show.
  }
  return missing();
}
