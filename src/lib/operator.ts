import { auth } from "./auth";
import type { Slot } from "./appointments";

export type Practice = {
  conditions?: string; hasCredential?: boolean; reviewReason?: string;
  name: string; city: string; clinic: string; specialty: string; qualifications: string;
  bio: string; registration: string; fee: number; verified: boolean; active: boolean; reviewStatus: string;
};
export type SessionSlot = Slot & { _id: string; booked: boolean };
export type Visit = Slot & {
  _id: string; patientName: string; patientId: string; symptoms: string; status: string;
  attendance?: string; paymentStatus: string; consultationNotes?: string; prescription?: string; rating?: number;
};
export type Stats = {
  totalAppointments: number; totalRevenue: number; completed: number; averageRating: number | null;
  monthly: { month: string; volume: number; revenue: number }[];
};
export type Workspace = { departments: string[]; profile: Practice | null; slots: SessionSlot[]; visits: Visit[]; stats: Stats };

export async function operatorRequest(path: string, method = "GET", body?: object, jwt?: string) {
  const token = jwt || (await auth.token()).data?.token;
  if (!token) throw Error("Please sign in again.");
  const api = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
  const response = await fetch(api + "/api/" + path, {
    method, cache: "no-store", signal: AbortSignal.timeout(25000),
    headers: { Authorization: "Bearer " + token, ...(body && { "Content-Type": "application/json" }) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const result = await response.json().catch(() => null);
  if (!response.ok) throw Error(result?.error || "Unable to complete the request.");
  return result;
}

export async function loadWorkspace(): Promise<Workspace> {
  const jwt = (await auth.token()).data?.token;
  if (!jwt) throw Error("Please sign in again.");
  const [account, slots, visits, stats] = await Promise.all(
    ["operator/profile", "slots", "operator/visits", "analytics/operator"].map(path => operatorRequest(path, "GET", undefined, jwt)),
  );
  return { departments: account.departments, profile: account.profile, slots: slots.items, visits: visits.items, stats };
}

export type Save = (path: string, method: string, message: string, body?: object) => Promise<boolean>;
