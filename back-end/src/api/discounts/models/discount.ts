import { pgTable, serial, varchar, integer, boolean, timestamp } from "drizzle-orm/pg-core";

export const discounts = pgTable("discount", {
  id: serial("id").primaryKey(),
  code: varchar("code", { length: 255 }).notNull().unique(),
  discountType: varchar("discount_type", { length: 20 }).notNull(),
  amount: integer("amount").notNull(),
  usageLimit: integer("usage_limit"),
  timesUsed: integer("times_used").notNull().default(0),
  minOrderValue: integer("min_order_value"),
  active: boolean("active").notNull().default(true),
  expiresAt: timestamp("expires_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow().$onUpdate(() => new Date()),
});

export type Discount = typeof discounts.$inferSelect;
