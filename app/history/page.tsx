import type { Metadata } from "next";
import HistoryList from "@/components/account/historyList";
import PageHeader from "@/components/pageHeader";

export const metadata: Metadata = {
  title: "Riwayat Tontonan - Mugenime",
  description: "Episode anime yang terakhir kamu tonton di Mugenime.",
  robots: { index: false },
};

export default function HistoryPage() {
  return (
    <div className="shell">
      <PageHeader title="Riwayat tontonan" />
      <HistoryList />
    </div>
  );
}
