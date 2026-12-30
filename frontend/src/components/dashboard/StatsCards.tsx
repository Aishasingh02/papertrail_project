import type { Order } from "../../types/order";

type Props = {
  orders: Order[];
};

export default function StatsCards({ orders }: Props) {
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

  const stats = [
    {
      label: "Open orders",
      value: openCount,
      description: "Not yet delivered",
      className: "",
    },
    {
      label: "Late orders",
      value: lateCount,
      description: "Past service deadline",
      className: "red",
    },
    {
      label: "At-risk orders",
      value: atRiskCount,
      description: "Due within two working days",
      className: "amber",
    },
    {
      label: "Delivered",
      value: deliveredCount,
      description: "Completed orders",
      className: "green",
    },
  ];

  return (
    <section className="stats">
      {stats.map((stat) => (
        <div className="stat-card" key={stat.label}>
          <span>{stat.label}</span>
          <strong className={stat.className}>
            {stat.value}
          </strong>
          <small>{stat.description}</small>
        </div>
      ))}
    </section>
  );
}