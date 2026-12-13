// Titik awal halaman baru di Landing Page Builder. `service` = layanan yang dicatat pada pesan dari halaman itu.
import { SITE } from "@/config/site"
import { config } from "./blocks"

let urut = 0
const blok = (type, props = {}) => ({ type, props: { ...structuredClone(config.components[type].defaultProps), ...props, id: `${type}-${++urut}` } })
const halaman = (title, tema, content) => ({ root: { props: { title, tema } }, content, zones: {} })

export const TEMPLATE = {
  jasa: {
    label: "AndDev: jasa website",
    isi: "Paket, cara kerja, form, dan WhatsApp AndDev",
    service: "website",
    data: () =>
      halaman("Jasa website", "anddev", [
        blok("Pembuka", {
          judul: "Landing page siap dalam 5 sampai 7 hari kerja",
          teks: "Satu halaman untuk satu produk, jasa, atau kampanye. Jelas dibaca di HP dan langsung mengarah ke WhatsApp Anda.",
          tombol: "Ceritakan kebutuhan Anda",
          susunan: "tanpa",
        }),
        blok("DaftarHarga", {
          judul: "Paket dan waktu pengerjaan",
          items: [
            { nama: "Landing page", ket: "Desain responsif, tombol WhatsApp, form kontak, 2 kali revisi", harga: "5 sampai 7 hari" },
            { nama: "Company profile", ket: "Sampai 5 halaman, isinya bisa Anda ubah sendiri", harga: "10 sampai 14 hari" },
            { nama: "Sistem custom", ket: "Dashboard, hak akses, laporan, dan integrasi API", harga: "4 sampai 8 minggu" },
          ],
          catatan: "Hari yang dihitung adalah hari kerja. Biaya ditulis dalam penawaran sebelum pengerjaan dimulai.",
        }),
        blok("FormKontak", { judul: "Ceritakan kebutuhan Anda", teks: "Tulis usaha Anda dan halaman seperti apa yang dibutuhkan. Konsultasinya gratis.", tombol: "Kirim kebutuhan" }),
        blok("AjakanWa", { judul: "Lebih suka chat langsung?", nomor: SITE.wa, pesan: "Halo Andrean, saya lihat halaman jasa website AndDev." }),
      ]),
  },
  game: {
    label: "AndDev: The Fantasy",
    isi: "Gambar game, galeri, dan form minta tautan unduh",
    service: "game",
    data: () =>
      halaman("The Fantasy", "panggung", [
        blok("Pembuka", {
          judul: "The Fantasy",
          teks: "Action RPG top-down bernuansa dark fantasy untuk PC. 9 wilayah, 5 boss, 3 akhir cerita.",
          tombol: "Minta tautan unduh",
          susunan: "atas",
          foto: "/img/the-fantasy/mire-1600.webp",
        }),
        blok("Galeri", {
          judul: "Dari dalam game",
          items: [
            { foto: "/img/the-fantasy/cutscene-1600.webp", alt: "Adegan cerita di The Fantasy" },
            { foto: "/img/the-fantasy/mira-1600.webp", alt: "Adegan bersama Mira" },
            { foto: "/img/the-fantasy/vaelen-1600.webp", alt: "Adegan bersama Vaelen" },
          ],
        }),
        blok("FormKontak", { judul: "Minta tautan unduh", teks: "Tinggalkan nomor WhatsApp atau email. Tautannya kami kirim ke sana.", tombol: "Minta tautan" }),
        blok("AjakanWa", { judul: "Ada yang mau ditanyakan dulu?", nomor: SITE.wa, pesan: "Halo Andrean, saya mau tanya soal The Fantasy." }),
      ]),
  },
  kedai: {
    label: "Kedai dan kuliner",
    service: "website",
    isi: "Menu, jam buka, lokasi, dan tombol pesan",
    data: () =>
      halaman("Kedai kopi", "kedai", [
        blok("Pembuka", { judul: "Kopi pagi, dua langkah dari stasiun", teks: "Buka sebelum kereta pertama. Pesan dulu lewat WhatsApp, ambil tanpa antre.", tombol: "Pesan sekarang" }),
        blok("DaftarHarga", {
          judul: "Menu",
          items: [
            { nama: "Kopi susu gula aren", ket: "Panas atau dingin", harga: "Rp 20.000" },
            { nama: "V60", ket: "Tanya biji hari ini", harga: "Rp 25.000" },
            { nama: "Teh tarik", ket: "", harga: "Rp 15.000" },
            { nama: "Roti bakar", ket: "Cokelat atau srikaya", harga: "Rp 18.000" },
          ],
          catatan: "Harga contoh, ganti dengan harga dari klien.",
        }),
        blok("Cerita", { judul: "Tempat kecil, enam kursi", isi: "Kebanyakan orang mampir sebentar lalu jalan lagi. Kalau mau duduk lama, datang setelah jam sepuluh." }),
        blok("FormKontak", { judul: "Pesan untuk acara", teks: "Isi nomor dan jumlah orang. Kami balas dengan pilihan paketnya.", tombol: "Kirim pesanan" }),
        blok("JamLokasi"),
        blok("AjakanWa", { judul: "Mau pesan satu cangkir saja?" }),
      ]),
  },
  klinik: {
    label: "Klinik dan jasa",
    service: "website",
    isi: "Layanan, biaya, testimoni, dan form janji temu",
    data: () =>
      halaman("Klinik gigi", "klinik", [
        blok("Pembuka", { judul: "Periksa gigi tanpa menunggu lama", teks: "Pilih hari, isi nomor WhatsApp, dan datang sesuai jam yang dikonfirmasi.", tombol: "Buat janji", susunan: "atas" }),
        blok("Cerita", { judul: "Biaya dijelaskan sebelum tindakan", isi: "Dokter memeriksa dulu, lalu menjelaskan pilihan perawatan dan biayanya. Anda yang memutuskan.", posisi: "kanan" }),
        blok("DaftarHarga", {
          judul: "Layanan",
          items: [
            { nama: "Konsultasi", ket: "Pemeriksaan awal", harga: "[Harga]" },
            { nama: "Pembersihan karang", ket: "", harga: "[Harga]" },
            { nama: "Tambal gigi", ket: "Per gigi", harga: "[Harga]" },
          ],
        }),
        blok("JamLokasi"),
        blok("Testimoni"),
        blok("FormKontak", { judul: "Buat janji temu", teks: "Tulis keluhan dan hari yang cocok. Admin klinik membalas lewat WhatsApp.", tombol: "Kirim permintaan janji" }),
      ]),
  },
  hunian: {
    label: "Properti dan acara",
    service: "website",
    isi: "Galeri besar, cerita, dan form jadwal kunjungan",
    data: () =>
      halaman("Perumahan", "hunian", [
        blok("Pembuka", { judul: "Rumah dengan halaman belakang yang terpakai tiap hari", teks: "Lihat unit contohnya langsung. Tim pemasaran menemani di lokasi.", tombol: "Jadwalkan kunjungan", susunan: "tanpa" }),
        blok("Galeri", { judul: "Lihat unitnya", items: Array.from({ length: 5 }, () => ({ foto: "", alt: "" })) }),
        blok("Cerita", { judul: "Denah yang bisa berubah", isi: "Kamar belakang bisa jadi ruang kerja atau dapur terbuka. Tanyakan pilihannya saat berkunjung.", posisi: "kanan" }),
        blok("FormKontak", { judul: "Pilih hari kunjungan", teks: "Tulis nama, nomor, dan hari yang cocok.", tombol: "Jadwalkan kunjungan" }),
        blok("JamLokasi", { judul: "Kantor pemasaran" }),
      ]),
  },
  kosong: { label: "Halaman kosong", service: "website", isi: "Mulai dari nol, seret blok satu per satu", data: () => halaman("Halaman baru", "anddev", []) },
}
