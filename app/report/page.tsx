import { MessageSquareWarning, RotateCw, Server, Wifi } from "lucide-react";
import CommentSection from "@/components/commentSection";
import InfoPage, { InfoCards, InfoSection } from "@/components/infoPage";
import ReportTemplate from "@/components/reportTemplate";
import { Button } from "@/components/ui/button";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  image: "report",
  title: "Lapor Masalah - Mugenime",
  description: "Laporkan tautan rusak, video error, atau subtitle hilang supaya cepat kami perbaiki.",
});

export default function ReportPage() {
  return (
    <InfoPage
      path="/report"
      title="Lapor masalah"
      description="Ada tautan mati, video error, atau judul episode yang salah? Tulis di kolom komentar halaman ini."
    >
      <InfoSection title="Coba ini dulu" description="Sering kali videonya langsung jalan lagi.">
        <InfoCards
          className="sm:grid-cols-3"
          items={[
            { icon: Wifi, title: "Cek koneksi", detail: "Pastikan internetmu stabil." },
            { icon: RotateCw, title: "Muat ulang", detail: "Atau buka lewat browser lain." },
            { icon: Server, title: "Ganti server", detail: "Bisa juga tekan Buka di tab baru." },
          ]}
        />
      </InfoSection>
      <InfoSection
        title="Masih error?"
        description="Laporan dengan format ini lebih cepat diproses. Perbaikan batch biasanya butuh waktu lebih lama."
      >
        <ReportTemplate />
        <Button asChild size="lg" className="mt-4">
          <a href="#komentar">
            <MessageSquareWarning />
            Tulis laporan
          </a>
        </Button>
      </InfoSection>
      <CommentSection identifier="report" page_url="/report" title="Laporan" prompt="Sudah dicoba, masih error?" />
    </InfoPage>
  );
}
