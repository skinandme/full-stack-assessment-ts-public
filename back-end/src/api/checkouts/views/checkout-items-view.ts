import { Router } from "express";
import { CheckoutItemsService } from "../services/checkout-items-service.js";
import { CheckoutsService, serializeCheckout } from "../services/checkouts-service.js";
import { NotFoundError } from "../../../core/errors.js";

export function checkoutItemsRouter(
  itemsService: CheckoutItemsService,
  checkoutsService: CheckoutsService
) {
  const router = Router();

  router.post("/checkout_items", async (req, res) => {
    try {
      const { checkout_id, product_id, quantity } = req.body;
      const checkoutId = await itemsService.create(checkout_id, product_id, quantity);
      const checkout = await checkoutsService.getOrRaise(checkoutId);
      res.status(201).json(serializeCheckout(checkout));
    } catch (err) {
      if (err instanceof NotFoundError) {
        res.status(404).json({ error: { message: err.message } });
        return;
      }
      throw err;
    }
  });

  router.put("/checkout_items/:id", async (req, res) => {
    try {
      const { quantity } = req.body;
      const checkoutId = await itemsService.update(Number(req.params.id), quantity);
      const checkout = await checkoutsService.getOrRaise(checkoutId);
      res.json(serializeCheckout(checkout));
    } catch (err) {
      if (err instanceof NotFoundError) {
        res.status(404).json({ error: { message: err.message } });
        return;
      }
      throw err;
    }
  });

  return router;
}
