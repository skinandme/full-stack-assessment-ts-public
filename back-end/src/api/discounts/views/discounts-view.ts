import { Router } from "express";
import { DiscountsService } from "../services/discounts-service.js";
import { CheckoutsService, serializeCheckout } from "../../checkouts/services/checkouts-service.js";
import { NotFoundError, ValidationError } from "../../../core/errors.js";

export function discountsRouter(
  discountsService: DiscountsService,
  checkoutsService: CheckoutsService
) {
  const router = Router();

  router.post("/checkouts/:checkoutId/discount", async (req, res) => {
    const { code } = req.body;

    if (!code) {
      res.status(400).json({ error: { message: "Discount code is required" } });
      return;
    }

    try {
      const checkoutId = await discountsService.validateAndApply(
        Number(req.params.checkoutId),
        code
      );
      const checkout = await checkoutsService.getOrRaise(checkoutId);
      res.json(serializeCheckout(checkout));
    } catch (err) {
      if (err instanceof NotFoundError) {
        res.status(404).json({ error: { message: err.message } });
        return;
      }
      if (err instanceof ValidationError) {
        res.status(422).json({ error: { message: err.message } });
        return;
      }
      throw err;
    }
  });

  // TODO: Implement remove discount
  router.delete("/checkouts/:checkoutId/discount", async (_req, res) => {
    res.status(501).json({ error: { message: "Not implemented" } });
  });

  return router;
}
