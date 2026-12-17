import { redirect } from "next/navigation";
import { getUser } from "@/lib/current-user";
import { OperatorDashboard } from "@/components/operator-dashboard";
import { PatientDashboard } from "@/components/patient-dashboard";
import { AdminDashboard } from "@/components/admin-dashboard";

export default async function Dashboard({ params }: { params: Promise<{ role: string }> }) {
  const user = await getUser();
  if ((await params).role !== user.role) redirect("/dashboard/" + user.role);
  if (user.role === "patient") return <PatientDashboard />;
  if (user.role === "operator") return <OperatorDashboard name={user.name} />;
  return <AdminDashboard name={user.name} email={user.email} />;
}
