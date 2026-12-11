import { getAppHealth } from "@/lib/health";

export default function HomePage() {
  const health = getAppHealth();

  return (
    <main style={{ padding: "2rem", fontFamily: "system-ui, sans-serif" }}>
      <h1>Luiz Castilho</h1>
      <p>Senior Full Stack Engineer · AI Engineer · Systems Architect</p>
      <p>Workspace status: {health.status}</p>
    </main>
  );
}
