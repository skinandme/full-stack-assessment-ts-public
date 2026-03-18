import { pgTable, serial, varchar, integer, timestamp } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { checkoutItems } from "./checkout-item.js";
import { discounts } from "../../discounts/models/discount.js";

export const checkouts = pgTable("checkout", {
  id: serial("id").primaryKey(),
  currency: varchar("currency", { length: 3 }).notNull(),
  discountId: integer("discount_id").references(() => discounts.id),
  discountCode: varchar("discount_code", { length: 255 }),
  discountAmount: integer("discount_amount").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow().$onUpdate(() => new Date()),
});

export const checkoutRelations = relations(checkouts, ({ many, one }) => ({
  items: many(checkoutItems),
  discount: one(discounts, {
    fields: [checkouts.discountId],
    references: [discounts.id],
  }),
}));

export type Checkout = typeof checkouts.$inferSelect;
