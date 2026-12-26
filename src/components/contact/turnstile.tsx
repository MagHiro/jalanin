"use client";

import Script from "next/script";
import { useEffect, useRef, useState } from "react";

type VerificationStatus = "checking" | "verified" | "retry";
type TurnstileApi = {
  render: (container: HTMLElement, options: Record<string, unknown>) => string;
  remove: (id: string) => void;
  reset: (id: string) => void;
};

export function Turnstile({ siteKey, onToken }: { siteKey: string; onToken: (token: string) => void }) {
  const container = useRef<HTMLDivElement>(null);
  const widget = useRef<{ api: TurnstileApi; id: string } | null>(null);
  const [ready, setReady] = useState(false);
  const [status, setStatus] = useState<VerificationStatus>("checking");

  useEffect(() => {
    if (status !== "checking") return;
    const timeout = setTimeout(() => setStatus("retry"), 15000);
    return () => clearTimeout(timeout);
  }, [status]);

  useEffect(() => {
    const api = (window as Window & { turnstile?: TurnstileApi }).turnstile;
    if (!ready || !api || !container.current) return;
    let active = true;
    function update(token: string, nextStatus: VerificationStatus) {
      if (!active) return;
      onToken(token);
      setStatus(nextStatus);
    }
    try {
      const id = api.render(container.current, {
        sitekey: siteKey,
        action: "contact_enquiry",
        theme: "light",
        size: container.current.clientWidth < 300 ? "compact" : "flexible",
        "response-field": false,
        callback: (token: string) => update(token, "verified"),
        "expired-callback": () => update("", "retry"),
        "timeout-callback": () => update("", "retry"),
        "unsupported-callback": () => update("", "retry"),
        "error-callback": () => { update("", "retry"); return true; },
      });
      widget.current = { api, id };
      return () => { active = false; widget.current = null; api.remove(id); };
    } catch {
      update("", "retry");
    }
  }, [ready, siteKey, onToken]);

  function retry() {
    const current = widget.current;
    if (!current) { window.location.reload(); return; }
    onToken("");
    setStatus("checking");
    try { current.api.reset(current.id); } catch { setStatus("retry"); }
  }

  return (
    <div className="space-y-2">
      <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
        strategy="afterInteractive" onReady={() => setReady(true)} onError={() => setStatus("retry")} />
      <div ref={container} />
      {status === "checking" && <p role="status" className="text-sm">Checking that you’re human…</p>}
      {status === "verified" && <p role="status" className="text-sm">Verification complete.</p>}
      {status === "retry" && <div>
        <p role="status" className="text-sm">Verification hasn’t completed. Try again or email us directly.</p>
        <button type="button" className="btn btn-outline mt-2" onClick={retry}>Retry verification</button>
      </div>}
      <noscript>Enable JavaScript to verify and send this form, or email us directly.</noscript>
    </div>
  );
}
