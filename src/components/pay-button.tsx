"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { CreditCard } from "lucide-react";
import { patientRequest } from "@/lib/appointments";
import { Button } from "./ui/button";

export function PayButton({ id, disabled }: { id: string; disabled?: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  async function pay() {
    setBusy(true);
    try {
      const result = await patientRequest("/" + id + "/checkout", "POST");
      if (result.paid) {
        router.push("/dashboard/patient?tab=payments");
      } else if (result.url && new URL(result.url).origin === "https://checkout.stripe.com") {
        window.location.assign(result.url);
      } else throw Error("Checkout unavailable. Please try again.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not open Checkout.");
      setBusy(false);
    }
  }
  return <Button disabled={busy || disabled} onClick={pay}>
    <CreditCard size={18} />{busy ? "Opening Checkout…" : "Pay with Stripe · Test"}
  </Button>;
}
