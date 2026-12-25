# Panduan desain Mugenime

Poster adalah hal pertama yang dilihat pengunjung. Warna, ruang, dan gerakan di sekitarnya dibuat tenang supaya poster dan konten tetap menonjol.

Tampilan hanya diatur di dua tempat: token di `app/globals.css` dan varian `cva` di `components/ui/`. Kalau sebuah halaman butuh warna atau ukuran baru, tambahkan di salah satunya, bukan di halamannya.

## Logo

- Pakai `components/layout/logo.tsx`. Berkasnya `public/assets/logo.png`, dan bannernya `public/assets/banner.png`.
- Jangan mengubah warna, memiringkan, memberi bayangan, atau mengetik ulang nama sebagai pengganti logo.

## Warna

Semua pasangan di bawah memenuhi WCAG 2.2 AA (4,5:1 untuk teks, 3:1 untuk batas kontrol).

| Peran | Kelas | Terang | Gelap | Kontras terang / gelap |
| --- | --- | --- | --- | --- |
| Latar | `bg-background` | `#ffffff` | `#17171c` | |
| Teks | `text-foreground` | `#0e0e13` | `#fafafa` | 19,3 / 17,1 |
| Permukaan | `bg-card` | `#f6f6f9` | `#202027` | teks 17,8 / 15,5 |
| Teks pendukung | `text-muted-foreground` | `#5f5f6d` | `#a9a9b6` | 6,3 / 7,7 |
| Isi tombol utama | `bg-primary` | `#4f39f6` | `#5f4df7` | teks putih 6,5 / 5,4 |
| Tautan dan ikon aktif | `text-primary` | `#4f39f6` | `#a99fff` | 6,5 / 7,7 |
| Pilihan aktif yang lembut | `bg-tint text-primary` | `#efedff` | `#2a2748` | 5,6 / 6,1 |
| Isi tombol hapus | `bg-destructive` | `#c42b2b` | `#c93a3a` | teks putih 5,6 / 5,1 |
| Teks bahaya | `text-destructive` | `#c42b2b` | `#ff8a8a` | 5,6 / 7,9 |
| Berhasil | `text-success` | `#0b7459` | `#5fd3a8` | 5,7 / 9,7 |
| Skor | `text-star` | `#a15c00` | `#fbbf24` | 5,2 / 10,7 |
| Batas input | `border-input` | `#8b8b9a` | `#74748a` | 3,4 / 3,9 |

- `bg-primary` dan `text-primary` sengaja berbeda nada di mode gelap. Ungu untuk isi tombol terlalu gelap kalau dipakai sebagai teks.
- Ungu hanya untuk tindakan utama, tautan, dan keadaan aktif. Satu bagian cukup punya satu tombol `default`.
- Latar berwarna di home, detail, dan batch berasal dari poster (`components/ambient.tsx`). Jangan menambah gradien atau cahaya buatan.

## Tipografi

- **Outfit** (`heading`, `font-heading`) untuk judul, dengan tebal 800. **Inter** untuk teks lainnya.
- Judul halaman 30–48 px, judul bagian 24–28 px, isi 16 px, keterangan paling kecil 13 px.
- Huruf kapital hanya di awal kalimat dan nama. Tidak ada label dengan huruf besar semua.
- Satu judul memakai satu warna. Jangan mewarnai satu kata di dalamnya.
- Setiap halaman punya tepat satu `h1`. Baris teks panjang dibatasi sekitar 68 karakter.

## Ruang, sudut, dan bayangan

- `shell` mengatur lebar isi. Di desktop lebarnya sama dengan class `container` Tailwind: 1024, 1280, lalu 1536 px. Jarak tepinya 16 px di HP dan desktop, 32 px di tablet.
- `bleed` dipakai di dalam `shell` untuk deret yang digeser atau latar yang harus sampai ke tepi.
- Jarak antarbagian 52 px di HP dan 72 px di desktop (`mt-13 lg:mt-18`).
- Makin besar permukaannya, makin besar sudutnya: poster `rounded-xl`, kontrol dalam panel `rounded-xl`, kartu kecil `rounded-2xl`, panel `rounded-3xl`, tombol `rounded-full`.
- Kartu dibedakan lewat `bg-card`, tanpa garis tepi dan bayangan. Bayangan hanya untuk poster besar dan elemen yang mengambang.
- Jangan menaruh kartu di dalam kartu. Bagian yang isinya hanya teks atau deret poster tidak perlu kartu.

## Ikon

Pakai `lucide-react`, 18–20 px di samping teks. Ikon hiasan diberi `aria-hidden`. Tombol yang hanya berisi ikon wajib punya `aria-label`. Emoji hanya dipakai untuk reaksi.

## Gerakan

- 150 ms untuk hover dan tekan, 240 ms untuk panel, dengan `--ease-out`. Hanya `transform`, `opacity`, dan warna yang bergerak.
- Gerakan menjawab tindakan pengunjung. Jangan memunculkan bagian halaman satu per satu saat digulir.
- Satu-satunya yang bergerak sendiri adalah hero di beranda (`hooks/useSlideshow.ts`). Slide otomatis wajib punya tombol jeda, berhenti saat disorot atau difokus, dan diam kalau perangkat meminta gerakan dikurangi.
- Konten utama langsung terlihat tanpa menunggu animasi.
- `prefers-reduced-motion` sudah ditangani di `app/globals.css`. Pakai CSS dulu, lalu `motion/react` kalau memang tidak cukup.

## Mobile

- Rancang dari 360 px, lalu cek di 390, 768, 1024, dan 1440 px. Halaman tidak boleh bergeser ke samping. Deret yang memang digeser memakai `no-scrollbar overflow-x-auto` di dalam wadahnya sendiri.
- Target sentuh paling kecil 44×44 px. Teks di input paling kecil 16 px supaya iOS tidak memperbesar layar.
- Semua fungsi terlihat tanpa hover.
- Elemen yang menempel di bawah layar diberi `data-bottom-bar` dan jarak `env(safe-area-inset-bottom)`. Footer dan tombol ke atas menyesuaikan sendiri lewat `--bottom-bar`.
- Player tetap di atas saat halaman digulir, memenuhi layar saat HP diputar, dan mengalah saat keyboard terbuka untuk menulis komentar.

## Bahasa

- Bahasa Indonesia sehari-hari dengan sapaan "kamu". Halaman hukum memakai "Anda".
- Tombol menyebut apa yang terjadi: "Hapus akun", bukan "OK" atau "Submit". Kata yang sama dipakai sampai toast: "Simpan" menghasilkan "Disimpan ke bookmark".
- Pesan gagal menyebut masalahnya dan langkah berikutnya. Halaman kosong memberi jalan keluar.
- Istilah yang sudah akrab tidak diterjemahkan: episode, batch, genre, server, ongoing, streaming.

| Benar | Salah |
| --- | --- |
| Riwayat gagal dihapus. Coba lagi. | Oops! Terjadi kesalahan. |
| Belum ada anime yang disimpan | Data kosong |
| Hapus semua riwayat? | Apakah Anda yakin? |

## Komponen

| Kebutuhan | Pakai |
| --- | --- |
| Tindakan utama, satu per bagian | `<Button>` |
| Tindakan pendamping | `<Button variant="secondary">` |
| Keadaan aktif atau tersimpan | `<Button variant="soft">` |
| Tindakan ringan atau ikon | `<Button variant="ghost" size="icon">` |
| Menghapus | `<Button variant="destructive">` di dalam `ConfirmDialog` |
| Label di atas poster | `<Badge variant="overlay">` |
| Judul halaman, judul bagian | `PageHeader`, `SectionHeading` |
| Poster dan deretnya | `Poster`, `AnimeCard`, `AnimeGrid`, `AnimeRow` |
| Keadaan kosong, gangguan sehalaman | `EmptyState`, `StatusPage` |
| Kerangka saat memuat | `PageSkeleton`, `DetailSkeleton` |
| Pilihan yang berdampingan | wadah `bg-veil rounded-full p-0.5`, yang aktif `bg-raised` |
| Halaman informasi | `InfoPage`, `InfoSection`, `InfoCards`, `Steps`, dan `LegalText` untuk teks hukum |
| Ajakan melapor | `ReportLink`, satu-satunya tautan berwarna bahaya |

Ukuran tombol: `default` 44 px, `lg` 48 px, `xl` 52 px. `sm` 36 px di mouse dan otomatis 44 px di layar sentuh.

```tsx
// Benar: token dan varian yang sudah ada
<Button variant="soft">Tersimpan</Button>
<p className="text-muted-foreground">Episode 12, 2 jam lalu</p>

// Salah: warna sendiri, dan tombol yang hanya muncul saat hover
<button className="bg-indigo-600 dark:bg-indigo-500 opacity-0 group-hover:opacity-100">Hapus</button>
```
