export const ROLES = ["user", "admin", "superadmin"] as const;
export type Role = (typeof ROLES)[number];

export const isRole = (value: unknown): value is Role =>
  typeof value === "string" && (ROLES as readonly string[]).includes(value);

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const isUuid = (value: unknown): value is string =>
  typeof value === "string" && UUID.test(value);

/** JSON untuk tag <script>. Tanpa ini "</script>" di judul menutup tagnya. */
export const toJsonLd = (data: unknown) => JSON.stringify(data).replace(/</g, "\\u003c");

/** ID baris database: UUID atau angka. */
export const isRowId = (value: unknown): value is string =>
  isUuid(value) || (typeof value === "string" && /^\d{1,19}$/.test(value));

/** Alamat halaman di situs ini, misalnya "/anime/judul". Dipakai sebelum memasang tautan dari database. */
export const isSitePath = (value: unknown): value is string =>
  typeof value === "string" && /^\/(?![/\\])/.test(value);
