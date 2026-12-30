import type { Order, PriorityOrder } from "../types/order";

type UrgencyLevel = 1 | 2 | 3;

function getUrgencyLevel(order: Order): UrgencyLevel {
  if (order.late) return 3;
  if (order.atRisk) return 2;
  return 1;
}

function compareDates(
  first: string | null,
  second: string | null
): number {
  const dateA = first ?? "9999-12-31";
  const dateB = second ?? "9999-12-31";

  return dateA.localeCompare(dateB);
}

function getPriorityReason(order: Order): string {
  if (order.late) {
    return "Service deadline has passed";
  }

  if (order.atRisk) {
    return "Service deadline approaching";
  }

  if (order.neededBy && order.neededBy < order.dueDate) {
    return "Customer requested earlier completion";
  }

  return "Ranked by service deadline and receipt date";
}

export function getPriorityOrders(
  orders: Order[]
): PriorityOrder[] {
  const actionableOrders = orders.filter(
    (order) =>
      order.stage !== "DELIVERED" &&
      order.stage !== "ON_HOLD"
  );

  const rankedOrders = [...actionableOrders].sort((a, b) => {
    const urgencyDifference =
      getUrgencyLevel(b) - getUrgencyLevel(a);

    if (urgencyDifference !== 0) {
      return urgencyDifference;
    }

    const requestedDateDifference = compareDates(
      a.neededBy,
      b.neededBy
    );

    if (requestedDateDifference !== 0) {
      return requestedDateDifference;
    }

    const dueDateDifference = compareDates(
      a.dueDate,
      b.dueDate
    );

    if (dueDateDifference !== 0) {
      return dueDateDifference;
    }

    const receivedDateDifference = compareDates(
      a.receivedOn,
      b.receivedOn
    );

    if (receivedDateDifference !== 0) {
      return receivedDateDifference;
    }

    return a.reference.localeCompare(b.reference);
  });

  return rankedOrders.slice(0, 10).map((order) => ({
    ...order,
    reason: getPriorityReason(order),
  }));
}

export function getHeldOrders(orders: Order[]): Order[] {
  return orders.filter(
    (order) => order.stage === "ON_HOLD"
  );
}