"use client";

import { PayButton } from "./pay-button";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { auth } from "@/lib/auth";
import { day, time, patientRequest, type Slot } from "@/lib/appointments";
import { Button } from "./ui/button";
import { Card } from "./ui/card";

const option = "min-h-11 rounded-xl border px-3 py-2 text-sm font-semibold hover:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground";

export function Booking({ doctorId, slots }: { doctorId: string; slots: Slot[] }) {
  const { data, isPending } = auth.useSession();
  const router = useRouter();
  const [mode, setMode] = useState(slots[0]?.mode);
  const [date, setDate] = useState("");
  const [start, setStart] = useState("");
  const [busy, setBusy] = useState(false);
  const [reference, setReference] = useState("");
  const [error, setError] = useState("");
  const matching = slots.filter(s => s.mode === mode);
  const dates = [...new Set(matching.map(s => day(s.start)))];
  const selectedDay = dates.includes(date) ? date : dates[0];
  const times = matching.filter(s => day(s.start) === selectedDay);
  const selected = times.find(s => s.start === start);

  if (reference) return (
    <Card role="status">
      <h2>Appointment reserved</h2>
      <p className="my-4 break-all">Reference {reference}</p>
      <p>Pending · Unpaid. No payment has been taken.</p>
      <div className="mt-5"><PayButton id={reference} /></div>
      <Link className="mt-5 inline-block font-semibold text-primary underline" href="/dashboard/patient?tab=appointments">My appointments</Link>
    </Card>
  );

  return (
    <Card className="min-w-0 p-5 sm:p-8">
      <h2>Book a consultation</h2>
      <p className="mt-2 text-sm text-muted-foreground">All times are in Bangladesh time (UTC+6).</p>
      <fieldset disabled={busy} className="mt-6 grid gap-5">
        <div className="grid grid-cols-2 gap-2">
          {(["clinic", "online"] as const).map(m => (
            <button key={m} className={option} aria-pressed={m === mode}
              onClick={() => { setMode(m); setStart(""); setDate(""); }}>
              {m === "clinic" ? "In person" : "Online"}
            </button>
          ))}
        </div>
        {!dates.length ? <p>No available times for this visit type.</p> : <>
          <label className="grid gap-2 font-semibold">Visit date
            <select className="min-h-12 w-full rounded-xl border border-input bg-card px-3" value={selectedDay}
              onChange={e => { setDate(e.target.value); setStart(""); }}>
              {dates.map(d => <option key={d}>{d}</option>)}
            </select>
          </label>
          <div>
            <p className="mb-2 font-semibold">Available times</p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {times.map(s => <button key={s.start} className={option} aria-pressed={s === selected}
                onClick={() => { setStart(s.start); setError(""); }}>{time(s.start)}</button>)}
            </div>
          </div>
        </>}
        {isPending ? <p>Checking session…</p> : !data ? (
          <div className="flex flex-wrap gap-4 font-semibold text-primary underline">
            <Link href={"/login?doctor=" + doctorId}>Login to book</Link>
            <Link href={"/register?doctor=" + doctorId}>Register as a patient</Link>
          </div>
        ) : data.user.role !== "patient" ? <p>Only patient accounts can book consultations.</p> : (
          <form className="grid gap-4" onSubmit={async event => {
            event.preventDefault();
            if (!selected || busy) return;
            const symptoms = String(new FormData(event.currentTarget).get("symptoms") || "").trim();
            if (!symptoms) return setError("Enter a reason for your visit.");
            setBusy(true);
            setError("");
            try {
              const result = await patientRequest("", "POST", { doctorId, start, mode, symptoms });
              setReference(result.id);
              toast.success("Appointment reserved");
            } catch (e) {
              setError(e instanceof Error ? e.message : "Check your appointments before retrying.");
              setStart("");
              router.refresh();
            } finally {
              setBusy(false);
            }
          }}>
            <label className="grid gap-2 font-semibold">Reason for visit
              <textarea className="w-full rounded-xl border border-input p-3 font-normal" rows={3} name="symptoms" maxLength={1000} required placeholder="Use sample symptoms for demo bookings" />
            </label>
            {selected && <p className="rounded-xl bg-muted p-4 text-sm">{selectedDay} · {time(start)} – {time(selected.end)} · ৳{selected.fee}</p>}
            {error && <p role="alert" className="text-destructive">{error}</p>}
            <Button type="submit" disabled={!selected || busy}>{busy ? "Reserving…" : "Reserve appointment"}</Button>
          </form>
        )}
      </fieldset>
    </Card>
  );
}
