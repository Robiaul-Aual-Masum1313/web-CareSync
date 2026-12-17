"use client";

import { useRef } from "react";
import { ArrowRight, X } from "lucide-react";
import { Button } from "./ui/button";

export function BookingGuide() {
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <>
      <Button onClick={() => dialog.current?.showModal()} aria-haspopup="dialog">
        How it works <ArrowRight aria-hidden size={19} />
      </Button>
      <dialog
        ref={dialog}
        aria-labelledby="guide-title"
        className="m-auto w-[min(90vw,28rem)] rounded-3xl bg-card p-7 text-left text-foreground backdrop:bg-black/50"
      >
        <div className="flex items-center justify-between">
          <h2 id="guide-title" className="text-2xl font-bold">How it works</h2>
          <Button size="icon" variant="ghost" aria-label="Close" onClick={() => dialog.current?.close()}>
            <X aria-hidden />
          </Button>
        </div>
        <p className="mt-3 text-muted-foreground">Once booking opens, you’ll be able to</p>
        <ol className="mt-4 list-decimal space-y-3 pl-5 marker:font-bold marker:text-primary">
          <li>Find a specialist by department or city.</li>
          <li>Pick a time and choose a video or clinic visit.</li>
          <li>Pay online to confirm your appointment.</li>
          <li>Join your video call or visit the clinic.</li>
        </ol>
      </dialog>
    </>
  );
}
