import type { Metadata } from "next";
import Image from "next/image";
import InfoPage, { CONTACT_EMAIL, InfoSection } from "@/components/infoPage";

export const metadata: Metadata = {
  title: "Tentang Kami - Mugenime",
  description: "Pelajari lebih lanjut tentang Mugenime, platform streaming dan download anime subtitle Indonesia.",
};

export default function AboutPage() {
  return (
    <InfoPage
      title="Tentang Mugenime"
      description="Tempat nonton dan unduh anime subtitle Indonesia yang cepat, bersih, dan nyaman."
    >
      <Image
        src="/assets/banner.png"
        alt="Banner Mugenime"
        width={2460}
        height={936}
        priority
        sizes="(min-width: 48rem) 42rem, 100vw"
        className="h-auto w-full rounded-3xl"
      />
      <InfoSection title="Kenapa Mugenime dibuat">
        <p>
          Berawal dari hobi menonton anime, lalu sadar betapa pentingnya tampilan yang enak dipakai dan bebas iklan
          yang mengganggu. Mugenime fokus pada akses yang cepat dan unduhan yang mudah, baik per episode maupun satu
          paket batch.
        </p>
      </InfoSection>
      <InfoSection title="Yang bisa kamu lakukan">
        <ul>
          <li>Nonton anime ongoing dan tamat dengan pilihan resolusi dan server.</li>
          <li>Mengunduh per episode, satu musim sekaligus, atau movie.</li>
          <li>Menyimpan bookmark dan melanjutkan dari episode terakhir.</li>
          <li>Ngobrol di kolom komentar setiap anime dan episode.</li>
        </ul>
      </InfoSection>
      <InfoSection title="Soal hak cipta">
        <p>
          Video, gambar, dan aset lain tidak disimpan di server kami. Mugenime hanya mengindeks tautan yang sudah
          tersedia secara publik lewat API pihak ketiga.
        </p>
        <p>
          Pemilik hak cipta yang ingin kontennya dihapus bisa mengikuti petunjuk di <a href="/dmca">halaman DMCA</a>.
        </p>
      </InfoSection>
      <InfoSection title="Hubungi kami">
        <p>
          Untuk kerja sama, laporan konten, atau pertanyaan lain, kirim email ke{" "}
          <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>. Kalau menemukan video atau tautan yang rusak, pakai{" "}
          <a href="/report">halaman lapor masalah</a>.
        </p>
      </InfoSection>
    </InfoPage>
  );
}
