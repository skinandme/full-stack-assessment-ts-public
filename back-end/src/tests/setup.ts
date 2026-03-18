import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import { sql } from "drizzle-orm";
import { beforeEach, afterEach, beforeAll, afterAll } from "vitest";
import { createApp } from "../app.js";
import { schema } from "../core/db.js";

const TEST_DATABASE_URL =
  process.env.DATABASE_URL || "postgresql://skinandme:skinandme@localhost:5432/skinandme_test";

let pool: pg.Pool;
let db: ReturnType<typeof drizzle>;
let app: ReturnType<typeof createApp>;

export function getTestApp() {
  return app;
}

export function getTestDb() {
  return db;
}

async function ensureTestDatabase() {
  // Parse the URL to get the database name and a connection URL without it
  const url = new URL(TEST_DATABASE_URL);
  const dbName = url.pathname.slice(1); // remove leading /
  url.pathname = "/postgres";

  const adminPool = new pg.Pool({ connectionString: url.toString() });
  try {
    const result = await adminPool.query(
      "SELECT 1 FROM pg_database WHERE datname = $1",
      [dbName]
    );
    if (result.rows.length === 0) {
      try {
        await adminPool.query(`CREATE DATABASE "${dbName}"`);
      } catch (err: unknown) {
        // Ignore "already exists" errors (race with other workers)
        if (err instanceof Error && !err.message.includes("already exists")) {
          throw err;
        }
      }
    }
  } finally {
    await adminPool.end();
  }
}

beforeAll(async () => {
  await ensureTestDatabase();
  pool = new pg.Pool({ connectionString: TEST_DATABASE_URL });
  db = drizzle(pool, { schema });
});

beforeEach(async () => {
  // Create tables
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS product (
      id SERIAL PRIMARY KEY,
      sku VARCHAR(255) NOT NULL UNIQUE,
      name VARCHAR(255) NOT NULL,
      unit_price INTEGER NOT NULL,
      currency VARCHAR(3) NOT NULL DEFAULT 'GBP',
      created_at TIMESTAMP NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `);

  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS discount (
      id SERIAL PRIMARY KEY,
      code VARCHAR(255) NOT NULL UNIQUE,
      discount_type VARCHAR(20) NOT NULL,
      amount INTEGER NOT NULL,
      usage_limit INTEGER,
      times_used INTEGER NOT NULL DEFAULT 0,
      min_order_value INTEGER,
      active BOOLEAN NOT NULL DEFAULT TRUE,
      expires_at TIMESTAMP,
      created_at TIMESTAMP NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `);

  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS checkout (
      id SERIAL PRIMARY KEY,
      currency VARCHAR(3) NOT NULL,
      discount_id INTEGER REFERENCES discount(id),
      discount_code VARCHAR(255),
      discount_amount INTEGER NOT NULL DEFAULT 0,
      created_at TIMESTAMP NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `);

  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS checkout_item (
      id SERIAL PRIMARY KEY,
      checkout_id INTEGER NOT NULL REFERENCES checkout(id),
      product_id INTEGER NOT NULL REFERENCES product(id),
      quantity INTEGER NOT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `);

  app = createApp(db);
});

afterEach(async () => {
  // Clean up tables in reverse dependency order
  await db.execute(sql`DROP TABLE IF EXISTS checkout_item CASCADE`);
  await db.execute(sql`DROP TABLE IF EXISTS checkout CASCADE`);
  await db.execute(sql`DROP TABLE IF EXISTS discount CASCADE`);
  await db.execute(sql`DROP TABLE IF EXISTS product CASCADE`);
});

afterAll(async () => {
  await pool.end();
});
