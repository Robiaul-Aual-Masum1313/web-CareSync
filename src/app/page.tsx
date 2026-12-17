import { CalendarDays, Hospital, Video } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { BookingArt } from "@/components/brand/booking-art";
import { BookingGuide } from "@/components/booking-guide";
import { ThemeToggle } from "@/components/theme-toggle";
import { Badge } from "@/components/ui/badge";

export default function Home() {
  return (
    <div className="shell flex min-h-dvh flex-col">
      <header className="flex items-center justify-between border-b py-5 md:py-7">
        <Logo />
        <ThemeToggle />
      </header>
      <main className="grid flex-1 items-center gap-6 py-10 md:grid-cols-2 md:py-16">
        <section className="text-center md:text-left">
          <Badge className="gap-2 bg-accent px-4 py-1.5 text-accent-foreground">
            <span className="size-2 rounded-full bg-primary" /> Booking opens soon
          </Badge>
          <h1 className="mt-6 text-[clamp(2rem,12vw,5.25rem)] leading-[1.04] font-semibold tracking-[-0.06em] md:text-[clamp(2rem,5.8vw,5.25rem)]">
            Specialist care,<br />
            <span className="font-display text-[1.16em] font-normal tracking-tight text-primary italic">made simple.</span>
          </h1>
          <p className="mx-auto my-7 max-w-md text-pretty text-lg leading-relaxed text-muted-foreground md:mx-0">
            Find a specialist, compare available times and book a video call or an in-person visit.
          </p>
          <BookingGuide />
        </section>
        <div className="mx-auto w-full max-w-sm md:max-w-xl"><BookingArt /></div>
      </main>
      <footer className="flex flex-wrap justify-center gap-x-8 gap-y-3 border-t py-7 text-sm font-medium text-muted-foreground md:justify-start">
        <span className="flex items-center gap-2"><Video size={19} /> Video visits</span>
        <span className="flex items-center gap-2"><Hospital size={19} /> Clinic visits</span>
        <span className="flex items-center gap-2"><CalendarDays size={19} /> Online scheduling</span>
      </footer>
    </div>
  );
}
