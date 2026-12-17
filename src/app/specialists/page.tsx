import Link from "next/link";
import { MapPin, Search, Star, SlidersHorizontal } from "lucide-react";
import { PublicIntro } from "@/components/public-intro";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { directoryRequest, type Results } from "@/lib/directory";

export const metadata = { title: "Find Specialists | CareSync" };
const select = "min-h-11 w-full rounded-lg border border-input bg-card px-3 text-base";
const label = "grid min-w-0 gap-2 text-sm font-semibold";
const fields = ["q", "location", "department", "clinic", "minFee", "maxFee", "sort", "page"];

export default async function Specialists({ searchParams }: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const query = await searchParams;
  const params = new URLSearchParams({ limit: "3" });
  for (const name of fields) {
    const value = query[name];
    if (typeof value === "string" && value.trim()) params.set(name, value.trim());
  }
  const value = (key: string) => params.get(key) || "";
  const invalid = Number(value("minFee")) > Number(value("maxFee") || 10000000);
  const data = invalid ? null : await directoryRequest<Results>("/api/doctors?" + params);
  const pages = data ? Math.ceil(data.total / data.limit) : 0;
  function href(page: number) {
    const next = new URLSearchParams(params);
    next.delete("limit");
    next.set("page", String(page));
    return "/specialists?" + next;
  }

  return (
    <main className="shell py-12">
      <PublicIntro title="Find your" accent="specialist">Search by doctor, clinic or city and compare consultation fees in taka.</PublicIntro>
      <div className="grid items-start gap-8 lg:grid-cols-[17rem_minmax(0,1fr)]">
        <form action="/specialists" key={params.toString()} className="grid gap-5 rounded-2xl border bg-card p-5">
          <div className="flex items-center justify-between">
            <strong className="flex items-center gap-2"><SlidersHorizontal size={18} /> Filters</strong>
            <Link href="/specialists" className="text-sm font-medium text-primary underline">Reset</Link>
          </div>
          <label className={label}>Search<Input name="q" maxLength={100} type="search" defaultValue={value("q")} placeholder="Name or clinic" /></label>
          {value("clinic") && <label className={label}>Clinic<Input name="clinic" defaultValue={value("clinic")} /></label>}
          <label className={label}>Department
            <select className={select} name="department" defaultValue={value("department")}>
              <option value="">All departments</option>
              {data?.departments.map(name => <option key={name}>{name}</option>)}
            </select>
          </label>
          <label className={label}>Location
            <select className={select} name="location" defaultValue={value("location")}>
              <option value="">All cities</option>
              {data?.cities.map(city => <option key={city}>{city}</option>)}
            </select>
          </label>
          <div className="grid grid-cols-2 gap-2">
            <label className={label}>Min fee (৳)<Input name="minFee" type="number" min="0" max="10000000" defaultValue={value("minFee")} /></label>
            <label className={label}>Max fee (৳)<Input name="maxFee" type="number" min="0" max="10000000" defaultValue={value("maxFee")} /></label>
          </div>
          <label className={label}>Sort by
            <select name="sort" className={select} defaultValue={value("sort") || "rating"}>
              <option value="rating">Highest rated</option>
              <option value="lowest">Fee · low to high</option>
              <option value="highest">Fee · high to low</option>
              <option value="name">Name · A to Z</option>
            </select>
          </label>
          <Button type="submit"><Search size={17} /> Apply filters</Button>
        </form>
        <section className="grid min-w-0 gap-4" aria-label="Search results">
          {!data ? <p role="alert">{invalid ? "Minimum fee must be less than or equal to maximum fee." : "Unable to load results. Check your filters or retry."}</p> : <>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <strong>{data.total} specialist{data.total !== 1 && "s"}</strong>
              {data.demo && <span className="text-sm text-muted-foreground">Demo profiles · Booking opens soon</span>}
            </div>
            {!data.items.length && <Card>No results on this page. <Link className="text-primary underline" href="/specialists">Show all specialists</Link></Card>}
            {data.items.map(d => (
              <Card key={d._id} className="flex flex-wrap items-center gap-4 sm:p-6">
                <span className="grid size-16 place-items-center rounded-full bg-accent text-xl font-semibold text-accent-foreground">{d.name.split(" ").map(n => n[0]).join("")}</span>
                <div className="min-w-0 flex-1 basis-48">
                  <p className="text-sm font-semibold text-primary">{d.specialty}</p>
                  <h2 className="my-1 text-xl md:text-2xl">Dr. {d.name}</h2>
                  <p className="flex items-center gap-1 text-sm"><Star size={15} className="fill-amber-400 text-amber-500" />{d.rating} / 5</p>
                  <p className="mt-3 flex gap-2 text-sm text-muted-foreground"><MapPin size={17} />{d.clinic}, {d.city}</p>
                </div>
                <div className="flex flex-wrap items-center gap-4 sm:flex-col sm:items-end">
                  <p><strong className="text-xl">৳{d.fee}</strong> / visit</p>
                  <details className="max-w-52">
                    <summary className="cursor-pointer rounded-full bg-primary px-5 py-3 text-center text-sm font-semibold text-primary-foreground">Visit options</summary>
                    <p className="mt-2 text-sm">Appointments are not open yet. Check back for clinic and video slots.</p>
                  </details>
                </div>
              </Card>
            ))}
            {pages > 1 && <nav aria-label="Results pages" className="flex items-center justify-center gap-5 py-4 font-medium">
              {data.page > 1 && <Link className="text-primary underline" href={href(data.page - 1)}>Previous</Link>}
              Page {data.page} of {pages}
              {data.page < pages && <Link className="text-primary underline" href={href(data.page + 1)}>Next</Link>}
            </nav>}
          </>}
        </section>
      </div>
    </main>
  );
}
