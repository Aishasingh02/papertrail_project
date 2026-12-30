import express from "express";
import { ordersRouter } from "./routes/orders.js";

export const app = express();

app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/api", ordersRouter);