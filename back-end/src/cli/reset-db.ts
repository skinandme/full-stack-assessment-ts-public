import { sql } from "drizzle-orm";
import { createDb, schema } from "../core/db.js";
import { config } from "../core/config.js";

const db = createDb(config.databaseUrl);

async function resetDb() {
  const dropExisting = process.argv.includes("--drop-existing");

  if (dropExisting) {
    console.log("Dropping existing tables...");
    await db.execute(sql`DROP TABLE IF EXISTS checkout_item CASCADE`);
    await db.execute(sql`DROP TABLE IF EXISTS checkout CASCADE`);
    await db.execute(sql`DROP TABLE IF EXISTS discount CASCADE`);
    await db.execute(sql`DROP TABLE IF EXISTS product CASCADE`);
  }

  console.log("Creating tables...");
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

  console.log("Done.");
  process.exit(0);
}

resetDb().catch((err) => {
  console.error(err);
  process.exit(1);
});
