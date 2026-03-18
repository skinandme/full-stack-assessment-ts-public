import { Router } from "express";
import { CheckoutsService, serializeCheckout } from "../services/checkouts-service.js";
import { NotFoundError } from "../../../core/errors.js";

export function checkoutsRouter(service: CheckoutsService) {
  const router = Router();

  router.post("/checkouts", async (req, res) => {
    const { currency } = req.body;
    const checkout = await service.create(currency);
    res.status(201).json(serializeCheckout(checkout));
  });

  router.get("/checkouts/:id", async (req, res) => {
    try {
      const checkout = await service.getOrRaise(Number(req.params.id));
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
