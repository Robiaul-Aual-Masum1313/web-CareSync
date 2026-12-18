"use client";

import { useEffect, useState } from "react";

import Link from "next/link";
import { Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";
import { auth } from "@/lib/auth";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Card } from "./ui/card";
import { PhotoPicker, savePhoto } from "./photo-picker";
import { BookingArt } from "./brand/booking-art";

function destination() {
  if (new URLSearchParams(window.location.search).get("assistant") === "1") return "/dashboard/patient?tab=assistant";
  const id = new URLSearchParams(window.location.search).get("doctor");
  return id && /^[0-9a-f]{24}$/i.test(id) ? "/specialists/" + id : "/dashboard";
}

export function AuthForm({ register = false }: { register?: boolean }) {
  const [file, setFile] = useState<File | null>(null);
  const [client, setClient] = useState(false);
  const [busy, setBusy] = useState(false);
  const [visible, setVisible] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/auth/config").then(r => r.json()).then(data => setClient(data.googleEnabled)).catch(() => setClient(false));
  }, []);

  async function submit(action: string, body: FormData) {
    setBusy(true);
    setError("");
    try {
      const value = (key: string) => String(body.get(key) || "");
      const credentials = { email: value("email"), password: value("password") };
      const result = action === "register"
        ? await auth.signUp.email({ ...credentials, name: value("name"), role: value("role") })
        : await auth.signIn.email(credentials);
      if (result.error) throw Error(result.error.message || "Unable to sign in.");
      if (register && file) {
        try {
          await savePhoto(file);
        } catch (error) {
          sessionStorage.setItem("photo-retry", error instanceof Error ? error.message : "Please try again.");
        }
      }
      window.location.replace(sessionStorage.getItem("photo-retry") ? "/dashboard/" + result.data.user.role + "?tab=profile" : destination());
    } catch (e) {
      const message = e instanceof Error ? e.message : "Try again.";
      setError(message);
      toast.error(message);
      setBusy(false);
    }
  }

  return (
    <main className="shell grid min-h-[75vh] items-center gap-12 py-12 lg:grid-cols-2">
      <div className="hidden lg:block">
        <BookingArt />
        <p className="text-center font-display text-5xl text-primary italic">Specialist care, made simple.</p>
      </div>
      <Card className="mx-auto w-full max-w-lg p-6 sm:p-9">
        <h1 className="text-3xl font-semibold tracking-tight">{register ? "Create your account" : "Welcome back"}</h1>
        <p className="mt-2 text-muted-foreground">{register ? "Choose how you’ll use CareSync." : "Sign in to your CareSync dashboard."}</p>
        <form className="mt-6 grid gap-4 text-sm font-medium" onSubmit={event => {
          event.preventDefault();
          submit(register ? "register" : "login", new FormData(event.currentTarget));
        }}>
          {register && <>
            <fieldset className="flex gap-6">
              <legend className="mb-2">Account type</legend>
              <label><input className="accent-primary" type="radio" name="role" value="patient" defaultChecked /> Patient</label>
              <label><input className="accent-primary" type="radio" name="role" value="operator" /> Doctor / Clinic</label>
            </fieldset>
            <label>Full name<Input className="mt-1" required name="name" autoComplete="name" maxLength={80} /></label>
            <PhotoPicker file={file} onChange={setFile} disabled={busy} />
          </>}
          <label>Email<Input className="mt-1" type="email" name="email" autoComplete="email" required /></label>
          <div className="relative">
            <label htmlFor="password">Password</label>
            <Input id="password" className="mt-1 pr-12" type={visible ? "text" : "password"} name="password" required
              autoComplete={register ? "new-password" : "current-password"} maxLength={128}
              minLength={register ? 6 : undefined} pattern={register ? "(?=.*[a-z])(?=.*[A-Z]).{6,}" : undefined} />
            <Button className="absolute right-0 bottom-0" variant="ghost" size="icon" aria-label={visible ? "Hide password" : "Show password"} onClick={() => setVisible(!visible)}>
              {visible ? <EyeOff size={18} /> : <Eye size={18} />}
            </Button>
          </div>
          {register && <p className="text-muted-foreground">Use at least 6 characters with uppercase and lowercase letters.</p>}
          {error && <p role="alert" className="text-destructive">{error}</p>}
          <Button disabled={busy} type="submit">{busy ? "Please wait…" : register ? "Create account" : "Login"}</Button>
        </form>
        {!register && client && <div className="mt-5 grid justify-center gap-2 text-center text-xs">
          <Button variant="outline" onClick={async () => {
            const result = await auth.signIn.social({ provider: "google", callbackURL: destination() });
            if (result.error) toast.error("Google sign-in failed.");
          }}>Continue with Google</Button>
          New Google accounts start as patients.
        </div>}
        <p className="mt-6 text-center text-sm">{register ? "Already registered? " : "New to CareSync? "}
          <Link className="font-semibold text-primary underline" href={register ? "/login" : "/register"}>{register ? "Login" : "Register"}</Link>
        </p>
      </Card>
    </main>
  );
}
