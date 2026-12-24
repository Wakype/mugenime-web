import type { Metadata } from "next";
import InfoPage, { InfoSection } from "@/components/infoPage";

export const metadata: Metadata = {
  title: "Syarat Layanan - Mugenime",
  description: "Syarat dan ketentuan penggunaan layanan Mugenime.",
};

export default function TermsPage() {
  return (
    <InfoPage title="Ketentuan layanan">
      <InfoSection title="Penerimaan syarat">
        <p>
          Dengan mengakses dan menggunakan situs web Mugenime, Anda menyetujui untuk terikat oleh syarat dan ketentuan
          ini, semua hukum dan peraturan yang berlaku, dan setuju bahwa Anda bertanggung jawab untuk mematuhi hukum
          setempat yang berlaku. Jika Anda tidak setuju dengan salah satu syarat ini, Anda dilarang menggunakan atau
          mengakses situs ini.
        </p>
      </InfoSection>
      <InfoSection title="Penafian">
        <p>
          Materi di situs web Mugenime disediakan &quot;sebagaimana adanya&quot;. Mugenime tidak memberikan jaminan,
          tersurat maupun tersirat, dan dengan ini menolak dan menegasikan semua jaminan lainnya, termasuk tanpa batasan,
          jaminan tersirat atau kondisi yang dapat diperjualbelikan, kesesuaian untuk tujuan tertentu, atau
          non-pelanggaran kekayaan intelektual atau pelanggaran hak lainnya.
        </p>
        <p>
          Mugenime tidak menyimpan file video apa pun di servernya. Semua konten disediakan oleh pihak ketiga yang tidak
          terafiliasi. Kami bertindak sebagai mesin pencari/indeks konten yang tersedia secara publik.
        </p>
      </InfoSection>
      <InfoSection title="Batasan">
        <p>
          Dalam hal apa pun Mugenime atau pemasoknya tidak akan bertanggung jawab atas kerusakan apa pun (termasuk, tanpa
          batasan, kerusakan karena hilangnya data atau keuntungan, atau karena gangguan bisnis) yang timbul dari
          penggunaan atau ketidakmampuan untuk menggunakan materi di situs web Mugenime.
        </p>
      </InfoSection>
      <InfoSection title="Revisi dan ralat">
        <p>
          Materi yang muncul di situs web Mugenime dapat mencakup kesalahan teknis, tipografi, atau fotografi. Mugenime
          tidak menjamin bahwa salah satu materi di situs webnya akurat, lengkap, atau terkini. Mugenime dapat membuat
          perubahan pada materi yang terdapat di situs webnya setiap saat tanpa pemberitahuan.
        </p>
      </InfoSection>
    </InfoPage>
  );
}
