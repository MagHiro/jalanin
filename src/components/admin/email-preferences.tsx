"use client";

import { useState } from "react";
import { Bell } from "lucide-react";
import { notificationGroups, notificationKeys, type Preferences } from "@/lib/email/notification-types";
import "./email-preferences.css";

export default function EmailPreferences({ initial, save }: {
  initial: Preferences;
  save: (input: Preferences) => Promise<Preferences | null>;
}) {
  const [saved, setSaved] = useState(initial);
  const [disabled, setDisabled] = useState(initial.disabled);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const dirty = notificationKeys.some(key => disabled.includes(key) !== saved.disabled.includes(key));
  const warnings = [
    disabled.includes('verify-email') && 'New students cannot verify their accounts by email.',
    disabled.includes('password-reset') && 'Users cannot receive password reset links.',
  ].filter(Boolean).join(' ');

  function change(next: string[]) {
    setDisabled(next);
    setNotice('');
    setError('');
  }

  async function submit() {
    const affectsAccess = ['verify-email', 'password-reset'].some(key => disabled.includes(key) && !saved.disabled.includes(key));
    if (affectsAccess && !window.confirm(`${warnings}\n\nSave these changes?`)) return;
    setBusy(true);
    setError('');
    try {
      const result = await save({ disabled, revision: saved.revision });
      if (!result) return setError('Another administrator changed these settings. Reload before editing.');
      setSaved(result);
      setNotice('Email preferences saved.');
    } catch {
      setError('Could not confirm your changes. Reload to check the settings or try again.');
    } finally {
      setBusy(false);
    }
  }

  return <section className="surface-card email-prefs" aria-labelledby="email-prefs-title">
    <h2 id="email-prefs-title"><Bell size={22} aria-hidden />Email notifications</h2>
    <p>Choose which emails to send. Dashboard notifications stay the same.</p>
    <div className="email-prefs-actions">
      <strong>{notificationKeys.length - disabled.length} of {notificationKeys.length} on</strong>
      <button type="button" disabled={busy || !disabled.length} onClick={() => change([])}>Turn all on</button>
      <button type="button" disabled={busy || disabled.length === notificationKeys.length} onClick={() => change(notificationKeys)}>Turn all off</button>
    </div>
    {notificationGroups.map(group => <fieldset key={group.title} disabled={busy}>
      <legend>{group.title}</legend>
      {group.items.map(({ key, label }) => {
        const on = !disabled.includes(key);
        return <label key={key}>
          <span>{label}</span><span aria-hidden="true">{on ? 'On' : 'Off'}</span>
          <input type="checkbox" role="switch" checked={on} onChange={() => change(on ? [...disabled, key] : disabled.filter(k => k !== key))} />
        </label>;
      })}
    </fieldset>)}
    {warnings && <p role="alert">{warnings}</p>}
    <p className="email-prefs-note">Switching off an email cancels pending messages. Emails already being sent may still arrive. Switching it back on only affects new events.</p>
    <div className="email-prefs-footer">
      <button className="btn btn-primary" type="button" disabled={busy || !dirty} onClick={submit}>{busy ? 'Saving…' : 'Save email preferences'}</button>
      <button className="btn btn-outline" type="button" disabled={busy || !dirty} onClick={() => change(saved.disabled)}>Discard changes</button>
    </div>
    <span role="status">{notice || (dirty && !busy ? 'Unsaved changes' : '')}</span>
    {error && <p role="alert">{error}</p>}
  </section>;
}
