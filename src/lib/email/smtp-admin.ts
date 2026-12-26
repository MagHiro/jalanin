import { AuthError, requireAdmin } from "@/lib/auth/require";
import { smtpAdminRoutes } from "./smtp-admin-routes";
import { loadSmtpSettings, saveSmtpSettings } from "./smtp-settings-store";
import { loadNotificationRecipient, saveNotificationRecipient } from "./notification-recipient";

export const smtpAdmin = smtpAdminRoutes({
  async admin() {
    try {
      return (await requireAdmin()).id;
    } catch (error) {
      if (error instanceof AuthError) return null;
      throw error;
    }
  },
  load: loadSmtpSettings,
  save: saveSmtpSettings,
  loadRecipient: () => loadNotificationRecipient(),
  saveRecipient: saveNotificationRecipient,
  siteUrl: () => process.env.NEXT_PUBLIC_APP_URL,
  adminPath: "/admin/configuration",
});
