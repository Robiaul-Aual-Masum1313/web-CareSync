import { Directory } from "@/components/directory";
import { Feedback } from "@/components/feedback";
import { BookingArt } from "@/components/brand/booking-art";

const steps = [
  ["Find a doctor", "Search by specialty or city and compare fees."],
  ["Pick a slot", "Choose a time for a clinic visit or video call."],
  ["Pay online", "Complete payment to confirm your appointment."],
  ["Meet your specialist", "Visit the clinic or join your video consultation."],
];

export default function Home() {
  return (
    <main>
      <Directory />
      <section id="how" className="bg-accent py-14">
        <div className="shell grid items-center gap-8 md:grid-cols-2">
          <div className="mx-auto hidden max-w-sm md:block"><BookingArt /></div>
          <div>
            <h2>How CareSync works</h2>
            <ol className="mt-8 grid gap-6">
              {steps.map(([title, text], index) => (
                <li key={title} className="flex gap-4">
                  <span className="grid size-10 shrink-0 place-items-center rounded-full bg-primary font-bold text-primary-foreground">{index + 1}</span>
                  <div><h3 className="text-lg font-bold">{title}</h3><p>{text}</p></div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>
      <Feedback />
    </main>
  );
}
