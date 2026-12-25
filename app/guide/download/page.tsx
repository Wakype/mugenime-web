import { CirclePlay, FileVideo, Package2, Unplug, type LucideIcon } from "lucide-react";
import InfoPage, { InfoCards, InfoSection, Steps } from "@/components/infoPage";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  image: "download",
  title: "Panduan Download - Mugenime",
  description: "Cara mudah mendownload anime per episode atau batch di Mugenime.",
});

const RESOLUTIONS = [
  { name: "360p", use: "Kuota terbatas" },
  { name: "480p", use: "Layar HP" },
  { name: "720p", use: "Laptop dan tablet" },
  { name: "1080p", use: "Monitor dan TV" },
];

export default function DownloadGuidePage() {
  return (
    <InfoPage
      path="/guide/download"
      title="Cara unduh"
      description="Per episode, atau satu musim sekaligus kalau animenya sudah tamat."
    >
      <div className="grid gap-4 xl:grid-cols-2">
        <Track icon={CirclePlay} title="Unduh satu episode">
          <Steps
            items={[
              { title: "Buka episodenya", detail: "Pilih anime, lalu pilih episode yang mau kamu unduh." },
              {
                title: "Buka Unduh episode ini",
                detail: "Panelnya ada di samping player, atau di bawahnya kalau kamu memakai HP.",
              },
              {
                title: "Pilih resolusi dan server",
                detail: "Setelah memilih server, kamu diarahkan ke halaman berkasnya.",
              },
            ]}
          />
        </Track>
        <Track icon={Package2} title="Unduh satu musim">
          <Steps
            items={[
              { title: "Pastikan statusnya Tamat", detail: "Batch baru tersedia setelah semua episodenya rilis." },
              {
                title: "Buka Unduh batch",
                detail:
                  "Panelnya ada di halaman anime, di samping daftar episode. Bisa juga cari di halaman Batch dan movie.",
              },
              {
                title: "Pilih resolusi dan server",
                detail: "Berkasnya berbentuk ZIP atau RAR yang berisi semua episode.",
              },
            ]}
          />
        </Track>
      </div>

      <InfoSection
        title="Pilih resolusi yang mana?"
        description="Makin besar angkanya, makin tajam gambarnya dan makin besar berkasnya."
      >
        <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
          {RESOLUTIONS.map(({ name, use }) => (
            <li key={name} className="bg-card rounded-3xl p-5">
              <p className="heading text-primary text-3xl font-black">{name}</p>
              <p className="mt-1.5 font-medium">{use}</p>
            </li>
          ))}
        </ul>
      </InfoSection>

      <InfoSection title="Yang sering ditanyakan">
        <InfoCards
          items={[
            {
              icon: FileVideo,
              title: "MP4 atau MKV?",
              detail:
                "MP4 lebih ringan dan jalan di hampir semua perangkat. MKV lebih tajam, dan paling aman diputar dengan VLC atau MX Player.",
            },
            {
              icon: Unplug,
              title: "Tautannya mati?",
              detail: (
                <>
                  Coba server lain dulu. Kalau semuanya mati, beri tahu kami di <a href="/report">halaman lapor masalah</a>.
                </>
              ),
            },
          ]}
        />
      </InfoSection>
    </InfoPage>
  );
}

function Track({
  icon: Icon,
  title,
  children,
}: Readonly<{ icon: LucideIcon; title: string; children: React.ReactNode }>) {
  return (
    <section className="bg-card rounded-3xl p-5 sm:p-7">
      <h2 className="heading mb-6 flex items-center gap-3 text-2xl">
        <Icon className="text-primary size-7 shrink-0" aria-hidden />
        {title}
      </h2>
      {children}
    </section>
  );
}
