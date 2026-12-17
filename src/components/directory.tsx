"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import {
  ArrowUpRight, Baby, Bone, Brain, HeartPulse, Hospital, MapPin,
  Search, Sparkles, Star, Stethoscope, Video,
} from "lucide-react";
import { Button } from "./ui/button";
import { Card } from "./ui/card";

type Doctor = {
  name: string; specialty: string; city: string;
  clinic: string; rating: number; fee: number;
};
type DirectoryData = { specialists: Doctor[]; departments: string[]; demo: boolean };
const icons: Record<string, typeof Baby> = {
  Cardiology: HeartPulse, Neurology: Brain, Pediatrics: Baby,
  Dermatology: Sparkles, Orthopedics: Bone, "General Medicine": Stethoscope,
};

export function Directory() {
  const [data, setData] = useState<DirectoryData>();
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [term, setTerm] = useState("");
  const [query, setQuery] = useState("");
  const [all, setAll] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    let active = true;
    const api = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
    fetch(api + "/api/home", { signal: controller.signal })
      .then(async response => {
        if (!response.ok) throw Error("Directory unavailable");
        const result = await response.json();
        if (active) setData(result);
      })
      .catch(() => { if (active) setFailed(true); })
      .finally(() => clearTimeout(timer));
    return () => { active = false; clearTimeout(timer); controller.abort(); };
  }, [attempt]);

  function search(value: string) {
    setTerm(value);
    setQuery(value.trim());
    setAll(true);
    document.getElementById("specialists")?.scrollIntoView();
  }
  const results = data?.specialists.filter(d =>
    [d.name, d.specialty, d.city, d.clinic].some(s => s.toLowerCase().includes(query.toLowerCase()))
  ) ?? [];

  return (
    <>
      <section className="shell grid grid-cols-1 items-center gap-10 py-10 md:grid-cols-[1.15fr_1fr] lg:gap-20 lg:py-16">
        <div>
          <p className="flex items-center gap-2 text-sm font-semibold text-primary">
            <span className="size-2 rounded-full bg-primary" /> Online &amp; in-person consultations
          </p>
          <h1 className="mt-5 text-[clamp(2rem,12vw,5.25rem)] leading-[1.04] font-semibold tracking-[-0.06em] md:text-[clamp(2rem,5.7vw,5.25rem)]">
            Specialist care,<br />
            <span className="font-display text-[1.16em] font-normal tracking-tight text-primary italic">made simple.</span>
          </h1>
          <p className="my-6 max-w-md text-lg text-muted-foreground">Find a doctor near you. Compare consultation fees and choose between a clinic visit and a video call.</p>
          <form role="search" onSubmit={e => { e.preventDefault(); search(term); }} className="flex items-center gap-2 rounded-full border bg-card p-2 pl-5 shadow-sm focus-within:ring-2 focus-within:ring-ring">
            <Search size={20} aria-hidden className="shrink-0 text-muted-foreground" />
            <input type="search" aria-label="Doctor, specialty or city" placeholder="Doctor, specialty or city" className="min-w-0 flex-1 outline-none! placeholder:text-muted-foreground" value={term} onChange={e => setTerm(e.target.value)} />
            <Button type="submit" className="px-4 sm:px-6">Search</Button>
          </form>
          <p className="mt-4 text-sm text-muted-foreground">Try {["Cardiology", "Dhaka", "Pediatrics"].map(value => (
            <button key={value} onClick={() => search(value)} className="ml-2 font-medium text-primary hover:underline">{value}</button>
          ))}</p>
        </div>
        <div className="relative mx-auto w-full max-w-[490px] motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-4 motion-safe:duration-700">
          <Image src="/clinician.png" width={1254} height={1254} preload sizes="(max-width: 767px) 90vw, 490px" alt="Smiling doctor wearing a stethoscope" className="rounded-[2.5rem] rounded-tr-[8rem]" />
          <div className="absolute bottom-6 left-3 flex items-center gap-3 rounded-2xl bg-card p-4 shadow-lg lg:-left-10">
            <span className="rounded-full bg-accent p-3 text-accent-foreground"><Video /></span>
            <div><p className="font-bold">Video consultations</p><p className="text-sm text-muted-foreground">Care from home</p></div>
          </div>
        </div>
      </section>

      <section id="departments" className="bg-muted py-12">
        <div className="shell">
          <h2>Browse by department</h2>
          <div className="mt-7 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
            {data?.departments.map(name => {
              const Icon = icons[name] ?? Hospital;
              return (
                <button key={name} onClick={() => search(name)} className="group relative wrap-anywhere flex flex-col items-start gap-5 rounded-2xl border bg-card p-3 sm:p-4 text-sm font-semibold hover:border-primary sm:text-base">
                  <Icon size={30} className="text-primary" />
                  <ArrowUpRight size={17} className="absolute top-4 right-4 text-muted-foreground group-hover:text-primary" />
                  {name}
                </button>
              );
            })}
          </div>
          {!data && (failed ? <a className="underline" href="#specialists">Directory unavailable. Retry below.</a> : <p>Loading departments…</p>)}
        </div>
      </section>

      <section id="specialists" className="shell py-14">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="wrap-anywhere" aria-live="polite">{query ? "Results for “" + query + "”" : all ? "All specialists" : "Featured specialists"}</h2>
          {data && <Button variant="outline" onClick={() => {
            setAll(!all || !!query); setQuery(""); setTerm("");
          }}>{query ? "Clear search" : all ? "Show featured" : "View all specialists"}</Button>}
        </div>
        {failed ? (
          <div role="alert">Couldn’t load specialists. <Button onClick={() => { setFailed(false); setAttempt(attempt + 1); }}>Retry</Button></div>
        ) : !data ? <p role="status">Loading specialists…</p> : (
          <>
            {data.demo && <p className="mt-2 text-sm text-muted-foreground">Demo profiles and ratings. Booking isn’t available yet.</p>}
            {!results.length && <p className="mt-6">No matches. Try a different specialty, name or city.</p>}
            <div className="mt-7 grid gap-5 md:grid-cols-3">
              {results.slice(0, all ? results.length : 3).map(d => (
                <Card key={d.name} className="flex flex-col">
                  <div className="mb-5 flex items-center justify-between">
                    <span className="grid size-14 place-items-center rounded-full bg-accent text-lg font-bold text-accent-foreground">{d.name.split(" ").map(word => word[0]).join("")}</span>
                    <span className="flex items-center gap-1"><Star size={16} className="fill-amber-400 text-amber-500" /> {d.rating}</span>
                  </div>
                  <h3 className="text-xl font-bold">Dr. {d.name}</h3>
                  <p className="mt-1 font-medium text-primary">{d.specialty}</p>
                  <p className="my-5 flex gap-2 text-sm text-muted-foreground"><MapPin size={17} className="shrink-0" />{d.clinic}, {d.city}</p>
                  <p className="mt-auto border-t pt-4">Consultation <strong className="float-right">৳{d.fee}</strong></p>
                </Card>
              ))}
            </div>
            {data && (
        <dl aria-label="Directory coverage" className="grid grid-cols-3 bg-primary py-9 text-center text-primary-foreground">
          {[
            ["Specialists", data.specialists.length],
            ["Departments", data.departments.length],
            ["Cities", new Set(data.specialists.map(d => d.city)).size],
          ].map(([label, count]) => (
            <div key={label} className="flex flex-col-reverse gap-1 text-xs sm:text-base">
              <dt>{label}</dt>
              <dd className="text-4xl font-semibold">{count}</dd>
            </div>
          ))}
        </dl>
      )}
    </>
        )}
      </section>
      {data && (
        <dl aria-label="Directory coverage" className="grid grid-cols-3 bg-primary py-9 text-center text-primary-foreground">
          {[
            ["Specialists", data.specialists.length],
            ["Departments", data.departments.length],
            ["Cities", new Set(data.specialists.map(d => d.city)).size],
          ].map(([label, count]) => (
            <div key={label} className="flex flex-col-reverse gap-1 text-xs sm:text-base">
              <dt>{label}</dt>
              <dd className="text-4xl font-semibold">{count}</dd>
            </div>
          ))}
        </dl>
      )}
    </>
  );
}


