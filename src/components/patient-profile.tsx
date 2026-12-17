"use client";

import { useState } from "react";
import { toast } from "sonner";
import { auth } from "@/lib/auth";
import { account, type Profile } from "@/lib/patient";
import { ProfilePhoto } from "./photo-picker";
import { Input } from "./ui/input";
import { Button } from "./ui/button";

export function PatientProfile({ profile, refresh }: { profile: Profile; refresh: () => void }) {
  const [busy, setBusy] = useState(false);
  const { refetch } = auth.useSession();
  return (
    <>
      <form className="grid gap-5 text-sm font-medium" onSubmit={async event => {
        event.preventDefault();
        const fields = Object.fromEntries(new FormData(event.currentTarget));
        setBusy(true);
        try {
          await account("/profile", "PATCH", fields);
          await refetch();
          refresh();
          toast.success("Profile saved");
        } catch (error) {
          toast.error(error instanceof Error ? error.message : "Please try again.");
        } finally { setBusy(false); }
      }}>
        <label>Full name<Input required name="name" maxLength={80} defaultValue={profile.name} className="mt-2" /></label>
        <label>Email<Input type="email" readOnly value={profile.email} className="mt-2 bg-muted" /></label>
        <label>Phone number<Input type="tel" name="phone" autoComplete="tel" maxLength={24} defaultValue={profile.phone} className="mt-2" /></label>
        <label>Bio<textarea className="mt-2 block w-full rounded-xl border border-input p-3 text-base" name="bio" maxLength={500} rows={3} defaultValue={profile.bio} /></label>
        <Button disabled={busy} type="submit" className="justify-self-start">{busy ? "Saving…" : "Save profile"}</Button>
      </form>
      <ProfilePhoto />
    </>
  );
}
