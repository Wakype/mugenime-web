"use client";

import { CalendarX2 } from "lucide-react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import AnimeGrid from "@/components/animeGrid";
import EmptyState from "@/components/emptyState";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { todayInJakarta } from "@/lib/format";
import type { ScheduleDay } from "@/lib/types";

const noSubscription = () => () => {};

interface ScheduleTabsProps {
  days: ScheduleDay[];
  /** Hari saat halaman dibuat. Browser memperbaruinya sendiri kalau sudah berganti. */
  builtOn: string;
}

export default function ScheduleTabs({ days, builtOn }: Readonly<ScheduleTabsProps>) {
  const today = useSyncExternalStore(noSubscription, todayInJakarta, () => builtOn);
  const [selected, setSelected] = useState<string | null>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const value = selected ?? (days.some((item) => item.day === today) ? today : days[0]?.day);

  useEffect(() => {
    const row = listRef.current;
    const active = row?.querySelector<HTMLElement>("[data-state=active]");
    if (row && active) row.scrollLeft = active.offsetLeft - (row.clientWidth - active.offsetWidth) / 2;
  }, [value]);

  return (
    <Tabs value={value} onValueChange={setSelected} className="gap-6">
      <div ref={listRef} className="no-scrollbar relative -mx-4 overflow-x-auto px-4 sm:-mx-8 sm:px-8">
        <TabsList aria-label="Pilih hari">
          {days.map((item) => (
            <TabsTrigger key={item.day} value={item.day}>
              {item.day === "Random" ? "Tidak tentu" : item.day}
              {item.day === today && <span className="text-sm font-medium">(hari ini)</span>}
            </TabsTrigger>
          ))}
        </TabsList>
      </div>
      {days.map((item) => (
        <TabsContent key={item.day} value={item.day} tabIndex={-1}>
          {item.anime_list.length ? (
            <AnimeGrid
              list={item.anime_list.map(({ title, slug, poster }) => ({ title, poster, animeId: slug }))}
            />
          ) : (
            <EmptyState icon={CalendarX2} title={`Tidak ada rilis hari ${item.day}`} description="Coba pilih hari lain." />
          )}
        </TabsContent>
      ))}
    </Tabs>
  );
}
