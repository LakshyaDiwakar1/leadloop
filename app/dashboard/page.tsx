"use client";
import { useEffect, useState } from "react";

export default function Dashboard() {
  const [s, setS] = useState<any>(null);
  const [advice, setAdvice] = useState("");
  useEffect(() => { fetch("/api/stats").then((r) => r.json()).then(setS); }, []);

  async function ask() {
    setAdvice("Thinking…");
    const r = await fetch("/api/stats", { method: "POST" });
    setAdvice((await r.json()).advice);
  }

  if (!s) return <p className="p-6">Loading…</p>;

  const chart = (title: string, data: Record<string, number>) => (
    <section>
      <h2 className="mb-2 font-bold">{title}</h2>
      {Object.entries(data).map(([name, n]) => (
        <div key={name} className="mb-1 flex items-center gap-2 text-sm">
          <span className="w-36">{name}</span>
          <div className="h-4 rounded bg-blue-600" style={{ width: `${(60 * n) / s.total}%` }} />
          <span>{n}</span>
        </div>
      ))}
    </section>
  );

  return (
    <main className="mx-auto max-w-3xl space-y-6 p-6">
      <h1 className="text-2xl font-bold">Business dashboard</h1>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[["Total leads", s.total], ["Hot leads", s.hot], ["Won", s.won], ["Conversion", `${s.conversion}%`]].map(([k, v]) => (
          <div key={k} className="rounded border p-3">
            <p className="text-2xl font-bold">{v}</p>
            <p className="text-sm">{k}</p>
          </div>
        ))}
      </div>
      {chart("Pipeline", s.stage)}
      {chart("Lead sources", s.source)}
      {chart("Course interest", s.course)}
      <button onClick={ask} className="rounded bg-blue-600 px-3 py-2 text-white">What should I do next?</button>
      <p className="whitespace-pre-wrap">{advice}</p>
    </main>
  );
}