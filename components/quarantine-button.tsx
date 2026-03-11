"use client";

import { useState } from "react";

export function QuarantineButton({ messageId }: { messageId: string }) {
  const [pending, setPending] = useState(false);

  return (
    <button
      className="button button-primary"
      disabled={pending}
      onClick={async () => {
        setPending(true);
        await fetch(`/api/messages/${messageId}/quarantine`, { method: "POST" });
        window.location.reload();
      }}
      type="button"
    >
      {pending ? "Quarantining..." : "Quarantine message"}
    </button>
  );
}
