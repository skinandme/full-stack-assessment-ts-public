import { eq } from "drizzle-orm";
import { Database } from "../../../core/db.js";
import { NotFoundError } from "../../../core/errors.js";
import { checkouts } from "../models/checkout.js";
import { checkoutItems } from "../models/checkout-item.js";
import { products } from "../../products/models/product.js";

export class CheckoutItemsService {
  constructor(private db: Database) {}

  async get(checkoutItemId: number) {
    const result = await this.db.query.checkoutItems.findFirst({
      where: eq(checkoutItems.id, checkoutItemId),
      with: {
        product: true,
        checkout: true,
      },
    });
    return result ?? null;
  }

  async getOrRaise(checkoutItemId: number) {
    const item = await this.get(checkoutItemId);
    if (!item) {
      throw new NotFoundError("Checkout item not found");
    }
    return item;
  }

  async create(checkoutId: number, productId: number, quantity: number) {
    await this.getCheckoutOrRaise(checkoutId);
    await this.getProductOrRaise(productId);

    await this.db.insert(checkoutItems).values({
      checkoutId,
      productId,
      quantity,
    });

    return checkoutId;
  }

  async update(itemId: number, quantity: number) {
    const item = await this.getOrRaise(itemId);

    await this.db
      .update(checkoutItems)
      .set({ quantity })
      .where(eq(checkoutItems.id, itemId));

    return item.checkoutId;
  }

  private async getCheckoutOrRaise(checkoutId: number) {
    const checkout = await this.db.query.checkouts.findFirst({
      where: eq(checkouts.id, checkoutId),
    });
    if (!checkout) {
      throw new NotFoundError("Checkout not found");
    }
    return checkout;
  }

  private async getProductOrRaise(productId: number) {
    const product = await this.db.query.products.findFirst({
      where: eq(products.id, productId),
    });
    if (!product) {
      throw new NotFoundError("Product not found");
    }
    return product;
  }
}
