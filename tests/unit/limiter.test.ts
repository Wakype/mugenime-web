import { describe, expect, it } from "vitest";
import {
  createLimiter,
  PENALTY_STEPS_MS,
  UpstreamBusyError,
  type LimiterOptions,
} from "@/lib/upstream/limiter";

/** Jam palsu: tidur memajukan waktu secara berurutan. */
function setup(options: Partial<LimiterOptions> = {}) {
  let time = 0;
  const timers: { at: number; wake: () => void }[] = [];
  const logs: string[] = [];
  const limiter = createLimiter({
    name: "uji",
    maxPerMinute: 5,
    maxConcurrent: 2,
    minSpacingMs: 100,
    maxWaitMs: 600_000,
    now: () => time,
    sleep: (ms) => new Promise((wake) => timers.push({ at: time + ms, wake })),
    log: (message) => logs.push(message),
    ...options,
  });
  const settle = async () => {
    for (let i = 0; i < 20; i++) await Promise.resolve();
  };
  const advance = async (ms: number) => {
    const end = time + ms;
    for (;;) {
      await settle();
      timers.sort((a, b) => a.at - b.at);
      if (!timers.length || timers[0].at > end) break;
      const next = timers.shift()!;
      time = Math.max(time, next.at);
      next.wake();
    }
    time = end;
    await settle();
  };
  return { limiter, advance, logs, now: () => time, sleep: (ms: number) => new Promise<void>((wake) => timers.push({ at: time + ms, wake })) };
}

describe("pembatas upstream", () => {
  it("tidak pernah melewati kuota dalam jendela 60 detik mana pun", async () => {
    const { limiter, advance, now, sleep } = setup();
    const starts: number[] = [];
    // Durasi berbeda-beda supaya antrean slot ikut teruji.
    const jobs = Array.from({ length: 23 }, (_, i) =>
      limiter.run(async () => {
        starts.push(now());
        await sleep((i % 4) * 7_000);
      }),
    );
    await advance(600_000);
    await Promise.all(jobs);

    expect(starts).toHaveLength(23);
    for (const start of starts) {
      expect(starts.filter((s) => s >= start && s < start + 60_000).length).toBeLessThanOrEqual(5);
    }
  });

  it("menjaga jumlah request bersamaan dan jeda antar-request", async () => {
    const { limiter, advance, now, sleep } = setup({ maxPerMinute: 100 });
    const starts: number[] = [];
    let active = 0;
    let peak = 0;
    const jobs = Array.from({ length: 10 }, () =>
      limiter.run(async () => {
        starts.push(now());
        peak = Math.max(peak, ++active);
        await sleep(500);
        active--;
      }),
    );
    await advance(60_000);
    await Promise.all(jobs);

    expect(peak).toBe(2);
    starts.slice(1).forEach((s, i) => expect(s - starts[i]).toBeGreaterThanOrEqual(100));
  });

  it("menolak daripada menunggu terlalu lama", async () => {
    const { limiter, advance } = setup({ maxPerMinute: 1, maxWaitMs: 5_000 });
    await limiter.run(async () => "ok");
    const second = limiter.run(async () => "ok");
    const check = expect(second).rejects.toBeInstanceOf(UpstreamBusyError);
    await advance(10_000);
    await check;
  });

  it("melaporkan sisa kuota, dan nol selagi dihentikan", async () => {
    const { limiter, advance } = setup();
    expect(limiter.freeSlots()).toBe(5);
    const jobs = [limiter.run(async () => 1), limiter.run(async () => 2)];
    await advance(1_000);
    await Promise.all(jobs);
    expect(limiter.freeSlots()).toBe(3);
    await advance(60_000);
    expect(limiter.freeSlots()).toBe(5);
    limiter.penalize("429");
    expect(limiter.freeSlots()).toBe(0);
  });

  it("berhenti total setelah penalti, makin lama bila berulang", async () => {
    const { limiter, advance, logs } = setup();
    let calls = 0;
    const call = () => limiter.run(async () => void calls++);

    limiter.penalize("menerima 429");
    await expect(call()).rejects.toBeInstanceOf(UpstreamBusyError);
    expect(calls).toBe(0);

    await advance(PENALTY_STEPS_MS[0]);
    await call();
    expect(calls).toBe(1);

    limiter.penalize("menerima 429");
    expect(limiter.pausedForMs()).toBe(PENALTY_STEPS_MS[1]);
    expect(logs).toHaveLength(2);
  });

  it("menghitung pelanggaran yang bersamaan sekali saja", () => {
    const { limiter, logs } = setup();
    limiter.penalize("a");
    limiter.penalize("b");
    expect(logs.at(-1)).toContain("ke-1");
  });

  it("mengikuti Retry-After yang lebih lama", () => {
    const { limiter } = setup();
    limiter.penalize("menerima 429", 3_600_000);
    expect(limiter.pausedForMs()).toBe(3_600_000);
  });

  it("jeda sejenak setelah gagal beruntun, dan sukses mengulang hitungan", () => {
    const { limiter } = setup();
    [false, false, false, true, false, false, false].forEach((ok) => limiter.report(ok));
    expect(limiter.pausedForMs()).toBe(0);
    limiter.report(false);
    expect(limiter.pausedForMs()).toBeGreaterThan(0);
  });
});
