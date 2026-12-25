import PageHeader from "@/components/pageHeader";
import ScheduleTabs from "@/components/scheduleTabs";
import { getSchedule, required } from "@/lib/catalogue";
import { todayInJakarta } from "@/lib/format";
import { pageMeta } from "@/lib/seo";

export const revalidate = 3600;

export const metadata = pageMeta({
  image: "jadwal-anime",
  title: "Jadwal Rilis Anime Sub Indo Setiap Hari - Mugenime",
  description: 
    "Jadwal tayang anime subtitle Indonesia dari Senin sampai Minggu, diperbarui otomatis. Cek anime yang rilis hari ini.",
});

export default async function SchedulePage() {
  const days = await required(getSchedule(), "Gagal memuat jadwal rilis.");
  if (!days?.length) throw new Error("Jadwal rilis kosong.");

  return (
    <div className="shell">
      <PageHeader title="Jadwal rilis" description="Anime ongoing dan hari tayangnya setiap minggu." />
      <ScheduleTabs days={days} builtOn={todayInJakarta()} />
    </div>
  );
}
