import type {
  HistoryEntry,
  Order,
} from "../../types/order";

type Props = {
  order: Order | null;
  entries: HistoryEntry[];
  loading: boolean;
  error: string;
  onClose: () => void;
};

export default function OrderHistoryModal({
  order,
  entries,
  loading,
  error,
  onClose,
}: Props) {
  if (!order) return null;

  return (
    <div className="history-overlay" onClick={onClose}>
      <div
        className="history-modal"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="history-header">
          <div>
            <span className="section-kicker">ORDER ACTIVITY</span>
            <h3>{order.reference}</h3>
            <p>{order.customerName}</p>
          </div>

          <button
            className="close-history"
            onClick={onClose}
            aria-label="Close history"
          >
            ×
          </button>
        </div>

        {loading ? (
          <div className="empty-state">Loading history...</div>
        ) : error ? (
          <div className="error-banner">{error}</div>
        ) : entries.length === 0 ? (
          <div className="empty-state">
            No recorded changes for this order yet.
          </div>
        ) : (
          <div className="history-list">
            {entries.map((entry) => (
              <div className="history-entry" key={entry.id}>
                <div className="history-entry-title">
                  <strong>{entry.action.replaceAll("_", " ")}</strong>
                  <span>
                    {new Date(entry.createdAt).toLocaleString()}
                  </span>
                </div>

                <p className="history-change">
                  {entry.oldValue ?? "New"} → {entry.newValue ?? "—"}
                </p>

                <small>Updated by {entry.changedBy}</small>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}