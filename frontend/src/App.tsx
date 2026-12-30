import { useEffect, useMemo, useState } from "react";
import CustomerTracking from "./CustomerTracking";
import "./App.css";

type Order = {
  id: string;
  reference: string;
  customerName: string;
  email: string;
  service: string;
  receivedOn: string;
  stage: string;
  stageSince: string;
  dueDate: string;
  neededBy: string | null;
  heldFrom: string | null;
  holdReason: string | null;
  late: boolean;
  atRisk: boolean;
};

const stages = [
  "RECEIVED",
  "DOCS_CHECKED",
  "SUBMITTED",
  "ISSUED",
  "DELIVERED",
];

function App() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [view, setView] = useState<"operations" | "tracking">(
    "operations"
  );

  const [stageFilter, setStageFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");

  // Fetch orders from the backend
  async function loadOrders() {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("/api/orders");

      if (!response.ok) {
        throw new Error("Could not load orders");
      }

      const data: Order[] = await response.json();
      setOrders(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadOrders();
  }, []);

  // Advance, hold or resume an order
  async function performAction(
    order: Order,
    action: "advance" | "hold" | "resume"
  ) {
    const changedBy = window.prompt("Enter your name (staff):");

    if (!changedBy?.trim()) return;

    const body: {
      changedBy: string;
      reason?: string;
    } = {
      changedBy: changedBy.trim(),
    };

    if (action === "hold") {
      const reason = window.prompt(
        "Enter the reason for putting this order on hold:"
      );

      if (!reason?.trim()) {
        window.alert("A hold reason is required.");
        return;
      }

      body.reason = reason.trim();
    }

    try {
      setBusyId(order.id);

      const response = await fetch(
        `/api/orders/${order.id}/${action}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(body),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Action failed");
      }

      await loadOrders();

    } catch (err) {
      window.alert(
        err instanceof Error ? err.message : "Action failed"
      );
    } finally {
      setBusyId("");
    }
  }

  // Apply dashboard filters
  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const matchesStage =
        stageFilter === "ALL" ||
        order.stage === stageFilter;

      const matchesStatus =
        statusFilter === "ALL" ||
        (statusFilter === "LATE" && order.late) ||
        (statusFilter === "AT_RISK" && order.atRisk);

      return matchesStage && matchesStatus;
    });
  }, [orders, stageFilter, statusFilter]);

  // Rank the 10 most urgent actionable orders
  const priorityOrders = useMemo(() => {
    const actionable = orders.filter(
      (order) =>
        order.stage !== "DELIVERED" &&
        order.stage !== "ON_HOLD"
    );

    const ranked = [...actionable].sort((a, b) => {
      // Late orders rank first.
      const urgencyA = a.late ? 3 : a.atRisk ? 2 : 1;
      const urgencyB = b.late ? 3 : b.atRisk ? 2 : 1;

      if (urgencyA !== urgencyB) {
        return urgencyB - urgencyA;
      }

      // Earliest needed-by date ranks first.
      // Missing dates are placed last.
      const dateA = a.neededBy ?? "9999-12-31";
      const dateB = b.neededBy ?? "9999-12-31";

      if (dateA !== dateB) {
        return dateA.localeCompare(dateB);
      }

      // Older received orders break ties.
      return a.receivedOn.localeCompare(b.receivedOn);
    });

    return ranked.slice(0, 10).map((order) => ({
      ...order,
      reason: order.late
        ? "Past service deadline"
        : order.atRisk
          ? "Due within two working days"
          : "Lower urgency; selected by needed-by date",
    }));
  }, [orders]);

  // Keep held orders separate from the actionable queue.
  const heldOrders = orders.filter(
    (order) => order.stage === "ON_HOLD"
  );

  // Dashboard statistics
  const openCount = orders.filter(
    (order) => order.stage !== "DELIVERED"
  ).length;

  const lateCount = orders.filter(
    (order) => order.late
  ).length;

  const atRiskCount = orders.filter(
    (order) => order.atRisk
  ).length;

  const deliveredCount = orders.filter(
    (order) => order.stage === "DELIVERED"
  ).length;

  return (
    <main className="dashboard">

      {/* HEADER */}
      <header className="topbar">

        <div className="brand">
          <div className="brand-mark">PT</div>

          <div>
            <h1>PaperTrail</h1>
            <p>Document processing operations</p>
          </div>
        </div>

        <nav className="main-nav">

          <button
            className={view === "operations" ? "active" : ""}
            onClick={() => setView("operations")}
          >
            Operations
          </button>

          <button
            className={view === "tracking" ? "active" : ""}
            onClick={() => setView("tracking")}
          >
            Customer Tracking
          </button>

        </nav>

        <div className="today">
          <span className="live-dot" />
          <span>11 Jan 2027</span>
        </div>

      </header>

      {/* CUSTOMER TRACKING */}
      {view === "tracking" ? (

        <CustomerTracking />

      ) : (

        <>

          {/* DASHBOARD INTRO */}
          <section className="intro">

            <div>
              <p className="eyebrow">OPERATIONS</p>

              <h2>Order overview</h2>

              <p className="subtitle">
                Monitor document requests and keep processing on schedule.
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

          {/* SUMMARY CARDS */}
          <section className="stats">

            <div className="stat-card">
              <span>Open orders</span>
              <strong>{openCount}</strong>
              <small>Orders not yet delivered</small>
            </div>

            <div className="stat-card">
              <span>Late orders</span>
              <strong className="red">{lateCount}</strong>
              <small>Past service deadline</small>
            </div>

            <div className="stat-card">
              <span>At-risk orders</span>
              <strong className="amber">{atRiskCount}</strong>
              <small>Due within two working days</small>
            </div>

            <div className="stat-card">
              <span>Delivered</span>
              <strong className="green">{deliveredCount}</strong>
              <small>Completed orders</small>
            </div>

          </section>

          {/* PRIORITY QUEUE */}
          <section className="priority-panel">

            <div className="priority-heading">

              <div>
                <p className="eyebrow">WORK QUEUE</p>

                <h3>Priority orders</h3>

                <p>
                  The 10 orders requiring the earliest operational attention.
                </p>
              </div>

              <span className="priority-count">
                {priorityOrders.length} / 10 selected
              </span>

            </div>

            {priorityOrders.length === 0 ? (

              <div className="empty-state">
                No actionable orders available.
              </div>

            ) : (

              <div className="table-scroll">

                <table>

                  <thead>
                    <tr>
                      <th>Rank</th>
                      <th>Reference</th>
                      <th>Customer</th>
                      <th>Service</th>
                      <th>Due date</th>
                      <th>Needed by</th>
                      <th>Reason</th>
                    </tr>
                  </thead>

                  <tbody>

                    {priorityOrders.map((order, index) => (

                      <tr key={order.id}>

                        <td>
                          <strong>#{index + 1}</strong>
                        </td>

                        <td>
                          <strong>{order.reference}</strong>
                        </td>

                        <td>{order.customerName}</td>

                        <td>
                          {order.service.replaceAll("_", " ")}
                        </td>

                        <td>{order.dueDate}</td>

                        <td>
                          {order.neededBy ?? "Not specified"}
                        </td>

                        <td>
                          <span
                            className={
                              order.late
                                ? "status late"
                                : order.atRisk
                                  ? "status risk"
                                  : "status normal"
                            }
                          >
                            {order.reason}
                          </span>
                        </td>

                      </tr>

                    ))}

                  </tbody>

                </table>

              </div>

            )}

          </section>

          {/* HELD ORDERS */}
          {heldOrders.length > 0 && (

            <section className="held-panel">

              <div className="priority-heading">

                <div>
                  <h3>Orders on hold</h3>
                  <p>
                    These orders are excluded from the priority queue.
                  </p>
                </div>

                <span className="priority-count">
                  {heldOrders.length} on hold
                </span>

              </div>

              {heldOrders.map((order) => (

                <div className="held-row" key={order.id}>

                  <strong>{order.reference}</strong>

                  <span>{order.customerName}</span>

                  <span>
                    {order.holdReason ??
                      "Legacy hold — no reason recorded"}
                  </span>

                  <button
                    className="action-button resume"
                    disabled={busyId === order.id}
                    onClick={() =>
                      void performAction(order, "resume")
                    }
                  >
                    Resume
                  </button>

                </div>

              ))}

            </section>

          )}

          {/* ALL ORDERS */}
          <section className="orders-panel">

            <div className="panel-heading">

              <div>
                <h3>All orders</h3>
                <p>{filteredOrders.length} orders displayed</p>
              </div>

              <div className="filters">

                <select
                  value={stageFilter}
                  onChange={(e) =>
                    setStageFilter(e.target.value)
                  }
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
                  onChange={(e) =>
                    setStatusFilter(e.target.value)
                  }
                >
                  <option value="ALL">All urgency levels</option>
                  <option value="LATE">Late</option>
                  <option value="AT_RISK">At risk</option>
                </select>

              </div>

            </div>

            {error && (
              <div className="error-banner">{error}</div>
            )}

            {loading ? (

              <div className="empty-state">
                Loading orders...
              </div>

            ) : filteredOrders.length === 0 ? (

              <div className="empty-state">
                No orders match these filters.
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
                          <small>
                            Received {order.receivedOn}
                          </small>
                        </td>

                        <td>{order.customerName}</td>

                        <td>
                          {order.service.replaceAll("_", " ")}
                        </td>

                        <td>

                          <span
                            className={`stage-badge ${
                              order.stage === "ON_HOLD"
                                ? "held"
                                : ""
                            }`}
                          >
                            {order.stage.replaceAll("_", " ")}
                          </span>

                        </td>

                        <td>{order.dueDate}</td>

                        <td>

                          {order.stage === "DELIVERED" ? (

                            <span className="status delivered">
                              Delivered
                            </span>

                          ) : order.late ? (

                            <span className="status late">
                              Late
                            </span>

                          ) : order.atRisk ? (

                            <span className="status risk">
                              At risk
                            </span>

                          ) : (

                            <span className="status normal">
                              On track
                            </span>

                          )}

                        </td>

                        <td>

                          <div className="actions">

                            {order.stage === "ON_HOLD" ? (

                              <button
                                className="action-button resume"
                                disabled={busyId === order.id}
                                onClick={() =>
                                  void performAction(order, "resume")
                                }
                              >
                                Resume
                              </button>

                            ) : order.stage !== "DELIVERED" ? (

                              <>

                                <button
                                  className="action-button advance"
                                  disabled={busyId === order.id}
                                  onClick={() =>
                                    void performAction(
                                      order,
                                      "advance"
                                    )
                                  }
                                >
                                  Next stage
                                </button>

                                <button
                                  className="action-button hold"
                                  disabled={busyId === order.id}
                                  onClick={() =>
                                    void performAction(order, "hold")
                                  }
                                >
                                  Hold
                                </button>

                              </>

                            ) : (

                              <span className="muted">
                                Completed
                              </span>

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

          <footer>
            PaperTrail · Operations workspace · 11 January 2027
          </footer>

        </>

      )}

    </main>
  );
}

export default App;