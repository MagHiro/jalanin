import { eq } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { smtpSettings } from "@/lib/db/schema";
import { seal, unseal, type SmtpSettings } from "./admin-smtp";

export async function loadSmtpSettings() {
  const [row] = await db.select().from(smtpSettings).where(eq(smtpSettings.id, 1));
  return row ? unseal<SmtpSettings>(row.encryptedSettings, "settings") : null;
}

export async function saveSmtpSettings(settings: SmtpSettings) {
  const encryptedSettings = seal(settings, "settings");
  await db.insert(smtpSettings).values({ id: 1, encryptedSettings }).onConflictDoUpdate({
    target: smtpSettings.id, set: { encryptedSettings },
  });
}
