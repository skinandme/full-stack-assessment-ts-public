import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";

import * as checkoutSchema from "../api/checkouts/models/checkout.js";
import * as checkoutItemSchema from "../api/checkouts/models/checkout-item.js";
import * as productSchema from "../api/products/models/product.js";

export const schema = {
  ...checkoutSchema,
  ...checkoutItemSchema,
  ...productSchema,
};

export function createDb(databaseUrl: string) {
  const pool = new pg.Pool({ connectionString: databaseUrl });
  return drizzle(pool, { schema });
}

export type Database = ReturnType<typeof createDb>;
