"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { Menu, Sparkles, X } from "lucide-react";
import { Logo } from "./brand/logo";
import { ThemeToggle } from "./theme-toggle";
import { Button } from "./ui/button";

const links = [
  ["Home", "/#home"],
  ["Find Specialists", "/#specialists"],
  ["Clinics & Departments", "/#departments"],
  ["How It Works", "/#how"],
];

export function Header() {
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
          <div className="flex gap-4 sm:hidden">
            <Button variant="outline" onClick={() => preview("Login")}>Login</Button>
            <Button onClick={() => preview("Registration")}>Register</Button>
          </div>
        </nav>
        <ThemeToggle />
        <Button className="hidden px-3 text-sm sm:flex" variant="ghost" onClick={() => preview("Login")}>Login</Button>
        <Button className="hidden text-sm sm:flex" onClick={() => preview("Registration")}>Register</Button>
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

