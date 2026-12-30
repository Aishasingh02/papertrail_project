import type { Order } from "../../types/order";

type Props = {
  orders: Order[];
  busyId: string;
  onResume: (order: Order) => void;
  onHistory: (order: Order) => void;
};

function HeldOrders({
  orders,
  busyId,
  onResume,
  onHistory,
}: Props) {
  if (orders.length === 0) {
    return null;
  }

  return (
    <section className="held-panel">
      <div className="section-heading">
        <div>
          <h3>Orders on hold</h3>
          <p>Orders awaiting further action.</p>
        </div>

        <span className="priority-count">
          {orders.length} held
        </span>
      </div>

      <div className="held-list">
        {orders.map((order) => (
          <div className="held-row" key={order.id}>
            <strong>{order.reference}</strong>

            <span>{order.customerName}</span>

            <span className="hold-reason">
              {order.holdReason ||
                "Legacy hold — no reason recorded"}
            </span>

            <button
              className="action-button secondary"
              onClick={() => onHistory(order)}
            >
              History
            </button>

            <button
              className="action-button resume"
              disabled={busyId === order.id}
              onClick={() => onResume(order)}
            >
              Resume
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}

export default HeldOrders;