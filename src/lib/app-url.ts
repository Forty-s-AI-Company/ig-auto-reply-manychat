export function getAppUrl(request: Request) {
  const requestOrigin = new URL(request.url).origin;
  const hostname = new URL(requestOrigin).hostname;
  // Reverse proxies may present an internal localhost URL to a production server.
  // Use the configured public origin instead of sending OAuth responses to localhost.
  if (process.env.NODE_ENV === "production" && process.env.APP_URL?.trim()) {
    return process.env.APP_URL.trim().replace(/\/$/, "");
  }
  if (hostname === "localhost" || hostname === "127.0.0.1" || hostname === "::1") {
    return requestOrigin;
  }
  if (!process.env.APP_URL && process.env.NODE_ENV === "production") {
    throw new Error("APP_URL must be configured outside localhost.");
  }
  return (process.env.APP_URL || requestOrigin).replace(/\/$/, "");
}
