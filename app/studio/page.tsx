"use client";
import { useEffect, useState } from "react";

export default function Studio() {
  const [data, setData] = useState<{ drafts: any[]; items: any[] }>({ drafts: [], items: [] });
  const [input, setInput] = useState("");
  const [status, setStatus] = useState("");
  const load = () => fetch("/api/ai").then((r) => r.json()).then(setData);
  useEffect(() => { load(); }, []);

  async function run(action: string) {
    if (action !== "followups" && !input) return setStatus("Type a topic or goal first.");
    setStatus("AI is writing…");
    const res = await fetch("/api/ai", { method: "POST", body: JSON.stringify({ action, input }) });
    setStatus(res.ok ? "Done" : (await res.json()).error);
    load();
  }

  async function send(d: any) {
    window.location.href = `mailto:${d.leads.email}?subject=Your BrightPath enquiry&body=${encodeURIComponent(d.content)}`;
    await fetch("/api/ai", { method: "PATCH", body: JSON.stringify({ id: d.id, leadId: d.lead_id }) });
    load();
  }

  const btn = "rounded bg-blue-600 px-3 py-2 text-white";
  return (
    <main className="mx-auto max-w-3xl space-y-4 p-6">
      <h1 className="text-2xl font-bold">AI studio</h1>
      <button className={btn} onClick={() => run("followups")}>Draft follow-ups</button>
      <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Topic or goal, e.g. get 30 Data Science admissions" className="w-full rounded border p-2" />
      <div className="flex flex-wrap gap-2">
        <button className={btn} onClick={() => run("content")}>Write content</button>
        <button className={btn} onClick={() => run("social")}>Plan social week</button>
        <button className={btn} onClick={() => run("campaign")}>Generate campaign</button>
      </div>
      {status === "AI is writing…" ? (
        <div className="ai-loader">
          <div className="orb" />
          <p>AI is writing your content</p>
          <span /><span /><span />
        </div>
      ) : (
        <p>{status}</p>
      )}

      <h2 className="text-xl font-bold">Follow-ups</h2>
      {data.drafts.map((d) => (
        <div key={d.id} className="rounded border p-3">
          <p className="font-semibold">{d.leads?.name} ({d.status})</p>
          <p className="whitespace-pre-wrap text-sm">{d.content}</p>
          {d.status === "draft" && <button className={btn} onClick={() => send(d)}>Approve and send</button>}
        </div>
      ))}
            <h2 className="text-xl font-bold">Content, plans and campaigns</h2>
      {data.items.map((m) => (
        <div key={m.id} className="rounded border p-3">
          <p className="font-semibold">{m.kind}: {m.title}</p>
          <p className="whitespace-pre-wrap text-sm">{m.body}</p>
        </div>
      ))}
    </main>
  );
}