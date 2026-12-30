import { useState, type FormEvent } from "react";

type TrackingResult = {
  reference: string;
  customerName: string;
  service: string;
  receivedOn: string;
  stage: string;
  dueDate: string;
  status: {
    late: boolean;
    atRisk: boolean;
  };
};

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

  async function trackOrder(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setResult(null);

    if (!reference.trim() || !email.trim()) {
      setError("Please enter both your reference number and email.");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch("/api/customer/track", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          reference: reference.trim(),
          email: email.trim().toLowerCase(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to find your order.");
      }

      setResult(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  const currentIndex =
    result?.stage === "ON_HOLD"
      ? -1
      : stages.indexOf(result?.stage ?? "");

  return (
    <section className="tracking-page">
      <div className="tracking-heading">
        <p className="eyebrow">CUSTOMER PORTAL</p>
        <h2>Track your document</h2>
        <p>Check the progress of your document request securely.</p>
      </div>

      <form className="tracking-form" onSubmit={trackOrder}>
        <label htmlFor="reference">Order reference</label>
        <input
          id="reference"
          value={reference}
          onChange={(e) => setReference(e.target.value)}
          placeholder="Example: PT-1001"
          required
        />

        <label htmlFor="email">Registered email address</label>
        <input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          required
        />

        <button type="submit" disabled={loading}>
          {loading ? "Checking..." : "Track my order"}
        </button>

        {error && <p className="tracking-error">{error}</p>}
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
            Service: <strong>{result.service.replaceAll("_", " ")}</strong>
          </p>

          <p>
            Received on: <strong>{result.receivedOn}</strong>
          </p>

          <p>
            Estimated service deadline: <strong>{result.dueDate}</strong>
          </p>

          {result.stage === "ON_HOLD" ? (
            <p className="tracking-notice">
              Your order is temporarily paused. Please contact our support
              team for assistance.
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