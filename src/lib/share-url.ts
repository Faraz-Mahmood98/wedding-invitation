import { headers } from "next/headers";
import { env } from "@/lib/env";

/**
 * Public origin used for guest share links.
 *
 * Deployment platforms terminate TLS at a proxy and expose the real host and
 * protocol through `x-forwarded-*` headers. Deriving the origin from the
 * incoming admin request keeps copy/WhatsApp links pointing at the deployed
 * site even when `NEXT_PUBLIC_APP_URL` still holds its local default.
 */
export async function getShareBaseUrl(): Promise<string> {
  const requestHeaders = await headers();
  const rawHost =
    firstHeaderValue(requestHeaders.get("x-forwarded-host")) ??
    firstHeaderValue(requestHeaders.get("host")) ??
    "";
  const host = rawHost.trim();

  if (host) {
    const forwardedProto = firstHeaderValue(requestHeaders.get("x-forwarded-proto"));
    const protocol =
      forwardedProto === "http" || forwardedProto === "https"
        ? forwardedProto
        : isLocalHost(host)
          ? "http"
          : "https";
    return `${protocol}://${host}`.replace(/\/$/, "");
  }

  return env.NEXT_PUBLIC_APP_URL.replace(/\/$/, "");
}

function firstHeaderValue(value: string | null): string | undefined {
  const first = value?.split(",")[0]?.trim();
  return first || undefined;
}

function isLocalHost(host: string): boolean {
  const hostname = host.split(":")[0].toLowerCase();
  return hostname === "localhost" || hostname.startsWith("127.") || hostname === "[::1]";
}
