import { Mail } from "lucide-react";
import InfoPage, { CONTACT_EMAIL, LegalText, type LegalSection } from "@/components/infoPage";
import { Button } from "@/components/ui/button";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  image: "dmca",
  title: "DMCA & Disclaimer - Mugenime",
  description: "Informasi hak cipta dan disclaimer legal Mugenime.",
});

const SUMMARY = [
  "Tidak ada video atau gambar yang disimpan di server kami.",
  "Pemilik hak cipta bisa meminta kontennya dihapus lewat email.",
  "Laporan yang sah dijawab dalam 3x24 jam kerja.",
];

const SECTIONS: LegalSection[] = [
  {
    id: "penyangkalan-umum",
    title: "Penyangkalan umum",
    body: (
      <>
        <p>
          Mugenime adalah layanan penyedia indeks link video anime yang tersedia secara publik di internet. Kami tidak
          menyimpan file video, gambar, atau aset multimedia apa pun di server kami sendiri.
        </p>
        <p>
          Semua konten video yang ditampilkan di situs ini diindeks otomatis dari layanan pihak ketiga atau sumber
          terbuka lainnya di internet. Kami tidak memiliki kendali atas konten tersebut dan tidak bertanggung jawab atas
          legalitas, keakuratan, atau isi dari konten yang disediakan oleh pihak ketiga tersebut.
        </p>
      </>
    ),
  },
  {
    id: "hak-cipta-dan-permintaan-penghapusan",
    title: "Hak cipta dan permintaan penghapusan",
    body: (
      <>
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
      </>
    ),
  },
  {
    id: "kirim-laporan",
    title: "Kirim laporan",
    body: (
      <>
        <p>Kami meninjau dan merespons setiap laporan DMCA yang sah dalam waktu 3x24 jam kerja.</p>
        <Button asChild size="lg">
          <a href={`mailto:${CONTACT_EMAIL}`}>
            <Mail />
            Kirim email
          </a>
        </Button>
      </>
    ),
  },
];

export default function DmcaPage() {
  return (
    <InfoPage
      path="/dmca"
      title="DMCA dan disclaimer"
      description="Informasi legalitas, hak cipta, dan batas tanggung jawab Mugenime."
    >
      <LegalText summary={SUMMARY} sections={SECTIONS} />
    </InfoPage>
  );
}
