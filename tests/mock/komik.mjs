/** Data komik buatan. Bentuknya mengikuti lib/komikTypes.ts. */
const date = "2026-12-20T08:00:00.000Z";
const genres = ["Action", "Fantasy", "Romance"].map((name, id) => ({
  id: id + 1,
  data: { name, description: "" },
  createdAt: date,
  updatedAt: date,
}));
const formats = ["manga", "manhwa", "manhua"];
const items = Array.from({ length: 12 }, (_, i) => ({
  title: `Komik Contoh ${i + 1}`,
  nativeTitle: `Contoh ${i + 1}`,
  slug: `komik-contoh-${i + 1}`,
  cover: "https://cvr.voratoon.id/contoh.jpg",
  backgroundImage: "https://cvr.voratoon.id/contoh.jpg",
  rating: "8.1",
  type: "project",
  isHot: i % 3 === 0,
  isRecommended: false,
  isAnimeAdapted: false,
  chapters: [2, 1].map((chapterIndex) => ({ chapterIndex, createdAt: date, updatedAt: date })),
  totalChapters: "2",
  status: "ongoing",
  createdAt: date,
  updatedAt: date,
  author: "Penulis Contoh",
  format: formats[i % 3],
  releaseDate: "2026",
  genres,
}));
const readChapter = [3, 2, 1].map((chapterIndex) => ({
  id: chapterIndex,
  chapterIndex,
  slug: null,
  title: null,
  createdAt: date,
  updatedAt: date,
}));

export function handleKomik([kind, slug, chapter], url, send) {
  if (process.env.MOCK_KOMIK === "down") return send(503, { status: "error" });
  const page = Number(url.searchParams.get("page") ?? 1);
  const meta = { total: 24, page, lastPage: 2 };
  const ok = (data) => send(200, { status: "success", data });

  if (kind === "home") return ok({ hero: items.slice(0, 3), popular: items, newest: items });
  if (kind === "genres") return ok(genres);
  if (kind === "latest") return ok({ data: items, meta });
  if (kind === "advanceSearch") {
    const search = url.searchParams.get("search");
    const data = search ? items.filter((i) => i.title.toLowerCase().includes(search)) : items;
    return ok({ page, hasNextPage: page < 2, meta, data });
  }
  if (kind === "popular") {
    const data = items.map((item, id) => ({
      id,
      data: { ...item, coverImage: item.cover, genreIds: [1], rating: 8.1 },
      createdAt: date,
      updatedAt: date,
      weightedScore: null,
      priorityScore: null,
    }));
    return ok({ data, meta });
  }
  if (kind === "komik") {
    const item = items.find((i) => i.slug === slug);
    if (!item) return send(404, { status: "error" });
    if (!chapter) {
      return ok({ ...item, synopsis: "Sinopsis contoh.", readChapter, recommended: items });
    }
    return ok({
      id: Number(chapter),
      chapterIndex: Number(chapter),
      komikTitle: item.title,
      komikSlug: item.slug,
      images: Array.from({ length: 4 }, () => item.cover),
      createdAt: date,
      updatedAt: date,
      prevChapterId: null,
      nextChapterId: null,
      chapterList: readChapter,
    });
  }
  return send(404, { status: "error" });
}
