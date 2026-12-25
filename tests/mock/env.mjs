/** Semua alamat luar diarahkan ke mock, termasuk Supabase. */
export const MOCK_PORT = 4010;
export const APP_PORT = 3210;
const mock = `http://127.0.0.1:${MOCK_PORT}`;

export const mockEnv = {
  NEXT_DIST_DIR: ".next-mock",
  NEXT_TELEMETRY_DISABLED: "1",
  NEXT_PUBLIC_BASE_URL: `http://127.0.0.1:${APP_PORT}`,
  NEXT_PUBLIC_API_BASE_URL: mock,
  NEXT_PUBLIC_KS_API_BASE_URL: `${mock}/anime/kusonime`,
  NEXT_PUBLIC_MANGA_API: `${mock}/komik-api`,
  BYPASS_SECRET: "mock",
  NEXT_PUBLIC_SUPABASE_URL: mock,
  SUPABASE_URL: mock,
  NEXT_PUBLIC_SUPABASE_ANON_KEY: "mock",
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "mock",
  SUPABASE_SERVICE_ROLE_KEY: "mock",
  // Melonggarkan pembatas, dan hanya berlaku kalau alamat API-nya 127.0.0.1.
  UPSTREAM_IS_MOCK: "1",
};
