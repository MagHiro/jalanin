"use client";

import { useEffect, useState, type FormEvent } from "react";
import type { publicSettings } from "../../lib/email/admin-smtp";
import "./smtp-settings.css";

type Settings = ReturnType<typeof publicSettings>;
type Result = { settings?: Settings; message?: string; authorise?: string; recipient?: string };
const endpoint = "/api/admin/smtp-settings";

const googleResults: Record<string, { text: string; error: boolean }> = {
  connected: { text: "Google authorisation succeeded. Gmail SMTP is connected and verified.", error: false },
  failed: { text: "Google authorisation failed or was cancelled. Retry to connect Gmail.", error: true },
  "smtp-failed": { text: "Google authorisation succeeded, but the Gmail SMTP connection failed. Retry to connect Gmail.", error: true },
  "save-failed": { text: "Google authorisation and SMTP verification succeeded, but the connection could not be saved. Retry after checking the server configuration.", error: true },
};

export default function SmtpSettingsPanel() {
  const [settings, setSettings] = useState<Settings>(null);
  const [recipient, setRecipient] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ text: string; error: boolean }>();
  const [googleAttempt, setGoogleAttempt] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    const url = new URL(window.location.href);
    const status = url.searchParams.get("googleSmtp");
    if (status && Object.hasOwn(googleResults, status)) {
      setNotice(googleResults[status]);
      setGoogleAttempt(true);
      url.searchParams.delete("googleSmtp");
      window.history.replaceState(window.history.state, "", url);
    }
    async function load() {
      try {
        const response = await fetch(endpoint, { cache: "no-store", signal: controller.signal });
        if (!response.ok) throw new Error();
        const data: Result = await response.json();
        setSettings(data.settings ?? null);
        setRecipient(data.recipient ?? "");
      } catch {
        if (!controller.signal.aborted) setLoadFailed(true);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    void load();
    return () => controller.abort();
  }, []);

  async function submit(action: "google" | "test" | "save-manual" | "save-recipient", form?: HTMLFormElement) {
    const fields = form ? new FormData(form) : [];
    setBusy(true);
    setNotice(action === "google" ? {
      text: googleAttempt || settings?.mode === "google" ? "Retrying Google authorisation…" : "Starting Google authorisation…", error: false,
    } : { text: action === "save-recipient" ? "Saving notification recipient…" : "Testing the SMTP connection…", error: false });
    if (action === "google") setGoogleAttempt(true);
    let redirecting = false;
    try {
      const response = await fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...Object.fromEntries(fields), action }),
      });
      const result: Result = await response.json();
      if (response.ok && result.authorise) {
        window.location.assign(result.authorise);
        redirecting = true;
        return;
      }
      if (response.ok && result.settings) setSettings(result.settings);
      if (response.ok && result.recipient) setRecipient(result.recipient);
      setNotice({ text: result.message || "The SMTP request could not be completed.", error: !response.ok });
      const password = form?.elements.namedItem("password");
      if (response.ok && password instanceof HTMLInputElement) password.value = "";
    } catch {
      setNotice({ text: "The SMTP request could not be completed. Please retry.", error: true });
    } finally {
      if (!redirecting) setBusy(false);
    }
  }

  function submitManual(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void submit("save-manual", event.currentTarget);
  }

  const manual = settings?.mode === "manual" ? settings : undefined;

  return (
    <section className="smtp-settings" aria-labelledby="smtp-heading">
      <h2 id="smtp-heading">SMTP configuration</h2>
      <p>Connect Gmail with Google OAuth, or enter the details for your SMTP relay. A new connection replaces the current one only after verification.</p>
      {loading ? <p role="status">Loading SMTP configuration…</p> : loadFailed ? <p role="alert">SMTP settings could not be loaded. Reload this page to retry.</p> : (
        <>
          <p><strong>Connection:</strong> {settings ? `${settings.mode === "google" ? "Gmail" : "Manual SMTP"} connected as ${settings.from}` : "No connection saved in the admin panel."}</p>
          {notice && <p role={notice.error ? "alert" : "status"}>{notice.text}</p>}
          <form className="smtp-settings-section" onSubmit={(event) => {
            event.preventDefault();
            void submit("save-recipient", event.currentTarget);
          }}>
            <h3>Form notifications</h3>
            <p>Receives contact enquiries, registration alerts, and internship application updates for the team.</p>
            <label>Default notification recipient <input name="recipient" type="email" required maxLength={254}
              disabled={busy} value={recipient} onChange={(event) => setRecipient(event.target.value)} /></label>
            <button type="submit" disabled={busy}>Save recipient</button>
          </form>
          {settings && <button type="button" disabled={busy} onClick={() => void submit("test")}>Test saved connection</button>}
          <div className="smtp-settings-section">
            <h3>Google OAuth</h3>
            <p>Sign in with the Gmail or Google Workspace account that should send email.</p>
            <button type="button" disabled={busy} onClick={() => void submit("google")}>
              {settings?.mode === "google" ? "Reconnect Google" : googleAttempt ? "Retry Google authorisation" : "Connect Google"}
            </button>
          </div>
          <form className="smtp-settings-section" onSubmit={submitManual}>
            <h3>Manual SMTP</h3>
            <fieldset disabled={busy}>
              <label>SMTP hostname <input name="host" required maxLength={253} defaultValue={manual?.host} placeholder="smtp.example.com" /></label>
              <label>Port <input name="port" type="number" required min={1} max={65535} defaultValue={manual?.port ?? 587} /></label>
              <label>Encryption <select name="tls" defaultValue={manual?.tls ?? "starttls"}><option value="starttls">STARTTLS</option><option value="implicit">Implicit TLS</option></select></label>
              <label>Sender email <input name="from" type="email" required maxLength={254} defaultValue={manual?.from} /></label>
              <label>Username <input name="user" maxLength={320} autoComplete="off" defaultValue={manual?.user} /></label>
              <label>Password <input name="password" type="password" autoComplete="new-password" maxLength={4096}
                placeholder={manual?.hasPassword ? "Leave blank to keep it for the same relay and username" : undefined} /></label>
            </fieldset>
            <button type="submit" disabled={busy}>Test and save manual SMTP</button>
          </form>
        </>
      )}
    </section>
  );
}
