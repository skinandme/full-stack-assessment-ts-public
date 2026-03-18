import { eq, and, sql } from "drizzle-orm";
import { Database } from "../../../core/db.js";
import { NotFoundError, ValidationError } from "../../../core/errors.js";
import { checkouts } from "../../checkouts/models/checkout.js";
import { discounts } from "../models/discount.js";

export class DiscountsService {
  constructor(private db: Database) {}

  async validateAndApply(checkoutId: number, code: string) {
    // Get checkout with items
    const checkout = await this.db.query.checkouts.findFirst({
      where: eq(checkouts.id, checkoutId),
      with: {
        items: {
          with: {
            product: true,
          },
        },
      },
    });

    if (!checkout) {
      throw new NotFoundError("Checkout not found");
    }

    // Look up discount by code
    const discount = await this.db.query.discounts.findFirst({
      where: and(eq(discounts.code, code), eq(discounts.active, true)),
    });

    if (!discount) {
      throw new NotFoundError(`Discount code '${code}' not found`);
    }

    // Validate expiry
    if (discount.expiresAt && discount.expiresAt < new Date()) {
      throw new ValidationError("Discount code has expired");
    }

    // Validate usage limit
    if (discount.usageLimit !== null && discount.timesUsed >= discount.usageLimit) {
      throw new ValidationError("Discount code usage limit reached");
    }

    // Calculate subtotal
    const subTotal = checkout.items.reduce(
      (sum, item) => sum + item.quantity * item.product.unitPrice,
      0
    );

    // Validate minimum order value
    if (discount.minOrderValue !== null && subTotal < discount.minOrderValue) {
      throw new ValidationError(
        `Minimum order value of ${discount.minOrderValue} not met`
      );
    }

    // Calculate discount amount
    let discountAmount: number;
    if (discount.discountType === "percentage") {
      discountAmount = Math.floor((subTotal * discount.amount) / 100);
    } else {
      discountAmount = discount.amount;
    }

    // If checkout already has a discount, decrement the old discount's times_used
    if (checkout.discountId) {
      await this.db
        .update(discounts)
        .set({ timesUsed: sql`${discounts.timesUsed} - 1` })
        .where(eq(discounts.id, checkout.discountId));
    }

    // Update checkout with discount
    await this.db
      .update(checkouts)
      .set({
        discountId: discount.id,
        discountCode: discount.code,
        discountAmount: discountAmount,
      })
      .where(eq(checkouts.id, checkoutId));

    // Increment times_used
    await this.db
      .update(discounts)
      .set({ timesUsed: sql`${discounts.timesUsed} + 1` })
      .where(eq(discounts.id, discount.id));

    return checkoutId;
  }
}
