import { redirect } from "next/navigation";
import { getUser } from "@/lib/current-user";

export default async function Dashboard() {
  const user = await getUser();
  redirect("/dashboard/" + user.role);
}
