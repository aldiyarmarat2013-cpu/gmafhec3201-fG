import { db } from "./db";
import { searchHistory, type SearchHistory, type InsertSearchHistory } from "@shared/schema";
import { desc } from "drizzle-orm";

export interface IStorage {
  getSearchHistory(): Promise<SearchHistory[]>;
  addSearchHistory(history: InsertSearchHistory): Promise<SearchHistory>;
}

// Database storage implementation
export class DatabaseStorage implements IStorage {
  async getSearchHistory(): Promise<SearchHistory[]> {
    if (!db) {
      throw new Error("Database not available");
    }
    return await db.select().from(searchHistory).orderBy(desc(searchHistory.createdAt)).limit(50);
  }

  async addSearchHistory(history: InsertSearchHistory): Promise<SearchHistory> {
    if (!db) {
      throw new Error("Database not available");
    }
    const [inserted] = await db.insert(searchHistory).values(history).returning();
    return inserted;
  }
}

// In-memory storage fallback for local development
export class InMemoryStorage implements IStorage {
  private history: SearchHistory[] = [];
  private nextId = 1;

  async getSearchHistory(): Promise<SearchHistory[]> {
    return [...this.history].sort((a, b) => 
      b.createdAt.getTime() - a.createdAt.getTime()
    ).slice(0, 50);
  }

  async addSearchHistory(history: InsertSearchHistory): Promise<SearchHistory> {
    const newEntry: SearchHistory = {
      id: this.nextId++,
      tool: history.tool,
      query: history.query,
      result: history.result,
      createdAt: new Date(),
    };
    this.history.unshift(newEntry);
    
    // Keep only last 100 entries to prevent memory issues
    if (this.history.length > 100) {
      this.history = this.history.slice(0, 100);
    }
    
    return newEntry;
  }
}

// Use database if available, otherwise use in-memory storage
export const storage: IStorage = db 
  ? new DatabaseStorage() 
  : new InMemoryStorage();

console.log(`✓ Using ${db ? 'Database' : 'In-Memory'} storage`);
