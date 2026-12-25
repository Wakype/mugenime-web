import { Bookmark, CirclePlay, Download, Mail, MessagesSquare } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import InfoPage, { CONTACT_EMAIL, InfoCards, InfoSection } from "@/components/infoPage";
import { Button } from "@/components/ui/button";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  image: "about",
  title: "Tentang Kami - Mugenime",
  description: "Pelajari lebih lanjut tentang Mugenime, platform streaming dan download anime subtitle Indonesia.",
});

export default function AboutPage() {
  return (
    <InfoPage
      path="/about"
      title="Tentang Mugenime"
      description="Tempat nonton dan unduh anime subtitle Indonesia yang cepat, bersih, dan nyaman."
    >
      <section className="grid items-center gap-7 xl:grid-cols-2 xl:gap-12">
        <Image
          src="/assets/banner.png"
          alt="Banner Mugenime"
          width={2460}
          height={936}
          priority
          sizes="(min-width: 80rem) 36rem, 100vw"
          className="h-auto w-full rounded-3xl"
        />
        <div>
          <h2 className="heading text-2xl lg:text-3xl">Dibuat karena suka nonton anime</h2>
          <p className="mt-3 max-w-[62ch] leading-relaxed">
            Berawal dari hobi menonton anime, lalu sadar betapa pentingnya tampilan yang enak dipakai dan bebas iklan
            yang mengganggu. Mugenime fokus pada akses yang cepat dan unduhan yang mudah, baik per episode maupun satu
            paket batch.
          </p>
          <div className="mt-5 flex flex-wrap gap-2.5">
            <Button asChild size="lg">
              <Link href="/ongoing-anime" prefetch={false}>
                Lihat anime ongoing
              </Link>
            </Button>
            <Button asChild size="lg" variant="secondary">
              <Link href="/list-anime" prefetch={false}>
                Semua judul A–Z
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <InfoSection title="Yang bisa kamu lakukan">
        <InfoCards
          className="xl:grid-cols-4"
          items={[
            { icon: CirclePlay, title: "Nonton", detail: "Anime ongoing dan tamat, dengan pilihan resolusi dan server." },
            { icon: Download, title: "Unduh", detail: "Per episode, satu musim sekaligus, atau movie." },
            { icon: Bookmark, title: "Lanjutkan", detail: "Simpan bookmark dan teruskan dari episode terakhir." },
            { icon: MessagesSquare, title: "Ngobrol", detail: "Kolom komentar ada di setiap anime dan episode." },
          ]}
        />
      </InfoSection>

      <div className="grid gap-12 xl:grid-cols-2">
        <InfoSection title="Soal hak cipta">
          <div className="max-w-[62ch] space-y-3">
            <p>
              Video, gambar, dan aset lain tidak disimpan di server kami. Mugenime hanya mengindeks tautan yang sudah
              tersedia secara publik lewat API pihak ketiga.
            </p>
            <p>
              Pemilik hak cipta yang ingin kontennya dihapus bisa mengikuti petunjuk di <a href="/dmca">halaman DMCA</a>.
            </p>
          </div>
        </InfoSection>
        <InfoSection title="Hubungi kami">
          <div className="max-w-[62ch] space-y-4">
            <p>
              Untuk kerja sama, laporan konten, atau pertanyaan lain, kirim email. Kalau menemukan video atau tautan yang
              rusak, pakai <a href="/report">halaman lapor masalah</a>.
            </p>
            <Button asChild size="lg" variant="soft">
              <a href={`mailto:${CONTACT_EMAIL}`}>
                <Mail />
                {CONTACT_EMAIL}
              </a>
            </Button>
          </div>
        </InfoSection>
      </div>
    </InfoPage>
  );
}
