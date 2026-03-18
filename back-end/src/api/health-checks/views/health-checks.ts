import { Router } from "express";

export function healthChecksRouter() {
  const router = Router();

  router.get("/health_checks", (_req, res) => {
    res.json({ status: "OK" });
  });

  return router;
}
