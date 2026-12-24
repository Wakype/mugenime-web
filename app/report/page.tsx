import type { Metadata } from "next";
import CommentSection from "@/components/commentSection";
import InfoPage, { InfoSection } from "@/components/infoPage";
import ReportTemplate from "@/components/reportTemplate";

export const metadata: Metadata = {
  title: "Lapor Masalah - Mugenime",
  description: "Laporkan tautan rusak, video error, atau subtitle hilang supaya cepat kami perbaiki.",
};

export default function ReportPage() {
  return (
    <>
      <InfoPage
        title="Lapor masalah"
        description="Ada tautan mati, video error, atau judul episode yang salah? Tulis di kolom komentar halaman ini."
      >
        <InfoSection title="Sebelum melapor">
          <ul>
            <li>Pastikan koneksi internetmu stabil.</li>
            <li>Muat ulang halaman, atau coba browser lain.</li>
            <li>Coba server lain, atau tekan Buka di tab baru.</li>
          </ul>
        </InfoSection>
        <InfoSection title="Format laporan">
          <p>Laporan dengan format ini lebih cepat diproses. Perbaikan batch biasanya butuh waktu lebih lama.</p>
          <ReportTemplate />
        </InfoSection>
      </InfoPage>
      <div className="shell mt-13 lg:mt-18">
        <CommentSection identifier="report" page_url="/report" title="Laporan" prompt="Sudah dicoba, masih error?" />
      </div>
    </>
  );
}
