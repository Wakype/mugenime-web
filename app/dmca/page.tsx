import { Mail } from "lucide-react";
import type { Metadata } from "next";
import InfoPage, { CONTACT_EMAIL, InfoSection } from "@/components/infoPage";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "DMCA & Disclaimer - Mugenime",
  description: "Informasi hak cipta dan disclaimer legal Mugenime.",
};

export default function DmcaPage() {
  return (
    <InfoPage title="DMCA dan disclaimer" description="Informasi legalitas, hak cipta, dan batas tanggung jawab Mugenime.">
      <InfoSection title="Penyangkalan umum">
        <p>
          Mugenime adalah layanan penyedia indeks link video anime yang tersedia secara publik di internet. Kami tidak
          menyimpan file video, gambar, atau aset multimedia apa pun di server kami sendiri.
        </p>
        <p>
          Semua konten video yang ditampilkan di situs ini diindeks otomatis dari layanan pihak ketiga atau sumber
          terbuka lainnya di internet. Kami tidak memiliki kendali atas konten tersebut dan tidak bertanggung jawab atas
          legalitas, keakuratan, atau isi dari konten yang disediakan oleh pihak ketiga tersebut.
        </p>
      </InfoSection>
      <InfoSection title="Hak cipta dan permintaan penghapusan">
        <p>
          Kami menghormati hak kekayaan intelektual para kreator. Jika Anda adalah pemilik hak cipta yang sah atau agen
          yang berwenang, dan percaya bahwa konten yang terindeks di situs kami melanggar hak cipta Anda, silakan
          hubungi kami untuk permohonan penghapusan. Sertakan:
        </p>
        <ul>
          <li>Nama lengkap, kontak yang bisa dihubungi, dan afiliasi perusahaan (jika ada).</li>
          <li>Bukti identifikasi atau kepemilikan hak cipta yang sah atas materi tersebut.</li>
          <li>URL spesifik di situs Mugenime yang memuat konten yang dipermasalahkan.</li>
          <li>
            Pernyataan resmi bahwa penggunaan konten tersebut tidak diizinkan oleh pemilik hak cipta dan laporan ini
            dibuat dengan itikad baik.
          </li>
        </ul>
      </InfoSection>
      <InfoSection title="Kirim laporan">
        <p>Kami meninjau dan merespons setiap laporan DMCA yang sah dalam waktu 3x24 jam kerja.</p>
        <Button asChild size="lg">
          <a href={`mailto:${CONTACT_EMAIL}`}>
            <Mail />
            Kirim email
          </a>
        </Button>
      </InfoSection>
    </InfoPage>
  );
}
