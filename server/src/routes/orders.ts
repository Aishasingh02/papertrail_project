import { Router } from "express";
import { prisma } from "../lib/prisma.js";
import { BUSINESS_TODAY, getOrderStatus } from "../utils/dates.js";

export const ordersRouter = Router();

const stages = [
  "RECEIVED",
  "DOCS_CHECKED",
  "SUBMITTED",
  "ISSUED",
  "DELIVERED",
];

// GET all orders with optional filters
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
    console.error(error);
    res.status(500).json({ error: "Could not fetch orders" });
  }
});

// POST advance order to next stage
ordersRouter.post("/orders/:id/advance", async (req, res) => {
  try {
    const id = String(req.params.id);
    const changedBy = String(req.body?.changedBy ?? "").trim();

    if (!changedBy) {
      return res.status(400).json({
        error: "Staff name is required",
      });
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
          changedBy,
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

    console.error(error);

    res.status(errorCodes[message] ?? 500).json({
      error: errorCodes[message]
        ? message
        : "Could not advance order",
    });
  }
});

// POST put an order on hold
ordersRouter.post("/orders/:id/hold", async (req, res) => {
  try {
    const id = String(req.params.id);
    const reason = String(req.body?.reason ?? "").trim();
    const changedBy = String(req.body?.changedBy ?? "").trim();

    if (!reason) {
      return res.status(400).json({
        error: "Hold reason is required",
      });
    }

    if (!changedBy) {
      return res.status(400).json({
        error: "Staff name is required",
      });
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
          holdReason: reason,
        },
      });

      await tx.orderHistory.create({
        data: {
          orderId: id,
          action: "ORDER_ON_HOLD",
          oldValue: order.stage,
          newValue: `ON_HOLD: ${reason}`,
          changedBy,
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

    console.error(error);

    res.status(errorCodes[message] ?? 500).json({
      error: errorCodes[message]
        ? message
        : "Could not put order on hold",
    });
  }
});

// POST resume an order from hold
ordersRouter.post("/orders/:id/resume", async (req, res) => {
  try {
    const id = String(req.params.id);
    const changedBy = String(req.body?.changedBy ?? "").trim();

    if (!changedBy) {
      return res.status(400).json({
        error: "Staff name is required",
      });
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
          changedBy,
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

    console.error(error);

    res.status(errorCodes[message] ?? 500).json({
      error: errorCodes[message]
        ? message
        : "Could not resume order",
    });
  }
});

// GET order history
ordersRouter.get("/orders/:id/history", async (req, res) => {
  try {
    const id = String(req.params.id);

    const history = await prisma.orderHistory.findMany({
      where: { orderId: id },
      orderBy: { createdAt: "desc" },
    });

    res.json(history);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Could not fetch history" });
  }
});

// POST customer tracking
ordersRouter.post("/customer/track", async (req, res) => {
  try {
    const reference = String(req.body?.reference ?? "").trim();
    const email = String(req.body?.email ?? "")
      .trim()
      .toLowerCase();

    if (!reference || !email) {
      return res.status(400).json({
        error: "Reference and email are required",
      });
    }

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

    // Return customer-safe information only.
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
    console.error(error);
    res.status(500).json({
      error: "Could not track order",
    });
  }
});