import { db } from "./db";
import { searchHistory, type SearchHistory, type InsertSearchHistory } from "@shared/schema";
import { desc } from "drizzle-orm";

export interface IStorage {
  getSearchHistory(): Promise<SearchHistory[]>;
  addSearchHistory(history: InsertSearchHistory): Promise<SearchHistory>;
}

export class DatabaseStorage implements IStorage {
  async getSearchHistory(): Promise<SearchHistory[]> {
    return await db.select().from(searchHistory).orderBy(desc(searchHistory.createdAt)).limit(50);
  }

  async addSearchHistory(history: InsertSearchHistory): Promise<SearchHistory> {
    const [inserted] = await db.insert(searchHistory).values(history).returning();
    return inserted;
  }
}

export const storage = new DatabaseStorage();
