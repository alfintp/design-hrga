/*
 * Pilihan tema untuk dashboard kantor bergaya ERP: bersih, ringan, mudah dibaca.
 * k = kode pilihan, n = nama, d = deskripsi. Dimensi dasar: th (tema), f (font), s (bentuk).
 * Dimensi komponen: sb, gr, p4, tb, dn, tab, bd, pgn, dlg, tst, tps. Tetap (tanpa pilihan): tombol solid, kolom isian berkotak,
 * dropdown cari dan pilih, filter bar sebaris, penanda menu aktif latar dan garis, header menyatu dengan halaman, halaman masuk dua bagian (merek kiri, form kanan).
 * Sumber kebenaran keputusan: docs/DESIGN.md.
 */
export const OPT = {
    th: [
        { k: "B", n: "Light putih berkartu", g: "Light", sw: ["#F6F7F9", "#3A5CB8"], d: "Halaman abu sangat muda dengan kartu putih, jadi blok isi terpisah jelas. Tetap dominan putih. Warna hanya muncul di komponen kecil (tombol utama, status, grafik)." },
        { k: "C", n: "Dark arang", g: "Dark", sw: ["#12161C", "#84A6EA"], d: "Arang kebiruan, bukan hitam murni, supaya mata tidak lelah. Teks abu terang (bukan putih), aksen biru muda dan warna grafik diredam supaya tidak menyilaukan." },
        { k: "D", n: "Custom", g: "Warm", sw: ["#FFFCFB", "#42721C"], d: "Dibuat nyaman untuk dilihat lama: latar dan aksen hijau sama dengan Ladang Lima, teks cokelat lembut, kejenuhan rendah. Oren dari logo untuk status Menunggu." },
        { k: "E", n: "ladangsehat.id", g: "Warm", sw: ["#FFEED6", "#4A3020"], d: "Warna pokok aplikasi utama: tombol dan teks cokelat tua #4A3020, sidebar cokelat #8B5E3C, krem #FFEED6 sebagai tint. Hijau hanya untuk status OK." },
    ],
    f: [
        { k: "A", n: "Inter", d: "Paling dikenal di aplikasi kerja. Angka rata (tabular) untuk tabel dan nomor dokumen, terbaca jelas di ukuran kecil." },
        { k: "B", n: "IBM Plex Sans", d: "Kesan dokumen kerja yang rapi, angka jelas dan seragam. Sedikit lebih formal." },
        { k: "C", n: "Plus Jakarta Sans", d: "Dirancang di Jakarta, hangat dan ramah, dekat dengan konteks lokal. Sedikit lebih lebar." },
    ],
    s: [
        { k: "A", n: "Tajam", d: "Sudut 4px, garis ikon agak tebal. Terasa seperti formulir dan dokumen, paling formal." },
        { k: "B", n: "Sedang", d: "Sudut 6px sampai 8px. Bentuk paling umum di aplikasi ERP, netral untuk semua halaman." },
        { k: "C", n: "Lembut", d: "Sudut 10px sampai 14px, kontrol sedikit lebih tinggi. Ramah, tetapi memakan ruang lebih banyak." },
    ],
    fs: [
        { k: "A", n: "Sedang", d: "Ukuran teks bawaan (isi 15px). Seimbang untuk layar kerja biasa." },
        { k: "B", n: "Kecil", d: "Sekitar 7% lebih kecil. Lebih banyak data per layar, cocok untuk layar kecil atau pengguna yang membaca dari dekat." },
        { k: "C", n: "Besar", d: "Sekitar 12% lebih besar, kontrol ikut membesar. Lebih nyaman dibaca dari jauh atau untuk mata lelah." },
    ],
    sb: [
        { k: "A", n: "Terang", d: "Sidebar terang dengan garis tipis di kanan. Paling ringan dan menyatu dengan halaman putih." },
        { k: "B", n: "Gelap", d: "Sidebar gelap penuh, pola ERP yang paling umum. Menu terlihat jelas terhadap isi yang terang." },
    ],
    gr: [
        { k: "A", n: "Lipat bebas", d: "Tiap grup punya tombol untuk menampilkan atau menyembunyikan menunya. Awalnya semua tertutup." },
        { k: "B", n: "Akordeon", d: "Hanya satu grup terbuka. Membuka satu menutup yang lain, jadi sidebar paling pendek." },
        { k: "C", n: "Tanpa lipat", d: "Semua menu selalu terlihat dengan judul grup kecil. Paling sederhana, panjang kalau menu banyak." },
    ],
    p4: [
        { k: "A", n: "Header kiri", d: "Logo 4PRO dan tagline di header, di sebelah tombol sidebar. Terlihat di setiap halaman tanpa memakan ruang menu." },
        { k: "B", n: "Bawah sidebar", d: "Logo 4PRO dan tagline di dasar sidebar, header lebih lega. Hilang saat sidebar diciutkan jadi ikon." },
    ],
    tb: [
        { k: "A", n: "Garis tipis", d: "Baris dipisahkan garis tipis horizontal. Netral dan paling umum di ERP." },
        { k: "B", n: "Selang-seling", d: "Baris bergantian terang dan agak gelap, tanpa garis. Mudah diikuti pada baris yang lebar." },
    ],
    dn: [
        { k: "A", n: "Normal", d: "Tinggi baris sedang. Seimbang antara jumlah data dan keleluasaan." },
        { k: "B", n: "Padat", d: "Baris dan jarak rapat. Data terbanyak per layar, untuk pengguna yang bekerja seharian dengan tabel." },
        { k: "C", n: "Lapang", d: "Baris dan jarak longgar. Nyaman dibaca dan ditekan jari, tetapi lebih sedikit data per layar." },
    ],
    tab: [
        { k: "A", n: "Garis bawah", d: "Tab terpilih ditandai garis di bawahnya. Paling ringan." },
        { k: "B", n: "Segmen", d: "Tab berada dalam satu wadah abu, tab terpilih berupa kartu putih. Terasa seperti sakelar." },
    ],
    bd: [
        { k: "A", n: "Pil lembut", d: "Latar lembut dengan teks berwarna. Tenang dan mudah dibaca di tabel." },
        { k: "B", n: "Solid kecil", d: "Latar penuh berwarna dengan teks terbalik. Paling mencolok." },
    ],
    pgn: [
        { k: "A", n: "Nomor lengkap", d: "Sebelumnya, nomor halaman, Berikutnya, ditambah pilihan jumlah baris per halaman. Paling lengkap, pola ERP klasik." },
        { k: "B", n: "Ringkas", d: "Hanya Sebelumnya, keterangan Halaman x dari y, dan Berikutnya, plus jumlah baris. Hemat tempat, cocok untuk HP." },
    ],
    dlg: [
        { k: "A", n: "Tengah standar", d: "Kotak di tengah layar dengan judul, penjelasan, dan dua tombol. Paling umum dan paling tenang." },
        { k: "B", n: "Tengah dengan ikon", d: "Seperti A, ditambah ikon berwarna sesuai arti (setuju, tolak, hapus) supaya bobot keputusannya terasa sebelum dibaca." },
        { k: "C", n: "Panel samping", d: "Panel dari kanan setinggi layar. Muat banyak isian (alasan penolakan dan rincian dokumen), dokumen di belakangnya tetap terlihat." },
    ],
    tst: [
        { k: "A", n: "Gelap solid", d: "Kotak gelap dengan teks terang. Paling kontras dan singkat, sama di semua jenis pesan." },
        { k: "B", n: "Warna status lembut", d: "Latar lembut sesuai arti (berhasil, gagal, info) dengan ikon. Arti terbaca dari warna dan ikon." },
        { k: "C", n: "Kartu dengan judul", d: "Kartu bergaris dengan judul, keterangan, dan tombol tutup. Muat penjelasan dan tombol aksi seperti Urungkan." },
    ],
    tps: [
        { k: "A", n: "Kanan atas", d: "Dekat tombol dan notifikasi di header. Terlihat saat membaca dari atas, bisa menutupi header." },
        { k: "B", n: "Tengah atas", d: "Di tengah, tepat di garis pandang. Paling sulit terlewat." },
        { k: "C", n: "Kanan bawah", d: "Kebiasaan umum aplikasi web. Tidak menutupi judul dan filter." },
        { k: "D", n: "Tengah bawah", d: "Dekat jempol di HP, tidak menutupi isi di atas." },
    ],
};

export const BASIC = ["th", "f", "s", "fs"];
export const COMP = ["sb", "gr", "p4", "tb", "dn", "tab", "bd", "pgn", "dlg", "tst", "tps"];

export const DIM_NAME = {
    th: "Tema", f: "Font", s: "Bentuk", fs: "Ukuran teks", sb: "Sidebar", gr: "Grup menu", p4: "Posisi logo 4PRO", tb: "Gaya baris tabel",
    dn: "Kepadatan tabel", tab: "Gaya tab", bd: "Label status", pgn: "Pagination", dlg: "Dialog konfirmasi", tst: "Gaya toast",
    tps: "Posisi toast",
};

/* Nilai awal untuk pengguna yang baru membuka, dan nilai yang dipakai tombol Setel ulang komponen. Font Inter, bentuk Sedang, sidebar gelap, logo 4PRO di bawah sidebar, tabel garis tipis normal, tab segmen, label status solid kecil, pagination nomor lengkap, dialog tengah dengan ikon, toast kartu dengan judul di kanan atas. */
export const DEFAULT_SEL = {
    th: "B", f: "A", s: "B", fs: "A", sb: "B", gr: "A", p4: "B", tb: "A", dn: "A", tab: "B", bd: "B", pgn: "A", dlg: "B", tst: "C", tps: "A",
};

/* Tema gelap = pilihan C. Dipakai untuk atribut data-t (color-scheme, varian dark: milik Tailwind) dan penentuan tema awal. */
export const DARK_THEME = "C";
