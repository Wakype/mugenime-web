import { Captions, ExternalLink, Gauge, Play, RectangleHorizontal, ShieldBan, VideoOff } from "lucide-react";
import InfoPage, { InfoCards, InfoSection } from "@/components/infoPage";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  image: "streaming",
  title: "Panduan Streaming - Mugenime",
  description: "Cara menonton anime dan mengatasi masalah video error.",
});

const CONTROLS = [
  { title: "Kualitas", detail: "Turunkan ke 480p atau 360p kalau video tersendat. Kuotanya juga lebih hemat." },
  { title: "Server", detail: "Setiap episode punya beberapa server. Kalau satu mati, biasanya yang lain masih jalan." },
  { title: "Buka di tab baru", detail: "Menonton langsung dari situs yang menyimpan videonya." },
  { title: "Mode teater", detail: "Memperbesar player di laptop. Bisa juga dengan menekan T." },
];

export default function StreamingGuidePage() {
  return (
    <InfoPage
      path="/guide/streaming"
      title="Cara streaming"
      description="Pilih episode, lalu tekan putar. Kalau videonya bermasalah, hampir semuanya beres dengan empat tombol ini."
    >
      <InfoSection title="Kenali tombolnya">
        <div className="grid items-center gap-7 xl:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] xl:gap-12">
          <PlayerSketch />
          <ol className="grid gap-5 sm:grid-cols-2 xl:grid-cols-1">
            {CONTROLS.map((control, index) => (
              <li key={control.title} className="flex gap-3.5">
                <Marker>{index + 1}</Marker>
                <div>
                  <h3 className="text-lg font-bold">{control.title}</h3>
                  <p className="text-muted-foreground">{control.detail}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </InfoSection>

      <InfoSection title="Kalau ada masalah">
        <InfoCards
          items={[
            {
              icon: VideoOff,
              title: "Video tidak bisa diputar",
              detail: "Ganti server di bawah player. Kalau playernya macet, muat ulang halaman.",
            },
            {
              icon: Gauge,
              title: "Video tersendat",
              detail: "Pilih kualitas yang lebih rendah, atau coba server lain.",
            },
            {
              icon: ShieldBan,
              title: "Muncul tulisan Sandbox atau Forbidden",
              detail:
                "Itu proteksi dari pihak ketiga yang menyimpan videonya. Tekan Buka di tab baru untuk menontonnya langsung dari sumbernya.",
            },
            {
              icon: Captions,
              title: "Subtitle tidak muncul",
              detail: (
                <>
                  Subtitle menempel di videonya. Kalau tidak ada, berkas di server itu bermasalah. Ganti server, lalu beri
                  tahu kami di <a href="/report">halaman lapor masalah</a>.
                </>
              ),
            },
          ]}
        />
      </InfoSection>
    </InfoPage>
  );
}

const Marker = ({ children }: Readonly<{ children: React.ReactNode }>) => (
  <span className="bg-primary text-primary-foreground font-heading grid size-8 shrink-0 place-items-center rounded-full font-bold">
    {children}
  </span>
);

/** Gambar sederhana halaman nonton. Penjelasannya ada di daftar di sampingnya. */
function PlayerSketch() {
  const chip = "bg-background flex h-9 items-center rounded-lg px-3";
  return (
    <div aria-hidden className="bg-card rounded-3xl p-3 text-sm font-semibold select-none sm:p-4">
      <div className="grid aspect-video place-items-center rounded-2xl bg-black text-white">
        <Play className="size-14 fill-current" />
      </div>
      <div className="mt-3.5 flex flex-wrap items-center gap-x-6 gap-y-3">
        <div className="flex items-center gap-2">
          <Marker>1</Marker>
          <span className={chip}>480p</span>
          <span className={`${chip} text-primary`}>720p</span>
        </div>
        <div className="flex items-center gap-2">
          <Marker>2</Marker>
          <span className="bg-primary text-primary-foreground flex h-9 items-center rounded-lg px-3">Server A</span>
          <span className={chip}>Server B</span>
        </div>
        <div className="flex items-center gap-2">
          <Marker>3</Marker>
          <ExternalLink className="size-5" />
        </div>
        <div className="flex items-center gap-2">
          <Marker>4</Marker>
          <RectangleHorizontal className="size-5" />
        </div>
      </div>
    </div>
  );
}
