"use client";

import { useState } from "react";
import { day, time } from "@/lib/appointments";
import type { Practice, Save, SessionSlot } from "@/lib/operator";
import { Card } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { ProfilePhoto } from "./photo-picker";

export function PracticeForm({ departments, profile, save }: { departments: string[]; profile: Practice | null; save: Save }) {
  const [error, setError] = useState("");
  return (
    <Card>
      <p className="mb-5 text-muted-foreground">Submitting your details sends the listing for review. Changes to an approved profile require a new review.</p>
      <form className="grid gap-5 text-sm font-semibold sm:grid-cols-2" onSubmit={async e => {
        e.preventDefault();
        const data = Object.fromEntries(new FormData(e.currentTarget));
        const file = data.credential;
        delete data.credential;
        setError("");
        if (file instanceof File && file.size) {
          if (file.size > 2097152) return setError("Choose an image up to 2 MB.");
          const reader = new FileReader();
          const result = await new Promise<string>(resolve => {
            reader.onloadend = () => resolve(String(reader.result).split(",")[1]);
            reader.readAsDataURL(file);
          });
          if (!result) return setError("Unable to read the certificate.");
          data.credential = result;
        }
        await save("operator/profile", "PUT", "Profile submitted for review", { ...data, fee: Number(data.fee) });
      }}>
        {profile?.reviewReason && <p className="sm:col-span-2">Reviewer feedback — {profile.reviewReason}</p>}
        <label>Department<select required name="specialty" defaultValue={profile?.specialty || ""} className="mt-2 block min-h-11 w-full rounded-xl border bg-card px-3">
          <option value="">Choose a department</option>
          {departments.map(name => <option key={name}>{name}</option>)}
        </select></label>
        <label className="min-w-0">Certificate for admin review
          <Input type="file" name="credential" required={!profile?.hasCredential} accept="image/jpeg,image/png,image/webp" />
          {profile?.hasCredential && "Leave blank to keep your certificate. "}Use a sample JPG, PNG or WebP up to 2 MB.
        </label>
        {error && <p role="alert">{error}</p>}
        {([["clinic","Clinic"],["city","City"],["qualifications","Qualifications"],["registration","Medical registration number"]] as const)
          .map(([key, label]) => <label key={key}>{label}<Input required maxLength={120} className="mt-2" name={key} defaultValue={profile?.[key]} /></label>)}
        <label>Standard fee (৳)<Input className="mt-2" type="number" min={1} max={10000000} required name="fee" defaultValue={profile?.fee} /></label>
        <label className="sm:col-span-2">Conditions treated (optional)
          <Input className="mt-2" name="conditions" maxLength={300} defaultValue={profile?.conditions} placeholder="List conditions separated by commas" />
        </label>
        <label className="sm:col-span-2">Professional bio<textarea name="bio" required maxLength={800} rows={4} className="mt-2 block w-full rounded-xl border border-input p-3 font-normal" defaultValue={profile?.bio} /></label>
        <Button type="submit">Submit for review</Button>
      </form>
      <ProfilePhoto />
    </Card>
  );
}

const local = (date: string) => new Date(Date.parse(date) + 21600000).toISOString();

export function Schedule({ profile, slots, save }: { profile: Practice; slots: SessionSlot[]; save: Save }) {
  const [selected, setSelected] = useState<SessionSlot>();
  const [remove, setRemove] = useState("");
  return (
    <div className="grid gap-5">
      <Card id="slot-form">
        <h2 className="text-xl md:text-2xl">{selected ? "Edit consultation" : "Add a consultation"}</h2>
        <p className="my-3 text-sm text-muted-foreground">{profile.name} · {profile.clinic} · Bangladesh time (UTC+6)</p>
        <form key={selected?._id || "new"} className="grid gap-4 text-sm font-semibold sm:grid-cols-2" onSubmit={async e => {
          e.preventDefault();
          const form = e.currentTarget;
          const fields = Object.fromEntries(new FormData(form));
          const done = await save(selected ? "slots/" + selected._id : "slots", selected ? "PATCH" : "POST",
            selected ? "Slot updated" : "Slot created", { ...fields, fee: Number(fields.fee) });
          if (done) { form.reset(); setSelected(undefined); }
        }}>
          <label className="grid gap-1">Date<Input type="date" required name="date" defaultValue={selected && local(selected.start).slice(0,10)} /></label>
          <label className="grid gap-1">Visit type<select className="min-h-11 rounded-xl border border-input bg-card px-3" name="mode" defaultValue={selected?.mode}>
            <option value="clinic">In person</option><option value="online">Online</option>
          </select></label>
          <label className="grid gap-1">Start time<Input name="from" type="time" required defaultValue={selected && local(selected.start).slice(11,16)} /></label>
          <label className="grid gap-1">End time<Input name="to" type="time" required defaultValue={selected && local(selected.end).slice(11,16)} /></label>
          <label className="grid gap-1">Fee (৳)<Input type="number" name="fee" required min={1} max={10000000} defaultValue={selected?.fee ?? profile.fee} /></label>
          <Button type="submit" className="self-end">{selected ? "Save changes" : "Add slot"}</Button>
          {selected && <Button variant="outline" onClick={() => setSelected(undefined)}>Cancel edit</Button>}
        </form>
      </Card>
      <Card>
        <h2 className="mb-4 text-xl md:text-2xl">Upcoming slots ({slots.length})</h2>
        {!slots.length && <p>Your future consultation times will appear here.</p>}
        {slots.map(s => (
          <article key={s._id} className="flex flex-wrap items-center justify-between gap-3 border-t py-4">
            <div><strong>{day(s.start)}</strong><p>{time(s.start)} – {time(s.end)} · {s.mode} · ৳{s.fee}</p></div>
            {s.booked ? <strong>Booked</strong> : remove === s._id ? <>
              <Button variant="outline" onClick={() => setRemove("")}>Keep</Button>
              <Button onClick={async () => {
                if (await save("slots/" + s._id, "DELETE", "Slot removed")) {
                  setRemove("");
                  if (selected?._id === s._id) setSelected(undefined);
                }
              }}>Confirm removal</Button>
            </> : <div className="flex gap-2">
              <Button variant="outline" onClick={() => { setSelected(s); document.getElementById("slot-form")?.scrollIntoView(); }}>Edit</Button>
              <Button variant="ghost" onClick={() => setRemove(s._id)}>Remove</Button>
            </div>}
          </article>
        ))}
      </Card>
    </div>
  );
}
