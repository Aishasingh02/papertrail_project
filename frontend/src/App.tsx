import { useEffect, useState } from "react";

export default function App() {
  const [status, setStatus] = useState("Checking...");

  useEffect(() => {
    fetch("/api/health")
      .then((response) => response.json())
      .then((data) => setStatus(data.status))
      .catch(() => setStatus("Backend unavailable"));
  }, []);

  return (
    <main className="p-8">
      <h1 className="text-3xl font-bold">PaperTrail</h1>
      <p className="mt-4">Backend status: {status}</p>
    </main>
  );
}