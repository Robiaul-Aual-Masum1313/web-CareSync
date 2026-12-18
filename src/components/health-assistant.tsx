"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Send, Sparkles } from "lucide-react";
import { account } from "@/lib/patient";
import { Button } from "./ui/button";

type Turn = {
  question: string; text: string; department: string; demo: boolean; emergency: boolean;
  doctors: { _id: string; name: string; city: string; fee: number }[];
};
const examples = ["A fictional adult has itchy skin", "Find a heart specialist", "How do I book a visit?"];

export function HealthAssistant() {
  const [turns, setTurns] = useState<Turn[]>([]);
  const [draft, edit] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, fail] = useState("");
  const log = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [turns, busy]);

  async function send() {
    const question = draft.trim();
    if (!question || busy) return;
    setBusy(true);
    fail("");
    try {
      const questions = [...turns.slice(-3).map(t => t.question), question];
      const reply = await account("/assistant", "POST", { demo: true, questions });
      setTurns(previous => [...previous, { ...reply, question }]);
      edit("");
    } catch (e) {
      fail(e instanceof Error ? e.message : "Please try again.");
    } finally { setBusy(false); }
  }

  return <section className="grid min-w-0 gap-5 text-sm leading-relaxed">
    <div className="rounded-2xl bg-accent p-4 text-accent-foreground">
      <h2 className="flex items-center gap-2 text-lg font-bold"><Sparkles size={19} /> Explore the directory</h2>
      <p className="mt-1">For adults using fictional examples only. AI suggestions can be wrong and cannot replace professional medical advice. In an emergency, contact local emergency services immediately.</p>
    </div>
    {!turns.length && <div>
      <p className="mb-3 font-semibold">Try a sample question</p>
      <div className="flex flex-wrap gap-2">{examples.map(q =>
        <button key={q} disabled={busy} className="rounded-2xl border px-4 py-2 text-left font-medium hover:bg-muted" onClick={() => { edit(q); fail(""); }}>{q}</button>)}</div>
    </div>}
    <div ref={log} role="log" aria-label="Conversation" className="grid max-h-[48vh] min-w-0 gap-4 overflow-y-auto wrap-anywhere empty:hidden">
      {turns.map((t,i) => <div key={i} className="grid min-w-0 gap-3">
        <p className="max-w-[85%] justify-self-end rounded-2xl rounded-br-sm bg-primary px-4 py-3 text-primary-foreground">{t.question}</p>
        <div className="max-w-lg rounded-2xl rounded-bl-sm bg-muted p-4">
          <strong>{t.emergency ? "Emergency guidance" : "CareSync"}</strong>
          <p>{t.text}</p>
          {t.doctors.map(d => <Link key={d._id} href={"/specialists/" + d._id} className="mt-3 flex items-center justify-between gap-2 rounded-xl border bg-card p-3 hover:border-primary">
            <span><strong>Dr. {d.name}</strong> {t.demo && "· Demo"}<br />{d.city} · ৳{d.fee}</span><ArrowUpRight size={18} />
          </Link>)}
          {t.department && <Link className="mt-3 inline-block font-semibold text-primary underline" href={"/specialists?department=" + encodeURIComponent(t.department)}>Browse {t.department}</Link>}
        </div>
      </div>)}
      {busy && <p role="status">Checking the directory…</p>}
    </div>
    <form className="grid gap-3" onSubmit={e => { e.preventDefault(); void send(); }}>
      <label className="font-semibold">Your example
        <textarea className="mt-2 block w-full rounded-xl border bg-background p-3 font-normal" disabled={busy} required maxLength={600} rows={3} value={draft} onChange={e => edit(e.target.value)} placeholder="Describe a fictional symptom or ask about a department…" />
      </label>
      <p className="text-muted-foreground">Sending shares this question and up to three earlier questions with Google Gemini. Leave out names, contact details and real health information.</p>
      {error && <p role="alert">{error} <Link className="font-semibold text-primary underline" href="/specialists">Find specialists</Link></p>}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Button variant="ghost" disabled={busy} onClick={() => { setTurns([]); edit(""); fail(""); }}>Clear chat</Button>
        <Button type="submit" disabled={!draft.trim() || busy}><Send size={16} />Send</Button>
      </div>
    </form>
  </section>;
}
