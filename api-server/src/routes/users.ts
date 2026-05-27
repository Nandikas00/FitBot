import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, usersTable } from "@workspace/db";
import { UpsertUserProfileBody } from "@workspace/api-zod";


const router: IRouter = Router();

router.get("/users/profile", async (req, res): Promise<void> => {
  const email = req.query.email as string;
  if (!email) {
    const users = await db.select().from(usersTable).limit(1);
    if (!users[0]) {
      res.status(404).json({ error: "No profile found" });
      return;
    }
    res.json(users[0]);
    return;
  }

  const [user] = await db.select().from(usersTable).where(eq(usersTable.email, email));
  if (!user) {
    res.status(404).json({ error: "User not found" });
    return;
  }
  res.json(user);
});

router.post("/users/profile", async (req, res): Promise<void> => {
  const parsed = UpsertUserProfileBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { email, ...rest } = parsed.data;

  const existing = await db.select().from(usersTable).where(eq(usersTable.email, email));

  if (existing[0]) {
    const [updated] = await db
      .update(usersTable)
      .set({ ...rest, email, updatedAt: new Date() })
      .where(eq(usersTable.email, email))
      .returning();
    res.json(updated);
    return;
  }

  const [created] = await db
    .insert(usersTable)
    .values({ ...parsed.data })
    .returning();
  res.json(created);
});

export default router;
