import "server-only";
import { createHash } from "node:crypto";
import { env } from "@/lib/env";

/** A one-way hash of the visitor's IP, so rate limits work without storing IPs. */
export function clientKey(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const ip = forwarded || headers.get("x-real-ip") || "unknown";
  return createHash("sha256")
    .update(`${ip}:${env.sessionSecret || "portfolio"}`)
    .digest("hex")
    .slice(0, 32);
}

/** Rejects cross-site POSTs. Browsers always send Origin on these requests. */
export function isSameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

/** Reads a JSON body with a size cap. */
export async function readJson(request: Request, maxBytes: number): Promise<unknown> {
  const declared = Number(request.headers.get("content-length") ?? "0");
  if (declared > maxBytes) throw new Error("too-large");
  const text = await request.text();
  if (text.length > maxBytes) throw new Error("too-large");
  return JSON.parse(text);
}
