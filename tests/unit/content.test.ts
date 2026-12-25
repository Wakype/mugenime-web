import { describe, expect, it } from "vitest";
import robots from "@/app/robots";
import { buildThreads, DELETED_PLACEHOLDER, isDeleted } from "@/lib/comments";
import { animeDownloads, batchDownloads } from "@/lib/downloads";
import { toEpisodes } from "@/lib/episodes";
import { batchTitle, episodeNumber, isValidPoster, shortDuration, splitIndexTitle } from "@/lib/format";
import { pageNumbers } from "@/lib/pagination";
import { groupIndex } from "@/lib/search";
import { facts, pageMeta, posterImage, shorten } from "@/lib/seo";
import { isSeoCrawler } from "@/lib/seoCrawlers";
import type { HistoryItem } from "@/lib/store";
import type { AnimeListGroup, DownloadData, EpisodeList } from "@/lib/types";
import { isSitePath } from "@/lib/validation";
import { canEmbed, pickServer } from "@/lib/videoServer";
import { groupHistory } from "@/lib/watchHistory";
import type { CommentData } from "@/services/comment-service";

describe("pageNumbers", () => {
  it.each([
    [1, 3, [1, 2, 3]],
    [1, 20, [1, 2, 3, 4, 5, null, 20]],
    [10, 20, [1, null, 9, 10, 11, null, 20]],
    [20, 20, [1, null, 16, 17, 18, 19, 20]],
  ])("halaman %i dari %i", (current, total, expected) => {
    expect(pageNumbers(current, total)).toEqual(expected);
  });

  it("selalu memuat halaman aktif tanpa nomor ganda", () => {
    for (let current = 1; current <= 30; current++) {
      const pages = pageNumbers(current, 30).filter((page) => page !== null);
      expect(pages).toContain(current);
      expect(new Set(pages).size).toBe(pages.length);
    }
  });
});

describe("unduhan", () => {
  it("merapikan label dan membuang tautan yang bukan http", () => {
    const data = {
      formats: [
        {
          title: "MP4",
          qualities: [
            {
              title: "Mp4_360p",
              size: "40 MB",
              urls: [
                { title: "Aman", url: "https://contoh.test/a" },
                { title: "Jahat", url: "javascript:alert(1)" },
              ],
            },
            { title: "MKV 720p", size: "", urls: [{ title: "Kosong", url: "" }] },
          ],
        },
      ],
    } as unknown as DownloadData;
    expect(animeDownloads(data)).toEqual([
      { label: "MP4 360p", size: "40 MB", links: [{ name: "Aman", url: "https://contoh.test/a" }] },
    ]);
    expect(animeDownloads(null)).toEqual([]);
  });

  it("membaca resolusi batch dari alamat, lalu menebak dari host yang berulang", () => {
    const link = (host: string, url: string) => ({ host, url });
    const [known, guessed] = batchDownloads([
      { resolution: "A", links: [link("X", "https://x.test/Judul-480P.zip"), link("Y", "https://y.test/judul-720p.zip")] },
      { resolution: "B", links: [link("X", "https://x.test/1"), link("Y", "https://y.test/1"), link("X", "https://x.test/2")] },
    ]);
    expect(known.groups.map((group) => group.label)).toEqual(["480p", "720p"]);
    expect(guessed.groups.map((group) => [group.label, group.links.length])).toEqual([["360p", 2], ["480p", 1]]);
  });
});

describe("komentar", () => {
  const comment = (id: string, minute: number, parent_id: string | null = null, votes: number[] = []) =>
    ({
      id,
      parent_id,
      content: "<p>x</p>",
      created_at: new Date(Date.UTC(2026, 0, 1, 0, minute)).toISOString(),
      comment_votes: votes.map((vote_type) => ({ vote_type })),
    }) as unknown as CommentData;
  const comments = [comment("a", 1, null, [1, 1]), comment("b", 2), comment("a2", 5, "a1"), comment("a1", 3, "a")];
  const ids = (sort: "newest" | "oldest" | "popular") => buildThreads(comments, sort).map((thread) => thread.root.id);

  it("mengurutkan utas", () => {
    expect(ids("newest")).toEqual(["b", "a"]);
    expect(ids("oldest")).toEqual(["a", "b"]);
    expect(ids("popular")).toEqual(["a", "b"]);
  });
  it("meratakan balasan bertingkat", () => {
    expect(buildThreads(comments, "oldest")[0].replies.map((reply) => reply.id)).toEqual(["a1", "a2"]);
  });
  it("mengenali komentar yang dihapus", () => {
    expect(isDeleted({ content: DELETED_PLACEHOLDER } as CommentData)).toBe(true);
  });
});

it("toEpisodes mengurutkan dari episode pertama", () => {
  const list = [
    { title: "Judul Episode 2 Subtitle Indonesia", eps: 2, episodeId: "e2" },
    { title: "Judul Episode 1 Subtitle Indonesia", episodeId: "e1" },
  ] as unknown as EpisodeList[];
  expect(toEpisodes(list)).toEqual([{ slug: "e1", label: "1" }, { slug: "e2", label: "2" }]);
  expect(toEpisodes(undefined)).toEqual([]);
});

it("groupIndex menggabungkan angka dan simbol di depan", () => {
  const group = (startWith: string, title: string) =>
    ({ startWith, animeList: [{ title, animeId: title }] }) as unknown as AnimeListGroup;
  expect(groupIndex([group("A", "a"), group("0", "0"), group("[", "x")]).map((g) => [g.startWith, g.animeList.length])).toEqual([
    ["#", 2],
    ["A", 1],
  ]);
});

it("groupHistory mengelompokkan per anime, terbaru lebih dulu", () => {
  const item = (anime_slug: string, episode_slug: string, updated_at: number) =>
    ({ anime_slug, episode_slug, updated_at, anime_title: anime_slug, episode_title: "", poster: "" }) as HistoryItem;
  const groups = groupHistory([item("a", "a1", 1), item("b", "b1", 2), item("a", "a2", 3)]);
  expect(groups.map((group) => [group.slug, group.episodes.map((e) => e.episode_slug)])).toEqual([
    ["a", ["a2", "a1"]],
    ["b", ["b1"]],
  ]);
});

describe("format", () => {
  it("membaca nomor episode", () => {
    expect(episodeNumber("Judul Episode 12.5 Subtitle Indonesia")).toBe("12.5");
    expect(episodeNumber("Judul OVA")).toBeNull();
  });
  it("hanya menerima poster dengan alamat lengkap", () => {
    expect([null, "", "null", "/a.png", "https://a.test/b.png"].map(isValidPoster)).toEqual([false, false, false, false, true]);
  });
  it("menyingkat durasi dan judul batch", () => {
    expect(shortDuration("23 min. per ep.")).toBe("23 mnt");
    expect(shortDuration("24 Menit")).toBe("24 mnt");
    expect(batchTitle("Judul BD Batch Subtitle Indonesia")).toEqual({ title: "Judul", isBluray: true });
  });
});

it("isSitePath menolak alamat luar", () => {
  expect(["/anime/x", "//jahat.test", "/\\jahat.test", "https://jahat.test", "javascript:1", null].map(isSitePath)).toEqual([
    true, false, false, false, false, false,
  ]);
});

it("robots.txt menutup perayap SEO tanpa menutup mesin pencari", () => {
  const rules = [robots().rules].flat();
  const closed = rules.filter((rule) => rule.disallow === "/").flatMap((rule) => rule.userAgent);
  expect(closed).toContain("AhrefsBot");
  expect(closed.some((agent) => /\*|google|bing|duckduck|yandex/i.test(agent ?? "*"))).toBe(false);
});

it("isSeoCrawler tidak salah menahan pengunjung dan mesin pencari", () => {
  expect(
    [
      "Mozilla/5.0 (compatible; AhrefsBot/7.0; +http://ahrefs.com/robot/)",
      "Mozilla/5.0 (compatible; SemrushBot/7~bl; +http://www.semrush.com/bot.html)",
      "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
      "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 Chrome/143.0 Mobile Safari/537.36",
      null,
    ].map(isSeoCrawler),
  ).toEqual([true, true, false, false, false]);
});

describe("server video", () => {
  const server = (title: string, serverId = title) => ({ title, serverId, href: "" });

  it("mengenali host yang menolak iframe", () => {
    expect(
      ["https://desustream.net/x", "https://a.desustream.com/x", "https://odvidhide.com/x", "bukan alamat"].map(canEmbed),
    ).toEqual([false, false, true, false]);
  });

  it("memilih Vidhide 480p lebih dulu, lalu server lain yang bisa tampil", () => {
    const low = { title: "360p", serverList: [server("vidhide ", "rendah")] };
    expect(pickServer([low, { title: " 480p", serverList: [server("mega"), server("vidhide", "sedang")] }])?.serverId).toBe("sedang");
    expect(pickServer([{ title: "720p", serverList: [server("odstreamhd"), server("mega")] }])?.title).toBe("mega");
    expect(pickServer([{ title: "480p", serverList: [server("otakuwatch7"), server("desudrive")] }])).toBeNull();
    expect(pickServer([])).toBeNull();
  });
});

it("memisahkan tanda tayang dari judul di daftar A–Z", () => {
  expect(splitIndexTitle("Sousou no Frieren Season 2 On-Going")).toEqual({ title: "Sousou no Frieren Season 2", isOngoing: true });
  expect(splitIndexTitle("Sousou no Frieren")).toEqual({ title: "Sousou no Frieren", isOngoing: false });
});

describe("metadata halaman", () => {
  it("mengisi kartu Discord dan X dari satu tempat", () => {
    const meta = pageMeta({ title: "Tentang Kami - Mugenime", description: "Isi", image: "about" });
    expect(meta.openGraph).toMatchObject({ title: "Tentang Kami", siteName: "Mugenime", images: [{ url: "/og/halaman/about", width: 1200, height: 630 }] });
    expect(meta.twitter).toMatchObject({ card: "summary_large_image", images: ["/og/halaman/about"] });
    expect(meta.alternates).toBeUndefined();
  });

  it("memakai poster asli tanpa menebak ukurannya, atau kartu umum kalau tidak ada", () => {
    const poster = "https://contoh.test/poster.jpg";
    const meta = pageMeta({ title: "Judul - Mugenime", description: "Isi", image: posterImage(poster) });
    expect(meta.openGraph?.images).toEqual([{ url: poster, alt: "Judul" }]);
    expect(posterImage("")).toBe("beranda");
    expect(posterImage(undefined)).toBe("beranda");
  });

  it("melewati keterangan yang kosong dan memotong sinopsis di batas kata", () => {
    expect(facts({ score: "8.18", status: "Tamat", episodes: "11" })).toEqual(["Skor 8.18", "Tamat", "11 episode"]);
    expect(facts({ score: "?", status: "", episodes: "Unknown" })).toEqual([]);
    expect(shorten("Satu dua, tiga empat", 12)).toBe("Satu dua…");
    expect(shorten("Pendek")).toBe("Pendek");
  });
});
