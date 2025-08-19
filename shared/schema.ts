import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, decimal, timestamp, date } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const userProfiles = pgTable("user_profiles", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  age: integer("age").notNull(),
  gender: text("gender").notNull(),
  height: decimal("height", { precision: 5, scale: 2 }).notNull(), // cm
  weight: decimal("weight", { precision: 5, scale: 2 }).notNull(), // kg
  activityLevel: decimal("activity_level", { precision: 3, scale: 2 }).notNull(),
  goal: text("goal").notNull(), // 'loss', 'maintenance', 'gain', 'muscle'
  bmr: decimal("bmr", { precision: 7, scale: 2 }), // calculated BMR
  tdee: decimal("tdee", { precision: 7, scale: 2 }), // calculated TDEE
  dailyCalories: decimal("daily_calories", { precision: 7, scale: 2 }), // goal-adjusted calories
  dailyProtein: decimal("daily_protein", { precision: 5, scale: 2 }), // grams
  dailyCarbs: decimal("daily_carbs", { precision: 5, scale: 2 }), // grams
  dailyFats: decimal("daily_fats", { precision: 5, scale: 2 }), // grams
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const nutritionEntries = pgTable("nutrition_entries", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  date: date("date").notNull(),
  calories: decimal("calories", { precision: 7, scale: 2 }).notNull(),
  protein: decimal("protein", { precision: 5, scale: 2 }).notNull(),
  carbs: decimal("carbs", { precision: 5, scale: 2 }).notNull(),
  fats: decimal("fats", { precision: 5, scale: 2 }).notNull(),
  targetMet: text("target_met").notNull(), // 'yes', 'partial', 'no'
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertUserProfileSchema = createInsertSchema(userProfiles).omit({
  id: true,
  userId: true,
  bmr: true,
  tdee: true,
  dailyCalories: true,
  dailyProtein: true,
  dailyCarbs: true,
  dailyFats: true,
  createdAt: true,
  updatedAt: true,
});

export const insertNutritionEntrySchema = createInsertSchema(nutritionEntries).omit({
  id: true,
  userId: true,
  createdAt: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertUserProfile = z.infer<typeof insertUserProfileSchema>;
export type UserProfile = typeof userProfiles.$inferSelect;
export type InsertNutritionEntry = z.infer<typeof insertNutritionEntrySchema>;
export type NutritionEntry = typeof nutritionEntries.$inferSelect;
