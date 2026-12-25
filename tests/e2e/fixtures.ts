import AxeBuilder from "@axe-core/playwright";
import { expect, test as base, type BrowserContext, type Page } from "@playwright/test";
import { fakeSession } from "../mock/supabase.mjs";

export const ANIME = "/anime/futsutsuka-akujo-gozaimasu-sub-indo";
export const EPISODE = "/watch/futsutsuka-akujo-gozaimasu-sub-indo/fnadgg-episode-10-sub-indo";
export const BATCH = "/batch-anime/dandivine-batch-subtitle-indonesia";

/** Gambar yang sengaja diblokir, dan viewport `interactive-widget` yang belum dikenal Safari. */
const IGNORED = /Failed to load resource|ERR_|due to access control checks|net::|interactive-widget/;

interface Fixtures {
  consoleErrors: string[];
}

export const test = base.extend<Fixtures>({
  context: async ({ context }, provide) => {
    // Browser test tidak boleh keluar dari mesin ini, termasuk ke API dan host gambar.
    await context.route(
      (url) => url.hostname !== "127.0.0.1" || url.pathname.startsWith("/_vercel/"),
      (route) =>
        route.request().resourceType() === "document"
          ? route.fulfill({ contentType: "text/html", body: "<title>Player tiruan</title>" })
          : route.abort(),
    );
    await context.addInitScript(() => {
      try {
        sessionStorage.setItem("welcomeDialogShown", "true");
      } catch {}
    });
    await provide(context);
  },
  consoleErrors: [
    async ({ page }, provide) => {
      const errors: string[] = [];
      page.on("console", (message) => {
        if (message.type() === "error" && !IGNORED.test(message.text())) errors.push(message.text());
      });
      page.on("pageerror", (error) => {
        // WebKit melaporkan fetch yang terpotong saat halaman ditutup dengan pesan ini.
        if (!error.message.endsWith("due to access control checks.")) errors.push(error.message);
      });
      await provide(errors);
      expect(errors, "error di console").toEqual([]);
    },
    { auto: true },
  ],
});

export { expect };

export async function login(context: BrowserContext, kind: "user" | "admin") {
  const value = `base64-${Buffer.from(JSON.stringify(fakeSession(kind))).toString("base64url")}`;
  await context.addCookies([{ name: "sb-127-auth-token", value, domain: "127.0.0.1", path: "/" }]);
}

export async function expectNoOverflow(page: Page) {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow, "scroll horizontal").toBeLessThanOrEqual(0);
}

export async function expectAccessible(page: Page) {
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .exclude("iframe")
    // Nama tombol spoiler sengaja berbeda dari isinya, supaya pembaca layar tidak membocorkannya.
    .exclude(".spoiler-text")
    .analyze();
  expect(
    violations.map((item) => `${item.id}: ${item.nodes.slice(0, 4).map((node) => node.target.join(" ") + " " + (node.any[0]?.message ?? "")).join(" | ")}`),
  ).toEqual([]);
}
