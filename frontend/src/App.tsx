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
  const [stageFilter, setStageFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [view, setView] = useState<"operations" | "tracking">(
    "operations"
  );

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");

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
        "Why is this order being put on hold?"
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

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Action failed");
      }

      await loadOrders();

      window.alert("Order updated successfully.");
    } catch (err) {
      window.alert(
        err instanceof Error ? err.message : "Action failed"
      );
    } finally {
      setBusyId("");
    }
  }

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const matchesStage =
        stageFilter === "ALL" || order.stage === stageFilter;

      const matchesStatus =
        statusFilter === "ALL" ||
        (statusFilter === "LATE" && order.late) ||
        (statusFilter === "AT_RISK" && order.atRisk);

      return matchesStage && matchesStatus;
    });
  }, [orders, stageFilter, statusFilter]);

  const lateCount = orders.filter((order) => order.late).length;

  const atRiskCount = orders.filter(
    (order) => order.atRisk
  ).length;

  const openCount = orders.filter(
    (order) => order.stage !== "DELIVERED"
  ).length;

  const heldCount = orders.filter(
    (order) => order.stage === "ON_HOLD"
  ).length;

  return (
    <main className="dashboard">
      {/* Top Navigation */}
      <header className="topbar">
        <div className="brand">
          <div className="brand-mark">P</div>

          <div>
            <h1>PaperTrail</h1>
            <p>Document operations workspace</p>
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
          Operations dashboard
          <span className="date-label">11 Jan 2027</span>
        </div>
      </header>

      {/* Customer Tracking Page */}
      {view === "tracking" ? (
        <CustomerTracking />
      ) : (
        <>
          {/* Operations Dashboard */}
          <section className="intro">
            <div>
              <p className="eyebrow">OPERATIONS</p>

              <h2>Order overview</h2>

              <p className="subtitle">
                Track document requests, monitor deadlines and manage
                progress.
              </p>
            </div>

            <button
              className="refresh-button"
              onClick={() => void loadOrders()}
            >
              ↻ Refresh orders
            </button>
          </section>

          {/* Summary Cards */}
          <section className="stats">
            <div className="stat-card">
              <span>Total open orders</span>
              <strong>{openCount}</strong>
              <small>Across all services</small>
            </div>

            <div className="stat-card">
              <span>Late orders</span>
              <strong className="red">{lateCount}</strong>
              <small>Past their service deadline</small>
            </div>

            <div className="stat-card">
              <span>At-risk orders</span>
              <strong className="amber">{atRiskCount}</strong>
              <small>Due within two working days</small>
            </div>

            <div className="stat-card">
              <span>On hold</span>
              <strong>{heldCount}</strong>
              <small>Waiting for action</small>
            </div>
          </section>

          {/* Orders Table */}
          <section className="orders-panel">
            <div className="panel-heading">
              <div>
                <h3>All orders</h3>
                <p>{filteredOrders.length} orders displayed</p>
              </div>

              <div className="filters">
                <select
                  value={stageFilter}
                  onChange={(e) => setStageFilter(e.target.value)}
                  aria-label="Filter by stage"
                >
                  <option value="ALL">All stages</option>

                  {stages.map((stage) => (
                    <option key={stage} value={stage}>
                      {stage.replaceAll("_", " ")}
                    </option>
                  ))}

                  <option value="ON_HOLD">ON HOLD</option>
                </select>

                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  aria-label="Filter by urgency"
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
                              order.stage === "ON_HOLD" ? "held" : ""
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
            PaperTrail · Internal operations · Business date: 11
            January 2027
          </footer>
        </>
      )}
    </main>
  );
}

export default App;