import { Router } from "express";
import { prisma } from "../lib/prisma.js";
import {
  BUSINESS_TODAY,
  getOrderStatus,
} from "../utils/dates.js";

import {
  validateStaffName,
  validateHoldReason,
  validateTrackingCredentials,
} from "../utils/validation.js";

export const ordersRouter = Router();

const stages = [
  "RECEIVED",
  "DOCS_CHECKED",
  "SUBMITTED",
  "ISSUED",
  "DELIVERED",
];

// GET all orders, with optional filters
ordersRouter.get("/orders", async (req, res) => {
  try {
    const stage =
      typeof req.query.stage === "string"
        ? req.query.stage
        : undefined;

    const status =
      typeof req.query.status === "string"
        ? req.query.status
        : undefined;

    const orders = await prisma.order.findMany({
      where: stage ? { stage } : {},
      orderBy: { receivedOn: "asc" },
    });

    let result = orders.map((order) => ({
      ...order,
      ...getOrderStatus(order.dueDate, order.stage),
    }));

    if (status === "late") {
      result = result.filter((order) => order.late);
    } else if (status === "at-risk") {
      result = result.filter((order) => order.atRisk);
    }

    res.json(result);
  } catch (error) {
    console.error("Get orders error:", error);
    res.status(500).json({ error: "Could not fetch orders" });
  }
});

// POST advance an order
ordersRouter.post("/orders/:id/advance", async (req, res) => {
  try {
    const id = String(req.params.id);
    const staff = validateStaffName(req.body?.changedBy);

    if (!staff.valid) {
      return res.status(400).json({ error: staff.error });
    }

    const result = await prisma.$transaction(async (tx) => {
      const order = await tx.order.findUnique({
        where: { id },
      });

      if (!order) throw new Error("ORDER_NOT_FOUND");

      if (order.stage === "ON_HOLD") {
        throw new Error("ORDER_ON_HOLD");
      }

      const currentIndex = stages.indexOf(order.stage);

      if (currentIndex === -1 || currentIndex === stages.length - 1) {
        throw new Error("INVALID_TRANSITION");
      }

      const newStage = stages[currentIndex + 1];

      const updated = await tx.order.update({
        where: { id },
        data: {
          stage: newStage,
          stageSince: BUSINESS_TODAY,
        },
      });

      await tx.orderHistory.create({
        data: {
          orderId: id,
          action: "STAGE_ADVANCED",
          oldValue: order.stage,
          newValue: newStage,
          changedBy: staff.value,
        },
      });

      return updated;
    });

    res.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "";

    const errorCodes: Record<string, number> = {
      ORDER_NOT_FOUND: 404,
      ORDER_ON_HOLD: 400,
      INVALID_TRANSITION: 400,
    };

    console.error("Advance order error:", error);

    res.status(errorCodes[message] ?? 500).json({
      error: errorCodes[message]
        ? message
        : "Could not advance order",
    });
  }
});

// POST place an order on hold
ordersRouter.post("/orders/:id/hold", async (req, res) => {
  try {
    const id = String(req.params.id);

    const staff = validateStaffName(req.body?.changedBy);
    const reason = validateHoldReason(req.body?.reason);

    if (!staff.valid) {
      return res.status(400).json({ error: staff.error });
    }

    if (!reason.valid) {
      return res.status(400).json({ error: reason.error });
    }

    const result = await prisma.$transaction(async (tx) => {
      const order = await tx.order.findUnique({
        where: { id },
      });

      if (!order) throw new Error("ORDER_NOT_FOUND");

      if (order.stage === "DELIVERED") {
        throw new Error("ORDER_DELIVERED");
      }

      if (order.stage === "ON_HOLD") {
        throw new Error("ALREADY_ON_HOLD");
      }

      const updated = await tx.order.update({
        where: { id },
        data: {
          heldFrom: order.stage,
          stage: "ON_HOLD",
          stageSince: BUSINESS_TODAY,
          holdReason: reason.value,
        },
      });

      await tx.orderHistory.create({
        data: {
          orderId: id,
          action: "ORDER_ON_HOLD",
          oldValue: order.stage,
          newValue: `ON_HOLD: ${reason.value}`,
          changedBy: staff.value,
        },
      });

      return updated;
    });

    res.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "";

    const errorCodes: Record<string, number> = {
      ORDER_NOT_FOUND: 404,
      ORDER_DELIVERED: 400,
      ALREADY_ON_HOLD: 400,
    };

    console.error("Hold order error:", error);

    res.status(errorCodes[message] ?? 500).json({
      error: errorCodes[message]
        ? message
        : "Could not put order on hold",
    });
  }
});

// POST resume an order
ordersRouter.post("/orders/:id/resume", async (req, res) => {
  try {
    const id = String(req.params.id);
    const staff = validateStaffName(req.body?.changedBy);

    if (!staff.valid) {
      return res.status(400).json({ error: staff.error });
    }

    const result = await prisma.$transaction(async (tx) => {
      const order = await tx.order.findUnique({
        where: { id },
      });

      if (!order) throw new Error("ORDER_NOT_FOUND");

      if (order.stage !== "ON_HOLD") {
        throw new Error("NOT_ON_HOLD");
      }

      if (!order.heldFrom || !stages.includes(order.heldFrom)) {
        throw new Error("INVALID_PREVIOUS_STAGE");
      }

      const previousStage = order.heldFrom;

      const updated = await tx.order.update({
        where: { id },
        data: {
          stage: previousStage,
          stageSince: BUSINESS_TODAY,
          heldFrom: null,
          holdReason: null,
        },
      });

      await tx.orderHistory.create({
        data: {
          orderId: id,
          action: "ORDER_RESUMED",
          oldValue: "ON_HOLD",
          newValue: previousStage,
          changedBy: staff.value,
        },
      });

      return updated;
    });

    res.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "";

    const errorCodes: Record<string, number> = {
      ORDER_NOT_FOUND: 404,
      NOT_ON_HOLD: 400,
      INVALID_PREVIOUS_STAGE: 400,
    };

    console.error("Resume order error:", error);

    res.status(errorCodes[message] ?? 500).json({
      error: errorCodes[message]
        ? message
        : "Could not resume order",
    });
  }
});

// GET history for a specific order
ordersRouter.get("/orders/:id/history", async (req, res) => {
  try {
    const id = String(req.params.id);

    const order = await prisma.order.findUnique({
      where: { id },
      select: { id: true },
    });

    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }

    const history = await prisma.orderHistory.findMany({
      where: { orderId: id },
      orderBy: { createdAt: "desc" },
    });

    res.json(history);
  } catch (error) {
    console.error("Order history error:", error);
    res.status(500).json({ error: "Could not fetch order history" });
  }
});

// POST customer order tracking
ordersRouter.post("/customer/track", async (req, res) => {
  try {
    const credentials = validateTrackingCredentials(
      req.body?.reference,
      req.body?.email
    );

    if (!credentials.valid) {
      return res.status(400).json({
        error: credentials.error,
      });
    }

    const { reference, email } = credentials.value;

    const order = await prisma.order.findFirst({
      where: {
        reference,
        email,
      },
    });

    if (!order) {
      return res.status(404).json({
        error: "No matching order found",
      });
    }

    // Only customer-safe information is returned.
    res.json({
      reference: order.reference,
      customerName: order.customerName,
      service: order.service,
      receivedOn: order.receivedOn,
      stage: order.stage,
      dueDate: order.dueDate,
      status: getOrderStatus(order.dueDate, order.stage),
    });
  } catch (error) {
    console.error("Customer tracking error:", error);
    res.status(500).json({ error: "Could not track order" });
  }
});