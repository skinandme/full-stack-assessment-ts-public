import { pgTable, serial, varchar, integer, timestamp } from "drizzle-orm/pg-core";

export const products = pgTable("product", {
  id: serial("id").primaryKey(),
  sku: varchar("sku", { length: 255 }).notNull().unique(),
  name: varchar("name", { length: 255 }).notNull(),
  unitPrice: integer("unit_price").notNull(),
  currency: varchar("currency", { length: 3 }).notNull().default("GBP"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow().$onUpdate(() => new Date()),
});

export type Product = typeof products.$inferSelect;
