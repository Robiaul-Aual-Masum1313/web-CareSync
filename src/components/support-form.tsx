"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Input } from "./ui/input";
import { Button } from "./ui/button";

export function SupportForm() {
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  return (
    <form className="grid gap-5 rounded-2xl border bg-card p-5 text-sm font-medium sm:p-8" onSubmit={async event => {
      event.preventDefault();
      if (busy) return;
      const form = event.currentTarget;
      setBusy(true);
      setNotice("");
      try {
        const response = await fetch((process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000") + "/api/support", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify(Object.fromEntries(new FormData(form))),
          signal: AbortSignal.timeout(20000),
        });
        const result = await response.json();
        if (!response.ok) throw Error(result.error || "Submission failed.");
        form.reset();
        setNotice("Ticket received. Save your reference " + result.reference + ".");
        toast.success("Ticket submitted");
      } catch (error) {
        const message = error instanceof Error && error.name === "Error" ? error.message : "Could not confirm submission. Please try again.";
        setNotice(message);
        toast.error(message);
      } finally {
        setBusy(false);
      }
    }}>
      <h2>Submit a ticket</h2>
      <label>Name<Input className="mt-1" name="name" autoComplete="name" required maxLength={80} /></label>
      <label>Email<Input className="mt-1" name="email" type="email" autoComplete="email" required maxLength={254} /></label>
      <label>Subject<Input className="mt-1" name="subject" required maxLength={120} /></label>
      <label>Message<textarea name="message" required maxLength={2000} rows={5} className="mt-1 block w-full rounded-lg border border-input bg-card p-3 text-base" /></label>
      <p className="text-muted-foreground">Please leave out medical records, passwords and payment details. This demo stores tickets but does not send email replies.</p>
      <Button disabled={busy} type="submit">{busy ? "Submitting…" : "Submit ticket"}</Button>
      <p role="status" className="empty:hidden">{notice}</p>
    </form>
  );
}
