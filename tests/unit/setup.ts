import { beforeEach, vi } from "vitest";

// Test tidak pernah boleh menyentuh API asli. Yang butuh fetch memasang tiruan.
beforeEach(() => {
  vi.stubGlobal("fetch", (input: unknown) => {
    throw new Error(`Test mencoba memanggil jaringan: ${String(input)}`);
  });
});
