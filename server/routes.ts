import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertUserProfileSchema, insertNutritionEntrySchema } from "@shared/schema";
import { calculateNutritionPlan } from "../client/src/lib/nutrition-calculations.js";

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Get user profile
  app.get("/api/profile/:userId", async (req, res) => {
    try {
      const { userId } = req.params;
      const profile = await storage.getUserProfile(userId);
      
      if (!profile) {
        return res.status(404).json({ message: "Profile not found" });
      }
      
      res.json(profile);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch profile" });
    }
  });

  // Create or update user profile with nutrition calculations
  app.post("/api/profile/:userId", async (req, res) => {
    try {
      const { userId } = req.params;
      const validatedData = insertUserProfileSchema.parse(req.body);
      
      // Calculate nutrition plan
      const nutritionPlan = calculateNutritionPlan(
        Number(validatedData.age),
        validatedData.gender,
        Number(validatedData.height),
        Number(validatedData.weight),
        Number(validatedData.activityLevel),
        validatedData.goal
      );
      
      const profileData = {
        ...validatedData,
        userId,
        bmr: nutritionPlan.bmr.toString(),
        tdee: nutritionPlan.tdee.toString(),
        dailyCalories: nutritionPlan.dailyCalories.toString(),
        dailyProtein: nutritionPlan.dailyProtein.toString(),
        dailyCarbs: nutritionPlan.dailyCarbs.toString(),
        dailyFats: nutritionPlan.dailyFats.toString(),
      };
      
      const existingProfile = await storage.getUserProfile(userId);
      
      let profile;
      if (existingProfile) {
        profile = await storage.updateUserProfile(userId, profileData);
      } else {
        profile = await storage.createUserProfile(profileData);
      }
      
      res.json(profile);
    } catch (error) {
      console.error("Profile creation/update error:", error);
      res.status(400).json({ message: "Invalid profile data" });
    }
  });

  // Get nutrition entries
  app.get("/api/nutrition/:userId", async (req, res) => {
    try {
      const { userId } = req.params;
      const { startDate, endDate } = req.query;
      
      const entries = await storage.getNutritionEntries(
        userId,
        startDate as string,
        endDate as string
      );
      
      res.json(entries);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch nutrition entries" });
    }
  });

  // Create nutrition entry
  app.post("/api/nutrition/:userId", async (req, res) => {
    try {
      const { userId } = req.params;
      const validatedData = insertNutritionEntrySchema.parse(req.body);
      
      // Check if entry already exists for this date
      const existingEntry = await storage.getNutritionEntryByDate(userId, validatedData.date);
      
      if (existingEntry) {
        return res.status(400).json({ message: "Entry already exists for this date" });
      }
      
      const entry = await storage.createNutritionEntry({
        ...validatedData,
        userId,
      });
      
      res.json(entry);
    } catch (error) {
      console.error("Nutrition entry creation error:", error);
      res.status(400).json({ message: "Invalid entry data" });
    }
  });

  // Update nutrition entry
  app.put("/api/nutrition/entry/:entryId", async (req, res) => {
    try {
      const { entryId } = req.params;
      const validatedData = insertNutritionEntrySchema.partial().parse(req.body);
      
      const entry = await storage.updateNutritionEntry(entryId, validatedData);
      
      res.json(entry);
    } catch (error) {
      res.status(400).json({ message: "Invalid entry data" });
    }
  });

  // Delete nutrition entry
  app.delete("/api/nutrition/entry/:entryId", async (req, res) => {
    try {
      const { entryId } = req.params;
      await storage.deleteNutritionEntry(entryId);
      res.json({ message: "Entry deleted successfully" });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete entry" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
