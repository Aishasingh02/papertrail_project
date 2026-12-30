import { useState } from "react";

import Navbar from "./components/layout/Navbar";
import OperationsPage from "./pages/OperationsPage";
import CustomerTracking from "./pages/CustomerTracking";

import type { View } from "./types/order";

import "./App.css";

function App() {
  const [view, setView] = useState<View>("operations");

  return (
    <main className="dashboard">
      <Navbar
        view={view}
        onViewChange={setView}
      />

      {view === "operations" ? (
        <OperationsPage />
      ) : (
        <CustomerTracking />
      )}
    </main>
  );
}

export default App;