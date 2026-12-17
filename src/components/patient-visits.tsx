"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { day, patientRequest, time, type Appointment } from "@/lib/appointments";
import { Button } from "./ui/button";

export function PatientVisits() {
  const [items, setItems] = useState<Appointment[]>();
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [confirming, setConfirming] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    patientRequest().then(data => {
      if (active) setItems(data.items);
    }).catch(() => { if (active) setError(true); });
    return () => { active = false; };
  }, [attempt]);

  async function cancel(id: string) {
    setBusy(true);
    try {
      await patientRequest("/" + id + "/cancel", "PATCH");
      setItems(rows => rows?.map(row => row._id === id ? { ...row, status: "Cancelled" } : row));
      toast.success("Appointment cancelled");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not cancel appointment.");
      setAttempt(n => n + 1);
    } finally {
      setBusy(false);
      setConfirming("");
    }
  }

  if (error) return <p role="alert">Could not load appointments. <Button onClick={() => { setError(false); setAttempt(attempt + 1); }}>Retry</Button></p>;
  if (!items) return <p role="status">Loading appointments…</p>;
  if (!items.length) return <p className="mt-4">No appointments yet. <Link className="text-primary underline" href="/specialists">Find a specialist</Link></p>;
  return (
    <div className="mt-5 divide-y">
      {items.map(item => (
        <article key={item._id} className="flex flex-wrap items-center justify-between gap-4 py-5">
          <div>
            <h3 className="text-lg font-bold">Dr. {item.doctorName} {item.demo && "· Demo"}</h3>
            <p>{day(item.start)} · {time(item.start)} Bangladesh time</p>
            <p>{item.mode === "online" ? "Video consultation" : item.clinic + ", " + item.city}</p>
            <p className="mt-1 font-medium text-primary">{item.status} · {item.paymentStatus} · ৳{item.fee}</p>
            <small className="break-all">Reference {item._id}</small>
          </div>
          {item.status === "Pending" && item.paymentStatus === "Unpaid" && (
            confirming === item._id ? (
              <div className="flex flex-wrap gap-2">
                <Button disabled={busy} variant="outline" onClick={() => setConfirming("")}>Keep appointment</Button>
                <Button disabled={busy} onClick={() => cancel(item._id)}>Confirm cancellation</Button>
              </div>
            ) : <Button disabled={busy} variant="outline" onClick={() => setConfirming(item._id)}>Cancel appointment</Button>
          )}
        </article>
      ))}
    </div>
  );
}
