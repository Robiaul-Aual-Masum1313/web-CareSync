import Link from "next/link";
import { ArrowUpRight, Hospital } from "lucide-react";
import { directoryRequest, type Doctor } from "@/lib/directory";
import { PublicIntro } from "@/components/public-intro";

export const metadata = { title: "Clinics & Departments | CareSync" };

export default async function Clinics() {
  const data = await directoryRequest<{ departments: string[]; specialists: Doctor[]; demo: boolean }>("/api/home");
  const doctors = data?.specialists ?? [];
  const clinics = [...new Map(doctors.map(d => [d.clinic + "|" + d.city, d])).values()];
  return (
    <main className="shell py-12">
      <PublicIntro title="Clinics &" accent="departments">Start with a specialty or browse clinics by city. Select a listing to see its doctors and fees.</PublicIntro>
      {!data ? <p role="alert">The directory is unavailable. Please reload this page.</p> : <>
        <section className="mb-12 flex flex-wrap gap-3">
          {data.departments.map(name => <Link key={name} className="rounded-full bg-accent px-5 py-3 text-sm font-semibold text-accent-foreground hover:underline" href={{ pathname: "/specialists", query: { department: name } }}>{name}</Link>)}
        </section>
        <h2>Browse clinics</h2>
        {data.demo && <p className="mt-2 text-muted-foreground">These fictional clinics are for demonstration only.</p>}
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {clinics.sort((a,b) => a.city.localeCompare(b.city)).map(d => (
            <Link key={d.clinic + d.city} href={{ pathname: "/specialists", query: { clinic: d.clinic, location: d.city } }}
              className="rounded-2xl border bg-card p-6 hover:border-primary">
              <div className="mb-6 flex items-center justify-between text-primary"><Hospital size={32} /><ArrowUpRight /></div>
              <p className="text-sm font-semibold text-primary">{d.city}</p>
              <h3 className="my-2 text-xl font-bold">{d.clinic}</h3>
              <p className="text-muted-foreground">{[...new Set(doctors.filter(x => x.clinic === d.clinic && x.city === d.city).map(x => x.specialty))].join(" · ")}</p>
            </Link>
          ))}
        </div>
      </>}
    </main>
  );
}
