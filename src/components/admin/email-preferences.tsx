"use client";

import { useState } from "react";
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

  return <section className="email-prefs" aria-labelledby="email-prefs-title">
    <h2 id="email-prefs-title">Email notifications</h2>
    <p>Choose which emails the internship site sends. Dashboard notifications are unaffected.</p>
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
    <p>Turning an email off cancels pending messages of that type. Emails already sending may still arrive. Turning it back on only applies to new events.</p>
    <div className="email-prefs-actions">
      <button className="email-prefs-save" type="button" disabled={busy || !dirty} onClick={submit}>{busy ? 'Saving…' : 'Save email preferences'}</button>
      <button type="button" disabled={busy || !dirty} onClick={() => change(saved.disabled)}>Discard changes</button>
      <span role="status">{notice || (dirty && !busy ? 'Unsaved changes' : '')}</span>
    </div>
    {error && <p role="alert">{error}</p>}
  </section>;
}
