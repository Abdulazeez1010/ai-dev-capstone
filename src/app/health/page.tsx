async function getHealth() {
  const base = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const res = await fetch(`${base}/api/health`, { cache: "no-store" });
  return res.json();
}

export default async function HealthPage() {
  const data = await getHealth();
  return (
    <div>
      <h1 className="text-2xl font-[family-name:var(--font-lora)] mb-4">System Health</h1>
      <pre className="bg-white p-4 rounded-md border border-gray-200 text-sm">
        {JSON.stringify(data, null, 2)}
      </pre>
    </div>
  );
}