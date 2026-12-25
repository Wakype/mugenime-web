"use client";

import SearchInput from "@/components/searchInput";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";

interface SearchDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/** Pencarian selayar penuh untuk mobile, supaya hasilnya tetap terlihat di atas keyboard. */
export default function SearchDialog({ open, onOpenChange }: Readonly<SearchDialogProps>) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        aria-describedby={undefined}
        className="inset-0 top-0 left-0 flex h-dvh max-w-none translate-x-0 translate-y-0 flex-col gap-4 rounded-none p-4 sm:max-w-none lg:hidden"
      >
        <DialogTitle className="flex h-9 items-center">Pencarian</DialogTitle>
        <SearchInput variant="page" autoFocus onNavigate={() => onOpenChange(false)} className="min-h-0 flex-1" />
      </DialogContent>
    </Dialog>
  );
}
