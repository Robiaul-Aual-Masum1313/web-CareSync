"use client";

import { Heart } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { auth } from "@/lib/auth";
import { account, type Account } from "@/lib/patient";
import { Button } from "./ui/button";

export function SaveSpecialist({ id }: { id: string }) {
  const { data } = auth.useSession();
  const [saved, setSaved] = useState<boolean>();
  const [busy, setBusy] = useState(false);
  const patient = data?.user.role === "patient";
  useEffect(() => {
    if (!patient) return;
    let active = true;
    account().then((info: Account) => {
      if (active) setSaved(info.specialists.some(d => d._id === id));
    }).catch(() => { if (active) toast.error("Unable to load saved specialists."); });
    return () => { active = false; };
  }, [id, patient]);
  if (!patient || saved === undefined) return null;
  return (
    <Button className="mt-5" variant="outline" aria-pressed={saved} disabled={busy} onClick={async () => {
      setBusy(true);
      try {
        const result = await account("/saved/" + id, saved ? "DELETE" : "PUT");
        setSaved(result.saved);
        toast.success(result.saved ? "Specialist saved" : "Specialist removed");
      } catch { toast.error("Could not update saved specialists."); }
      finally { setBusy(false); }
    }}>
      <Heart size={18} className={saved ? "fill-primary text-primary" : ""} />
      {saved ? "Saved specialist" : "Save specialist"}
    </Button>
  );
}
