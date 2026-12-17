import Image from "next/image";
import Link from "next/link";
import { PublicIntro } from "@/components/public-intro";
import { Card } from "@/components/ui/card";

export const metadata = { title: "About Us | CareSync" };

export default function About() {
  return (
    <main className="shell py-12">
      <section className="grid items-center gap-8 md:grid-cols-[1.4fr_1fr]">
        <div>
          <PublicIntro title="About" accent="CareSync">Our vision is for people across Bangladesh to find specialist care without calling multiple clinics to compare prices and schedules.</PublicIntro>
          <h2>Our mission</h2>
          <p className="mt-3 max-w-lg text-muted-foreground">Bring a doctor’s specialty, clinic and consultation fee together so patients can compare their options before arranging a visit.</p>
          <Link className="mt-6 inline-block font-semibold text-primary underline" href="/specialists">Explore specialists</Link>
        </div>
        <Image src="/clinician.png" width={480} height={480} alt="Illustrative portrait of a clinician" className="w-full rounded-3xl" />
      </section>
      <section className="mt-14 grid gap-5 md:grid-cols-3">
        {[
          ["Clinical standards", "Our listing policy calls for credential checks before publication, clear consultation fees and visible distinctions between demo and verified profiles."],
          ["Advisory team", "Our planned advisory group will include clinicians and patient advocates to review directory information and patient guidance. No advisors have been appointed for this demo."],
          ["Partner medical centers", "The directory shows how patients can compare clinics. All listed demo centers are fictional and do not represent signed partnerships."],
        ].map(([title, text]) => <Card key={title}><h2 className="text-xl md:text-2xl">{title}</h2><p className="mt-4 leading-relaxed text-muted-foreground">{text}</p></Card>)}
      </section>
      <Link className="mt-6 inline-block font-semibold text-primary underline" href="/clinics">Browse clinics and departments</Link>
    </main>
  );
}
