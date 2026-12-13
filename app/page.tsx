"use client";
import { useState } from "react";

const box = "w-full rounded border border-gray-400 bg-white p-2 text-black";

export default function Home() {
  const [status, setStatus] = useState("");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setStatus("Sending…");
    const res = await fetch("/api/leads", {
      method: "POST",
      body: JSON.stringify(Object.fromEntries(new FormData(form))),
    });
    const data = await res.json();
    setStatus(res.ok ? "Thank you! We’ll contact you soon." : data.error);
    if (res.ok) form.reset();
  }

  return (
    <main className="mx-auto max-w-md p-6">
      <h1 className="mb-4 text-2xl font-bold">BrightPath Coaching: Enquiry</h1>
      <form onSubmit={submit} className="space-y-3">
        <input name="name" placeholder="Name" required className={box} />
        <input name="email" type="email" placeholder="Email" required className={box} />
        <select name="course" className={box}>
          <option>Web Development</option><option>Data Science</option><option>Digital Marketing</option>
        </select>
        <select name="source" className={box}>
          <option>Website</option><option>Instagram</option><option>Referral</option><option>Google</option>
        </select>
        <select name="timeline" className={box}>
          <option>This month</option><option>In 1-3 months</option><option>Just exploring</option>
        </select>
        <textarea name="message" placeholder="Your question" className={box} />
        <label className="block"><input type="checkbox" name="budget_ok" /> The fee fits my budget</label>
        <label className="block"><input type="checkbox" name="wants_demo" /> I want a free demo class</label>
        <button className="w-full rounded bg-blue-600 p-2 text-white">Send enquiry</button>
      </form>
      <p className="mt-3">{status}</p>
    </main>
  );
}