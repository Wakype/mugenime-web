import { ANIME, BATCH, EPISODE, expect, expectAccessible, expectNoOverflow, login, test } from "./fixtures";

const PAGES = [
  "/", ANIME, EPISODE, BATCH, "/ongoing-anime", "/completed-anime?page=2", "/list-anime", "/jadwal-anime",
  "/genre-anime", "/genre-anime/action", "/batch-anime", "/search?q=naruto", "/bookmark", "/history", "/profile",
  "/about", "/guide/download", "/guide/streaming", "/report", "/dmca", "/privacy", "/terms",
];

for (const path of PAGES) {
  test(`${path} rapi di mode terang dan gelap`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    for (const theme of ["light", "dark"]) {
      await page.addInitScript((value) => {
        if (top === self) localStorage.setItem("theme", value);
      }, theme);
      const response = await page.goto(path);
      expect(response?.status()).toBe(200);
      await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
      await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
      await page.waitForTimeout(400);
      await page.evaluate(() => scrollTo(0, 0));
      await expectNoOverflow(page);
      await expectAccessible(page);
    }
  });
}

test("halaman admin rapi", async ({ page, context }) => {
  await login(context, "admin");
  await page.goto("/admin");
  await expect(page.getByRole("heading", { name: "Dashboard admin" })).toBeVisible();
  await expectNoOverflow(page);
  await expectAccessible(page);
  await page.getByRole("tab", { name: "Komentar" }).click();
  await expectNoOverflow(page);
});

for (const width of [360, 768, 1024]) {
  test(`tidak ada scroll horizontal di ${width}px`, async ({ page }, info) => {
    test.skip(info.project.name !== "desktop");
    test.slow();
    await page.setViewportSize({ width, height: 800 });
    for (const path of PAGES) {
      await page.goto(path);
      await expectNoOverflow(page);
    }
  });
}

test.describe("komik tetap terbuka", () => {
  for (const path of ["/komik", "/komik/komik-contoh-1", "/komik/komik-contoh-1/chapter-2", "/update-komik", "/popular-komik", "/format-komik", "/genre-komik", "/explore-komik"]) {
    test(path, async ({ page }) => {
      expect((await page.goto(path))?.status()).toBe(200);
      await expect(page.getByText("Halaman ini belum bisa dimuat")).toHaveCount(0);
      await expectNoOverflow(page);
    });
  }
});

test("halaman yang tidak ada menjawab 404", async ({ page }) => {
  expect((await page.goto("/tidak-ada"))?.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "Kamu nyasar ke isekai" })).toBeVisible();
  // Kerangka loading sudah terkirim lebih dulu, jadi statusnya 200 dan mesin pencari ditahan lewat noindex.
  for (const slug of ["tidak-ada", "terbungkus"]) {
    await page.goto(`/anime/${slug}`);
    await expect(page.getByRole("heading", { name: "Kamu nyasar ke isekai" })).toBeVisible();
  }
  await expect(page.locator('meta[name="robots"][content*="noindex"]').first()).toBeAttached();
});

test("perayap SEO ditolak tanpa memakai kuota API", async ({ request }, info) => {
  const headers = { "User-Agent": "Mozilla/5.0 (compatible; AhrefsBot/7.0; +http://ahrefs.com/robot/)" };
  const slug = `perayap-${info.project.name}`;
  expect((await request.get(`/anime/${slug}`, { headers })).status()).toBe(403);
  expect((await request.get("/robots.txt", { headers })).status()).toBe(200);
  const calls: string[] = await (await request.get("http://127.0.0.1:4010/__requests")).json();
  expect(calls.filter((path) => path.includes(slug))).toEqual([]);
});
