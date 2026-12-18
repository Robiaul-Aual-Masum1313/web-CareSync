"use client";

import { useEffect, useState } from "react";
import { useDashboardSync } from "@/lib/use-dashboard-sync";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CalendarDays, ChartColumn, ClipboardList, LayoutGrid, UserRound } from "lucide-react";
import { toast } from "sonner";
import { loadWorkspace, operatorRequest, type Workspace, type Save } from "@/lib/operator";
import { day, time } from "@/lib/appointments";
import { PracticeForm, Schedule } from "./operator-forms";
import { Queue } from "./operator-queue";
import { Card } from "./ui/card";
import { Button } from "./ui/button";

const sections = [
  ["overview", "Overview", LayoutGrid], ["schedule", "Manage slots", CalendarDays],
  ["queue", "Patient queue", ClipboardList], ["analytics", "Earnings", ChartColumn],
  ["profile", "Practice profile", UserRound],
] as const;

export function OperatorDashboard({ name }: { name: string }) {
  const params = useSearchParams();
  const [tab, title] = sections.find(([key]) => key === params.get("tab")) || sections[0];
  const [data, setData] = useState<Workspace>();
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [now, setNow] = useState(0);

  useDashboardSync(!busy && tab !== "profile", data, loadWorkspace, setData);

  useEffect(() => {
    let active = true;
    loadWorkspace().then(result => {
      if (active) { setData(result); setNow(Date.now()); }
    }).catch(() => { if (active) setFailed(true); });
    const timer = setInterval(() => setNow(Date.now()), 30000);
    return () => { active = false; clearInterval(timer); };
  }, [attempt]);

  const save: Save = async (path, method, message, body) => {
    if (busy) return false;
    setBusy(true);
    try {
      await operatorRequest(path, method, body);
      toast.success(message);
      try { setData(await loadWorkspace()); } catch { setFailed(true); }
      return true;
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Please try again.");
      return false;
    } finally { setBusy(false); }
  };

  if (failed) return <main className="shell py-16">Unable to load your practice. <Button onClick={() => { setFailed(false); setAttempt(attempt + 1); }}>Retry</Button></main>;
  if (!data) return <main className="shell min-h-[60vh] py-16" role="status">Loading practice…</main>;
  const { stats, slots, visits, profile } = data;
  const next = visits.find(v => v.status === "In-Progress") || visits.find(v => Date.parse(v.end) > now && ["Pending", "Confirmed"].includes(v.status));
  const maximum = Math.max(1, ...stats.monthly.map(m => m.volume));
  return (
    <main className="shell grid min-h-[70vh] items-start gap-7 py-9 lg:grid-cols-[235px_minmax(0,1fr)] lg:py-14">
      <nav aria-label="Operator dashboard" className="grid grid-cols-2 gap-1 rounded-2xl border bg-card p-2 sm:grid-cols-3 lg:grid-cols-1">
        {sections.map(([key, label, Icon]) => (
          <Link key={key} href={"/dashboard/operator?tab=" + key} aria-current={tab === key ? "page" : undefined}
            className="flex min-h-12 items-center gap-2 rounded-xl px-2 text-xs font-semibold hover:bg-muted aria-[current=page]:bg-accent aria-[current=page]:text-accent-foreground sm:px-3 sm:text-sm">
            <Icon size={18} className="shrink-0" />{label}
          </Link>
        ))}
      </nav>
      <div className="min-w-0">
        <p className="mb-2 text-sm font-semibold text-primary">Operator dashboard</p>
        <h1 className="mb-6 text-3xl font-semibold tracking-tight wrap-anywhere sm:text-4xl">{tab === "overview" ? "Welcome, " + name : title}</h1>
        {!profile?.verified || !profile.active ? (
          <p className="mb-5 rounded-xl bg-accent p-4 text-sm text-accent-foreground">
            {!profile ? "Set up your practice to start scheduling." : !profile.active ? "Your listing is inactive." : "Review status: " + profile.reviewStatus + ". Your listing is private until approved."}
            {tab !== "profile" && <Link className="ml-2 underline" href="/dashboard/operator?tab=profile">Practice profile</Link>}
          </p>
        ) : null}
        <fieldset className="grid min-w-0 gap-5" disabled={busy} aria-busy={busy}>
          {(tab === "overview" || tab === "analytics") && (
            <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
              {[["Appointments", stats.totalAppointments], ["Completed", stats.completed], ["Paid fees", "৳" + stats.totalRevenue.toLocaleString()], ["Patient rating", stats.averageRating === null ? "—" : stats.averageRating + " / 5"]].map(([label, value]) => (
                <Card key={label} className="min-w-0 p-4"><strong className="block text-2xl text-primary wrap-anywhere">{value}</strong><span className="text-sm">{label}</span></Card>
              ))}
            </div>
          )}
          {tab === "overview" && <>
            <Card className="bg-accent p-6 text-accent-foreground">
              <h2 className="mb-3 text-2xl md:text-3xl">Next patient</h2>
              {next ? <p>{next.patientName} · {day(next.start)} · {time(next.start)} Bangladesh time</p> : <p>No upcoming consultations.</p>}
              <Link href="/dashboard/operator?tab=queue" className="mt-4 inline-block font-semibold underline">View patient queue</Link>
            </Card>
            <Card><h2 className="text-xl md:text-2xl">Availability</h2>
              <p className="my-3">{slots.filter(s => !s.booked).length} open slots · {slots.filter(s => s.booked).length} reserved</p>
              <Link href="/dashboard/operator?tab=schedule" className="font-semibold text-primary underline">Manage schedule</Link>
            </Card>
          </>}
          {tab === "profile" && <PracticeForm departments={data.departments} profile={profile} save={save} />}
          {tab === "schedule" && profile?.active && <Schedule profile={profile} slots={slots} save={save} />}
          {tab === "queue" && <Queue visits={visits} now={now} save={save} />}
          {tab === "analytics" && <Card>
            <h2 className="text-xl md:text-2xl">Monthly appointments</h2>
            <p className="my-4 text-sm text-muted-foreground">Grouped by visit date in Bangladesh. Cancelled visits are excluded. Only paid fees count toward revenue.</p>
            {!stats.monthly.length && <p>No visits recorded yet.</p>}
            {stats.monthly.map(m => <div className="mt-5" key={m.month}>
              <div className="flex flex-wrap justify-between gap-2 text-sm"><strong>{m.month}</strong><span>{m.volume} {m.volume === 1 ? "visit" : "visits"} · ৳{m.revenue.toLocaleString()}</span></div>
              <div className="mt-2 h-3 rounded-full bg-muted"><div className="h-full rounded-full bg-primary" style={{width: m.volume / maximum * 100 + "%"}} /></div>
            </div>)}
          </Card>}
        </fieldset>
      </div>
    </main>
  );
}
