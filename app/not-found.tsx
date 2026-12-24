import { House, MapPinOff } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import StatusPage from "@/components/statusPage";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Halaman Tidak Ditemukan - Mugenime",
  description: "Halaman yang kamu cari tidak ada di Mugenime.",
  robots: { index: false },
};

export default function NotFound() {
  return (
    <StatusPage
      icon={MapPinOff}
      title="Kamu nyasar ke isekai"
      description="Halaman ini tidak ada. Mungkin alamatnya salah ketik, atau judulnya sudah dipindahkan."
    >
      <Button asChild size="lg">
        <Link href="/" prefetch={false}>
          <House />
          Ke beranda
        </Link>
      </Button>
      <Button asChild size="lg" variant="secondary">
        <Link href="/list-anime" prefetch={false}>
          Cari di daftar A–Z
        </Link>
      </Button>
    </StatusPage>
  );
}
