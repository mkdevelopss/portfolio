"use client";

import { useRef, useState, type FormEvent } from "react";
import { isEmail } from "@/lib/utils";

type Field = "name" | "email" | "message";
type Errors = Partial<Record<Field, string>>;
type Status =
  | { kind: "idle" }
  | { kind: "sending" }
  | { kind: "sent"; demo: boolean }
  | { kind: "error"; message: string };

const fields: Field[] = ["name", "email", "message"];

/** Posts to /api/contact, which saves the message and emails it to me. */
export function ContactForm({ email }: { email?: string }) {
  const formRef = useRef<HTMLFormElement>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  function validate(name: string, from: string, message: string): Errors {
    const next: Errors = {};
    if (!name) next.name = "Enter your name.";
    if (!from) next.email = "Enter your email address.";
    else if (!isEmail(from)) next.email = "Enter a valid email address, like name@example.com.";
    if (!message) next.message = "Write a message.";
    else if (message.length < 10) next.message = "Write at least 10 characters.";
    return next;
  }

  function focusFirst(next: Errors) {
    const first = fields.find((f) => next[f]);
    const el = first ? formRef.current?.elements.namedItem(first) : null;
    if (el instanceof HTMLElement) el.focus();
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = String(data.get("name") ?? "").trim();
    const from = String(data.get("email") ?? "").trim();
    const message = String(data.get("message") ?? "").trim();
    const website = String(data.get("website") ?? "");

    const next = validate(name, from, message);
    setErrors(next);
    if (Object.keys(next).length > 0) {
      focusFirst(next);
      return;
    }

    setStatus({ kind: "sending" });
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email: from, message, website }),
      });
      const result = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        demo?: boolean;
        fieldErrors?: Errors;
      };
      if (!response.ok || !result.ok) {
        if (result.fieldErrors) {
          setErrors(result.fieldErrors);
          focusFirst(result.fieldErrors);
        }
        throw new Error(result.error || "Your message was not sent.");
      }
      formRef.current?.reset();
      setStatus({ kind: "sent", demo: Boolean(result.demo) });
    } catch (e) {
      const reason = e instanceof Error ? e.message : "Your message was not sent.";
      setStatus({
        kind: "error",
        message: email ? `${reason} You can also email ${email}.` : reason,
      });
    }
  }

  const errorCount = Object.keys(errors).length;

  return (
    <form ref={formRef} className="form" onSubmit={onSubmit} noValidate>
      {errorCount > 0 ? (
        <div role="alert" className="form-status" data-kind="error">
          Please fix {errorCount === 1 ? "this field" : "these fields"} before sending.
        </div>
      ) : null}

      <div className="field">
        <label htmlFor="contact-name">Name</label>
        <input
          id="contact-name"
          name="name"
          type="text"
          autoComplete="name"
          maxLength={100}
          required
          aria-invalid={errors.name ? true : undefined}
          aria-describedby={errors.name ? "contact-name-error" : undefined}
        />
        {errors.name ? (
          <p id="contact-name-error" className="field-error">
            {errors.name}
          </p>
        ) : null}
      </div>

      <div className="field">
        <label htmlFor="contact-email">Your email</label>
        <input
          id="contact-email"
          name="email"
          type="email"
          autoComplete="email"
          maxLength={200}
          required
          aria-invalid={errors.email ? true : undefined}
          aria-describedby={errors.email ? "contact-email-error" : undefined}
        />
        {errors.email ? (
          <p id="contact-email-error" className="field-error">
            {errors.email}
          </p>
        ) : null}
      </div>

      <div className="field">
        <label htmlFor="contact-message">Message</label>
        <textarea
          id="contact-message"
          name="message"
          maxLength={4000}
          required
          aria-invalid={errors.message ? true : undefined}
          aria-describedby={errors.message ? "contact-message-error" : undefined}
        />
        {errors.message ? (
          <p id="contact-message-error" className="field-error">
            {errors.message}
          </p>
        ) : null}
      </div>

      <div className="hp" aria-hidden="true">
        <label htmlFor="contact-website">Leave this field empty</label>
        <input id="contact-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <button type="submit" className="btn btn-primary" disabled={status.kind === "sending"}>
        {status.kind === "sending" ? "Sending..." : "Send message"}
      </button>

      <div aria-live="polite">
        {status.kind === "sent" ? (
          <p className="form-status">
            {status.demo
              ? "Received by this preview. On the live site, messages are saved and emailed to me."
              : "Message sent. I will reply by email."}
          </p>
        ) : null}
        {status.kind === "error" ? (
          <p className="form-status" data-kind="error">
            {status.message}
          </p>
        ) : null}
      </div>
    </form>
  );
}
