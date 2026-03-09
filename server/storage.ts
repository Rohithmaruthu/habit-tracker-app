import { db } from "./db";
import { users, habits, habitLogs } from "@shared/schema";
import type { User, InsertUser, Habit, InsertHabit, HabitLog, InsertHabitLog } from "@shared/schema";
import { eq, and, gte, lte } from "drizzle-orm";
import session from "express-session";
import connectPg from "connect-pg-simple";
import { pool } from "./db";

const PostgresSessionStore = connectPg(session);

export interface IStorage {
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  createHabit(habit: InsertHabit): Promise<Habit>;
  getHabits(userId: number): Promise<Habit[]>;
  updateHabit(id: number, userId: number, updates: Partial<InsertHabit>): Promise<Habit | undefined>;
  deleteHabit(id: number, userId: number): Promise<void>;

  getHabitLogs(userId: number, startDate?: string, endDate?: string): Promise<HabitLog[]>;
  toggleHabitLog(habitId: number, date: string, completed: boolean, userId: number): Promise<HabitLog>;

  sessionStore: session.Store;
}

export class DatabaseStorage implements IStorage {
  sessionStore: session.Store;

  constructor() {
    this.sessionStore = new PostgresSessionStore({
      pool,
      createTableIfMissing: true,
    });
  }

  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async createHabit(habit: InsertHabit): Promise<Habit> {
    const [newHabit] = await db.insert(habits).values(habit).returning();
    return newHabit;
  }

  async getHabits(userId: number): Promise<Habit[]> {
    return await db.select().from(habits).where(eq(habits.userId, userId));
  }

  async updateHabit(id: number, userId: number, updates: Partial<InsertHabit>): Promise<Habit | undefined> {
    const [habit] = await db.update(habits)
      .set(updates)
      .where(and(eq(habits.id, id), eq(habits.userId, userId)))
      .returning();
    return habit;
  }

  async deleteHabit(id: number, userId: number): Promise<void> {
    await db.delete(habitLogs).where(eq(habitLogs.habitId, id)); // delete logs first
    await db.delete(habits).where(and(eq(habits.id, id), eq(habits.userId, userId)));
  }

  async getHabitLogs(userId: number, startDate?: string, endDate?: string): Promise<HabitLog[]> {
    const userHabits = await db.select({ id: habits.id }).from(habits).where(eq(habits.userId, userId));
    const habitIds = userHabits.map(h => h.id);

    if (habitIds.length === 0) return [];

    let conditions = [];
    if (startDate) conditions.push(gte(habitLogs.date, startDate));
    if (endDate) conditions.push(lte(habitLogs.date, endDate));

    // Drizzle currently doesn't easily support WHERE IN dynamically without specific operators, so we handle it:
    let query = db.select().from(habitLogs).where(
      and(
        ...conditions
      )
    );
    const logs = await query;
    return logs.filter(log => habitIds.includes(log.habitId));
  }

  async toggleHabitLog(habitId: number, date: string, completed: boolean, userId: number): Promise<HabitLog> {
    // Verify habit belongs to user
    const [habit] = await db.select().from(habits).where(and(eq(habits.id, habitId), eq(habits.userId, userId)));
    if (!habit) throw new Error("Habit not found or unauthorized");

    // Check if log exists
    const [existingLog] = await db.select().from(habitLogs).where(
      and(
        eq(habitLogs.habitId, habitId),
        eq(habitLogs.date, date)
      )
    );

    if (existingLog) {
      const [updated] = await db.update(habitLogs)
        .set({ completed })
        .where(eq(habitLogs.id, existingLog.id))
        .returning();
      return updated;
    } else {
      const [newLog] = await db.insert(habitLogs)
        .values({ habitId, date, completed })
        .returning();
      return newLog;
    }
  }
}

export const storage = new DatabaseStorage();