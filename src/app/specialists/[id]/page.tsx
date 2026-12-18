import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, MapPin, Star } from "lucide-react";
import { Card } from "@/components/ui/card";
import { SaveSpecialist } from "@/components/save-specialist";
import { Booking } from "@/components/booking";
import type { Doctor } from "@/lib/directory";
import type { Slot } from "@/lib/appointments";

export default async function Profile({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[a-f0-9]{24}$/i.test(id)) notFound();
  const api = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
  const response = await fetch(api + "/api/doctors/" + id, { cache: "no-store" });
  if (response.status === 404) notFound();
  if (!response.ok) throw Error("Specialist unavailable");
  const { doctor, slots }: { doctor: Doctor & { demo?: boolean; bio?: string; qualifications?: string }; slots: Slot[] } = await response.json();
  return (
    <main className="shell py-10">
      <Link href="/specialists" className="mb-7 inline-flex items-center gap-2 font-semibold text-primary"><ArrowLeft size={18} /> All specialists</Link>
      <div className="grid items-start gap-7 lg:grid-cols-[2fr_3fr]">
        <Card className="p-6 sm:p-8">
          <div className="mb-6 flex items-center justify-between">
            <span className="grid size-20 place-items-center rounded-full bg-accent text-2xl font-bold text-accent-foreground">{doctor.name.split(" ").map(n => n[0]).join("")}</span>
            <span className="flex items-center gap-2"><Star className="fill-amber-400 text-amber-500" size={18} />{doctor.rating} / 5</span>
          </div>
          <p className="font-semibold text-primary">{doctor.specialty}</p>
          <h1 className="my-2 text-3xl font-bold tracking-tight">Dr. {doctor.name}</h1>
          {!doctor.demo && <span className="inline-block rounded-full bg-accent px-3 py-1 text-xs font-semibold text-accent-foreground">Verified specialist</span>}
          {doctor.qualifications && <p>{doctor.qualifications}</p>}
          {doctor.bio && <p className="mt-4">{doctor.bio}</p>}
          <p className="my-6 flex gap-2 text-muted-foreground"><MapPin size={20} />{doctor.clinic}, {doctor.city}</p>
          <p className="border-t pt-5">Consultation fee <strong className="float-right">৳{doctor.fee}</strong></p>
          <SaveSpecialist id={id} />
          {doctor.demo && <p className="mt-6 rounded-xl bg-accent p-4 text-sm text-accent-foreground">Practice booking only. This doctor and clinic are fictional. Use sample information only. No medical visit or charge will follow.</p>}
        </Card>
        <Booking doctorId={id} slots={slots} />
      </div>
    </main>
  );
}
