import { useCallback, useEffect, useMemo, useState } from "react";

import StatsCards from "../components/dashboard/StatsCards";
import PriorityQueue from "../components/dashboard/PriorityQueue";
import HeldOrders from "../components/dashboard/HeldOrders";
import OrdersTable from "../components/orders/OrdersTable";
import OrderHistoryModal from "../components/orders/OrderHistoryModal";

import {
  getOrders,
  updateOrder,
  getOrderHistory,
} from "../services/orderService";

import {
  getPriorityOrders,
  getHeldOrders,
} from "../utils/priority";

import type {
  Order,
  OrderAction,
  HistoryEntry,
} from "../types/order";

function OperationsPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");

  const [historyOrder, setHistoryOrder] = useState<Order | null>(null);
  const [historyEntries, setHistoryEntries] = useState<HistoryEntry[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState("");

  const loadOrders = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getOrders();
      setOrders(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not load orders"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadOrders();
  }, [loadOrders]);

  async function handleAction(
    order: Order,
    action: OrderAction
  ): Promise<void> {
    const changedBy = window.prompt("Enter your name (staff):");

    if (!changedBy?.trim()) return;

    let reason: string | undefined;

    if (action === "hold") {
      reason = window.prompt(
        "Enter the reason for the hold:"
      )?.trim();

      if (!reason) {
        window.alert("A hold reason is required.");
        return;
      }
    }

    try {
      setBusyId(order.id);

      await updateOrder(
        order.id,
        action,
        changedBy.trim(),
        reason
      );

      await loadOrders();
    } catch (err) {
      window.alert(
        err instanceof Error ? err.message : "Action failed"
      );
    } finally {
      setBusyId("");
    }
  }

  async function handleHistory(order: Order): Promise<void> {
    setHistoryOrder(order);
    setHistoryEntries([]);
    setHistoryError("");
    setHistoryLoading(true);

    try {
      const data = await getOrderHistory(order.id);
      setHistoryEntries(data);
    } catch (err) {
      setHistoryError(
        err instanceof Error
          ? err.message
          : "Could not load order history"
      );
    } finally {
      setHistoryLoading(false);
    }
  }

  const priorityOrders = useMemo(
    () => getPriorityOrders(orders),
    [orders]
  );

  const heldOrders = useMemo(
    () => getHeldOrders(orders),
    [orders]
  );

  const handleResume = useCallback(
    (order: Order): void => {
      void handleAction(order, "resume");
    },
    []
  );

  const handleShowHistory = useCallback(
    (order: Order): void => {
      void handleHistory(order);
    },
    []
  );

  return (
    <>
      <section className="intro">
        <div>
          <span className="section-kicker">OPERATIONS</span>
          <h2>Order overview</h2>
          <p className="subtitle">
            Review pending work, deadlines and order progress.
          </p>
        </div>

        <button
          className="refresh-button"
          onClick={() => void loadOrders()}
          disabled={loading}
        >
          {loading ? "Refreshing..." : "Refresh orders"}
        </button>
      </section>

      <StatsCards orders={orders} />

      {error && (
        <div className="error-banner">{error}</div>
      )}

      {loading && orders.length === 0 ? (
        <div className="empty-state">Loading orders...</div>
      ) : (
        <>
          <PriorityQueue orders={priorityOrders} />

          <HeldOrders
            orders={heldOrders}
            busyId={busyId}
            onResume={handleResume}
            onHistory={handleShowHistory}
          />

          <OrdersTable
            orders={orders}
            loading={loading}
            error=""
            busyId={busyId}
            onAction={handleAction}
            onHistory={handleHistory}
          />
        </>
      )}

      <footer>
        PaperTrail · Operations workspace · 11 January 2027
      </footer>

      <OrderHistoryModal
        order={historyOrder}
        entries={historyEntries}
        loading={historyLoading}
        error={historyError}
        onClose={() => setHistoryOrder(null)}
      />
    </>
  );
}

export default OperationsPage;