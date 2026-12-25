/**
 * Pengganti ketiga upstream dan Supabase untuk pengembangan dan test.
 * Tidak pernah meneruskan request ke mana pun.
 *
 *   node tests/mock/server.mjs [port]
 *
 * Slug "gagal" menjawab 500, "tidak-ada" menjawab 404. GET /__requests memberi
 * daftar request upstream yang diterima; DELETE mengosongkannya.
 */
import { readFileSync } from "node:fs";
import { createServer } from "node:http";
import { handleKomik } from "./komik.mjs";
import { handleSupabase } from "./supabase.mjs";

const port = Number(process.argv[2] ?? 4010);
const load = (name) =>
  JSON.parse(readFileSync(new URL(`./fixtures/${name}.json`, import.meta.url), "utf8"));
const clone = (value) => structuredClone(value);

const home = load("home");
const ongoing = load("ongoing");
const complete = load("complete");
const index = load("unlimited");
const detail = load("anime");
const episode = load("episode");
const batchLatest = load("ks-latest");
const batchDetail = load("ks-detail");

const known = new Map();
for (const group of index.data.list) for (const a of group.animeList) known.set(a.animeId, a);
for (const a of [
  ...complete.data.animeList,
  ...ongoing.data.animeList,
  ...home.data.completed.animeList,
  ...home.data.ongoing.animeList,
]) {
  known.set(a.animeId, { ...known.get(a.animeId), ...a });
}
const isOngoing = new Set(
  [...ongoing.data.animeList, ...home.data.ongoing.animeList].map((a) => a.animeId),
);

const withPage = (fixture, page, totalPages) => ({
  ...fixture,
  pagination: {
    currentPage: page,
    hasPrevPage: page > 1,
    prevPage: page > 1 ? page - 1 : null,
    hasNextPage: page < totalPages,
    nextPage: page < totalPages ? page + 1 : null,
    totalPages,
  },
});

function animeDetail(slug) {
  const result = clone(detail);
  const anime = known.get(slug);
  if (!anime && slug !== "futsutsuka-akujo-gozaimasu-sub-indo") return null;
  if (anime) {
    result.data.title = anime.title;
    if (anime.poster) result.data.poster = anime.poster;
  }
  if (isOngoing.has(slug)) Object.assign(result.data, { status: "Ongoing", batch: null, score: "" });
  return result;
}

function episodeDetail(slug) {
  const match = /^(.*)-episode-(\d+)-sub-indo$/.exec(slug);
  if (!match) return null;
  const total = detail.data.episodeList.length;
  const current = Number(match[2]);
  if (current < 1 || current > total) return null;
  const near = (eps) => ({
    title: "",
    episodeId: `${match[1]}-episode-${eps}-sub-indo`,
    href: "",
  });
  const result = clone(episode);
  Object.assign(result.data, {
    title: result.data.title.replace(/Episode \d+/, `Episode ${current}`),
    hasPrevEpisode: current > 1,
    prevEpisode: current > 1 ? near(current - 1) : null,
    hasNextEpisode: current < total,
    nextEpisode: current < total ? near(current + 1) : null,
  });
  // Episode 5 memakai host yang menolak iframe. Episode 4 bahkan tidak punya server lain.
  if (current === 4 || current === 5) result.data.defaultStreamingUrl = "https://desustream.net/embed";
  if (current === 4) for (const quality of result.data.server.qualities) quality.serverList = [];
  return result;
}

function anime(path, page) {
  const [kind, slug] = path;
  if (slug === "gagal") return { status: 500 };
  // API aslinya membungkus 404 di dalam status 500.
  if (slug === "terbungkus") {
    return { status: 500, json: { status: "success", statusCode: 404, message: "data tidak ditemukan", data: null } };
  }
  switch (kind) {
    case "home":
      return { json: home };
    case "ongoing-anime":
      return { json: withPage(ongoing, page, 6) };
    case "complete-anime":
      return { json: withPage(complete, page, 80) };
    case "schedule":
      return { json: load("schedule") };
    case "unlimited":
      return { json: index };
    case "genre": {
      if (!slug) return { json: load("genre") };
      const exists = load("genre").data.genreList.some((g) => g.genreId === slug);
      return exists ? { json: withPage(load("genre-action"), page, 47) } : { status: 404 };
    }
    case "anime":
      return { json: animeDetail(slug) };
    case "episode":
      return { json: episodeDetail(slug) };
    case "batch":
      return { json: load("batch") };
    case "server":
      return {
        json: { status: "success", data: { url: `https://player.example/embed?server=${slug}` } },
      };
    case "search": {
      const result = load("search");
      if (!/naruto/i.test(slug)) {
        const [sample] = result.data.animeList;
        result.data.animeList = indexTitles(slug).map((anime) => ({ ...sample, ...anime }));
      }
      return { json: result };
    }
    case "kusonime":
      return kusonime(path.slice(1), page);
    default:
      return { status: 404 };
  }
}

/** Judul di daftar A–Z yang memuat kata kuncinya. */
const indexTitles = (keyword) =>
  load("unlimited")
    .data.list.flatMap((group) => group.animeList)
    .filter((anime) => anime.title.toLowerCase().includes(keyword.toLowerCase()));

function kusonime([kind, slug], page) {
  if (slug === "gagal") return { status: 500 };
  if (kind === "latest") return { json: page > 3 ? { ...batchLatest, anime_list: [] } : batchLatest };
  if (kind === "search") {
    const result = load("ks-search");
    if (!/naruto/i.test(slug)) {
      const [sample] = result.anime_list;
      result.anime_list = indexTitles(slug).map(({ title, animeId }) => ({ ...sample, slug: `${animeId}-batch`, title: `${title} BD Batch Subtitle Indonesia` }));
    }
    return { json: result };
  }
  if (kind === "detail") {
    const item = [...batchLatest.anime_list, ...load("ks-search").anime_list].find(
      (a) => a.slug === slug,
    );
    if (!item) return { status: 404 };
    const result = clone(batchDetail);
    Object.assign(result.detail, { title: item.title, poster: item.poster, genres: item.genres });
    return { json: result };
  }
  return { status: 404 };
}

let requests = [];

createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const send = (status, body, headers = {}) => {
    res.writeHead(status, {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": req.headers.origin ?? "*",
      "Access-Control-Allow-Headers": req.headers["access-control-request-headers"] ?? "*",
      "Access-Control-Allow-Methods": "GET,POST,PATCH,DELETE,OPTIONS,HEAD",
      "Access-Control-Allow-Credentials": "true",
      ...headers,
    });
    res.end(body === undefined ? undefined : JSON.stringify(body));
  };

  if (req.method === "OPTIONS") return send(204);
  if (url.pathname === "/__requests") {
    if (req.method === "DELETE") requests = [];
    return send(200, requests);
  }

  const path = url.pathname.split("/").filter(Boolean).map(decodeURIComponent);
  const page = Number(url.searchParams.get("page") ?? 1);

  if (path[0] === "auth" || path[0] === "rest" || path[0] === "storage") {
    return handleSupabase(req, url, send);
  }

  requests.push(url.pathname + url.search);
  if (path[0] === "komik-api") return handleKomik(path.slice(1), url, send);
  if (path[0] === "anime") {
    const { status, json } = anime(path.slice(1), page);
    if (json) return send(status ?? 200, json);
    return send(status ?? 404, { status: "error", message: "Data tidak ditemukan" });
  }
  send(404, { status: "error", message: "Alamat mock tidak dikenal" });
}).listen(port, "127.0.0.1", () => console.log(`Mock siap di http://127.0.0.1:${port}`));
