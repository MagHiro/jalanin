import SmtpSettingsPanel from "@/components/admin/smtp-settings";

export default function AdminConfigurationPage() {
  return (
    <div className="form-section">
      <h1>Admin configuration</h1>
      <SmtpSettingsPanel />
    </div>
  );
}
