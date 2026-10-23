"use client";

import { useActionState, type ReactNode } from "react";
import type { SaveState } from "@/app/admin/actions";

interface SaveFormProps {
  action: (prev: SaveState, formData: FormData) => Promise<SaveState>;
  submitLabel: string;
  children: ReactNode;
}

/** A form with a pending state and a status line after saving. */
export function SaveForm({ action, submitLabel, children }: SaveFormProps) {
  const [state, formAction, pending] = useActionState<SaveState, FormData>(action, {});

  return (
    <form action={formAction} className="admin-form">
      {children}
      <div className="admin-save">
        <button type="submit" className="btn btn-primary" disabled={pending}>
          {pending ? "Saving..." : submitLabel}
        </button>
        <span role="status" className="admin-status">
          {state.saved ?? state.error ?? ""}
        </span>
      </div>
    </form>
  );
}
