import { HeartPulse } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function Home() {
  return (
    <main className="grid min-h-dvh place-items-center px-6">
      <section className="text-center">
        <HeartPulse aria-hidden className="mx-auto mb-4 size-14 text-primary" />
        <h1 className="text-5xl font-semibold tracking-tight">
          Care<span className="text-primary">Sync</span>
        </h1>
        <p className="mt-4 text-lg">Online and in-person specialist care</p>
        <Badge variant="outline" className="mt-6">Booking opens soon</Badge>
      </section>
    </main>
  );
}
