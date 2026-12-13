import { createClient } from "@supabase/supabase-js";

export async function POST(req: Request) {
  const b = await req.json();
  const name = String(b.name ?? "").trim();
  const email = String(b.email ?? "").trim().toLowerCase();
  if (!name || !email.includes("@"))
    return Response.json({ error: "Enter a name and a valid email." }, { status: 400 });

  const db = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!);
  const { error } = await db.from("leads").upsert(
    {
      name, email,
      course: b.course, message: b.message, source: b.source, timeline: b.timeline,
      budget_ok: b.budget_ok === "on", wants_demo: b.wants_demo === "on",
    },
    { onConflict: "email" }
  );
  if (error) return Response.json({ error: error.message }, { status: 500 });
  return Response.json({ ok: true });
}