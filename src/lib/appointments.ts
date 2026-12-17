import { auth } from "./auth";

export type Slot = { start: string; end: string; fee: number; mode: "online" | "clinic" };
export type Appointment = Slot & {
  rating?: number; symptoms?: string; prescription?: string; consultationNotes?: string; specialty: string; doctorId: string;
  _id: string; doctorName: string; clinic: string; city: string;
  status: string; paymentStatus: string; demo: boolean;
};

const format = (value: string, options: Intl.DateTimeFormatOptions) =>
  new Date(value).toLocaleString("en-US", { ...options, timeZone: "Asia/Dhaka" });
export const day = (date: string) => format(date, { weekday: "short", month: "short", day: "numeric", year: "numeric" });
export const time = (date: string) => format(date, { hour: "numeric", minute: "2-digit" });

export async function patientRequest(path = "", method = "GET", body?: object) {
  const { data } = await auth.token();
  if (!data?.token) throw Error("Sign in again to manage appointments.");
  const api = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
  const response = await fetch(api + "/api/appointments" + path, {
    method, cache: "no-store", signal: AbortSignal.timeout(20000),
    headers: { Authorization: "Bearer " + data.token, ...(body && { "Content-Type": "application/json" }) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const result = await response.json();
  if (!response.ok) throw Error(result.error || "Could not complete the request.");
  return result;
}


