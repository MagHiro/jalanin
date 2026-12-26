import { and, eq, inArray, sql } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/lib/db/client";
import { emailPreferences, notificationOutbox as mail } from "@/lib/db/schema";
import { audit } from "@/lib/utils";
import { notificationKeys } from "./notification-types";

export const preferenceSchema = z.object({
  revision: z.number().int().nonnegative(),
  disabled: z.array(z.string().refine(key => notificationKeys.includes(key)))
    .max(notificationKeys.length).refine(keys => new Set(keys).size === keys.length),
}).strict();

export async function loadPreferences(connection: Pick<typeof db, 'select'> = db) {
  // Hold a shared lock through enqueue so a concurrent disable also catches that row.
  const [row] = await connection.select({ disabled: emailPreferences.disabled, revision: emailPreferences.revision })
    .from(emailPreferences).where(eq(emailPreferences.id, 1)).for('share');
  if (!row) throw new Error('Missing email preferences');
  return row;
}

export async function updatePreferences(actorUserId: string, input: unknown) {
  const { revision, disabled } = preferenceSchema.parse(input);
  return db.transaction(async tx => {
    const [saved] = await tx.update(emailPreferences).set({ disabled, revision: revision + 1 })
      .where(and(eq(emailPreferences.id, 1), eq(emailPreferences.revision, revision)))
      .returning({ revision: emailPreferences.revision, disabled: emailPreferences.disabled });
    if (!saved) return null;
    if (disabled.length) {
      // Match notificationKey, including the individual status variants. A cancelled
      // retry must never be replayed when the switch is turned back on.
      const key = sql<string>`case when ${mail.templateKey} = 'status-change'
        then 'status-change:' || (${mail.payload}->>'status') else ${mail.templateKey} end`;
      await tx.update(mail).set({ status: 'suppressed', payload: {}, error: null })
        .where(and(eq(mail.status, 'queued'), inArray(key, disabled)));
    }
    await audit({ actorUserId, entityType: 'email_preferences', entityId: '1', action: 'update', changes: saved }, tx);
    return saved;
  });
}
