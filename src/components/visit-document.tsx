"use client";

import { Button } from "./ui/button";
import { day } from "@/lib/appointments";

export function VisitDocument({ id, start, prescription, consultationNotes }: {
  id: string; start: string; prescription?: string; consultationNotes?: string;
}) {
  return (
    <Button className="mt-4" variant="outline" onClick={() => {
      const content = ["CareSync • Consultation record", day(start), "Reference " + id,
        "", "Prescription", prescription || "None issued", "", "Consultation notes", consultationNotes || "None"].join("\n");
      const anchor = document.createElement("a");
      anchor.href = URL.createObjectURL(new Blob([content], { type: "text/plain;charset=utf-8" }));
      anchor.download = "CareSync-visit-" + id + ".txt";
      anchor.click();
      setTimeout(() => URL.revokeObjectURL(anchor.href), 1000);
    }}>Download notes</Button>
  );
}
