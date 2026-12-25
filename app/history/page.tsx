import HistoryList from "@/components/account/historyList";
import PageHeader from "@/components/pageHeader";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  image: "beranda",
  title: "Riwayat Tontonan - Mugenime",
  description: "Episode anime yang terakhir kamu tonton di Mugenime.",
  robots: { index: false },
});

export default function HistoryPage() {
  return (
    <div className="shell">
      <PageHeader title="Riwayat tontonan" />
      <HistoryList />
    </div>
  );
}
