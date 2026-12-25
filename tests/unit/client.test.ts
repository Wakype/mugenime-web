import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { banMs, FetchError, findWarning, requestUpstream } from "@/lib/upstream/client";
import { createLimiter, UpstreamBusyError } from "@/lib/upstream/limiter";

const newLimiter = () =>
  createLimiter({
    name: "uji",
    maxPerMinute: 100,
    maxConcurrent: 5,
    minSpacingMs: 0,
    maxWaitMs: 1_000,
    log: () => {},
  });
const respond = (body: unknown, init?: ResponseInit) =>
  vi.fn(async () => new Response(typeof body === "string" ? body : JSON.stringify(body), init));

describe("requestUpstream", () => {
  let limiter = newLimiter();
  const info = vi.spyOn(console, "log");
  const failure = vi.spyOn(console, "error");
  beforeEach(() => {
    limiter = newLimiter();
    info.mockImplementation(() => {});
    failure.mockImplementation(() => {});
  });
  afterEach(() => {
    vi.clearAllMocks();
  });
  const request = () => requestUpstream("https://api.test/x", limiter);

  it("mengembalikan JSON", async () => {
    vi.stubGlobal("fetch", respond({ status: "success", data: 1 }));
    expect(await request()).toEqual({ found: true, json: { status: "success", data: 1 } });
  });

  it("menandai 404 tanpa melempar", async () => {
    vi.stubGlobal("fetch", respond({ status: "error" }, { status: 404 }));
    expect(await request()).toEqual({ found: false });
  });

  it("membaca 404 yang dibungkus status 500, tanpa menghitungnya sebagai gangguan", async () => {
    // Jawaban asli penyedia untuk episode yang tidak ada.
    const body = { status: "success", statusCode: 404, message: "data tidak ditemukan", ok: false, data: null };
    vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify(body), { status: 500 })));
    for (let i = 0; i < 5; i++) expect(await request()).toEqual({ found: false });
    expect(limiter.pausedForMs()).toBe(0);
  });

  it.each([
    ["429", respond("", { status: 429 })],
    ["403", respond("Forbidden", { status: 403 })],
    ["peringatan berstatus 200", respond({ status: "success", message: "Peringatan 1 dari 3" })],
  ])("berhenti setelah %s dan tidak mencoba ulang", async (_, fetchMock) => {
    vi.stubGlobal("fetch", fetchMock);
    await expect(request()).rejects.toBeInstanceOf(UpstreamBusyError);
    await expect(request()).rejects.toBeInstanceOf(UpstreamBusyError);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("melempar FetchError untuk 502 berisi HTML, tanpa penalti", async () => {
    vi.stubGlobal("fetch", respond("<html>Bad gateway</html>", { status: 502 }));
    await expect(request()).rejects.toBeInstanceOf(FetchError);
    expect(limiter.pausedForMs()).toBe(0);
  });

  it("menunggu sampai masa ban dari penyedia selesai", async () => {
    // Jawaban asli penyedia pada 25 Desember 2026.
    const body = {
      status: "Plana AI Detector",
      message: "Lu mau ngapain bangg??? System Plana AI Mendeteksi Hal Yang Mencurigakan!!",
      warn: "*IP mu akan di Ban Selama 30 Menit!*",
    };
    vi.stubGlobal("fetch", respond(body, { status: 403 }));
    await expect(request()).rejects.toBeInstanceOf(UpstreamBusyError);
    expect(limiter.pausedForMs()).toBeGreaterThan(30 * 60_000);
    expect(failure.mock.calls[0][0]).toContain("Ban Selama 30 Menit");
    expect(banMs("di Ban Selama 2 Jam")).toBe(125 * 60_000);
    expect(banMs("Peringatan 1 dari 3")).toBe(0);
  });

  it("mencatat status, alamat, dan alasan saat gagal, tanpa membocorkan kunci", async () => {
    vi.stubGlobal(
      "fetch",
      respond("Sorry,\n you have been blocked", { status: 403, headers: { "cf-mitigated": "challenge" } }),
    );
    await requestUpstream("https://api.test/home", limiter, { "X-API-Key": "kunci-rahasia" }).catch(() => {});
    const line = String(failure.mock.calls[0]?.[0]);
    expect(line).toMatch(/^\[api\] GAGAL 403 \| \d+ms \| api\.test\/home \| cf-mitigated: challenge/);
    expect(line).toContain("Sorry, you have been blocked");
    expect(line).not.toContain("kunci-rahasia");
  });

  it("mencatat request yang tidak dijawab dan yang berhasil", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new DOMException("timeout", "TimeoutError")));
    await expect(request()).rejects.toThrow("timeout");
    expect(failure.mock.calls[0][0]).toContain("[api] GAGAL tanpa jawaban");
    expect(failure.mock.calls[0][0]).toContain("TimeoutError");

    vi.stubGlobal("fetch", respond({ data: 1 }));
    await request();
    expect(info.mock.calls[0][0]).toMatch(/^\[api\] OK 200 \| \d+ms \| api\.test\/x$/);
  });

  it("tidak menganggap isi data sebagai peringatan", () => {
    expect(findWarning({ status: "success", message: "", data: { title: "Blocked" } })).toBeNull();
  });
});
