import { eq } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { notificationRecipient } from "@/lib/db/schema";

export async function loadNotificationRecipient(connection: Pick<typeof db, "select"> = db): Promise<string> {
  const [row] = await connection.select().from(notificationRecipient).where(eq(notificationRecipient.id, 1));
  return row?.email ?? "business@jalanin.com";
}

export async function saveNotificationRecipient(email: string): Promise<void> {
  await db.insert(notificationRecipient).values({ id: 1, email }).onConflictDoUpdate({
    target: notificationRecipient.id, set: { email },
  });
}
