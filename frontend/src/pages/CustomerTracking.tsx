import { useState, type FormEvent } from "react";
import { trackCustomerOrder } from "../services/orderService";
import type { TrackingResult } from "../types/order";

const stages = [
  "RECEIVED",
  "DOCS_CHECKED",
  "SUBMITTED",
  "ISSUED",
  "DELIVERED",
];

function CustomerTracking() {
  const [reference, setReference] = useState("");
  const [email, setEmail] = useState("");
  const [result, setResult] = useState<TrackingResult | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function trackOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setResult(null);

    try {
      setLoading(true);

      const data = await trackCustomerOrder(
        reference.trim(),
        email.trim().toLowerCase()
      );

      setResult(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to find your order."
      );
    } finally {
      setLoading(false);
    }
  }

  const currentIndex = result
    ? stages.indexOf(result.stage)
    : -1;

  return (
    <section className="tracking-page">
      <div className="tracking-heading">
        <span className="section-kicker">CUSTOMER PORTAL</span>
        <h2>Track your document</h2>
        <p>
          Enter your order reference and registered email to check
          the current progress.
        </p>
      </div>

      <form className="tracking-form" onSubmit={trackOrder}>
        <label htmlFor="reference">Order reference</label>

        <input
          id="reference"
          value={reference}
          onChange={(event) => setReference(event.target.value)}
          placeholder="Example: PT-1001"
          required
        />

        <label htmlFor="email">Registered email address</label>

        <input
          id="email"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="you@example.com"
          required
        />

        <button type="submit" disabled={loading}>
          {loading ? "Checking..." : "Find my order"}
        </button>

        {error && (
          <p className="tracking-error">{error}</p>
        )}
      </form>

      {result && (
        <div className="tracking-result">
          <div className="result-header">
            <div>
              <span className="result-label">ORDER REFERENCE</span>
              <h3>{result.reference}</h3>
            </div>

            <span className="stage-badge">
              {result.stage === "ON_HOLD"
                ? "PROCESSING PAUSED"
                : result.stage.replaceAll("_", " ")}
            </span>
          </div>

          <p>Hello, {result.customerName}.</p>

          <p>
            Service:{" "}
            <strong>
              {result.service.replaceAll("_", " ")}
            </strong>
          </p>

          <p>
            Received on: <strong>{result.receivedOn}</strong>
          </p>

          <p>
            Estimated service deadline:{" "}
            <strong>{result.dueDate}</strong>
          </p>

          {result.stage === "ON_HOLD" ? (
            <p className="tracking-notice">
              Your order is temporarily paused. Please contact our
              support team for assistance.
            </p>
          ) : (
            <>
              <h4>Processing progress</h4>

              <div className="progress-steps">
                {stages.map((stage, index) => (
                  <div
                    key={stage}
                    className={`progress-step ${
                      index <= currentIndex ? "completed" : ""
                    }`}
                  >
                    <span>{index + 1}</span>
                    <small>{stage.replaceAll("_", " ")}</small>
                  </div>
                ))}
              </div>
            </>
          )}

          {result.stage !== "DELIVERED" && result.status.late && (
            <p className="tracking-notice">
              Your order has passed its estimated service deadline.
            </p>
          )}

          {result.stage !== "DELIVERED" &&
            !result.status.late &&
            result.status.atRisk && (
              <p className="tracking-notice">
                Your estimated service deadline is approaching.
              </p>
            )}

          {result.stage === "DELIVERED" && (
            <p className="tracking-success">
              Your document has been delivered successfully.
            </p>
          )}
        </div>
      )}
    </section>
  );
}

export default CustomerTracking;