import type { Metadata } from "next";
import InfoPage, { InfoSection, Steps } from "@/components/infoPage";

export const metadata: Metadata = {
  title: "Panduan Download - Mugenime",
  description: "Cara mudah mendownload anime per episode atau batch di Mugenime.",
};

export default function DownloadGuidePage() {
  return (
    <InfoPage title="Cara unduh" description="Per episode, atau satu musim sekaligus kalau animenya sudah tamat.">
      <InfoSection title="Unduh satu episode">
        <Steps
          items={[
            {
              title: "Buka episodenya",
              detail: "Pilih anime, lalu pilih episode yang mau kamu unduh.",
            },
            {
              title: "Buka Unduh episode ini",
              detail: "Panelnya ada di samping player, atau di bawahnya kalau kamu memakai HP.",
            },
            {
              title: "Pilih resolusi dan server",
              detail:
                "MP4 lebih ringan, MKV lebih tajam. Resolusinya dari 360p sampai 1080p. Setelah memilih server, kamu diarahkan ke halaman berkasnya.",
            },
          ]}
        />
      </InfoSection>
      <InfoSection title="Unduh satu musim">
        <Steps
          items={[
            {
              title: "Pastikan statusnya Tamat",
              detail: "Batch baru tersedia setelah semua episodenya rilis.",
            },
            {
              title: "Buka Unduh batch",
              detail: "Panelnya ada di halaman anime, di samping daftar episode. Bisa juga cari di halaman Batch dan movie.",
            },
            {
              title: "Pilih resolusi dan server",
              detail: "Berkasnya berbentuk ZIP atau RAR yang berisi semua episode.",
            },
          ]}
        />
      </InfoSection>
      <InfoSection title="Kalau ada masalah">
        <p>
          Tautan mati? Coba server lain dulu. Kalau semuanya mati, beri tahu kami di{" "}
          <a href="/report">halaman lapor masalah</a>.
        </p>
        <p>Untuk memutar berkas MKV beserta subtitlenya, pakai VLC atau MX Player.</p>
      </InfoSection>
    </InfoPage>
  );
}
