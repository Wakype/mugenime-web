"use server";

import { fetchKomik } from "@/lib/api";
import { getAnimeIndex, optional } from "@/lib/catalogue";
import type { AdvanceSearchKomikResponse, KomikItem } from "@/lib/komikTypes";
import { matchTitles, normalizeKeyword } from "@/lib/search";
import { allowVisitor } from "@/lib/visitorLimit";

export interface Suggestions {
  anime: { title: string; slug: string }[];
  komik: KomikItem[];
}

const EMPTY: Suggestions = { anime: [], komik: [] };

/**
 * Saran selama pengunjung mengetik. Judul anime dicocokkan dengan daftar A–Z
 * yang sudah tersimpan di cache, jadi mengetik tidak memakai kuota API anime.
 */
export async function suggestAction(input: string): Promise<Suggestions> {
  if (typeof input !== "string") return EMPTY;
  const keyword = normalizeKeyword(input);
  if (keyword.length < 3) return EMPTY;
  if (!(await allowVisitor("suggest", 40))) return EMPTY;

  const [index, komik] = await Promise.all([
    optional(getAnimeIndex()),
    optional(
      fetchKomik<AdvanceSearchKomikResponse>(
        `advanceSearch?page=1&take=5&sort=latest&sortOrder=desc&search=${encodeURIComponent(keyword)}`,
      ),
    ),
  ]);

  return {
    anime: matchTitles(index?.list ?? [], keyword, 6),
    komik: komik?.data?.data?.slice(0, 5) ?? [],
  };
}
