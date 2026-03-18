import { createDb } from "../core/db.js";
import { config } from "../core/config.js";
import { products } from "../api/products/models/product.js";
import { discounts } from "../api/discounts/models/discount.js";
import { productSeeds } from "./seeds/products.js";
import { discountSeeds } from "./seeds/discounts.js";

const db = createDb(config.databaseUrl);

async function seedDb() {
  try {
    console.log("Seeding products...");
    await db.insert(products).values(productSeeds);

    console.log("Seeding discounts...");
    await db.insert(discounts).values(discountSeeds);

    console.log("Done.");
  } catch (err) {
    console.error("Seed failed:", err);
  }

  process.exit(0);
}

seedDb();
