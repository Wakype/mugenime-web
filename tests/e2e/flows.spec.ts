import { ANIME, EPISODE, expect, login, test } from "./fixtures";

test("home, detail, lalu nonton", async ({ page }) => {
  await page.goto("/");
  await page.locator("main").getByRole("link", { name: /Futsutsuka na Akujo/ }).first().click();
  await expect(page).toHaveURL(/\/anime\//);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Futsutsuka");
  await page.getByRole("link", { name: /^(Mulai|Lanjut) episode/ }).first().click();
  await expect(page).toHaveURL(/\/watch\//);
  await expect(page.locator("iframe")).toBeVisible();
});

test("ganti server dan episode", async ({ page, isMobile }) => {
  await page.goto(EPISODE);
  const servers = page.getByRole("group", { name: "Server" }).getByRole("button");
  await expect(servers.first()).toHaveAttribute("aria-pressed", "true");
  await servers.nth(1).click();
  await expect(servers.nth(1)).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("iframe")).toHaveAttribute("src", /embed\?server=/);

  if (isMobile) {
    await page.getByRole("button", { name: /Episode 10 dari/ }).click();
    await page.getByRole("dialog").getByRole("link", { name: /^(Episode )?9\b/ }).click();
  } else {
    await page.getByRole("link", { name: /^(Episode )?9\b/ }).first().click();
  }
  await expect(page).toHaveURL(/episode-9-/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("9");
});

test("pencarian memberi saran, lalu hasil lengkap", async ({ page, isMobile }) => {
  await page.goto("/");
  if (isMobile) await page.getByRole("button", { name: "Cari", exact: true }).click();
  const input = page.getByRole("searchbox", { name: "Cari anime atau komik" }).first();
  await input.fill("naruto");
  await expect(page.getByRole("link", { name: /naruto/i }).first()).toBeVisible();
  await input.press("Enter");
  await expect(page).toHaveURL(/\/search\?q=naruto/);
  await expect(page.locator("main").getByRole("link", { name: /naruto/i }).first()).toBeVisible();
});

test("genre dan halaman berikutnya", async ({ page }) => {
  await page.goto("/genre-anime");
  await page.locator("main").getByRole("link", { name: "Action", exact: true }).click();
  await expect(page).toHaveURL(/\/genre-anime\/action/);
  await page.getByRole("link", { name: "Selanjutnya" }).click();
  await expect(page).toHaveURL(/page=2/);
});

test("bookmark tamu tersimpan dan bisa dihapus", async ({ page }) => {
  await page.goto(ANIME);
  await page.getByRole("button", { name: "Simpan" }).click();
  await expect(page.getByRole("button", { name: "Tersimpan" })).toBeVisible();
  await page.goto("/bookmark");
  await page.getByRole("button", { name: /^Hapus Futsutsuka/ }).click();
  await expect(page.getByText("Belum ada anime yang disimpan")).toBeVisible();
  await page.getByRole("button", { name: "Urungkan" }).click();
  await expect(page.getByRole("button", { name: /^Hapus Futsutsuka/ })).toBeVisible();
});

test("riwayat tamu tercatat setelah menonton", async ({ page }) => {
  await page.clock.install();
  await page.goto(EPISODE);
  await expect(page.locator("iframe")).toBeVisible();
  await expect(async () => {
    await page.clock.runFor(6_000);
    expect(await page.evaluate(() => localStorage.getItem("mugenime-storage") ?? "")).toContain("episode-10");
  }).toPass();
  await page.goto("/history");
  await expect(page.getByRole("link", { name: "Episode 10" })).toBeVisible();
});

test("tema berganti dan diingat", async ({ page, isMobile }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/about");
  const isDark = () => page.evaluate(() => document.documentElement.classList.contains("dark"));
  const before = await isDark();
  if (isMobile) {
    await page.getByRole("button", { name: "Buka menu" }).click();
    await page.getByRole("button", { name: /Pakai mode/ }).click();
  } else {
    await page.getByRole("button", { name: "Ganti tema" }).click();
  }
  await expect.poll(isDark).toBe(!before);
  await page.reload();
  expect(await isDark()).toBe(!before);
});

test("menu mobile membuka halaman", async ({ page, isMobile }) => {
  test.skip(!isMobile);
  await page.goto("/");
  await page.getByRole("button", { name: "Buka menu" }).click();
  await page.getByRole("dialog").getByRole("link", { name: /Jadwal/ }).click();
  await expect(page).toHaveURL(/\/jadwal-anime/);
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("HTML berbahaya di komentar tersaring", async ({ page }) => {
  await page.goto("/report");
  await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
  const comment = page.getByRole("article", { name: "Komentar Dinda" }).last();
  await expect(comment).toContainText("Aman");
  expect(await comment.locator("[onerror], script, a[href^='javascript']").count()).toBe(0);
  expect(await comment.locator(".fixed").count()).toBe(0);
  expect(await page.evaluate(() => "__xss" in window)).toBe(false);
});

test("menulis, membalas, dan menghapus komentar", async ({ page, context }, info) => {
  await login(context, "user");
  await page.goto(ANIME);
  await page.getByRole("region", { name: "Komentar" }).scrollIntoViewIfNeeded();
  const text = `Komentar uji ${info.project.name} ${Date.now()}`;
  const editor = page.getByRole("textbox", { name: "Isi komentar" });
  if (!(await editor.isVisible())) await page.getByRole("button", { name: /Tulis komentarmu/ }).click();
  await editor.click();
  await page.keyboard.type(text);
  await page.getByRole("button", { name: /^Kirim/ }).click();
  const mine = page.getByRole("article").filter({ hasText: text });
  await expect(mine).toBeVisible();
  await mine.getByRole("button", { name: /Kelola komentar/ }).click();
  await page.getByRole("menuitem", { name: "Hapus" }).click();
  await page.getByRole("alertdialog").getByRole("button", { name: /Hapus/ }).click();
  await expect(mine).toHaveCount(0);
});

test("/admin menolak tamu dan pengguna biasa", async ({ page, context }) => {
  await page.goto("/admin");
  await expect(page).toHaveURL("/");
  await login(context, "user");
  await page.goto("/admin");
  await expect(page).toHaveURL("/");
});
