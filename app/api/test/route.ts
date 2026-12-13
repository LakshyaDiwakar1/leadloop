import { createClient } from "@supabase/supabase-js";
import { connection } from "next/server";

export async function GET() {
  await connection();
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) return Response.json({ ok: false, error: "Keys missing in .env.local" });

  const db = createClient(url, key);
  const { data, error, status } = await db.from("leads").select("id");
  return Response.json(error ? { ok: false, status, error } : { ok: true, leads: data.length });
}