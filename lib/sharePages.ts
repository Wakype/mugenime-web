/** Isi kartu pratinjau halaman tetap. Kuncinya menjadi alamat gambarnya: `/og/halaman/<kunci>`. */
export const sharePages = {
  beranda: { title: "Nonton anime subtitle Indonesia", tagline: "Streaming dan unduh gratis, per episode atau satu musim.", posters: true },
  "ongoing-anime": { title: "Anime ongoing", tagline: "Yang sedang tayang musim ini, lengkap dengan episode terbarunya.", posters: true },
  "completed-anime": { title: "Anime tamat", tagline: "Episodenya sudah lengkap, siap dimaraton.", posters: true },
  "batch-anime": { title: "Batch dan movie", tagline: "Unduh satu musim penuh atau movie sekaligus.", posters: true },
  "genre-anime": { title: "Genre anime", tagline: "Cari anime dari genre favoritmu.", posters: true },
  "jadwal-anime": { title: "Jadwal rilis anime", tagline: "Anime apa yang tayang hari ini, dari Senin sampai Minggu.", posters: true },
  "list-anime": { title: "Daftar anime A–Z", tagline: "Semua judul di Mugenime, urut abjad.", posters: true },
  search: { title: "Cari anime dan komik", tagline: "Anime, batch, movie, dan komik dalam satu pencarian.", posters: true },
  komik: { title: "Baca komik bahasa Indonesia", tagline: "Manga, manhwa, dan manhua dengan chapter terbaru.", posters: false },
  about: { title: "Tentang Mugenime", tagline: "Tempat nonton dan unduh anime subtitle Indonesia yang cepat dan bersih.", posters: false },
  streaming: { title: "Cara streaming", tagline: "Pilih kualitas, ganti server, dan atasi video yang bermasalah.", posters: false },
  download: { title: "Cara unduh", tagline: "Unduh per episode atau satu musim sekaligus.", posters: false },
  report: { title: "Lapor masalah", tagline: "Ada tautan mati atau video error? Beri tahu kami.", posters: false },
  dmca: { title: "DMCA", tagline: "Informasi hak cipta dan cara meminta penghapusan konten.", posters: false },
  privacy: { title: "Kebijakan privasi", tagline: "Data apa yang disimpan dan untuk apa dipakai.", posters: false },
  terms: { title: "Ketentuan layanan", tagline: "Syarat dan ketentuan memakai Mugenime.", posters: false },
} satisfies Record<string, { title: string; tagline: string; posters: boolean }>;

export type SharePage = keyof typeof sharePages;
export const isSharePage = (key: string): key is SharePage => Object.hasOwn(sharePages, key);
