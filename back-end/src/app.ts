import express from "express";
import cors from "cors";
import { Database } from "./core/db.js";
import { CheckoutsService } from "./api/checkouts/services/checkouts-service.js";
import { CheckoutItemsService } from "./api/checkouts/services/checkout-items-service.js";
import { DiscountsService } from "./api/discounts/services/discounts-service.js";
import { healthChecksRouter } from "./api/health-checks/views/health-checks.js";
import { checkoutsRouter } from "./api/checkouts/views/checkouts-view.js";
import { checkoutItemsRouter } from "./api/checkouts/views/checkout-items-view.js";
import { discountsRouter } from "./api/discounts/views/discounts-view.js";

export function createApp(db: Database) {
  const app = express();

  app.use(cors({ origin: "*", methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"] }));
  app.use(express.json());

  const checkoutsService = new CheckoutsService(db);
  const checkoutItemsService = new CheckoutItemsService(db);
  const discountsService = new DiscountsService(db);

  app.use(healthChecksRouter());
  app.use(checkoutsRouter(checkoutsService));
  app.use(checkoutItemsRouter(checkoutItemsService, checkoutsService));
  app.use(discountsRouter(discountsService, checkoutsService));

  return app;
}
