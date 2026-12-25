import { ExternalLink, Loader2, MonitorX } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Player } from "@/components/watch/usePlayer";
import { cn } from "@/lib/utils";
import { canEmbed } from "@/lib/videoServer";

interface VideoPlayerProps {
  player: Player;
  title: string;
  isTheater: boolean;
}

export default function VideoPlayer({ player, title, isTheater }: Readonly<VideoPlayerProps>) {
  return (
    <div
      data-player
      className={cn(
        "sticky top-(--header) z-30 col-span-full aspect-video w-full overflow-hidden bg-black text-white lg:relative lg:top-0 lg:z-0",
        isTheater
          ? "lg:aspect-auto lg:h-[min(56.25vw,calc(100dvh-var(--header)-5rem))]"
          : "lg:col-span-1 lg:col-start-2 lg:mt-5 lg:rounded-2xl",
      )}
    >
      {player.url && !canEmbed(player.url) ? (
        <div className="grid size-full place-content-center justify-items-center gap-4 p-6 text-center">
          <p>Server ini hanya bisa diputar di tab baru.</p>
          <Button asChild>
            <a href={player.url} target="_blank" rel="noopener noreferrer">
              <ExternalLink />
              Putar di tab baru
            </a>
          </Button>
        </div>
      ) : player.url ? (
        <iframe
          key={player.url}
          src={player.url}
          title={title}
          className="size-full"
          allowFullScreen
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; fullscreen; gyroscope; picture-in-picture"
          referrerPolicy="no-referrer"
        />
      ) : (
        <div role="status" className="grid size-full place-content-center justify-items-center gap-3 p-6 text-center">
          {player.status === "loading" ? (
            <>
              <Loader2 className="size-8 animate-spin" aria-hidden />
              Menghubungkan ke server…
            </>
          ) : (
            <>
              <MonitorX className="size-8" aria-hidden />
              {player.status === "failed"
                ? "Server ini tidak merespons. Pilih server lain di bawah."
                : "Video belum tersedia. Coba server lain di bawah."}
            </>
          )}
        </div>
      )}
    </div>
  );
}
