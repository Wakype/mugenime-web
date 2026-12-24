"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

const TEMPLATE = `Judul anime: 
Episode: 
Masalah: (tautan rusak / video error / subtitle hilang)
Server: 
Keterangan: `;

export default function ReportTemplate() {
  const [isCopied, setIsCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(TEMPLATE);
      setIsCopied(true);
    } catch {
      toast.error("Format gagal disalin. Blok teksnya, lalu salin manual.");
    }
  };

  return (
    <div className="bg-card rounded-3xl p-4 sm:p-5">
      <p className="font-medium whitespace-pre-line">{TEMPLATE}</p>
      <Button variant="secondary" onClick={copy} className="mt-4">
        {isCopied ? <Check /> : <Copy />}
        {isCopied ? "Tersalin" : "Salin format"}
      </Button>
    </div>
  );
}
