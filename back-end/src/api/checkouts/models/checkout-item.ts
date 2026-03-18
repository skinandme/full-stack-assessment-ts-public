import { pgTable, serial, integer, timestamp } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { checkouts } from "./checkout.js";
import { products } from "../../products/models/product.js";

export const checkoutItems = pgTable("checkout_item", {
  id: serial("id").primaryKey(),
  checkoutId: integer("checkout_id")
    .notNull()
    .references(() => checkouts.id),
  productId: integer("product_id")
    .notNull()
    .references(() => products.id),
  quantity: integer("quantity").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow().$onUpdate(() => new Date()),
});

export const checkoutItemRelations = relations(checkoutItems, ({ one }) => ({
  checkout: one(checkouts, {
    fields: [checkoutItems.checkoutId],
    references: [checkouts.id],
  }),
  product: one(products, {
    fields: [checkoutItems.productId],
    references: [products.id],
  }),
}));

export type CheckoutItem = typeof checkoutItems.$inferSelect;
