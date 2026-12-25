import Image from "next/image";
import { isValidPoster } from "@/lib/format";
import { cn } from "@/lib/utils";

interface UserAvatarProps {
  name?: string | null;
  src?: string | null;
  className?: string;
}

/** Foto profil, atau inisial dengan warna yang tetap untuk nama yang sama. */
export default function UserAvatar({ name, src, className }: Readonly<UserAvatarProps>) {
  const label = name?.trim() || "Pengguna";
  const tone = ([...label].reduce((sum, char) => sum + char.charCodeAt(0), 0) % 4) + 1;

  return (
    <span
      aria-hidden
      className={cn(
        "font-heading relative grid size-11 shrink-0 place-items-center overflow-hidden rounded-full text-lg font-bold text-white",
        className,
      )}
      style={{ backgroundColor: `var(--avatar-${tone})` }}
    >
      {isValidPoster(src) ? (
        <Image src={src} alt="" fill unoptimized referrerPolicy="no-referrer" className="object-cover" />
      ) : (
        label[0].toUpperCase()
      )}
    </span>
  );
}
