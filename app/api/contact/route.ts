import { z } from "zod";
import { env, features } from "@/lib/env";
import { sendContactEmail } from "@/lib/email";
import { clientKey, isSameOrigin, readJson } from "@/lib/request";
import { hitRateLimit, markEmailed, saveMessage, storageMode } from "@/lib/store";

const schema = z.object({
  name: z.string().trim().min(1, "Enter your name.").max(100, "Keep your name under 100 characters."),
  email: z.email("Enter a valid email address, like name@example.com.").max(200),
  message: z
    .string()
    .trim()
    .min(10, "Write at least 10 characters.")
    .max(4000, "Keep the message under 4,000 characters."),
  /** Honeypot: hidden from people, filled in by simple bots. */
  website: z.string().max(0).optional().or(z.literal("")),
});

export async function POST(request: Request) {
  if (!isSameOrigin(request)) {
    return Response.json({ ok: false, error: "Cross-site requests are not allowed." }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await readJson(request, 20_000);
  } catch {
    return Response.json({ ok: false, error: "The request could not be read." }, { status: 400 });
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      if (key === "website") {
        // Pretend success so bots learn nothing.
        return Response.json({ ok: true });
      }
      fieldErrors[key] ??= issue.message;
    }
    return Response.json({ ok: false, error: "Please fix the highlighted fields.", fieldErrors }, { status: 422 });
  }

  if (!features.database && !features.email && !env.demoMode) {
    // Nothing would keep or deliver this message, so say so instead of pretending.
    return Response.json(
      { ok: false, error: "The contact form isn't connected yet. Please email me directly." },
      { status: 503 },
    );
  }

  const key = clientKey(request.headers);
  try {
    const allowed = await hitRateLimit("contact", key, 5, 60 * 60 * 1000);
    if (!allowed) {
      return Response.json(
        { ok: false, error: "Too many messages from this connection. Please try again in an hour, or email me directly." },
        { status: 429 },
      );
    }

    const { name, email, message } = parsed.data;
    const id = await saveMessage({ name, email, message, ipHash: key });

    let emailed = false;
    try {
      emailed = await sendContactEmail({ name, email, message });
      if (emailed) await markEmailed(id);
    } catch (error) {
      // The message is already saved, so the visitor still gets a success reply.
      console.error("Contact email failed", error);
    }

    return Response.json({
      ok: true,
      stored: storageMode(),
      emailed,
      demo: storageMode() === "memory" && !features.email,
    });
  } catch (error) {
    console.error("Contact form failed", error);
    return Response.json(
      { ok: false, error: "Your message was not sent because of a server problem. Please email me directly." },
      { status: 500 },
    );
  }
}
