import { users, userProfiles, nutritionEntries, type User, type InsertUser, type UserProfile, type InsertUserProfile, type NutritionEntry, type InsertNutritionEntry } from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, gte, lte } from "drizzle-orm";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  getUserProfile(userId: string): Promise<UserProfile | undefined>;
  createUserProfile(profile: InsertUserProfile & { userId: string }): Promise<UserProfile>;
  updateUserProfile(userId: string, profile: Partial<UserProfile>): Promise<UserProfile>;
  
  getNutritionEntries(userId: string, startDate?: string, endDate?: string): Promise<NutritionEntry[]>;
  createNutritionEntry(entry: InsertNutritionEntry & { userId: string }): Promise<NutritionEntry>;
  updateNutritionEntry(entryId: string, entry: Partial<NutritionEntry>): Promise<NutritionEntry>;
  deleteNutritionEntry(entryId: string): Promise<void>;
  
  getNutritionEntryByDate(userId: string, date: string): Promise<NutritionEntry | undefined>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  async getUserProfile(userId: string): Promise<UserProfile | undefined> {
    const [profile] = await db.select().from(userProfiles).where(eq(userProfiles.userId, userId));
    return profile || undefined;
  }

  async createUserProfile(profile: InsertUserProfile & { userId: string }): Promise<UserProfile> {
    const [userProfile] = await db
      .insert(userProfiles)
      .values(profile)
      .returning();
    return userProfile;
  }

  async updateUserProfile(userId: string, profile: Partial<UserProfile>): Promise<UserProfile> {
    const [userProfile] = await db
      .update(userProfiles)
      .set({ ...profile, updatedAt: new Date() })
      .where(eq(userProfiles.userId, userId))
      .returning();
    return userProfile;
  }

  async getNutritionEntries(userId: string, startDate?: string, endDate?: string): Promise<NutritionEntry[]> {
    if (startDate && endDate) {
      const entries = await db.select().from(nutritionEntries)
        .where(
          and(
            eq(nutritionEntries.userId, userId),
            gte(nutritionEntries.date, startDate),
            lte(nutritionEntries.date, endDate)
          )
        )
        .orderBy(desc(nutritionEntries.date));
      return entries;
    }
    
    const entries = await db.select().from(nutritionEntries)
      .where(eq(nutritionEntries.userId, userId))
      .orderBy(desc(nutritionEntries.date));
    return entries;
  }

  async createNutritionEntry(entry: InsertNutritionEntry & { userId: string }): Promise<NutritionEntry> {
    const [nutritionEntry] = await db
      .insert(nutritionEntries)
      .values(entry)
      .returning();
    return nutritionEntry;
  }

  async updateNutritionEntry(entryId: string, entry: Partial<NutritionEntry>): Promise<NutritionEntry> {
    const [nutritionEntry] = await db
      .update(nutritionEntries)
      .set(entry)
      .where(eq(nutritionEntries.id, entryId))
      .returning();
    return nutritionEntry;
  }

  async deleteNutritionEntry(entryId: string): Promise<void> {
    await db.delete(nutritionEntries).where(eq(nutritionEntries.id, entryId));
  }

  async getNutritionEntryByDate(userId: string, date: string): Promise<NutritionEntry | undefined> {
    const [entry] = await db.select().from(nutritionEntries)
      .where(and(eq(nutritionEntries.userId, userId), eq(nutritionEntries.date, date)));
    return entry || undefined;
  }
}

export const storage = new DatabaseStorage();
