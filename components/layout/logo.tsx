import Image from "next/image";
import { cn } from "@/lib/utils";

/** Logo asli 1142×249. Ukurannya diatur lewat lebar, tingginya mengikuti. */
export default function Logo({ className }: Readonly<{ className?: string }>) {
  return (
    <Image
      src="/assets/logo.png"
      alt="Mugenime"
      width={1142}
      height={249}
      sizes="160px"
      priority
      className={cn("h-auto w-[8.4rem] lg:w-[9.4rem]", className)}
    />
  );
}
