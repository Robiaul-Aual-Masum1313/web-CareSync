"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { CalendarDays, Hospital, LayoutGrid, Receipt, Stethoscope, UserRound, Users } from "lucide-react";
import { toast } from "sonner";
import { operatorRequest } from "@/lib/operator";
import { day, time } from "@/lib/appointments";
import { Account, Department, Review, type Row } from "./admin-actions";
import { ProfilePhoto } from "./photo-picker";
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import { Input } from "./ui/input";

const tabs = [
  ["overview","Overview",LayoutGrid], ["doctors","Doctor applications",Stethoscope],
  ["users","Users",Users], ["departments","Departments",Hospital],
  ["appointments","Appointments",CalendarDays], ["payments","Payments",Receipt],
  ["profile","Profile",UserRound],
] as const;

type Summary = {
  users: number; pending: number; verified: number; active: number; revenue: number;
  specialties: { _id: string; count: number }[]; months: { _id: string; amount: number }[];
};

function Chart({ title, rows }: { title: string; rows: [string, number][] }) {
  const max = Math.max(1, ...rows.map(r => r[1]));
  return <Card><h2 className="mb-4 text-xl">{title}</h2>
    {!rows.length && <p className="text-muted-foreground">No activity recorded yet.</p>}
    {rows.map(([label,n]) => <div className="mt-4" key={label}>
      <p className="flex justify-between gap-2">{label}<strong>{n.toLocaleString()}</strong></p>
      <div className="mt-2 h-2 rounded-full bg-muted"><div className="h-full rounded-full bg-primary" style={{ width: 100*n/max + "%" }} /></div>
    </div>)}
  </Card>;
}

function Overview({ data }: { data: Summary }) {
  return <div className="grid gap-4 sm:grid-cols-2">
    <Link href="?tab=doctors" className="rounded-2xl bg-primary p-6 text-lg font-semibold text-primary-foreground sm:col-span-2">
      {data.pending} pending applications · Review doctors →
    </Link>
    {Object.entries({ "Registered users": data.users, "Verified doctors": data.verified, "Active appointments": data.active, "Total revenue (৳)": data.revenue }).map(([label,n]) =>
      <Card key={label}>{label}<p className="mt-2 text-3xl font-bold">{n.toLocaleString()}</p></Card>)}
    <Chart title="Top specialties by bookings" rows={data.specialties.map(r => [r._id,r.count])} />
    <Chart title="Paid fees by visit month (৳)" rows={data.months.map(r => [r._id,r.amount])} />
  </div>;
}

type Action = { label: string; path: string; body: object };
function Panel({ tab, email }: { tab: string; email: string }) {
  const [query, search] = useState("");
  const [page, go] = useState(1);
  const [revision, reload] = useState(0);
  const [data, setData] = useState<Summary & { items: Row[]; total: number }>();
  const [error, fail] = useState("");
  const [action, choose] = useState<Action>();
  const [busy, saving] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    let current = true;
    operatorRequest("admin/" + tab + "?page=" + page + "&q=" + encodeURIComponent(query))
      .then(result => { if (current) setData(result); })
      .catch(err => { if (current) fail(err.message); });
    return () => { current = false; };
  }, [tab, page, query, revision]);
  function refresh(next = page) {
    fail(""); setData(undefined); go(next); reload(v => v+1);
  }
  function change(label: string, path: string, body: object) {
    choose({ label, path, body });
    dialog.current?.showModal();
  }
  async function confirm() {
    if (!action) return;
    saving(true);
    try {
      await operatorRequest("admin/" + action.path, tab === "departments" ? "POST" : "PATCH", action.body);
      toast.success("Changes saved");
      refresh();
    } catch (err) { toast.error((err as Error).message); }
    finally { saving(false); dialog.current?.close(); }
  }
  if (error) return <Card><p role="alert">{error}</p><Button onClick={() => refresh()}>Retry</Button></Card>;
  if (!data) return <Card role="status">Loading {tab}…</Card>;
  if (tab === "overview") return <Overview data={data} />;
  return <Card className="min-w-0 text-sm leading-relaxed [overflow-wrap:anywhere]">
    {tab === "departments" ? <Department change={change} /> :
      <form className="flex flex-wrap items-center gap-2" onSubmit={e => {
        e.preventDefault(); search(String(new FormData(e.currentTarget).get("q")).trim()); refresh(1);
      }}>
        <Input className="min-w-0 flex-1" name="q" type="search" maxLength={100} defaultValue={query} aria-label={"Search " + tab} placeholder={"Search " + tab} />
        <Button type="submit">Search</Button><span>{data.total} results</span>
      </form>}
    {!data.items.length && <p className="mt-6">No {tab} found.</p>}
    {data.items.map(row => <article key={row._id || row.name} className="mt-4 border-t pt-4">
      {tab === "users" && <Account row={row} email={email} change={change} />}
      {tab === "doctors" && <Review row={row} change={change} />}
      {tab === "departments" && <Department row={row} change={change} />}
      {tab === "appointments" && <>
        <strong>{row.doctorName} · {row.specialty} · {row.status}</strong>
        <p>{day(row.start)} · {time(row.start)} Bangladesh · {row.mode} · {row.clinic}</p>
        <p>৳{row.fee} · {row.paymentStatus} · Patient {row.patientId}</p>
        <p>Booking {row._id}</p>
      </>}
      {tab === "payments" && <>
        <strong>{row.amount} {row.currency} · {row.status} · {day(row.createdAt)}</strong>
        <p>Transaction {row.transactionId || row._id} · Booking {row.appointmentId}</p>
        <p>Patient {row.patientId}</p>
      </>}
    </article>)}
    {(data.total > 10 || page > 1) && <div className="mt-6 flex flex-wrap items-center gap-3">
      <Button variant="outline" disabled={page === 1} onClick={() => refresh(page-1)}>Previous</Button>
      Page {page}
      <Button variant="outline" disabled={page*10 >= data.total} onClick={() => refresh(page+1)}>Next</Button>
    </div>}
    <dialog ref={dialog} aria-label="Confirm change" className="m-auto max-w-sm rounded-2xl bg-card p-6 text-foreground backdrop:bg-black/50" onCancel={e => { if (busy) e.preventDefault(); }}>
      <h2 className="text-lg first-letter:uppercase">{action?.label}?</h2>
      {tab === "users" && <p>This signs the user out. Changing roles also resets doctor verification.</p>}
      <div className="mt-5 flex gap-2">
        <Button disabled={busy} onClick={confirm}>Confirm</Button>
        <Button disabled={busy} variant="outline" onClick={() => dialog.current?.close()}>Cancel</Button>
      </div>
    </dialog>
  </Card>;
}

export function AdminDashboard({ name, email }: { name: string; email: string }) {
  const params = useSearchParams();
  const [tab,title] = tabs.find(t => t[0] === params.get("tab")) || tabs[0];
  return <main className="shell grid min-h-[65vh] items-start gap-6 py-10 lg:grid-cols-[240px_1fr]">
    <nav aria-label="Administration" className="flex flex-wrap gap-1 lg:grid">
      {tabs.map(([key,label,Icon]) => <Link key={key} href={"?tab=" + key} aria-current={tab === key ? "page" : undefined}
        className="flex items-center gap-2 rounded-xl px-3 py-3 text-sm font-semibold hover:bg-muted aria-[current=page]:bg-primary aria-[current=page]:text-primary-foreground">
        <Icon size={18} />{label}
      </Link>)}
    </nav>
    <section className="min-w-0">
      <p className="font-semibold text-primary">Admin dashboard</p>
      <h1 className="mb-6 mt-2 text-3xl font-semibold">{title}</h1>
      {tab === "profile" ? <Card><h2>{name}</h2><p className="break-all">{email}</p><ProfilePhoto /></Card> : <Panel key={tab} tab={tab} email={email} />}
    </section>
  </main>;
}
