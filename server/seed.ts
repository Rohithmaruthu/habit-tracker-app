import { storage } from "./storage";
import { db } from "./db";
import { users } from "@shared/schema";

async function seed() {
  console.log("Seeding database...");
  try {
    // Check if demo user exists
    let demoUser = await storage.getUserByUsername("demo");
    if (!demoUser) {
      demoUser = await storage.createUser({
        username: "demo",
        email: "demo@example.com",
        password: "password123", // Simple password for demo
      });
      console.log("Created demo user:", demoUser.username);
    } else {
      console.log("Demo user already exists.");
      return; // If demo user exists, we probably already seeded.
    }

    // Create habits
    const habit1 = await storage.createHabit({
      userId: demoUser.id,
      name: "Drink 2L Water",
      type: "infinite",
      challengeDays: null,
    });

    const habit2 = await storage.createHabit({
      userId: demoUser.id,
      name: "Read 10 pages",
      type: "challenge",
      challengeDays: 30,
    });

    const habit3 = await storage.createHabit({
      userId: demoUser.id,
      name: "Workout",
      type: "infinite",
      challengeDays: null,
    });

    console.log("Created habits.");

    // Create some habit logs for the past few days to show progress
    const today = new Date();
    for (let i = 4; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split("T")[0];

      // Water: done every day
      await storage.toggleHabitLog(habit1.id, dateStr, true, demoUser.id);
      
      // Reading: missed 2 days ago
      if (i !== 2) {
        await storage.toggleHabitLog(habit2.id, dateStr, true, demoUser.id);
      }

      // Workout: done today and 3 days ago
      if (i === 0 || i === 3) {
        await storage.toggleHabitLog(habit3.id, dateStr, true, demoUser.id);
      }
    }

    console.log("Created habit logs.");
    console.log("Seeding complete!");
  } catch (error) {
    console.error("Seeding failed:", error);
  }
}

seed().catch(console.error).finally(() => process.exit(0));
