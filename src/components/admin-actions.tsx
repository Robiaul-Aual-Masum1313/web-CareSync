import { useState } from "react";
import { toast } from "sonner";
import { operatorRequest } from "@/lib/operator";
import { Button } from "./ui/button";
import { Input } from "./ui/input";

export type Row = {
  _id: string; name: string; count: number; email: string; role: string; suspended: boolean;
  specialty: string; city: string; clinic: string; registration: string; qualifications: string;
  conditions?: string; bio: string; verified: boolean; active: boolean; updatedAt: string; reviewStatus: string;
  reviewReason: string; hasCredential: boolean; doctorName: string; start: string; mode: string;
  fee: number; paymentStatus: string; status: string; patientId: string; transactionId: string;
  appointmentId: string; createdAt: string; amount: number; currency: string;
};
type Change = (label: string, path: string, body: object) => void;
type Props = { row: Row; change: Change };
const line = "mt-3 flex flex-wrap items-center gap-2";

export function Department({ row, change }: { row?: Row; change: Change }) {
  const action = row ? "rename" : "add";
  return <form className={line} onSubmit={e => {
    e.preventDefault();
    const name = String(new FormData(e.currentTarget).get("name")).trim();
    change(row ? "Rename " + row.name + " to " + name : "Add " + name, "departments", { action, name, previous: row?.name });
  }}>
    <Input className="w-52" aria-label={row?.name || "New department"} placeholder="New department" name="name" defaultValue={row?.name} maxLength={80} required />
    <Button type="submit" variant={row ? "outline" : "primary"}>{row ? "Rename" : "Add department"}</Button>
    {row && <><span>{row.count} profiles</span>
      <Button variant="ghost" disabled={!!row.count} onClick={() => change("Remove " + row.name, "departments", { action: "remove", name: row.name })}>Remove</Button></>}
  </form>;
}

export function Account({ row, change, email }: Props & { email: string }) {
  const [role, setRole] = useState(row.role);
  const path = "users/" + row._id;
  const toggle = row.suspended ? "Reactivate" : "Suspend";
  return <>
    <strong>{row.name} · {row.role} · {row.suspended ? "Suspended" : "Active"}</strong>
    <p>{row.email}</p>
    {![email, "admin@caresync.com"].includes(row.email) && <div className={line}>
      <select aria-label={"Role for " + row.email} className="rounded-xl border bg-card p-3" value={role} onChange={e => setRole(e.target.value)}>
        {["patient","operator","admin"].map(r => <option key={r}>{r}</option>)}
      </select>
      <Button variant="outline" disabled={role === row.role} onClick={() => change("Change " + row.email + " to " + role, path, { role })}>Change role</Button>
      <Button variant="ghost" onClick={() => change(toggle + " " + row.email, path, { suspended: !row.suspended })}>{toggle}</Button>
    </div>}
  </>;
}

export function Review({ row, change }: Props) {
  const [image, setImage] = useState("");
  const [reason, setReason] = useState("");
  const path = "doctors/" + row._id;
  const decide = (action: string) => change(action + " verification for " + row.name, path, { action, reason, updatedAt: row.updatedAt });
  async function view() {
    try {
      const file = await operatorRequest("admin/" + path + "/credential");
      if (file.updatedAt !== row.updatedAt) throw Error("Submission changed. Refresh to review.");
      setImage(file.image);
    } catch (err) { toast.error((err as Error).message); }
  }
  return <>
    <strong>{row.name} · {row.active ? row.reviewStatus : "Inactive"}</strong>
    <p>{row.specialty} · {row.clinic}, {row.city} · ৳{row.fee}</p>
    <p>{row.qualifications} · Registration {row.registration}</p>
    <p className="my-2 text-muted-foreground">{row.bio}</p>
    {row.conditions && <p>Conditions treated — {row.conditions}</p>}
    {row.reviewReason && <p>Feedback — {row.reviewReason}</p>}
    {row.hasCredential ? <Button variant="outline" onClick={() => image ? setImage("") : view()}>{image ? "Hide certificate" : "View certificate"}</Button> : <p>Certificate missing</p>}
    {/* eslint-disable-next-line @next/next/no-img-element */}
    {image && <img className="my-4 max-w-full" alt="Submitted certificate" src={"data:image/jpeg;base64," + image} />}
    {row.active && <div className={line}>
      {row.verified ? <Button onClick={() => decide("revoke")}>Revoke verification</Button> : <>
        <Button disabled={!image} onClick={() => decide("approve")}>Approve</Button>
        <Input className="w-60" aria-label="Rejection reason" placeholder="Rejection reason" value={reason} maxLength={500} onChange={e => setReason(e.target.value)} />
        <Button variant="outline" disabled={!reason.trim()} onClick={() => decide("reject")}>Reject</Button>
      </>}
    </div>}
  </>;
}
