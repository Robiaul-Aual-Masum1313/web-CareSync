"use client";

import { PayButton } from "./pay-button";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { day, patientRequest, time, type Appointment } from "@/lib/appointments";
import { Button } from "./ui/button";

export function upcoming(item: Appointment, now: number) {
  return ["Pending", "Confirmed"].includes(item.status) && Date.parse(item.start) > now;
}

export function PatientVisits({ items, now, refresh }: {
  items: Appointment[]; now: number; refresh: () => void;
}) {
  const [filter, setFilter] = useState("All");
  const [confirming, setConfirming] = useState("");
  const [busy, setBusy] = useState(false);
  const rows = items.filter(item => filter === "All" ||
    (filter === "Upcoming" ? upcoming(item, now) : filter === item.status));
  async function cancel(id: string) {
    setBusy(true);
    try {
      await patientRequest("/" + id + "/cancel", "PATCH");
      toast.success("Appointment cancelled");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not cancel appointment.");
    } finally {
      setBusy(false);
      setConfirming("");
      refresh();
    }
  }
  return (
    <>
      <label className="flex flex-wrap items-center justify-between gap-3 border-b pb-4 font-medium">
        Filter appointments
        <select className="min-h-11 rounded-xl border border-input bg-card px-4" value={filter}
          onChange={e => { setFilter(e.target.value); setConfirming(""); }}>
          {["All", "Upcoming", "Pending", "Confirmed", "In-Progress", "Completed", "Cancelled"].map(s => <option key={s}>{s}</option>)}
        </select>
      </label>
      {!rows.length && <p className="py-6">No appointments in this view. <Link className="text-primary underline" href="/specialists">Find a specialist</Link></p>}
      <div className="divide-y">
        {rows.map(item => (
          <article key={item._id} className="flex flex-wrap items-center justify-between gap-4 py-5">
            <div className="min-w-0">
              <h3 className="text-lg font-bold">Dr. {item.doctorName} {item.demo && "· Demo"}</h3>
              <p>{day(item.start)} · {time(item.start)} Bangladesh time</p>
              <p className="text-muted-foreground">{item.mode === "online" ? "Video consultation" : item.clinic + ", " + item.city}</p>
              <p className="my-2 flex flex-wrap items-center gap-2 text-sm font-medium">
                <span className="rounded-full bg-accent px-3 py-1 text-accent-foreground">{item.status}</span>
                {item.paymentStatus} · ৳{item.fee}
              </p>
              <small className="break-all">Reference {item._id}</small>
              {item.symptoms && <details className="mt-2 text-sm"><summary className="cursor-pointer text-primary">Reason for visit</summary><p className="wrap-anywhere">{item.symptoms}</p></details>}
            </div>
            {upcoming(item, now) && item.status === "Pending" && item.paymentStatus === "Unpaid" && (
              confirming === item._id ? (
                <div className="flex flex-wrap gap-2">
                  <Button disabled={busy} variant="outline" onClick={() => setConfirming("")}>Keep appointment</Button>
                  <Button disabled={busy} onClick={() => cancel(item._id)}>Confirm cancellation</Button>
                </div>
              ) : <div className="flex flex-wrap gap-2">
                <PayButton id={item._id} disabled={busy} />
                <Button disabled={busy} variant="outline" onClick={() => setConfirming(item._id)}>Cancel appointment</Button>
              </div>
            )}
          </article>
        ))}
      </div>
    </>
  );
}
