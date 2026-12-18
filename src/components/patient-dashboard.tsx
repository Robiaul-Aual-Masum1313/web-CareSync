"use client";
import { HealthAssistant } from "./health-assistant";

import { useDashboardSync } from "@/lib/use-dashboard-sync";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Sparkles, CalendarDays, ClipboardList, CreditCard, Heart, LayoutGrid, Plus, UserRound } from "lucide-react";
import { toast } from "sonner";
import { account, dashboard, downloadInvoice, type DashboardData } from "@/lib/patient";
import { VisitDocument } from "./visit-document";
import { day, time, patientRequest } from "@/lib/appointments";
import { PatientProfile } from "./patient-profile";
import { PatientVisits, upcoming } from "./patient-visits";
import { Button } from "./ui/button";
import { Card } from "./ui/card";

const sections = [
  ["overview", "Overview", LayoutGrid],
  ["appointments", "My appointments", CalendarDays],
  ["assistant", "AI Health Assistant", Sparkles],
  ["payments", "Payment history", CreditCard],
  ["history", "Consultation history", ClipboardList],
  ["saved", "Saved specialists", Heart],
  ["profile", "Profile settings", UserRound],
] as const;

function href(key: string) {
  return "/dashboard/patient?tab=" + key;
}

export function PatientDashboard() {
  const params = useSearchParams();
  const verify = params.get("verify");
  const cancelled = params.get("checkout") === "cancelled";
  const [tab, title] = sections.find(([key]) => key === params.get("tab")) || sections[0];
  const [data, setData] = useState<DashboardData>();
  const [downloading, setDownloading] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [failed, setFailed] = useState(false);
  const [now, setNow] = useState(0);
  const refresh = () => { setFailed(false); setAttempt(n => n + 1); };

  useDashboardSync(["overview", "appointments", "history", "payments"].includes(tab), data, dashboard, setData);

  useEffect(() => {
    let active = true;
    async function load() {
      if (verify && /^[a-f0-9]{24}$/i.test(verify)) {
        try {
          const result = await patientRequest("/" + verify + "/checkout", "POST", { verify: true });
          if (active && result.paid) toast.success("Payment verified. Your PDF invoice is available below.");
          else if (active) toast.info("Payment unconfirmed. Check your appointments before retrying.");
        } catch {
          if (active) toast.error("Verification unavailable. Refresh to check your payment.");
        }
      } else if (active && cancelled) {
        toast.info("Checkout closed. Your appointment is still reserved.");
      }
      return dashboard();
    }
    load().then(result => {
      if (active) { setNow(Date.now()); setData(result); }
    }).catch(() => { if (active) setFailed(true); });
    const timer = setInterval(() => setNow(Date.now()), 30000);
    return () => { active = false; clearInterval(timer); };
  }, [attempt, verify, cancelled]);

  if (failed) return <main className="shell py-16" role="alert">Unable to load your dashboard. <Button onClick={refresh}>Retry</Button></main>;
  if (!data) return <main role="status" className="shell min-h-[65vh] py-16">Loading your dashboard…</main>;

  const { profile, items, specialists, payments } = data;
  const future = items.filter(i => upcoming(i, now)).sort((a,b) => Date.parse(a.start) - Date.parse(b.start));
  const next = future[0];
  const completed = items.filter(i => i.status === "Completed");
  const stats = [
    ["Upcoming", future.length, "appointments"],
    ["Completed", completed.length, "history"],
    ["Saved doctors", specialists.length, "saved"],
  ] as const;

  return (
    <main className="shell grid min-h-[70vh] items-start gap-7 py-9 lg:grid-cols-[235px_minmax(0,1fr)] lg:py-14">
      <nav aria-label="Patient dashboard" className="grid grid-cols-2 gap-1 rounded-2xl border bg-card p-2 sm:grid-cols-3 lg:grid-cols-1">
        {sections.map(([key, label, Icon]) => (
          <Link key={key} href={href(key)} aria-current={tab === key ? "page" : undefined}
            className="flex min-h-12 items-center gap-2 rounded-xl px-2 text-xs font-semibold hover:bg-muted aria-[current=page]:bg-accent aria-[current=page]:text-accent-foreground sm:px-3 sm:text-sm">
            <Icon size={18} className="shrink-0" />{label}
          </Link>
        ))}
      </nav>
      <div className="min-w-0">
        <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="mb-2 text-sm font-semibold text-primary">Patient dashboard</p>
            <h1 className="text-3xl font-semibold tracking-tight wrap-anywhere sm:text-4xl">
              {tab === "overview" ? "Welcome, " + profile.name : title}
            </h1>
          </div>
          <Link className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground" href="/specialists">
            <Plus size={17} /> Book a visit
          </Link>
        </div>
        {tab === "overview" ? (
          <div className="grid gap-5">
            <div className="grid grid-cols-3 gap-2 sm:gap-4">
              {stats.map(([label, count, key]) => (
                <Link key={key} href={href(key)} className="rounded-2xl border bg-card p-3 hover:border-primary sm:p-5">
                  <strong className="block text-3xl text-primary">{count}</strong>
                  <span className="text-xs text-muted-foreground sm:text-sm">{label}</span>
                </Link>
              ))}
            </div>
            <Card className="border-0 bg-accent p-6 text-accent-foreground sm:p-8">
              <h2 className="mb-4 text-2xl md:text-3xl">Your next visit</h2>
              {next ? <>
                <p className="text-xl font-semibold">Dr. {next.doctorName} · {next.specialty}</p>
                <p className="my-2">{day(next.start)} · {time(next.start)} Bangladesh time</p>
                <p>{next.mode === "online" ? "Video consultation" : next.clinic} · {next.status} {next.demo && "· Demo"}</p>
                <Link className="mt-5 inline-block font-semibold underline" href={href("appointments")}>Manage appointments</Link>
              </> : <p>No upcoming visits. <Link className="font-semibold underline" href="/specialists">Browse specialists</Link></p>}
            </Card>
            <Card>
              <h2 className="mb-3 text-xl md:text-2xl">Recent bookings</h2>
              {items.length === 0 && <p>Your bookings will appear here.</p>}
              {[...items].sort((a,b) => b._id.localeCompare(a._id)).slice(0,3).map(item => (
                <Link href={href("appointments")} key={item._id} className="flex flex-wrap justify-between gap-2 border-t py-4">
                  <span>Dr. {item.doctorName} · {day(item.start)}</span><strong className="text-primary">{item.status}</strong>
                </Link>
              ))}
            </Card>
          </div>
        ) : (
          <Card className="min-w-0 sm:p-7">
            {tab === "assistant" && <HealthAssistant />}
            {tab === "appointments" && <PatientVisits items={items} now={now} refresh={refresh} />}
            {tab === "profile" && <PatientProfile profile={profile} refresh={refresh} />}
            {tab === "saved" && (!specialists.length ? <p>No saved specialists. Select “Save specialist” on a doctor’s profile to bookmark it.</p> :
              specialists.map(d => (
                <article key={d._id} className="flex flex-wrap items-center justify-between gap-4 border-b py-4 last:border-0">
                  <div><Link href={"/specialists/" + d._id} className="text-lg font-bold text-primary underline">Dr. {d.name}</Link>
                    <p>{d.specialty} · {d.city} · ৳{d.fee}</p></div>
                  <Button variant="outline" onClick={async () => {
                    try { await account("/saved/" + d._id, "DELETE"); refresh(); toast.success("Specialist removed"); }
                    catch { toast.error("Unable to remove specialist."); }
                  }}>Remove</Button>
                </article>
              )))}
            {tab === "history" && (!completed.length ? <p>No completed consultations yet. Prescriptions and notes will appear here when issued.</p> :
              completed.map(item => (
                <article key={item._id} className="border-b py-4 wrap-anywhere last:border-0">
                  <h2 className="text-xl md:text-2xl">Dr. {item.doctorName}</h2>
                  <p>{day(item.start)} · {item.specialty}</p>
                  <p className="mt-4 whitespace-pre-wrap"><strong>Prescription</strong><br />{item.prescription || "None issued"}</p>
                  <p className="mt-4 whitespace-pre-wrap"><strong>Consultation notes</strong><br />{item.consultationNotes || "No notes available"}</p>
                  <VisitDocument id={item._id} {...item} />
                  {item.rating ? <p className="mt-4">Your rating · {item.rating} / 5</p> :
                    <form className="mt-4 flex flex-wrap gap-3" onSubmit={async e => {
                      e.preventDefault();
                      const rating = Number(new FormData(e.currentTarget).get("rating"));
                      try {
                        await patientRequest("/" + item._id + "/rating", "PATCH", { rating });
                        toast.success("Rating saved");
                        refresh();
                      } catch { toast.error("Unable to submit rating."); }
                    }}>
                      <select aria-label="Visit rating" required name="rating" defaultValue="" className="rounded-xl border bg-card p-2">
                        <option disabled value="">Choose rating</option>
                        {[1,2,3,4,5].map(n => <option key={n} value={n}>{n} / 5</option>)}
                      </select>
                      <Button type="submit">Submit rating</Button>
                    </form>}
                </article>
              )))}
            {tab === "payments" && (!payments.length ? <p>No transactions yet. Unpaid reservations appear in <Link className="text-primary underline" href={href("appointments")}>My appointments</Link>.</p> :
              payments.map(payment => (
                <article key={payment._id} className="flex flex-wrap items-center justify-between gap-4 border-b py-4 last:border-0">
                  <div className="break-all"><strong>{payment.currency} {payment.amount} · {payment.status}</strong>
                    <p>{day(payment.createdAt)} · {payment.transactionId}</p><small>Appointment {payment.appointmentId}</small></div>
                  {payment.status === "Paid" && <Button variant="outline" disabled={!!downloading} onClick={async () => {
                    setDownloading(payment._id);
                    try { await downloadInvoice(payment._id); }
                    catch { toast.error("Could not download the invoice. Please try again."); }
                    finally { setDownloading(""); }
                  }}>{downloading === payment._id ? "Preparing PDF…" : "Download PDF invoice"}</Button>}
                </article>
              )))}
          </Card>
        )}
      </div>
    </main>
  );
}
