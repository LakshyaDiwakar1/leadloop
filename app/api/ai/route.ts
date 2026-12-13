import { createClient } from "@supabase/supabase-js";
import { GoogleGenAI } from "@google/genai";
import { connection } from "next/server";

const db = () => createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!);
const brand = "You write for BrightPath Coaching Institute (courses: Web Development, Data Science, Digital Marketing). Be warm, clear and short. Plain text, no markdown. Never invent fees, dates or guarantees. ";

async function ask(prompt: string) {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  const run = (model: string) => ai.models.generateContent({ model, contents: brand + prompt });
  const res = await run("gemini-3.8-flash").catch(() => run("gemini-3.5-flash-lite"));
  return res.text ?? "";
}

export async function GET() {
  await connection();
  const a = await db().from("activities").select("*, leads(name,email)").order("created_at", { ascending: false });
  const m = await db().from("marketing_items").select("*").order("created_at", { ascending: false });
  return Response.json({ drafts: a.data ?? [], items: m.data ?? [] });
}

export async function POST(req: Request) {
  try {
    const { action, input } = await req.json();
    const { data: leads } = await db().from("leads").select("*");

    if (action === "followups") {
      const { data: pending } = await db().from("activities").select("lead_id").eq("status", "draft");
      const skip = new Set(pending?.map((p) => p.lead_id));
      const due = (leads ?? []).filter((l) => ["new", "contacted"].includes(l.stage) && !skip.has(l.id)).slice(0, 5);
      for (const l of due) {
        const content = await ask(`Write a ${l.stage === "new" ? "first" : "gentle second"} follow-up email body to ${l.name}, interested in ${l.course}. Timeline: ${l.timeline}. Question: ${l.message || "none"}. ${l.wants_demo ? "They want a free demo class." : ""} Sign off as Team BrightPath.`);
        await db().from("activities").insert({ lead_id: l.id, type: "email", content });
      }
    } else {
      const asked = (leads ?? []).map((l) => `${l.course}: ${l.message ?? ""}`).slice(-20).join("; ");
      const prompts: Record<string, string> = {
        content: `Write a marketing post about: ${input}`,
        social: `Make a 7-day social media plan about: ${input}. For each day give platform, post idea, caption and hashtags.`,
        campaign: `Create a marketing campaign for this goal: ${input}. Include audience, key message, channels, a 2-week schedule, 3 ad copies, budget split and success measures.`,
      };
      const body = await ask(`${prompts[action]}\nWhat recent leads asked about: ${asked}`);
      await db().from("marketing_items").insert({ kind: action, title: input, body });
    }
    return Response.json({ ok: true });
  } catch (e) {
    return Response.json({ error: e instanceof Error ? e.message : "AI request failed" }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  const { id, leadId } = await req.json();
  await db().from("activities").update({ status: "sent" }).eq("id", id);
  await db().from("leads").update({ stage: "contacted" }).eq("id", leadId).eq("stage", "new");
  return Response.json({ ok: true });
}