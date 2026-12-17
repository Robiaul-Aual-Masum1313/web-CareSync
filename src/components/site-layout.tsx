"use client";

import { useRef, useState } from "react";
import { auth } from "@/lib/auth";
import { toast } from "sonner";
import Link from "next/link";
import { Menu, Sparkles, X } from "lucide-react";
import { Logo } from "./brand/logo";
import { ThemeToggle } from "./theme-toggle";
import { Button } from "./ui/button";

const links = [
  ["Home", "/#home"],
  ["Find Specialists", "/specialists"],
  ["Clinics & Departments", "/clinics"],
  ["How It Works", "/#how"],
];

export function Header() {
  const { data, isPending } = auth.useSession();
  const user = data?.user;
  const [open, setOpen] = useState(false);
  const [feature, setFeature] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  function preview(name: string) {
    setFeature(name);
    dialog.current?.showModal();
  }

  return (
    <header id="home" className="relative z-10 border-b bg-background">
      <div className="shell flex min-h-20 items-center justify-between gap-3">
        <Link href="/#home" className="mr-auto flex"><Logo /></Link>
        <nav id="navigation" aria-label="Main" className={`${open ? "flex" : "hidden"} absolute inset-x-0 top-full flex-col gap-5 border-b bg-background p-6 text-sm font-semibold shadow-md xl:static xl:mr-auto xl:flex xl:flex-row xl:items-center xl:border-0 xl:p-0 xl:shadow-none`}>
          {links.map(([name, href]) => (
            <a key={name} href={href} onClick={() => setOpen(false)} className="hover:text-primary">{name}</a>
          ))}
          <button className="flex items-center gap-1 text-primary" onClick={() => preview("AI Health Assistant")}>
            <Sparkles size={16} /> AI Health Assistant
          </button>
          {!isPending && !user && <div className="flex gap-5 sm:hidden">
            <Link href="/login" onClick={() => setOpen(false)}>Login</Link>
            <Link href="/register" onClick={() => setOpen(false)}>Register</Link>
          </div>}
        </nav>
        <ThemeToggle />
        {!isPending && (user ? (
          <details className="relative">
            <summary className="flex cursor-pointer list-none items-center gap-2">
              <span className="grid size-10 place-items-center overflow-hidden rounded-full bg-accent text-primary">
                {user.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={user.image} referrerPolicy="no-referrer" className="size-full object-cover" alt="Account" />
                ) : user.name.slice(0, 1)}
              </span>
              <span className="hidden max-w-24 truncate text-sm font-semibold sm:block">
                {user.name}<small className="block text-primary capitalize">{user.role}</small>
              </span>
            </summary>
            <div className="absolute -right-10 top-14 grid w-56 gap-4 rounded-2xl border bg-card p-5 text-sm shadow-lg sm:right-0" onClick={e => e.currentTarget.closest("details")?.removeAttribute("open")}>
              <span className="truncate font-semibold capitalize">{user.name} · {user.role}</span>
              <Link href={"/dashboard/" + user.role}>Dashboard</Link>
              <Link href={"/dashboard/" + user.role + (user.role === "patient" ? "?tab=appointments" : user.role === "operator" ? "?tab=queue" : "?tab=appointments")}>{user.role === "operator" ? "Schedule queue" : user.role === "admin" ? "All appointments" : "My appointments"}</Link>
              <Link href={"/dashboard/" + user.role + "?tab=profile"}>Profile settings</Link>
              <button className="text-left font-semibold text-primary" onClick={async () => {
                const result = await auth.signOut();
                if (result.error) return toast.error("Unable to sign out.");
                toast.success("Signed out");
                setTimeout(() => window.location.replace("/"), 650);
              }}>Logout</button>
            </div>
          </details>
        ) : (
          <div className="hidden items-center gap-5 text-sm font-semibold sm:flex">
            <Link href="/login">Login</Link>
            <Link className="rounded-full bg-primary px-5 py-3 text-primary-foreground" href="/register">Register</Link>
          </div>
        ))}
        <Button size="icon" variant="ghost" aria-label="Toggle menu" aria-expanded={open} aria-controls="navigation" className="xl:hidden" onClick={() => setOpen(!open)}>
          {open ? <X /> : <Menu />}
        </Button>
      </div>
      <dialog ref={dialog} aria-labelledby="feature" className="m-auto w-[min(90vw,26rem)] rounded-3xl bg-card p-7 text-foreground backdrop:bg-black/40">
        <h2 id="feature" className="text-2xl font-bold">{feature}</h2>
        <p className="my-5">This feature isn’t available in the preview. You can explore sample specialist profiles without an account.</p>
        <Button onClick={() => dialog.current?.close()}>Close</Button>
      </dialog>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="border-t bg-muted py-12">
      <div className="shell flex flex-wrap justify-between gap-8">
        <div className="max-w-md">
          <Logo />
          <p className="my-4 text-sm text-muted-foreground">CareSync is a booking platform. Information here does not replace professional medical advice or emergency care.</p>
          <small>© {new Date().getFullYear()} CareSync</small>
        </div>
        <nav aria-label="Footer" className="grid gap-2 text-sm font-medium">
          <Link href="/about">About Us</Link>
          <Link href="/contact">Contact Us</Link>
          {links.map(([name, href]) => <a key={name} className="hover:underline" href={href}>{name}</a>)}
        </nav>
        <div className="flex flex-col items-start gap-2 text-sm font-medium">
          <a href="https://x.com/intent/post?url=https%3A%2F%2Fweb-caresync.vercel.app" className="flex min-h-11 items-center gap-3 hover:text-primary">
            <svg aria-hidden="true" viewBox="0 0 24 24" width="20" fill="currentColor"><path d="M18.9 2H22l-7.3 8.4L23 22h-6.5l-5.1-6.7L5.6 22H2.4l7.5-8.6L2 2h6.6l4.6 6.1ZM17.6 20h1.8L7.6 3.9h-2Z"/></svg>
            Share on X
          </a>
          <a href="https://www.facebook.com/sharer/sharer.php?u=https%3A%2F%2Fweb-caresync.vercel.app" className="flex min-h-11 items-center gap-3 hover:text-primary">
            <svg aria-hidden="true" viewBox="0 0 24 24" width="20" fill="currentColor">
              <path d="M24 12a12 12 0 1 0-13.875 11.854V15.47H7.078V12h3.047V9.356c0-3.008 1.792-4.669 4.533-4.669 1.313 0 2.686.235 2.686.235v2.953h-1.513c-1.49 0-1.956.925-1.956 1.875V12h3.328l-.532 3.47h-2.796v8.384A12 12 0 0 0 24 12Z" />
            </svg>
            Share on Facebook
          </a>
        </div>
      </div>
    </footer>
  );
}
