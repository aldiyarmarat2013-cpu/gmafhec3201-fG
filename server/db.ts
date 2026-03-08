import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import * as schema from "@shared/schema";

const { Pool } = pg;

// Make database optional for local development
let pool: pg.Pool | null = null;
let db: ReturnType<typeof drizzle> | null = null;

if (process.env.DATABASE_URL) {
  try {
    pool = new Pool({ connectionString: process.env.DATABASE_URL });
    db = drizzle(pool, { schema });
    console.log("✓ Connected to PostgreSQL database");
  } catch (error) {
    console.warn("⚠ Failed to connect to database, using in-memory storage");
  }
} else {
  console.log("ℹ No DATABASE_URL set, using in-memory storage");
}

export { pool, db };
