"use client";

import { useState } from "react";

// Copies the brand's own link, so a brief can be sent to a colleague as it is.
export function ShareLink({ path }: { path: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  async function copy() {
    try {
      await navigator.clipboard.writeText(new URL(path, window.location.origin).href);
      setState("copied");
    } catch {
      setState("failed");
    }
    setTimeout(() => setState("idle"), 2_500);
  }
  return (
    <button type="button" onClick={copy} className="text-amber-300 underline" aria-live="polite">
      {state === "copied" ? "Link copied" : state === "failed" ? "Copy failed: use the address bar" : "Copy link to this brief"}
    </button>
  );
}
