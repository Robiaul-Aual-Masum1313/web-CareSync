import Image from "next/image";
import mark from "@/app/icon.svg";

export function Logo() {
  return (
    <span className="inline-flex items-center gap-2.5 text-2xl font-bold tracking-tight">
      <Image src={mark} width={40} height={40} alt="" unoptimized />
      <span>Care<span className="text-primary">Sync</span></span>
    </span>
  );
}
