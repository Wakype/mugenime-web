/**
 * Supabase tiruan di memori: cukup untuk login palsu, komentar, reaksi, dan
 * riwayat. Test menulis ke sini, bukan ke database production.
 */
export const USERS = {
  user: { id: "11111111-1111-4111-8111-111111111111", name: "Arka", role: "user" },
  admin: { id: "22222222-2222-4222-8222-222222222222", name: "Bima", role: "superadmin" },
};
const others = [
  { id: "33333333-3333-4333-8333-333333333333", name: "Raka", role: "user" },
  { id: "44444444-4444-4444-8444-444444444444", name: "Dinda", role: "user" },
];
const everyone = [...Object.values(USERS), ...others];
const ago = (minutes) => new Date(Date.now() - minutes * 60_000).toISOString();

const profiles = everyone.map(({ id, name, role }) => ({
  id,
  full_name: name,
  avatar_url: null,
  role,
  created_at: ago(90_000),
}));

let nextId = 100;
const uuid = () => `aaaaaaaa-0000-4000-8000-${String(nextId++).padStart(12, "0")}`;
const parentId = uuid();
// Ditulis tepat setelah nama, seperti hasil editor. Gambarnya harus turun ke baris sendiri.
const picture = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="320" height="180"><rect width="320" height="180" fill="#5f4df7"/></svg>').toString("base64");
const mentionWithImage = `<p><span label="@Raka" data-mention="true" contenteditable="false">@Raka</span> <span class="uc-image-wrapper"><img src="data:image/svg+xml;base64,${picture}"></span></p>`;
const seed = [
  { id: parentId, user_id: others[0].id, content: "<p>Animasi bagian pertarungannya rapi banget.</p>", parent_id: null, created_at: ago(120) },
  { id: uuid(), user_id: USERS.admin.id, content: "<p>Setuju. Versi 1080p sudah ada di daftar unduhan.</p>", parent_id: parentId, created_at: ago(60) },
  { id: uuid(), user_id: others[1].id, content: mentionWithImage, parent_id: parentId, created_at: ago(50) },
  { id: uuid(), user_id: others[0].id, content: "<p>Mantap, langsung unduh.</p>", parent_id: parentId, created_at: ago(40) },
  { id: uuid(), user_id: others[1].id, content: '<p>Bagian akhirnya bikin kaget. <span data-spoiler="true" class="spoiler-text">Tokohnya ternyata bersaudara.</span></p>', parent_id: null, created_at: ago(300) },
  // Isi berbahaya: test memastikan semuanya tersaring.
  { id: uuid(), user_id: others[1].id, content: '<p class="fixed inset-0">Aman<img src="x" onerror="window.__xss=1"><script>window.__xss=1</script><a href="javascript:window.__xss=1">tautan</a></p>', parent_id: null, created_at: ago(600) },
];

const store = { comments: [], comment_votes: [], page_reactions: [], watch_history: [], profiles };
const seeded = new Set();

function seedPage(slug) {
  if (!slug || seeded.has(slug)) return;
  seeded.add(slug);
  const ids = new Map(seed.map((c) => [c.id, uuid()]));
  for (const comment of seed) {
    store.comments.push({
      ...comment,
      id: ids.get(comment.id),
      parent_id: comment.parent_id && ids.get(comment.parent_id),
      page_slug: slug,
      page_url: "/",
    });
  }
  ["upvote", "love", "love"].forEach((reaction_type, i) =>
    store.page_reactions.push({ id: uuid(), page_slug: slug, user_id: everyone[i + 1].id, reaction_type }),
  );
}

const profileOf = (id) => profiles.find((p) => p.id === id) ?? null;
const base64url = (value) => Buffer.from(JSON.stringify(value)).toString("base64url");

/** Sesi palsu untuk dipasang sebagai cookie oleh test. */
export function fakeSession(kind) {
  const { id, name } = USERS[kind];
  const expires = Math.floor(Date.now() / 1000) + 86_400;
  const user = {
    id,
    aud: "authenticated",
    role: "authenticated",
    email: `${kind}@contoh.test`,
    app_metadata: {},
    user_metadata: { full_name: name },
    created_at: ago(90_000),
  };
  const token = [{ alg: "HS256", typ: "JWT" }, { sub: id, exp: expires, role: "authenticated" }]
    .map(base64url)
    .join(".");
  return {
    access_token: `${token}.${base64url("mock")}`,
    refresh_token: "mock",
    token_type: "bearer",
    expires_in: 86_400,
    expires_at: expires,
    user,
  };
}

function callerOf(req) {
  const payload = (req.headers.authorization ?? "").split(".")[1];
  try {
    return JSON.parse(Buffer.from(payload, "base64url").toString()).sub ?? null;
  } catch {
    return null;
  }
}

async function readBody(req) {
  let text = "";
  for await (const chunk of req) text += chunk;
  try {
    return JSON.parse(text);
  } catch {
    return {};
  }
}

export async function handleSupabase(req, url, send) {
  const [root, , table] = url.pathname.split("/").filter(Boolean);
  if (root === "auth") {
    if (url.pathname.endsWith("/user")) {
      const caller = callerOf(req);
      const kind = Object.keys(USERS).find((key) => USERS[key].id === caller);
      return kind ? send(200, fakeSession(kind).user) : send(401, { message: "Tidak masuk" });
    }
    return send(200, {});
  }
  if (root !== "rest" || !(table in store)) return send(404, { message: "Tidak ada di mock" });

  const filters = [...url.searchParams].filter(([key]) => !["select", "order", "limit", "offset", "on_conflict", "columns"].includes(key));
  if (table === "comments" || table === "page_reactions") {
    seedPage(url.searchParams.get("page_slug")?.replace(/^eq\./, ""));
  }
  const matches = (row) =>
    filters.every(([key, value]) => {
      if (value.startsWith("eq.")) return String(row[key]) === value.slice(3);
      if (value.startsWith("in.(")) return value.slice(4, -1).split(",").includes(String(row[key]));
      return true;
    });

  if (req.method === "GET" || req.method === "HEAD") {
    let rows = store[table].filter(matches);
    if (table === "comments") {
      rows = rows.map((row) => ({
        ...row,
        profiles: profileOf(row.user_id),
        comment_votes: store.comment_votes.filter((v) => v.comment_id === row.id),
      }));
    }
    const [column, direction] = (url.searchParams.get("order") ?? "").split(".");
    if (column) {
      rows = [...rows].sort((a, b) => String(a[column]).localeCompare(String(b[column])));
      if (direction === "desc") rows.reverse();
    }
    const range = { "Content-Range": `0-${Math.max(0, rows.length - 1)}/${rows.length}` };
    if (req.headers.accept?.includes("vnd.pgrst.object")) {
      return rows[0] ? send(200, rows[0], range) : send(406, { code: "PGRST116", message: "0 rows" });
    }
    return send(200, rows.slice(0, Number(url.searchParams.get("limit") ?? 1000)), range);
  }

  const body = await readBody(req);
  if (req.method === "POST") {
    for (const row of [body].flat()) {
      const conflict = url.searchParams.get("on_conflict")?.split(",");
      const existing = conflict && store[table].find((r) => conflict.every((key) => r[key] === row[key]));
      if (existing) Object.assign(existing, row);
      else store[table].push({ id: uuid(), created_at: new Date().toISOString(), ...row });
    }
    return send(201, []);
  }
  if (req.method === "PATCH") {
    store[table].filter(matches).forEach((row) => Object.assign(row, body));
    return send(200, []);
  }
  if (req.method === "DELETE") {
    store[table] = store[table].filter((row) => !matches(row));
    return send(200, []);
  }
  send(405, { message: "Metode tidak dikenal" });
}
