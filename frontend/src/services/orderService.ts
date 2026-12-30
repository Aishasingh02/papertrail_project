import type {
  Order,
  OrderAction,
  HistoryEntry,
  TrackingResult,
} from "../types/order";

async function apiRequest<T>(
  url: string,
  options?: RequestInit
): Promise<T> {
  const response = await fetch(url, options);

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || "Request failed");
  }

  return data as T;
}

export function getOrders(): Promise<Order[]> {
  return apiRequest<Order[]>("/api/orders");
}

export function updateOrder(
  id: string,
  action: OrderAction,
  changedBy: string,
  reason?: string
): Promise<Order> {
  return apiRequest<Order>(
    `/api/orders/${id}/${action}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        changedBy,
        ...(reason ? { reason } : {}),
      }),
    }
  );
}

export function getOrderHistory(
  id: string
): Promise<HistoryEntry[]> {
  return apiRequest<HistoryEntry[]>(
    `/api/orders/${id}/history`
  );
}

export function trackCustomerOrder(
  reference: string,
  email: string
): Promise<TrackingResult> {
  return apiRequest<TrackingResult>(
    "/api/customer/track",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ reference, email }),
    }
  );
}