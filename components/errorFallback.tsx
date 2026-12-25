"use client";

import { House, RotateCw, Wrench } from "lucide-react";
import Link from "next/link";
import StatusPage from "@/components/statusPage";
import { Button } from "@/components/ui/button";

/** Pemberitahuan gangguan untuk halaman yang tetap harus menjawab 200. */
export default function ErrorFallback({ title, message }: Readonly<{ title: string; message: string }>) {
  return (
    <StatusPage icon={Wrench} title={title} description={message}>
      <Button size="lg" onClick={() => location.reload()}>
        <RotateCw />
        Coba lagi
      </Button>
      <Button asChild size="lg" variant="secondary">
        <Link href="/" prefetch={false}>
          <House />
          Ke beranda
        </Link>
      </Button>
    </StatusPage>
  );
}
