const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]"]);

/** Other websites can POST here from a visitor's browser. Only this app's own page may start a run. */
export function isSameOrigin(req: Request) {
  const origin = req.headers.get("origin");
  if (!origin) return false; // Browsers always send Origin on POST, so this is not the app.
  try {
    return new URL(origin).host === req.headers.get("host");
  } catch {
    return false; // Includes the opaque "null" origin.
  }
}

/**
 * Live runs spend the owner's API key and there is no login, so they only work
 * on localhost. Set ALLOW_PUBLIC_LIVE=1 to open them up on a deployed copy.
 */
export function isLiveAllowed(req: Request) {
  if (!process.env.ANTHROPIC_API_KEY && !process.env.ANTHROPIC_AUTH_TOKEN) return false;
  if (process.env.ALLOW_PUBLIC_LIVE === "1") return true;
  try {
    return LOCAL_HOSTS.has(new URL(`http://${req.headers.get("host")}`).hostname);
  } catch {
    return false;
  }
}
