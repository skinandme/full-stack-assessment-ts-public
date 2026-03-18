import { describe, it, expect } from "vitest";
import request from "supertest";
import { getTestApp, getTestDb } from "../../setup.js";
import { products } from "../../../api/products/models/product.js";
import { checkouts } from "../../../api/checkouts/models/checkout.js";
import { checkoutItems } from "../../../api/checkouts/models/checkout-item.js";
import { discounts } from "../../../api/discounts/models/discount.js";

function seedProduct(db: any, unitPrice = 2000) {
  return db
    .insert(products)
    .values({ sku: "NIACINAMIDE", name: "Niacinamide-powered night cream", unitPrice, currency: "GBP" })
    .returning()
    .then((rows: any[]) => rows[0]);
}

function seedCheckout(db: any) {
  return db
    .insert(checkouts)
    .values({ currency: "GBP" })
    .returning()
    .then((rows: any[]) => rows[0]);
}

function seedPercentageDiscount(db: any) {
  return db
    .insert(discounts)
    .values({
      code: "WELCOME10",
      discountType: "percentage",
      amount: 10,
      usageLimit: 100,
      timesUsed: 0,
      active: true,
      expiresAt: new Date("2030-12-31T23:59:59"),
    })
    .returning()
    .then((rows: any[]) => rows[0]);
}

function seedFixedDiscount(db: any) {
  return db
    .insert(discounts)
    .values({
      code: "FLAT500",
      discountType: "fixed",
      amount: 500,
      usageLimit: 50,
      timesUsed: 0,
      active: true,
    })
    .returning()
    .then((rows: any[]) => rows[0]);
}

describe("Discounts API", () => {
  it("applies a valid percentage discount", async () => {
    const db = getTestDb();
    const product = await seedProduct(db);
    const checkout = await seedCheckout(db);
    await seedPercentageDiscount(db);

    await db.insert(checkoutItems).values({
      checkoutId: checkout.id,
      productId: product.id,
      quantity: 2,
    });

    const res = await request(getTestApp())
      .post(`/checkouts/${checkout.id}/discount`)
      .send({ code: "WELCOME10" });

    expect(res.status).toBe(200);
    expect(res.body.discount_code).toBe("WELCOME10");
    expect(res.body.discount_amount).toBe(400);
    expect(res.body.sub_total).toBe(4000);
    expect(res.body.total).toBe(3600);
  });

  it("applies a valid fixed discount", async () => {
    const db = getTestDb();
    const product = await seedProduct(db);
    const checkout = await seedCheckout(db);
    await seedFixedDiscount(db);

    await db.insert(checkoutItems).values({
      checkoutId: checkout.id,
      productId: product.id,
      quantity: 1,
    });

    const res = await request(getTestApp())
      .post(`/checkouts/${checkout.id}/discount`)
      .send({ code: "FLAT500" });

    expect(res.status).toBe(200);
    expect(res.body.discount_code).toBe("FLAT500");
    expect(res.body.discount_amount).toBe(500);
    expect(res.body.total).toBe(1500);
  });

  it("returns 404 for invalid discount code", async () => {
    const db = getTestDb();
    const checkout = await seedCheckout(db);

    const res = await request(getTestApp())
      .post(`/checkouts/${checkout.id}/discount`)
      .send({ code: "INVALID" });

    expect(res.status).toBe(404);
  });

  it("returns 404 for non-existent checkout", async () => {
    const res = await request(getTestApp())
      .post("/checkouts/999/discount")
      .send({ code: "WELCOME10" });

    expect(res.status).toBe(404);
  });
});
