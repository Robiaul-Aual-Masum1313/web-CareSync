export type Doctor = {
  _id: string; name: string; specialty: string; clinic: string;
  city: string; fee: number; rating: number;
};

export type Results = {
  items: Doctor[]; departments: string[]; cities: string[];
  limit: number; page: number; total: number; demo: boolean;
};

export async function directoryRequest<T>(path: string): Promise<T | null> {
  try {
    const response = await fetch((process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000") + path, {
      cache: "no-store", signal: AbortSignal.timeout(16000),
    });
    return response.ok ? await response.json() : null;
  } catch {
    return null;
  }
}
