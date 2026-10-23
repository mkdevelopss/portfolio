import { existsSync } from "node:fs";
import path from "node:path";
import { profile } from "@/data/profile";

/**
 * Returns the resume URL only when the file really exists in /public,
 * so the site never links to a missing PDF.
 */
export function resolveResume(): string | undefined {
  const configured = profile.links.resume;
  if (!configured) return undefined;

  const publicDir = path.join(process.cwd(), "public");
  const relative = configured.replace(/^\/+/, "");
  const absolute = path.join(publicDir, relative);

  if (!absolute.startsWith(publicDir + path.sep)) return undefined;
  return existsSync(absolute) ? `/${relative}` : undefined;
}
