import BookmarkList from "@/components/account/bookmarkList";
import PageHeader from "@/components/pageHeader";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  image: "beranda",
  title: "Bookmark - Mugenime",
  description: "Anime dan komik yang kamu simpan di Mugenime.",
  robots: { index: false },
});

export default function BookmarkPage() {
  return (
    <div className="shell">
      <PageHeader
        title="Bookmark"
        description="Tersimpan di perangkat ini. Kalau data browser dihapus, daftarnya ikut hilang."
      />
      <BookmarkList />
    </div>
  );
}
