import "server-only";
import nodemailer from "nodemailer";
import { profile } from "@/data/profile";
import { env, features } from "@/lib/env";

/** Sends a contact message to your Gmail through Gmail SMTP with an app password. */
export async function sendContactEmail(input: {
  name: string;
  email: string;
  message: string;
}): Promise<boolean> {
  if (!features.email) return false;
  const transport = nodemailer.createTransport({
    service: "gmail",
    auth: { user: env.gmailUser, pass: env.gmailAppPassword },
    connectionTimeout: 8000,
    greetingTimeout: 8000,
    socketTimeout: 10000,
  });
  const to = env.contactTo || profile.links.email || env.gmailUser;
  await transport.sendMail({
    from: { name: "Portfolio contact form", address: env.gmailUser },
    to,
    replyTo: { name: input.name, address: input.email },
    subject: `Portfolio message from ${input.name}`,
    text: `${input.message}\n\nFrom: ${input.name} <${input.email}>\nSent from your portfolio contact form. Reply to this email to answer them.`,
  });
  return true;
}
