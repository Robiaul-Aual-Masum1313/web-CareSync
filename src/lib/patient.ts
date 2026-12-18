import { auth } from "./auth";
import type { Doctor } from "./directory";
import type { Appointment } from "./appointments";

export type Profile = { name: string; email: string; phone?: string; bio?: string };
export type Account = { profile: Profile; specialists: Doctor[] };
export type Payment = {
  _id: string; appointmentId: string; transactionId: string; status: string;
  createdAt: string; currency: string; amount: number;
};
export type DashboardData = Account & { items: Appointment[]; payments: Payment[] };

async function token() {
  const result = await auth.token();
  if (!result.data?.token) throw Error("Sign in again to continue.");
  return result.data.token;
}

async function request(path: string, jwt: string, method = "GET", body?: object) {
  const api = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
  const result = await fetch(api + "/api/" + path, {
    method, cache: "no-store", signal: AbortSignal.timeout(20000),
    headers: { Authorization: "Bearer " + jwt, ...(body && { "Content-Type": "application/json" }) },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!result.ok) {
    const data = await result.json().catch(() => null);
    throw Error(data?.error || "Could not complete the request.");
  }
  return result;
}

export async function account(path = "", method = "GET", body?: object) {
  return (await request("patient" + path, await token(), method, body)).json();
}

export async function dashboard(): Promise<DashboardData> {
  const jwt = await token();
  const [profile, visits, payments] = await Promise.all(
    ["patient", "appointments", "patient/payments"].map(async path => (await request(path, jwt)).json()),
  );
  return { ...profile, items: visits.items, payments: payments.items };
}

export async function downloadInvoice(id: string) {
  const response = await request("patient/payments/" + id + "/receipt", await token());
  if (!response.headers.get("content-type")?.includes("application/pdf")) throw Error("PDF unavailable.");
  const link = document.createElement("a");
  link.href = URL.createObjectURL(await response.blob());
  link.download = "CareSync-" + id + ".pdf";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}
