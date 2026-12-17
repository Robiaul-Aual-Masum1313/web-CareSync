"use client";

import { useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Button } from "./ui/button";

const examples = [
  ["I could compare fees before choosing a clinic close to my office.", "Nabila, Dhaka"],
  ["Finding a pediatrician in Sylhet took just a few taps.", "Arif, Sylhet"],
  ["Seeing the clinic and the doctor’s specialty together helped me narrow down my options.", "Maya, Khulna"],
];

export function Feedback() {
  const [index, setIndex] = useState(0);
  const [quote, author] = examples[index];
  return (
    <section aria-label="Sample patient feedback" className="shell py-16 text-center">
      <h2>Patient feedback</h2>
      <p className="mt-2 text-sm text-muted-foreground">Illustrative testimonials for the demo</p>
      <figure aria-live="polite" className="mx-auto my-7 max-w-2xl">
        <blockquote className="font-display text-3xl text-balance text-primary italic md:text-4xl">“{quote}”</blockquote>
        <figcaption className="mt-5 font-semibold">{author}</figcaption>
      </figure>
      <div className="flex items-center justify-center gap-5">
        <Button variant="outline" size="icon" aria-label="Previous review" onClick={() => setIndex((index + examples.length - 1) % examples.length)}><ArrowLeft /></Button>
        {index + 1} / {examples.length}
        <Button variant="outline" size="icon" aria-label="Next review" onClick={() => setIndex((index + 1) % examples.length)}><ArrowRight /></Button>
      </div>
    </section>
  );
}
