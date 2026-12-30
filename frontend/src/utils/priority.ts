import type { Order, PriorityOrder } from "../types/order";

export function getPriorityOrders(
  orders: Order[]
): PriorityOrder[] {
  const actionable = orders.filter(
    (order) =>
      order.stage !== "DELIVERED" &&
      order.stage !== "ON_HOLD"
  );

  const ranked = [...actionable].sort((a, b) => {
    const urgencyA = a.late ? 3 : a.atRisk ? 2 : 1;
    const urgencyB = b.late ? 3 : b.atRisk ? 2 : 1;

    if (urgencyA !== urgencyB) {
      return urgencyB - urgencyA;
    }

    const dateA = a.neededBy ?? "9999-12-31";
    const dateB = b.neededBy ?? "9999-12-31";

    if (dateA !== dateB) {
      return dateA.localeCompare(dateB);
    }

    return a.receivedOn.localeCompare(b.receivedOn);
  });

  return ranked.slice(0, 10).map((order) => ({
    ...order,
    reason: order.late
      ? "Past service deadline"
      : order.atRisk
        ? "Due within two working days"
        : "Ranked by requested date",
  }));
}

export function getHeldOrders(orders: Order[]): Order[] {
  return orders.filter((order) => order.stage === "ON_HOLD");
}