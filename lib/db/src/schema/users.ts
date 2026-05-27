import { pgTable, serial, text, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const usersTable = pgTable("users", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  age: integer("age"),
  fitnessGoal: text("fitness_goal").notNull().default("general_fitness"),
  fitnessLevel: text("fitness_level").notNull().default("beginner"),
  workoutDaysPerWeek: integer("workout_days_per_week").notNull().default(3),
  preferredWorkoutDuration: integer("preferred_workout_duration").notNull().default(30),
  emailSubscribed: boolean("email_subscribed").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertUserSchema = createInsertSchema(usersTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof usersTable.$inferSelect;
