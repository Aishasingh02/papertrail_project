import type { View } from "../../types/order";

type Props = {
  view: View;
  onViewChange: (view: View) => void;
};

export default function Navbar({ view, onViewChange }: Props) {
  return (
    <header className="topbar">
      <div className="brand">
        <div className="brand-mark">PT</div>
        <div>
          <h1>PaperTrail</h1>
          <p>Document operations</p>
        </div>
      </div>

      <nav className="main-nav">
        <button
          className={view === "operations" ? "active" : ""}
          onClick={() => onViewChange("operations")}
        >
          Operations
        </button>

        <button
          className={view === "tracking" ? "active" : ""}
          onClick={() => onViewChange("tracking")}
        >
          Customer tracking
        </button>
      </nav>

      <div className="today">
        <span className="live-dot" />
        <span>11 Jan 2027</span>
      </div>
    </header>
  );
}