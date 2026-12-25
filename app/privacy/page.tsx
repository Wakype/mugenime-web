import InfoPage, { CONTACT_EMAIL, LegalText, type LegalSection } from "@/components/infoPage";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  image: "privacy",
  title: "Kebijakan Privasi - Mugenime",
  description: "Bagaimana kami mengelola dan melindungi data privasi Anda.",
});

const SUMMARY = [
  "Bookmark hanya disimpan di browser Anda.",
  "Setelah masuk, riwayat, profil, komentar, dan reaksi disimpan di database kami.",
  "Riwayat dan akun bisa Anda hapus sendiri.",
  "Iklan pihak ketiga dapat memakai cookie dan melihat alamat IP Anda.",
];

const SECTIONS: LegalSection[] = [
  {
    id: "file-log",
    title: "File log",
    body: (
      <>
        <p>
          Seperti banyak situs web lain, Mugenime menggunakan file log. Informasi dalam file log meliputi alamat protokol
          internet (IP), jenis browser, Penyedia Layanan Internet (ISP), stempel tanggal/waktu, dan jumlah klik untuk
          menganalisis tren, dan mengelola situs.
        </p>
      </>
    ),
  },
  {
    id: "cookie",
    title: "Cookie",
    body: (
      <>
        <p>
          Mugenime menggunakan cookie untuk menyimpan informasi tentang preferensi pengunjung, merekam informasi spesifik
          pengguna pada halaman mana yang diakses atau dikunjungi pengguna, menyesuaikan konten halaman web berdasarkan
          jenis browser pengunjung atau informasi lain yang dikirimkan pengunjung melalui browser mereka.
        </p>
      </>
    ),
  },
  {
    id: "riwayat-dan-bookmark",
    title: "Riwayat dan bookmark",
    body: (
      <>
        <p>
          Bookmark disimpan di browser Anda (local storage) dan tidak dikirim ke server kami. Riwayat menonton juga
          disimpan di browser selama Anda belum masuk.
        </p>
        <p>
          Setelah masuk dengan Google, riwayat menonton, nama, foto profil, komentar, dan reaksi Anda disimpan di
          database kami supaya bisa diakses dari perangkat lain. Riwayat bisa dihapus dari{" "}
          <a href="/history">halaman riwayat</a>, dan akun dari <a href="/profile">pengaturan profil</a>.
        </p>
      </>
    ),
  },
  {
    id: "pihak-ketiga",
    title: "Pihak ketiga",
    body: (
      <>
        <p>
          Server iklan pihak ketiga atau jaringan iklan menggunakan teknologi pada iklan dan tautan yang muncul di
          Mugenime yang dikirim langsung ke browser Anda. Mereka secara otomatis menerima alamat IP Anda saat ini
          terjadi. Teknologi lain (seperti cookie, JavaScript, atau Web Beacon) juga dapat digunakan oleh jaringan iklan
          pihak ketiga untuk mengukur efektivitas iklan mereka.
        </p>
      </>
    ),
  },
  {
    id: "persetujuan",
    title: "Persetujuan",
    body: (
      <>
        <p>
          Dengan menggunakan situs web kami, Anda menyetujui kebijakan privasi ini beserta syarat-syaratnya. Jika
          memerlukan informasi lebih lanjut, hubungi kami di{" "}
          <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
        </p>
      </>
    ),
  },
];

export default function PrivacyPage() {
  return (
    <InfoPage
      path="/privacy"
      title="Kebijakan privasi"
      description="Jenis informasi yang diterima dan dikumpulkan oleh Mugenime, dan bagaimana informasi tersebut digunakan."
    >
      <LegalText summary={SUMMARY} sections={SECTIONS} />
    </InfoPage>
  );
}
