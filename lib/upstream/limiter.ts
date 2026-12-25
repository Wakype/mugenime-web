/**
 * Pembatas request ke satu upstream. Penyedia API anime memblokir permanen
 * setelah tiga peringatan, jadi batas ini lebih penting daripada kecepatan.
 *
 * Tiap proses punya hitungan sendiri. Batas lintas instance butuh penyimpanan
 * bersama, jadi `maxPerMinute` sengaja jauh di bawah batas penyedia.
 */

export class UpstreamBusyError extends Error {
  constructor(
    message: string,
    readonly retryAfterMs: number,
  ) {
    super(message);
    this.name = "UpstreamBusyError";
  }
}

export interface LimiterOptions {
  name: string;
  /** Request paling banyak dalam jendela 60 detik mana pun. */
  maxPerMinute: number;
  maxConcurrent: number;
  /** Jeda paling singkat antara dua request. */
  minSpacingMs: number;
  /** Antrean lebih lama dari ini langsung ditolak, bukan ditunggu. */
  maxWaitMs: number;
  now?: () => number;
  sleep?: (ms: number) => Promise<void>;
  log?: (message: string) => void;
}

export interface Limiter {
  run<T>(task: () => Promise<T>): Promise<T>;
  /** Hentikan semua request setelah 429 atau pesan peringatan. */
  penalize(reason: string, retryAfterMs?: number): void;
  /** Laporkan hasil supaya gangguan beruntun menghentikan request sejenak. */
  report(ok: boolean): void;
  pausedForMs(): number;
  /** Sisa kuota menit ini, atau 0 selagi request dihentikan. */
  freeSlots(): number;
}

const WINDOW_MS = 60_000;
/** Naik tiap kali pelanggaran berulang: 5 menit, 30 menit, lalu 2 jam. */
export const PENALTY_STEPS_MS = [5 * 60_000, 30 * 60_000, 120 * 60_000];
const PENALTY_MEMORY_MS = 6 * 60 * 60_000;
const FAILURES_BEFORE_PAUSE = 4;
const FAILURE_PAUSE_MS = 30_000;

export function createLimiter(options: LimiterOptions): Limiter {
  const {
    name,
    maxPerMinute,
    maxConcurrent,
    minSpacingMs,
    maxWaitMs,
    now = Date.now,
    sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
    log = (message) => console.warn(message),
  } = options;

  // Waktu mulai yang sudah dipesan, urut naik, termasuk yang masih menunggu.
  let starts: number[] = [];
  let active = 0;
  const waiting: (() => void)[] = [];

  let pausedUntil = 0;
  let penalties = 0;
  let lastPenaltyAt = 0;
  let failures = 0;

  const pausedForMs = () => Math.max(0, pausedUntil - now());

  const assertNotPaused = () => {
    const pause = pausedForMs();
    if (pause > 0) {
      throw new UpstreamBusyError(`[${name}] request dihentikan sementara`, pause);
    }
  };

  /** Pesan waktu mulai berikutnya yang tidak melanggar jendela maupun jeda. */
  const reserve = (deadline: number) => {
    const current = now();
    starts = starts.filter((start) => start > current - WINDOW_MS);

    let start = current;
    const last = starts.at(-1);
    if (last !== undefined) start = Math.max(start, last + minSpacingMs);
    if (starts.length >= maxPerMinute) {
      start = Math.max(start, starts[starts.length - maxPerMinute] + WINDOW_MS);
    }

    if (start > deadline) {
      throw new UpstreamBusyError(`[${name}] kuota per menit habis`, start - current);
    }
    starts.push(start);
    return start;
  };

  const release = () => {
    active--;
    waiting.shift()?.();
  };

  return {
    async run(task) {
      assertNotPaused();
      const deadline = now() + maxWaitMs;

      // Slot diambil lebih dulu supaya waktu yang dipesan sama dengan waktu
      // request benar-benar berangkat.
      while (active >= maxConcurrent) {
        await new Promise<void>((resolve) => waiting.push(resolve));
      }
      active++;
      try {
        const wait = reserve(deadline) - now();
        if (wait > 0) await sleep(wait);
        // Bisa jadi penalti datang selagi request ini mengantre.
        assertNotPaused();
        return await task();
      } finally {
        release();
      }
    },

    penalize(reason, retryAfterMs = 0) {
      const current = now();
      if (current - lastPenaltyAt > PENALTY_MEMORY_MS) penalties = 0;
      const step = PENALTY_STEPS_MS[Math.min(penalties, PENALTY_STEPS_MS.length - 1)];
      const pause = Math.max(step, retryAfterMs);
      // Request lain yang gagal bersamaan masih bagian dari pelanggaran yang sama.
      if (pausedUntil <= current) penalties++;
      lastPenaltyAt = current;
      pausedUntil = Math.max(pausedUntil, current + pause);
      log(
        `[api-limit] ${name}: ${reason}. Berhenti ${Math.round(pause / 60_000)} menit (pelanggaran ke-${penalties}).`,
      );
    },

    report(ok) {
      failures = ok ? 0 : failures + 1;
      if (failures >= FAILURES_BEFORE_PAUSE) {
        failures = 0;
        pausedUntil = Math.max(pausedUntil, now() + FAILURE_PAUSE_MS);
        log(`[api-limit] ${name}: gagal beruntun. Berhenti ${FAILURE_PAUSE_MS / 1000} detik.`);
      }
    },

    pausedForMs,

    freeSlots() {
      if (pausedForMs() > 0) return 0;
      const windowStart = now() - WINDOW_MS;
      return Math.max(0, maxPerMinute - starts.filter((start) => start > windowStart).length);
    },
  };
}
