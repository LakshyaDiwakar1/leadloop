"use client";
import { useEffect, useState } from "react";
import type { Lead } from "@/lib/score";

type Row = Lead & { score: number; reasons: string[] };

export default function Board() {
  const [rows, setRows] = useState<Row[]>([]);
  const load = () => fetch("/api/board").then((r) => r.json()).then((d) => Array.isArray(d) && setRows(d));
  useEffect(() => { load(); }, []);

  async function move(id: string, stage: string) {
    await fetch("/api/board", { method: "PATCH", body: JSON.stringify({ id, stage }) });
    load();
  }

  return (
    <main className="mx-auto max-w-3xl p-6">
      <h1 className="mb-4 text-2xl font-bold">Lead board</h1>
      {rows.map((l) => (
        <div key={l.id} className="mb-3 flex items-center gap-4 rounded border p-3">
          <div className="text-2xl font-bold">{l.score}</div>
          <div className="flex-1">
            <p className="font-semibold">{l.name} ({l.course})</p>
            <p className="text-sm">{l.reasons.join(", ") || "No buying signals yet"}</p>
          </div>
          <select value={l.stage} onChange={(e) => move(l.id, e.target.value)} className="rounded border bg-white p-1 text-black">
            {["new", "contacted", "won", "lost"].map((s) => <option key={s}>{s}</option>)}
          </select>
        </div>
      ))}
    </main>
  );
}