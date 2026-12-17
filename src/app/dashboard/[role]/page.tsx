import { redirect } from "next/navigation";
import { getUser } from "@/lib/current-user";
import { PatientVisits } from "@/components/patient-visits";
import { ProfilePhoto } from "@/components/photo-picker";
import { Card } from "@/components/ui/card";

export default async function Dashboard({ params }: { params: Promise<{ role: string }> }) {
  const user = await getUser();
  if ((await params).role !== user.role) redirect("/dashboard/" + user.role);
  return (
    <main className="shell min-h-[60vh] py-16">
      <p className="font-semibold text-primary capitalize">{user.role} dashboard</p>
      <h1 className="my-5 text-4xl font-semibold tracking-tight">Welcome, {user.name}</h1>
      <Card id="profile"><h2>Account details</h2><p className="mt-3 break-all">{user.email}</p><ProfilePhoto /></Card>
      <Card id="activity" className="mt-5">
        <h2>{user.role === "patient" ? "My appointments" : user.role === "operator" ? "Schedule queue" : "Appointments"}</h2>
        {user.role === "patient" ? <PatientVisits /> : <p className="mt-3 text-muted-foreground">Appointment management is coming soon.</p>}
      </Card>
    </main>
  );
}


