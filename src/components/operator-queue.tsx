"use client";

import { useState } from "react";
import { day, time } from "@/lib/appointments";
import type { Save, Visit } from "@/lib/operator";
import { Card } from "./ui/card";
import { Button } from "./ui/button";
import { VisitDocument } from "./visit-document";

export function Queue({ visits, now, save }: { visits: Visit[]; now: number; save: Save }) {
  const [view, setView] = useState("Active");
  const [confirm, setConfirm] = useState("");
  const rows = visits.filter(v => view === "Active" ? ["Pending","Confirmed","In-Progress"].includes(v.status) : v.status === view);
  return (
    <div className="grid gap-4">
      <label className="flex items-center gap-3 font-semibold">Queue
        <select value={view} onChange={e => setView(e.target.value)} className="rounded-xl border bg-card p-3">
          {["Active","Completed","No-show"].map(label => <option key={label}>{label}</option>)}
        </select>
      </label>
      {!rows.length && <Card>No visits in this queue.</Card>}
      {rows.map(v => {
        const path = "operator/visits/" + v._id;
        const history = visits.filter(p => p.patientId === v.patientId && p.status === "Completed" && p.start < v.start);
        return (
          <Card key={v._id} className="min-w-0 space-y-4 wrap-anywhere">
            <div className="flex flex-wrap justify-between gap-2">
              <h2 className="text-xl md:text-2xl">{v.patientName || "Patient"}</h2>
              <span className="rounded-full bg-accent px-3 py-1 text-sm font-semibold text-accent-foreground">{v.status}</span>
            </div>
            <p>{day(v.start)} · {time(v.start)} – {time(v.end)} · {v.mode} · {v.paymentStatus}</p>
            <p><strong>Reason for visit</strong><br />{v.symptoms}</p>
            <details>
              <summary className="cursor-pointer font-semibold text-primary">Prior consultations with you ({history.length})</summary>
              {history.map(p => <div key={p._id} className="mt-2 rounded-xl bg-muted p-3">
                <strong>{day(p.start)}</strong><p>{p.symptoms}</p><p>{p.consultationNotes}</p><p>{p.prescription}</p>
              </div>)}
            </details>
            {v.attendance && <p>Attendance · {v.attendance}</p>}
            {["Pending","Confirmed"].includes(v.status) && (Date.parse(v.start) > now ?
              <p className="text-muted-foreground">Attendance opens at the scheduled start time.</p> :
              <div className="flex flex-wrap gap-3">
                <Button onClick={() => save(path, "PATCH", "Visit started", { action: "start" })}>Mark present &amp; start</Button>
                {Date.parse(v.end) <= now && (confirm === v._id ? <>
                  <Button variant="outline" onClick={() => setConfirm("")}>Go back</Button>
                  <Button onClick={() => save(path, "PATCH", "Marked absent", { action: "absent" })}>Confirm absence</Button>
                </> : <Button variant="outline" onClick={() => setConfirm(v._id)}>Mark absent</Button>)}
              </div>)}
            {v.status === "In-Progress" && <form className="grid gap-4" onSubmit={e => {
              e.preventDefault();
              save(path, "PATCH", "Consultation completed and shared with patient", {
                ...Object.fromEntries(new FormData(e.currentTarget)), action: "complete",
              });
            }}>
              <label>Digital prescription (optional)<textarea name="prescription" rows={4} maxLength={4000} className="block w-full rounded-xl border border-input p-3" /></label>
              <label>Consultation notes<textarea name="consultationNotes" required rows={4} maxLength={4000} className="block w-full rounded-xl border border-input p-3" /></label>
              <p className="text-sm">Completing this visit shares both fields with the patient. This action is final.</p>
              <Button type="submit">Complete &amp; issue notes</Button>
            </form>}
            {v.status === "Completed" && <>
              <p className="whitespace-pre-wrap">{v.consultationNotes}</p>
              <p className="whitespace-pre-wrap">{v.prescription}</p>
              <VisitDocument id={v._id} {...v} />
            </>}
          </Card>
        );
      })}
    </div>
  );
}
