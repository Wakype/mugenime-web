"use client";

import { Check, Copy, Facebook, Mail, MessageCircle, Send, Share2, Twitter } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";

const TARGETS = [
  { name: "WhatsApp", icon: MessageCircle, link: (url: string, text: string) => `https://api.whatsapp.com/send?text=${text}%20${url}` },
  { name: "Telegram", icon: Send, link: (url: string, text: string) => `https://t.me/share/url?url=${url}&text=${text}` },
  { name: "Facebook", icon: Facebook, link: (url: string) => `https://www.facebook.com/sharer/sharer.php?u=${url}` },
  { name: "X", icon: Twitter, link: (url: string, text: string) => `https://twitter.com/intent/tweet?url=${url}&text=${text}` },
  { name: "Email", icon: Mail, link: (url: string, text: string) => `mailto:?subject=${text}&body=${url}` },
];

/** Pakai menu bagikan bawaan HP kalau ada, selain itu tampilkan pilihan sendiri. */
export default function ShareButton({ title, className }: Readonly<{ title: string; className?: string }>) {
  const [url, setUrl] = useState<string | null>(null);
  const [isCopied, setIsCopied] = useState(false);
  const text = `${title} di Mugenime`;

  const share = async () => {
    const address = `${location.origin}${location.pathname}`;
    if (navigator.share && matchMedia("(pointer: coarse)").matches) {
      try {
        return await navigator.share({ title: text, url: address });
      } catch (error) {
        if ((error as Error).name === "AbortError") return;
      }
    }
    setIsCopied(false);
    setUrl(address);
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url ?? "");
      setIsCopied(true);
    } catch {
      toast.error("Tautan gagal disalin. Salin langsung dari bilah alamat.");
    }
  };

  return (
    <>
      <Button variant="secondary" size="xl" onClick={share} className={className}>
        <Share2 />
        Bagikan
      </Button>
      <Dialog open={url !== null} onOpenChange={(open) => !open && setUrl(null)}>
        <DialogContent>
          <DialogTitle>Bagikan</DialogTitle>
          <DialogDescription>{title}</DialogDescription>
          <ul className="grid grid-cols-5 gap-1">
            {TARGETS.map(({ name, icon: Icon, link }) => (
              <li key={name}>
                <a
                  href={url ? link(encodeURIComponent(url), encodeURIComponent(text)) : undefined}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:bg-accent flex min-h-18 flex-col items-center justify-center gap-1.5 rounded-2xl text-sm font-medium transition-colors"
                >
                  <Icon className="text-primary size-6" aria-hidden />
                  {name}
                </a>
              </li>
            ))}
          </ul>
          <Button variant="secondary" size="lg" onClick={copy}>
            {isCopied ? <Check /> : <Copy />}
            {isCopied ? "Tautan tersalin" : "Salin tautan"}
          </Button>
        </DialogContent>
      </Dialog>
    </>
  );
}
