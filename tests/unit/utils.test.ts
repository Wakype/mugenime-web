import { describe, expect, it } from "vitest";
import { matchTitles, normalizeKeyword } from "@/lib/search";
import { toPage, toSegment } from "@/lib/slug";
import { isRole, isRowId, isUuid, toJsonLd } from "@/lib/validation";
import { countHit } from "@/lib/visitorLimit";
import { sanitizeCommentHtml } from "@/lib/sanitizeComment";

describe("toSegment", () => {
  it("menerima slug biasa dan yang sudah di-encode", () => {
    expect(toSegment("yomi-tsugai-sub-indo")).toBe("yomi-tsugai-sub-indo");
    expect(toSegment("caf%C3%A9")).toBe("caf%C3%A9");
  });
  it.each(["", "..", "a/b", "a%2Fb", "..%2F..", "a?b", "a#b", "%", "a b", "x".repeat(201)])(
    "menolak %j",
    (value) => expect(toSegment(value)).toBeNull(),
  );
});

it("toPage kembali ke 1 untuk nilai tidak wajar", () => {
  expect([undefined, "0", "-1", "abc", "1.5", "99999"].map(toPage)).toEqual([1, 1, 1, 1, 1, 1]);
  expect(toPage(["3", "4"])).toBe(3);
});

describe("validasi", () => {
  it("hanya menerima role yang dikenal", () => {
    expect(isRole("admin")).toBe(true);
    expect(isRole("owner")).toBe(false);
    expect(isRole({ toString: () => "admin" })).toBe(false);
  });
  it("mengenali ID baris", () => {
    const uuid = "11111111-1111-4111-8111-111111111111";
    expect([isUuid(uuid), isRowId(uuid), isRowId("42"), isRowId("42 or 1=1")]).toEqual([true, true, true, false]);
  });
  it("JSON-LD tidak bisa menutup tag script", () => {
    const out = toJsonLd({ name: "</script><script>alert(1)" });
    expect(out).not.toContain("<");
    expect(JSON.parse(out).name).toBe("</script><script>alert(1)");
  });
});

describe("pencarian judul", () => {
  const groups = [
    { startWith: "N", animeList: ["Naruto Shippuuden", "Naruto", "Boruto: Naruto Next"].map((title) => ({ title, animeId: title, href: "", otakudesuUrl: "" })) },
  ];
  it("mendahulukan judul yang diawali kata kunci", () => {
    expect(matchTitles(groups, "naruto", 5).map((a) => a.title)).toEqual(["Naruto", "Naruto Shippuuden", "Boruto: Naruto Next"]);
  });
  it("mencocokkan kata tanpa urutan dan mengabaikan tanda baca", () => {
    expect(matchTitles(groups, "next boruto", 5)).toHaveLength(1);
    expect(matchTitles(groups, "!!!", 5)).toHaveLength(0);
  });
  it("menyamakan kata kunci", () => expect(normalizeKeyword("  One   PIECE ")).toBe("one piece"));
});

it("batas pengunjung berlaku per kunci dan pulih setelah satu menit", () => {
  const now = 1_000_000;
  expect([1, 2, 3].map(() => countHit("a", 2, now))).toEqual([true, true, false]);
  expect(countHit("b", 2, now)).toBe(true);
  expect(countHit("a", 2, now + 60_000)).toBe(true);
});

it("komentar berbahaya tersaring", () => {
  const out = sanitizeCommentHtml(
    '<p class="fixed inset-0">a<img src=x onerror=alert(1)><script>1</script><a href="javascript:1">b</a></p>',
  );
  expect(out).not.toMatch(/onerror|script|fixed/);
});
