import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const api = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export async function getUser() {
  const jar = await cookies();
  const cookie = jar.getAll().filter(c => /^(?:__Secure-)?better-auth\.session_token$/.test(c.name))
    .map(c => c.name + "=" + encodeURIComponent(c.value)).join("; ");
  if (!cookie) redirect("/login");
  const options = { headers: { cookie }, cache: "no-store" } as const;
  const session = await fetch(api + "/api/auth/get-session", options);
  if (!session.ok) redirect("/login");
  const data = await session.json();
  if (!data?.user || !["patient", "operator", "admin"].includes(data.user.role)) redirect("/login");
  let token = session.headers.get("set-auth-jwt");
  if (!token) {
    const result = await fetch(api + "/api/auth/token", options);
    if (!result.ok) redirect("/login");
    token = (await result.json()).token;
  }
  const result = await fetch(api + "/api/dashboard/" + data.user.role, {
    headers: { Authorization: "Bearer " + token }, cache: "no-store",
  });
  if (!result.ok) redirect("/login");
  return (await result.json()).user as { name: string; email: string; role: string };
}
