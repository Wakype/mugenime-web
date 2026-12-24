import type { Metadata } from "next";
import InfoPage, { InfoSection } from "@/components/infoPage";

export const metadata: Metadata = {
  title: "Panduan Streaming - Mugenime",
  description: "Cara menonton anime dan mengatasi masalah video error.",
};

export default function StreamingGuidePage() {
  return (
    <InfoPage title="Cara streaming" description="Video tidak jalan atau tersendat? Coba langkah-langkah ini.">
      <InfoSection title="Video tidak bisa diputar">
        <p>
          Ganti server di bawah player. Setiap episode punya beberapa server, jadi kalau satu mati biasanya yang lain
          masih jalan. Kalau playernya macet, muat ulang halaman.
        </p>
      </InfoSection>
      <InfoSection title="Video tersendat">
        <p>Pilih kualitas yang lebih rendah, misalnya 480p atau 360p. Kuota yang terpakai juga lebih sedikit.</p>
      </InfoSection>
      <InfoSection title="Muncul tulisan Sandbox atau Forbidden">
        <p>
          Itu proteksi dari pihak ketiga yang menyimpan videonya. Tekan Buka di tab baru di bawah pilihan server untuk
          menontonnya langsung dari sumbernya.
        </p>
      </InfoSection>
      <InfoSection title="Subtitle tidak muncul">
        <p>
          Subtitle di Mugenime menempel di videonya. Kalau tidak ada, berarti berkas di server itu bermasalah. Ganti
          server, lalu beri tahu kami di <a href="/report">halaman lapor masalah</a>.
        </p>
      </InfoSection>
      <InfoSection title="Memperbesar player di laptop">
        <p>Tekan T atau tombol mode teater di bawah player. Tekan sekali lagi untuk kembali.</p>
      </InfoSection>
    </InfoPage>
  );
}
