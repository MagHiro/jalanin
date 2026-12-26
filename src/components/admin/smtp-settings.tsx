"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Mail } from "lucide-react";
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
  const [feedbackArea, setFeedbackArea] = useState("callback");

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
    setFeedbackArea(action);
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
  const feedback = (area: string) => notice && feedbackArea === area && (
    <p role={notice.error ? "alert" : "status"}>{notice.text}</p>
  );

  return (
    <section className="surface-card smtp-settings" aria-labelledby="smtp-heading">
      <h2 id="smtp-heading"><Mail size={22} aria-hidden />SMTP configuration</h2>
      <p>Connect Google or set up a mail server. We verify new connections before replacing the current one.</p>
      {feedback('callback')}
      {loading ? <p role="status">Loading SMTP configuration…</p> : loadFailed ? <p role="alert">SMTP settings could not be loaded. Reload this page to retry.</p> : (
        <>
          <div className="smtp-connection">
            <strong data-connected={Boolean(settings)}>{settings ? `${settings.mode === "google" ? "Gmail" : "Manual SMTP"} connected` : "No connection saved"}</strong>
            {settings && <><p>{settings.from}</p>
              <button className="btn btn-outline" type="button" disabled={busy} onClick={() => void submit("test")}>Test saved connection</button></>}
            {feedback('test')}
          </div>
          <form className="smtp-settings-section" onSubmit={(event) => {
            event.preventDefault();
            void submit("save-recipient", event.currentTarget);
          }}>
            <h3>Team notifications</h3>
            <p>Send enquiries, registrations and application alerts to this address.</p>
            <label>Default notification recipient <input name="recipient" type="email" required maxLength={254}
              disabled={busy} value={recipient} onChange={(event) => setRecipient(event.target.value)} /></label>
            <button className="btn btn-primary" type="submit" disabled={busy}>Save recipient</button>
            {feedback('save-recipient')}
          </form>
          <div className="smtp-settings-section">
            <h3>Google OAuth</h3>
            <p>Sign in with the Gmail or Google Workspace account that should send email.</p>
            <button className="btn btn-outline" type="button" disabled={busy} onClick={() => void submit("google")}>
              {settings?.mode === "google" ? "Reconnect Google" : googleAttempt ? "Retry Google authorisation" : "Connect Google"}
            </button>
            {feedback('google')}
          </div>
          <form className="smtp-settings-section" onSubmit={submitManual}>
            <h3>Manual SMTP</h3>
            <fieldset disabled={busy}>
              <label>SMTP hostname <input name="host" required maxLength={253} defaultValue={manual?.host} placeholder="smtp.example.com" /></label>
              <label>Port <input name="port" type="number" required min={1} max={65535} defaultValue={manual?.port ?? 587} /></label>
              <label>Encryption <select name="tls" defaultValue={manual?.tls ?? "starttls"}><option value="starttls">STARTTLS</option><option value="implicit">Implicit TLS</option></select></label>
              <label>Sender email <input name="from" type="email" required maxLength={254} defaultValue={manual?.from} /></label>
              <label>Username <input name="user" maxLength={320} autoComplete="off" defaultValue={manual?.user} /></label>
              <label>Password <input name="password" type="password" autoComplete="new-password" maxLength={4096} />
                {manual?.hasPassword && <small>Leave blank to keep the password for the same relay and username.</small>}</label>
            </fieldset>
            <button className="btn btn-primary" type="submit" disabled={busy}>Test and save manual SMTP</button>
            {feedback('save-manual')}
          </form>
        </>
      )}
    </section>
  );
}
