import { pgTable, serial, varchar, timestamp } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { checkoutItems } from "./checkout-item.js";

export const checkouts = pgTable("checkout", {
  id: serial("id").primaryKey(),
  currency: varchar("currency", { length: 3 }).notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow().$onUpdate(() => new Date()),
});

export const checkoutRelations = relations(checkouts, ({ many }) => ({
  items: many(checkoutItems),
}));

export type Checkout = typeof checkouts.$inferSelect;
