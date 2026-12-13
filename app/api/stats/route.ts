import { createClient } from "@supabase/supabase-js";
import { GoogleGenAI } from "@google/genai";
import { connection } from "next/server";
import { train, Lead } from "@/lib/score";

async function stats() {
  const db = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!);
  const { data } = await db.from("leads").select("*");
  const leads = (data ?? []) as Lead[];
  const score = train(leads);
  const count = (key: "stage" | "source" | "course") =>
    leads.reduce<Record<string, number>>((a, l) => ({ ...a, [l[key]]: (a[l[key]] ?? 0) + 1 }), {});
  const won = leads.filter((l) => l.stage === "won").length;
  return {
    total: leads.length,
    hot: leads.filter((l) => !["won", "lost"].includes(l.stage) && score(l).score >= 70).length,
    won,
    conversion: leads.length ? Math.round((100 * won) / leads.length) : 0,
    stage: count("stage"), source: count("source"), course: count("course"),
  };
}

export async function GET() {
  await connection();
  return Response.json(await stats());
}

export async function POST() {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    const prompt = `You advise a coaching institute. Using only these numbers, give 3 short next actions in plain text: ${JSON.stringify(await stats())}`;
    const run = (model: string) => ai.models.generateContent({ model, contents: prompt });
    const res = await run("gemini-3.8-flash").catch(() => run("gemini-3.5-flash-lite"));
    return Response.json({ advice: res.text });
  } catch {
    return Response.json({ advice: "AI is busy. Try again in a minute." });
  }
}