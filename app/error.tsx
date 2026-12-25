"use client";

import { House, RotateCw, ServerCrash } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useTransition } from "react";
import StatusPage from "@/components/statusPage";
import { Button } from "@/components/ui/button";

interface ErrorPageProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function ErrorPage({ error, reset }: Readonly<ErrorPageProps>) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    console.error("Halaman gagal dimuat:", error);
  }, [error]);

  // reset() saja mengulang hasil lama. Data servernya harus diminta lagi.
  const retry = () =>
    startTransition(() => {
      router.refresh();
      reset();
    });

  return (
    <StatusPage
      icon={ServerCrash}
      title="Halaman ini belum bisa dimuat"
      description="Server datanya sedang sibuk atau tidak merespons. Tunggu sebentar, lalu coba lagi."
    >
      <Button size="lg" onClick={retry} disabled={isPending}>
        <RotateCw className={isPending ? "animate-spin" : undefined} />
        Coba lagi
      </Button>
      <Button asChild size="lg" variant="secondary">
        <Link href="/" prefetch={false}>
          <House />
          Ke beranda
        </Link>
      </Button>
      {error.digest && (
        <p className="text-muted-foreground w-full pt-3 text-sm">Kode untuk laporan: {error.digest}</p>
      )}
    </StatusPage>
  );
}
