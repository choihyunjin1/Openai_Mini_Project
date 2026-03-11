"use client";

import { useState } from "react";

export function AccountActions({ id }: { id: string }) {
  const [message, setMessage] = useState<string | null>(null);
  const [pending, setPending] = useState<"validate" | "sync" | null>(null);

  async function trigger(action: "validate" | "sync") {
    setPending(action);
    setMessage(null);

    const response = await fetch(`/api/mail-accounts/${id}/${action}`, {
      method: "POST"
    });

    const result = await response.json();
    setPending(null);
    setMessage(response.ok ? result.status : result.error);

    if (response.ok) {
      window.location.reload();
    }
  }

  return (
    <div className="stack compact">
      <div className="button-row">
        <button className="button" disabled={pending !== null} onClick={() => void trigger("validate")} type="button">
          {pending === "validate" ? "Checking..." : "Validate"}
        </button>
        <button className="button button-primary" disabled={pending !== null} onClick={() => void trigger("sync")} type="button">
          {pending === "sync" ? "Queued..." : "Queue sync"}
        </button>
      </div>
      {message ? <span className="table-sub">{message}</span> : null}
    </div>
  );
}
