import { createClient } from "@supabase/supabase-js";
import { connection } from "next/server";
import { train, Lead } from "@/lib/score";

const db = () => createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!);

export async function GET() {
  await connection();
  const { data, error } = await db().from("leads").select("*");
  if (error) return Response.json({ error: error.message }, { status: 500 });
  const leads = data as Lead[];
  const score = train(leads);
  return Response.json(leads.map((l) => ({ ...l, ...score(l) })).sort((a, b) => b.score - a.score));
}

export async function PATCH(req: Request) {
  const { id, stage } = await req.json();
  const { error } = await db().from("leads").update({ stage }).eq("id", id);
  return Response.json({ ok: !error });
}