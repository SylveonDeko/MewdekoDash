import type { RequestEvent } from "@sveltejs/kit";
import { env } from "$env/dynamic/private";
import { logger } from "$lib/logger";
import type { DiscordUser } from "$lib/types/discord";

const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]"]);
const LOCAL_PEERS = new Set(["127.0.0.1", "::1", "::ffff:127.0.0.1"]);

let cached: DiscordUser | null = null;

function isLocalPeer(event: RequestEvent): boolean {
  try {
    return LOCAL_PEERS.has(event.getClientAddress());
  } catch {
    return false;
  }
}

/**
 * Whether this request runs in demo mode, which signs every visitor in as the demo account.
 *
 * Demo mode needs `DEMO_MODE=true` and `DEMO_USER_ID`, and only ever applies to a request that
 * comes from this machine and is addressed to a local host name, so a stray variable on a public
 * deployment signs nobody in.
 *
 * @param event The incoming request.
 * @returns True when the request should be treated as the demo account.
 */
export function isDemoRequest(event: RequestEvent): boolean {
  if (env.DEMO_MODE !== "true" || !env.DEMO_USER_ID) return false;
  if (event.request.headers.has("x-forwarded-for") || event.request.headers.has("x-forwarded-host")) return false;
  return LOCAL_HOSTS.has(event.url.hostname) && isLocalPeer(event);
}

/**
 * Builds the demo account's user object.
 *
 * @returns The user every demo request is signed in as.
 */
export function demoUser(): DiscordUser {
  if (cached) return cached;
  const name = env.DEMO_USERNAME ?? "Demo";
  cached = {
    id: env.DEMO_USER_ID,
    username: name,
    display_name: name,
    discriminator: "0",
    avatar: "",
    email: "",
    verified: true,
    flags: 0,
    premium_type: 0,
    public_flags: 0,
    mfa_enabled: false,
    locale: "en-US",
    accent_color: "",
    banner_color: "",
    banner: "",
    avatar_decoration: ""
  } as unknown as DiscordUser;
  logger.warn(`Demo mode is on, local requests are signed in as ${env.DEMO_USER_ID}`);
  return cached;
}
