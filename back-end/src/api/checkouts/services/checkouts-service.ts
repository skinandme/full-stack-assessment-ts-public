import { eq } from "drizzle-orm";
import { Database } from "../../../core/db.js";
import { NotFoundError } from "../../../core/errors.js";
import { checkouts } from "../models/checkout.js";

export class CheckoutsService {
  constructor(private db: Database) {}

  async get(checkoutId: number) {
    const result = await this.db.query.checkouts.findFirst({
      where: eq(checkouts.id, checkoutId),
      with: {
        items: {
          with: {
            product: true,
          },
        },
      },
    });
    return result ?? null;
  }

  async getOrRaise(checkoutId: number) {
    const checkout = await this.get(checkoutId);
    if (!checkout) {
      throw new NotFoundError("Checkout not found");
    }
    return checkout;
  }

  async create(currency: string) {
    const [checkout] = await this.db
      .insert(checkouts)
      .values({ currency })
      .returning();
    return this.getOrRaise(checkout.id);
  }
}

export function serializeCheckout(checkout: NonNullable<Awaited<ReturnType<CheckoutsService["get"]>>>) {
  const items = checkout.items.map((item) => ({
    id: item.id,
    quantity: item.quantity,
    sub_total: item.quantity * item.product.unitPrice,
    product: {
      id: item.product.id,
      sku: item.product.sku,
      name: item.product.name,
      unit_price: item.product.unitPrice,
      currency: item.product.currency,
      created_at: item.product.createdAt,
      updated_at: item.product.updatedAt,
    },
    created_at: item.createdAt,
    updated_at: item.updatedAt,
  }));

  const subTotal = items.reduce((sum, item) => sum + item.sub_total, 0);

  return {
    id: checkout.id,
    currency: checkout.currency,
    items,
    sub_total: subTotal,
    total: subTotal - checkout.discountAmount,
    discount_code: checkout.discountCode,
    discount_amount: checkout.discountAmount,
    created_at: checkout.createdAt,
    updated_at: checkout.updatedAt,
  };
}
