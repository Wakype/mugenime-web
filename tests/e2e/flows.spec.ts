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

test("server utama yang menolak iframe langsung diganti", async ({ page }) => {
  await page.goto(EPISODE.replace("episode-10", "episode-5"));
  await expect(page.locator("iframe")).toHaveAttribute("src", /embed\?server=/);
  const servers = page.getByRole("group", { name: "Server" });
  await expect(servers.getByRole("button", { name: "mega" })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("button", { name: "480p" })).toHaveAttribute("aria-pressed", "true");

  await servers.getByRole("button", { name: "Server utama" }).click();
  const newTab = page.getByRole("link", { name: "Putar di tab baru" });
  await expect(newTab).toHaveAttribute("href", "https://desustream.net/embed");
  await expect(page.locator("iframe")).toHaveCount(0);

  await page.goto(EPISODE.replace("episode-10", "episode-4"));
  await expect(newTab).toBeVisible();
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

test("kata yang tidak cocok dengan judul mana pun baru dicari lewat tombol", async ({ page, isMobile, request }, info) => {
  await page.goto("/about");
  if (isMobile) await page.getByRole("button", { name: "Cari", exact: true }).click();
  // Kata kunci tiap perangkat berbeda, supaya catatan di mock tidak tercampur.
  const word = `naruto ${info.project.name}`;
  const searches = async (): Promise<string[]> => {
    const paths: string[] = await (await request.get("http://127.0.0.1:4010/__requests")).json();
    return paths.filter((path) => decodeURIComponent(path).includes(word) && !path.startsWith("/komik-api"));
  };
  await page.getByRole("searchbox", { name: "Cari anime atau komik" }).first().fill(word);
  const batch = page.getByRole("region", { name: "Batch dan movie" });
  const searchAll = page.getByRole("button", { name: "Muat poster dan batch" });
  await expect(searchAll).toBeVisible();
  await page.waitForTimeout(1_500);
  expect(await searches()).toEqual([]);
  await searchAll.click();
  await expect(batch.getByRole("link", { name: /Naruto.*BD.*Batch/ }).first()).toBeVisible();
  await expect(page.getByRole("region", { name: "Anime", exact: true }).getByRole("link", { name: /Boruto/ })).toBeVisible();
});

test("poster dan batch dimuat sendiri setelah berhenti mengetik", async ({ page, isMobile, request }, info) => {
  // Kata kunci tiap perangkat berbeda, supaya catatan di mock tidak tercampur.
  const word = { desktop: "fairy tail", android: "dandadan", iphone: "haikyuu" }[info.project.name]!;
  await page.goto("/about");
  if (isMobile) await page.getByRole("button", { name: "Cari", exact: true }).click();
  await page.getByRole("searchbox", { name: "Cari anime atau komik" }).first().pressSequentially(word, { delay: 60 });
  const anime = page.getByRole("region", { name: "Anime", exact: true });
  // Gambar luar diblokir saat test. Skornya datang bersama poster, dan tidak ada di saran biasa.
  await expect(anime.getByRole("link", { name: /6\.15/ }).first()).toBeVisible();
  await expect(page.getByRole("region", { name: "Batch dan movie" }).getByRole("link").first()).toBeVisible();
  await expect(page.getByRole("button", { name: /Muat poster|Memuat poster/ })).toHaveCount(0);

  const paths: string[] = await (await request.get("http://127.0.0.1:4010/__requests")).json();
  const searched = paths
    .filter((path) => path.includes("/search/") && !path.startsWith("/komik-api"))
    .map((path) => decodeURIComponent(path.split("/search/")[1]));
  // Potongan kata selama mengetik tidak ikut dicari.
  expect(searched.filter((text) => word.startsWith(text) && text !== word)).toEqual([]);
  expect(searched.filter((text) => text === word).length).toBeLessThanOrEqual(2);
});

test("poster yang gagal dimuat sendiri menyisakan tombolnya tanpa pesan error", async ({ page, isMobile }) => {
  await page.route("**/api/search?*", (route) => route.fulfill({ status: 429, json: { error: "penuh" } }));
  await page.goto("/about");
  if (isMobile) await page.getByRole("button", { name: "Cari", exact: true }).click();
  await page.getByRole("searchbox", { name: "Cari anime atau komik" }).first().fill("edens zero");
  const button = page.getByRole("button", { name: "Muat poster dan batch" });
  await expect(button).toBeEnabled();
  await expect(page.getByRole("link", { name: /Edens Zero/ }).first()).toBeVisible();
  await expect(page.getByText("Server datanya sedang sibuk")).toHaveCount(0);
  await button.click();
  await expect(page.getByText("Server datanya sedang sibuk")).toBeVisible();
});

test("hero berganti sendiri dan bisa dijeda", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const slides = page.getByRole("group", { name: "Pilih rilis" }).getByRole("button");
  await expect(slides.nth(0)).toHaveAttribute("aria-pressed", "true");
  await expect(slides.nth(1)).toHaveAttribute("aria-pressed", "true", { timeout: 9_000 });
  await page.getByRole("button", { name: "Jeda slide otomatis" }).click();
  await slides.nth(3).click();
  await page.mouse.move(0, 0);
  await page.waitForTimeout(6_800);
  await expect(slides.nth(3)).toHaveAttribute("aria-pressed", "true");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.getByRole("button", { name: /slide otomatis/ })).toHaveCount(0);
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
  await page.locator("#komentar").scrollIntoViewIfNeeded();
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

test("balasan tersambung ke komentarnya, dan gambar turun ke bawah nama", async ({ page, context }, info) => {
  await login(context, "user");
  // Tiap perangkat memakai episodenya sendiri, karena balasannya tersimpan di mock yang sama.
  const episode = { desktop: 7, android: 8, iphone: 9 }[info.project.name];
  await page.goto(`/watch/futsutsuka-akujo-gozaimasu-sub-indo/fnadgg-episode-${episode}-sub-indo`);
  await page.locator("#komentar").scrollIntoViewIfNeeded();
  const thread = page.locator(".thread").filter({ hasText: "Animasi bagian pertarungannya" });
  await expect(thread.getByRole("article").nth(2)).toBeVisible();
  // Balasan dari putaran test sebelumnya bisa membuat utas ini terlipat.
  const more = thread.getByRole("button", { name: /balasan lagi/ });
  if (await more.isVisible()) await more.click();

  const image = thread.getByRole("img", { name: "Gambar di komentar" });
  const mention = thread.getByText("@Raka", { exact: true }).first();
  const [imageBox, mentionBox] = [await image.boundingBox(), await mention.boundingBox()];
  expect(imageBox!.y).toBeGreaterThanOrEqual(mentionBox!.y + mentionBox!.height);

  // Garis berakhir tepat di tepi foto balasan.
  const gap = await thread.locator("[data-replies] > li").first().evaluate((item) => {
    const line = getComputedStyle(item, "::before");
    const avatar = item.querySelector("article > span")!.getBoundingClientRect();
    const end = item.getBoundingClientRect().left + parseFloat(line.left) + parseFloat(line.width);
    return { x: Math.abs(avatar.left - end), y: Math.abs(avatar.top + avatar.height / 2 - (item.getBoundingClientRect().top + parseFloat(line.height))) };
  });
  expect(gap.x).toBeLessThanOrEqual(3);
  expect(gap.y).toBeLessThanOrEqual(3);

  const text = `Balasan uji ${info.project.name} ${Date.now()}`;
  await thread.getByRole("button", { name: "Balas Bima" }).click();
  await thread.getByRole("textbox", { name: "Balasan untuk Bima" }).click();
  await page.keyboard.press("End");
  await page.keyboard.type(text);
  await thread.getByRole("button", { name: "Balas", exact: true }).click();
  await expect(thread.getByRole("article").filter({ hasText: text })).toContainText("@Bima");
});

test("/admin menolak tamu dan pengguna biasa", async ({ page, context }) => {
  await page.goto("/admin");
  await expect(page).toHaveURL("/");
  await login(context, "user");
  await page.goto("/admin");
  await expect(page).toHaveURL("/");
});
