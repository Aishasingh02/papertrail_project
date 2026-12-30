import type { PriorityOrder } from "../../types/order";

type Props = {
  orders: PriorityOrder[];
};

function PriorityQueue({ orders }: Props) {
  return (
    <section className="priority-panel">
      <div className="section-heading">
        <div>
          <span className="section-kicker">WORK QUEUE</span>
          <h3>Priority orders</h3>
          <p>
            Orders recommended for operational attention.
          </p>
        </div>

        <span className="priority-count">
          {orders.length} / 10 selected
        </span>
      </div>

      {orders.length === 0 ? (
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
              {orders.map((order, index) => (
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

                  <td>{order.neededBy ?? "Not specified"}</td>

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
  );
}

export default PriorityQueue;