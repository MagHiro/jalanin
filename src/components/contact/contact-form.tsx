"use client";

import { useId, useState } from "react";
import Script from "next/script";
import Link from "next/link";
import { contactAudiences } from "@/lib/validation/schemas";

export function ContactForm({ replyDays }: { replyDays?: string }) {
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState<string | null>(null);
  const [consent, setConsent] = useState(false);
  const consentId = useId();
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? "";

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formElement = e.currentTarget;
    setState("sending");
    setError(null);
    const form = new FormData(formElement);
    // Turnstile widget token: rendered by the widget script when configured.
    const token =
      form.get("cf-turnstile-response") || "";
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name: form.get("name"),
          email: form.get("email"),
          subject: form.get("subject"),
          audience: form.get("audience"),
          internship: form.get("internship"),
          privacyConsent: form.get("privacyConsent") === "yes",
          message: form.get("message"),
          turnstileToken: token || "dev-bypass-missing-widget",
        }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) throw new Error(data.error ?? "Submission failed.");
      formElement.reset();
      setState("sent");
    } catch (err) {
      setState("error");
      setError(err instanceof Error ? err.message : "Submission failed.");
    }
  }

  if (state === "sent") {
    return (
      <div role="status" className="alert alert-success !p-6">
        <p className="font-semibold">Message received.</p>
        <p className="mt-1 text-sm">We’ll reply to the email address you provided.</p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4" aria-label="Contact Jalanin">
      <div className="grid gap-4 md:grid-cols-2">
        <label className="field-label">
          <span>Name *</span>
          <input name="name" required maxLength={120} className="field" autoComplete="name" />
        </label>
        <label className="field-label">
          <span>Email *</span>
          <input name="email" type="email" required maxLength={320} className="field" autoComplete="email" placeholder="you@example.com" />
        </label>
      </div>
      <label className="field-label">
        <span>Subject <span className="font-normal text-muted-foreground">(optional)</span></span>
        <input name="subject" maxLength={200} className="field" />
      </label>
      <div className="grid gap-4 md:grid-cols-2">
        <label className="field-label">
          <span>I am a *</span>
          <select name="audience" defaultValue="" required className="field">
            <option value="" disabled>Select an option</option>
            {contactAudiences.map((audience) => <option key={audience}>{audience}</option>)}
          </select>
        </label>
        <label className="field-label">
          <span>Internship you’re asking about <span className="font-normal text-muted-foreground">(optional)</span></span>
          <input name="internship" maxLength={254} className="field" />
        </label>
      </div>
      <label className="field-label">
        <span>Message *</span>
        <textarea name="message" required maxLength={5000} rows={5} className="field" placeholder="Include the listing link if you have it." />
      </label>
      {siteKey ? (
        <div
          className="cf-turnstile"
          data-sitekey={siteKey}
          data-theme="light"
        />
      ) : null}
      {state === "error" && error && (
        <p role="alert" className="alert alert-error">{error}</p>
      )}
      <div className="flex items-start gap-3 text-sm">
        <input id={consentId} type="checkbox" name="privacyConsent" value="yes" required checked={consent} onChange={(event) => setConsent(event.target.checked)} className="mt-1" />
        <label htmlFor={consentId}>I agree that Jalanin Pte. Ltd. may collect and use my details to reply to my enquiry, as set out in the <Link className="underline" href="/privacy">Privacy Policy</Link>.</label>
      </div>
      <button
        type="submit"
        disabled={state === "sending" || !consent}
        className="btn btn-primary w-full sm:w-auto"
      >
        {state === "sending" ? "Sending…" : "Send message"}
      </button>
      <p className="text-sm text-muted-foreground">{replyDays && <>We aim to reply within {replyDays} working days. </>}You can also email <a className="underline" href="mailto:internships@jalanin.com">internships@jalanin.com</a>.</p>
      {siteKey ? (
        <Script
          src="https://challenges.cloudflare.com/turnstile/v0/api.js"
          strategy="afterInteractive"
        />
      ) : null}
    </form>
  );
}
