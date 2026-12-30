
import { useMemo, useState } from "react";
import type { Order, OrderAction } from "../../types/order";

const stages = [
  "RECEIVED",
  "DOCS_CHECKED",
  "SUBMITTED",
  "ISSUED",
  "DELIVERED",
];

type Props = {
  orders: Order[];
  loading: boolean;
  error: string;
  busyId: string;
  onAction: (order: Order, action: OrderAction) => void;
  onHistory: (order: Order) => void;
};

export default function OrdersTable({
  orders,
  loading,
  error,
  busyId,
  onAction,
  onHistory,
}: Props) {
  const [stageFilter, setStageFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [search, setSearch] = useState("");

  const filteredOrders = useMemo(() => {
    const query = search.trim().toLowerCase();

    return orders.filter((order) => {
      const matchesSearch =
        !query ||
        order.reference.toLowerCase().includes(query) ||
        order.customerName.toLowerCase().includes(query) ||
        order.email.toLowerCase().includes(query) ||
        order.service.toLowerCase().replaceAll("_", " ").includes(query);

      const matchesStage =
        stageFilter === "ALL" || order.stage === stageFilter;

      const matchesStatus =
        statusFilter === "ALL" ||
        (statusFilter === "LATE" && order.late) ||
        (statusFilter === "AT_RISK" && order.atRisk);

      return matchesSearch && matchesStage && matchesStatus;
    });
  }, [orders, stageFilter, statusFilter, search]);

  return (
    <section className="orders-panel">
      <div className="panel-heading">
        <div>
          <h3>All orders</h3>
          <p>{filteredOrders.length} orders displayed</p>
        </div>

        <div className="filters">
          <input
            type="search"
            className="search-input"
            placeholder="Search reference, customer, email..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            aria-label="Search orders"
          />

          <select
            value={stageFilter}
            onChange={(event) => setStageFilter(event.target.value)}
            aria-label="Filter by stage"
          >
            <option value="ALL">All stages</option>
            {stages.map((stage) => (
              <option key={stage} value={stage}>
                {stage.replaceAll("_", " ")}
              </option>
            ))}
            <option value="ON_HOLD">On hold</option>
          </select>

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            aria-label="Filter by urgency"
          >
            <option value="ALL">All urgency levels</option>
            <option value="LATE">Late</option>
            <option value="AT_RISK">At risk</option>
          </select>
        </div>
      </div>

      {error && <div className="error-banner">{error}</div>}

      {loading ? (
        <div className="empty-state">Loading orders...</div>
      ) : filteredOrders.length === 0 ? (
        <div className="empty-state">
          No orders match your search or filters.
        </div>
      ) : (
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Order</th>
                <th>Customer</th>
                <th>Service</th>
                <th>Stage</th>
                <th>Due date</th>
                <th>Urgency</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredOrders.map((order) => (
                <tr key={order.id}>
                  <td>
                    <strong>{order.reference}</strong>
                    <small>Received {order.receivedOn}</small>
                  </td>

                  <td>{order.customerName}</td>
                  <td>{order.service.replaceAll("_", " ")}</td>

                  <td>
                    <span
                      className={`stage-badge ${
                        order.stage === "ON_HOLD" ? "held" : ""
                      }`}
                    >
                      {order.stage.replaceAll("_", " ")}
                    </span>
                  </td>

                  <td>{order.dueDate}</td>

                  <td>
                    {order.stage === "DELIVERED" ? (
                      <span className="status delivered">Delivered</span>
                    ) : order.late ? (
                      <span className="status late">Late</span>
                    ) : order.atRisk ? (
                      <span className="status risk">At risk</span>
                    ) : (
                      <span className="status normal">On track</span>
                    )}
                  </td>

                  <td>
                    <div className="actions">
                      <button
                        className="action-button secondary"
                        onClick={() => onHistory(order)}
                      >
                        History
                      </button>

                      {order.stage === "ON_HOLD" ? (
                        <button
                          className="action-button resume"
                          disabled={busyId === order.id}
                          onClick={() => onAction(order, "resume")}
                        >
                          Resume
                        </button>
                      ) : order.stage !== "DELIVERED" ? (
                        <>
                          <button
                            className="action-button advance"
                            disabled={busyId === order.id}
                            onClick={() => onAction(order, "advance")}
                          >
                            Next stage
                          </button>

                          <button
                            className="action-button hold"
                            disabled={busyId === order.id}
                            onClick={() => onAction(order, "hold")}
                          >
                            Hold
                          </button>
                        </>
                      ) : (
                        <span className="muted">Completed</span>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
