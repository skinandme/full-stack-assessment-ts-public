import { describe, it, expect } from "vitest";
import request from "supertest";
import { getTestApp, getTestDb } from "../../setup.js";
import { products } from "../../../api/products/models/product.js";
import { checkouts } from "../../../api/checkouts/models/checkout.js";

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

describe("Checkout Items API", () => {
  it("creates a checkout item", async () => {
    const db = getTestDb();
    const product = await seedProduct(db);
    const checkout = await seedCheckout(db);

    const res = await request(getTestApp())
      .post("/checkout_items")
      .send({ checkout_id: checkout.id, product_id: product.id, quantity: 1 });

    expect(res.status).toBe(201);
    expect(res.body.items).toHaveLength(1);
    expect(res.body.sub_total).toBe(2000);
  });

  it("returns 404 for missing checkout", async () => {
    const db = getTestDb();
    const product = await seedProduct(db);

    const res = await request(getTestApp())
      .post("/checkout_items")
      .send({ checkout_id: 999, product_id: product.id, quantity: 1 });

    expect(res.status).toBe(404);
  });

  it("returns 404 for missing product", async () => {
    const db = getTestDb();
    const checkout = await seedCheckout(db);

    const res = await request(getTestApp())
      .post("/checkout_items")
      .send({ checkout_id: checkout.id, product_id: 999, quantity: 1 });

    expect(res.status).toBe(404);
  });

  it("updates checkout item quantity", async () => {
    const db = getTestDb();
    const product = await seedProduct(db);
    const checkout = await seedCheckout(db);

    const createRes = await request(getTestApp())
      .post("/checkout_items")
      .send({ checkout_id: checkout.id, product_id: product.id, quantity: 1 });

    const itemId = createRes.body.items[0].id;

    const res = await request(getTestApp())
      .put(`/checkout_items/${itemId}`)
      .send({ quantity: 3 });

    expect(res.status).toBe(200);
    expect(res.body.sub_total).toBe(6000);
  });
});
