const MAX_LENGTH = 200;

/**
 * Ubah parameter alamat menjadi satu segmen path yang aman, atau null kalau
 * tidak wajar. Tanda garis miring dan titik ganda tidak pernah lolos, jadi
 * pengunjung tidak bisa mengarahkan request ke endpoint lain.
 */
export function toSegment(value: string): string | null {
  let decoded: string;
  try {
    decoded = decodeURIComponent(value);
  } catch {
    return null;
  }
  if (!decoded || decoded.length > MAX_LENGTH) return null;
  if (/[\s/\\?#%\u0000-\u001f]/.test(decoded) || /^\.+$/.test(decoded)) return null;
  return encodeURIComponent(decoded);
}

/** Nomor halaman dari query string. Nilai yang tidak wajar menjadi halaman 1. */
export function toPage(value: string | string[] | undefined): number {
  const page = Number(Array.isArray(value) ? value[0] : value);
  return Number.isInteger(page) && page > 0 && page <= 5000 ? page : 1;
}
