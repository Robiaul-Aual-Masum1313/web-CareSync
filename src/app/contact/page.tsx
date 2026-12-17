import { PublicIntro } from "@/components/public-intro";
import { SupportForm } from "@/components/support-form";

export const metadata = { title: "Contact Us | CareSync" };

export default function Contact() {
  return (
    <main className="shell py-12">
      <PublicIntro title="Contact" accent="CareSync">Use the form for account, booking or website questions. For urgent help, use the public services below.</PublicIntro>
      <div className="grid items-start gap-8 lg:grid-cols-2">
        <SupportForm />
        <section className="min-w-0">
          <div className="rounded-2xl bg-accent p-6">
            <h2 className="text-xl md:text-2xl">Bangladesh public helplines</h2>
            <p className="mt-2 text-sm">These services are independent of CareSync.</p>
            <a className="mt-6 flex items-center justify-between gap-3 font-semibold" href="tel:999">National emergency <strong className="text-2xl underline">999</strong></a>
            <a className="my-4 flex items-center justify-between gap-3 font-semibold" href="tel:16263">Health Batayan <strong className="text-2xl underline">16263</strong></a>
            <a className="text-sm underline" href="https://rapid.ddm.gov.bd/service/list">Government emergency directory</a>
          </div>
          <h2 className="mt-7 mb-4 text-xl md:text-2xl">Explore Dhaka</h2>
          <iframe title="Interactive street map of Dhaka" loading="lazy" className="h-72 w-full rounded-2xl border"
            src="https://www.openstreetmap.org/export/embed.html?bbox=90.33%2C23.70%2C90.47%2C23.84&layer=mapnik" />
          <a className="mt-3 inline-block text-sm text-primary underline" href="https://www.openstreetmap.org/#map=12/23.7700/90.4000">Open larger map</a>
        </section>
      </div>
    </main>
  );
}
