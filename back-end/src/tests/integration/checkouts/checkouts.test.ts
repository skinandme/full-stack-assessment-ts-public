import { describe, it, expect } from "vitest";
import request from "supertest";
import { getTestApp, getTestDb } from "../../setup.js";
import { products } from "../../../api/products/models/product.js";
import { checkouts } from "../../../api/checkouts/models/checkout.js";
import { checkoutItems } from "../../../api/checkouts/models/checkout-item.js";

function seedProduct(db: any) {
  return db
    .insert(products)
    .values({ sku: "NIACINAMIDE", name: "Niacinamide-powered night cream", unitPrice: 2000, currency: "GBP" })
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

describe("Checkouts API", () => {
  it("returns 404 for non-existent checkout", async () => {
    const res = await request(getTestApp()).get("/checkouts/999");
    expect(res.status).toBe(404);
    expect(res.body.error.message).toBe("Checkout not found");
  });

  it("creates a checkout", async () => {
    const res = await request(getTestApp())
      .post("/checkouts")
      .send({ currency: "GBP" });

    expect(res.status).toBe(201);
    expect(res.body.currency).toBe("GBP");
    expect(res.body.items).toEqual([]);
    expect(res.body.sub_total).toBe(0);
    expect(res.body.total).toBe(0);
    expect(res.body.discount_code).toBeNull();
    expect(res.body.discount_amount).toBe(0);
  });

  it("returns checkout with empty items", async () => {
    const db = getTestDb();
    const checkout = await seedCheckout(db);

    const res = await request(getTestApp()).get(`/checkouts/${checkout.id}`);
    expect(res.status).toBe(200);
    expect(res.body.sub_total).toBe(0);
    expect(res.body.items).toEqual([]);
  });

  it("returns checkout with items and correct sub_total", async () => {
    const db = getTestDb();
    const product = await seedProduct(db);
    const checkout = await seedCheckout(db);

    await db.insert(checkoutItems).values({
      checkoutId: checkout.id,
      productId: product.id,
      quantity: 2,
    });

    const res = await request(getTestApp()).get(`/checkouts/${checkout.id}`);
    expect(res.status).toBe(200);
    expect(res.body.items).toHaveLength(1);
    expect(res.body.sub_total).toBe(4000);
  });
});
