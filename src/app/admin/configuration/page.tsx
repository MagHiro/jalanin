import SmtpSettingsPanel from "@/components/admin/smtp-settings";
import EmailPreferences from "@/components/admin/email-preferences";
import { requireAdmin } from "@/lib/auth/require";
import { loadPreferences, updatePreferences } from "@/lib/email/preferences";
import { revalidatePath } from "next/cache";
import { PageHeader } from "@/components/ui/page-header";
import "./configuration.css";

export default async function AdminConfigurationPage() {
  await requireAdmin();
  const preferences = await loadPreferences();

  async function savePreferences(input: unknown) {
    "use server";
    const admin = await requireAdmin();
    const saved = await updatePreferences(admin.id, input);
    if (saved) revalidatePath('/admin/configuration');
    return saved;
  }

  return (
    <div className="admin-config">
      <PageHeader title="Admin configuration" description="Manage internship emails, team recipients and sending accounts." />
      <div className="config-panels">
        <EmailPreferences initial={preferences} save={savePreferences} />
        <SmtpSettingsPanel />
      </div>
    </div>
  );
}
