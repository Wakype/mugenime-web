import Image from "next/image";
import { isValidPoster } from "@/lib/format";

/** Warna poster yang menyebar di belakang bagian atas halaman. */
export default function Ambient({ src }: Readonly<{ src?: string | null }>) {
  if (!isValidPoster(src)) return null;
  return (
    <div className="ambient" aria-hidden>
      <Image src={src} alt="" fill unoptimized referrerPolicy="no-referrer" />
    </div>
  );
}
