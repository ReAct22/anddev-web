# DESIGN.md: AndDev

Arah visual untuk situs publik and-dev.my.id. Panel admin memakai token warna dan font yang sama, tetapi tata letaknya tidak diatur di sini.

**Design Read:** situs jasa web dan sistem dari developer yang juga membuat game sendiri. Pembaca utamanya pemilik bisnis, pembaca kedua pemain, dengan bahasa visual sampul game: panggung gelap untuk karya, kertas terang untuk urusan kerja.

**Dial:** ENERGY 2 / RHYTHM 3 / MOTION 2

## Satu merek, dua pintu

| Pintu | Pembaca | Yang mereka cari | Bukti yang ditampilkan | Aksi utama |
|---|---|---|---|---|
| Game | Pemain | Seperti apa gamenya, main di mana | The Fantasy: screenshot asli, trailer, fakta dari halaman game | Tonton trailer, minta tautan unduh |
| Layanan | Pemilik bisnis, studio lain | Bisa bikin apa, bagaimana prosesnya | Isi tiap layanan, isi paket, cara bayar, siapa yang mengerjakan | Konsultasi, form kontak |

Beranda mendahulukan calon klien: hero mengajak konsultasi, lalu layanan. The Fantasy tampil sesudahnya sebagai bukti karya sendiri. Setiap halaman lain hanya melayani satu pintu.

## Motif: undakan piksel

Sudut gambar dipotong bertangga dua undakan (utility `pixel-cut`). Asalnya dari sprite The Fantasy, yang semua tepinya bertangga. Aturan pakainya:

- Hanya untuk gambar karya (screenshot, sampul proyek).
- Tidak untuk tombol, input, atau kartu teks. `clip-path` akan memotong garis fokus keyboard.
- Sprite selalu `image-rendering: pixelated`, tidak pernah dihaluskan.

## Warna

Dua warna inti (tinta dan kertas) dan satu aksen.

| Token | Nilai | Dipakai untuk | Alasan |
|---|---|---|---|
| Tinta `--stage` | `#09090b` | Hero dan bagian karya, di kedua tema | Sama dengan latar halaman game dan key art, jadi gambar menyatu tanpa bingkai |
| Kertas `--background` (terang) | `#fbfafc` | Bagian layanan, form, teks panjang | Dibaca pemilik bisnis di siang hari, sering dari HP |
| Ungu `--brand` | `#7c3aed` terang, `#a78bfa` gelap | Aksi utama, huruf D di logo, penanda menu aktif | Warna logo resmi dan proposal AndDev |
| Hijau `--whatsapp` | `#15803d` | Tombol WhatsApp saja | Warna fungsi. Digelapkan supaya teks putih lolos 4,5:1 |

Tidak dipakai: gradasi ungu ke cyan, cahaya radial, blob, teks bergradasi. Semuanya tidak punya asal di logo maupun di game. Satu-satunya gradasi ada di hero, dari tinta ke transparan, supaya teks tetap terbaca di atas gambar.

## Huruf

**Archivo Variable**, satu keluarga untuk semua teks.

- Judul: lebar 118%, tebal 750, rapat. Lebarnya memberi kesan judul di sampul game.
- Isi: lebar 100%, tebal 400 sampai 600.
- Alasan: sumbu lebar memberi dua suara dari satu file font, jadi halaman tetap ringan.
- Tidak ada label kecil huruf besar berjarak lebar di atas judul. Judulnya sendiri sudah menjelaskan isi.

## Tata letak

Tiap bagian beranda punya susunan sendiri karena isinya memang berbeda:

1. Hero: teks kiri, karakter berdiri di kanan bawah.
2. Layanan: daftar baris dengan judul besar, bukan grid kartu.
3. Proyek lain: tampil bila ada proyek selain The Fantasy yang ditayangkan.
4. The Fantasy: satu screenshot besar, dua kecil, lalu tabel fakta.
5. Studio dan kontak: paragraf di kiri, jalur kontak di kanan.

Kartu hanya dipakai bila isinya benda yang berdiri sendiri (game, artikel, form). Daftar layanan dan paket memakai baris dan garis pemisah.

Jarak antar bagian 56px di HP dan 96px di desktop. Bagian yang masih satu topik dirapatkan.

## Gerak

- Gambar karya muncul sekali saat digulir, supaya mata berhenti di sana.
- Hover mengubah warna atau garis bawah. Kartu tidak melayang.
- Tidak ada animasi yang berulang terus. Semua gerak mati bila `prefers-reduced-motion` aktif.

## Ukuran sentuh dan kontras

- Semua tombol dan input di situs publik minimal 44px (kelas `site` di `SiteLayout`).
- Teks minimal 4,5:1 di kedua tema.

## Suara

- "Kami" untuk AndDev, "Anda" untuk pembaca. Kalimat pendek, istilah teknis hanya bila pembacanya teknis.
- Angka dan klaim hanya bila ada sumbernya: data game, isi proposal, atau pengalaman yang bisa ditunjukkan.
- Yang belum ada tidak ditampilkan: testimoni, logo klien, harga, jumlah pengguna.
- AndDev ditulis apa adanya sebagai usaha perorangan yang dikerjakan langsung oleh Andrean.

## Gambar

Screenshot dan sprite The Fantasy ada di `public/img/the-fantasy/`, diambil dari halaman game. Jangan memakai ilustrasi stok, mockup palsu, atau potongan kode sebagai hiasan.
