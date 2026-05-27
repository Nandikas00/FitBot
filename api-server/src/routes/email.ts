import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, emailSubscriptionsTable, usersTable } from "@workspace/db";
import { SubscribeToEmailsBody, UnsubscribeFromEmailsBody } from "@workspace/api-zod";

const router: IRouter = Router();

router.post("/email/subscribe", async (req, res): Promise<void> => {
  const parsed = SubscribeToEmailsBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { email } = parsed.data;

  const existing = await db
    .select()
    .from(emailSubscriptionsTable)
    .where(eq(emailSubscriptionsTable.email, email));

  if (existing[0]) {
    await db
      .update(emailSubscriptionsTable)
      .set({ subscribed: true, unsubscribedAt: null })
      .where(eq(emailSubscriptionsTable.email, email));
  } else {
    await db.insert(emailSubscriptionsTable).values({ email, subscribed: true });
  }

  await db
    .update(usersTable)
    .set({ emailSubscribed: true, updatedAt: new Date() })
    .where(eq(usersTable.email, email));

  res.json({ success: true, message: "Successfully subscribed to daily fitness plans!" });
});

router.post("/email/unsubscribe", async (req, res): Promise<void> => {
  const parsed = UnsubscribeFromEmailsBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { email } = parsed.data;

  await db
    .update(emailSubscriptionsTable)
    .set({ subscribed: false, unsubscribedAt: new Date() })
    .where(eq(emailSubscriptionsTable.email, email));

  await db
    .update(usersTable)
    .set({ emailSubscribed: false, updatedAt: new Date() })
    .where(eq(usersTable.email, email));

  res.json({ success: true, message: "Successfully unsubscribed from daily fitness plans." });
});

export default router;
