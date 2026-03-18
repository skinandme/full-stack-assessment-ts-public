import { createDb } from "../core/db.js";
import { config } from "../core/config.js";
import { products } from "../api/products/models/product.js";
import { productSeeds } from "./seeds/products.js";

const db = createDb(config.databaseUrl);

async function seedDb() {
  try {
    console.log("Seeding products...");
    await db.insert(products).values(productSeeds);

    console.log("Done.");
  } catch (err) {
    console.error("Seed failed:", err);
  }

  process.exit(0);
}

seedDb();
