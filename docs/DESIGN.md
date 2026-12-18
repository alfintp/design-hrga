# DESIGN.md (DRAFT, opsi dipersempit untuk dashboard bergaya ERP)

Status: draft. Pilihan final dipilih lewat lab desain (`npm run dev`, port 5200), lalu diisi di bagian "Pilihan" di bawah.
Keputusan 2026-12-04: tampilan dipersempit untuk dashboard kantor bergaya ERP yang sederhana, mudah dibaca, dan ringan untuk mata. Opsi lama (8 warna, 8 font, 6 bentuk, 8 nuansa) dibuang.

## Design Read

Reading this as: dashboard kantor HRGA bergaya ERP (HR, General Affairs, produksi) untuk karyawan dan admin, dipakai berjam-jam untuk membaca daftar, memeriksa dokumen, dan menyetujui, dengan bahasa visual bersih dan ringan, dial ENERGY 1 / RHYTHM 1 / MOTION 1.

Alasan dial: ini alat kerja, bukan halaman pemasaran. Keseragaman di sini keputusan sengaja (R-05). Warna dipakai hemat: halaman dominan putih (atau krem), warna hanya untuk komponen kecil yang perlu dibedakan (tombol utama, status, penanda aktif, grafik).

## Lingkup

Umum dulu, belum per peran. Komponen yang harus konsisten: tombol, label status, kolom isian, dropdown, filter, tabel, pagination, tab, dialog konfirmasi, toast, sidebar, header, kartu. Perbedaan per peran atau modul ditambahkan belakangan di bagian "Penyesuaian".

## Opsi (lihat dan coba di lab desain)

### Tema (4 pilihan, dikelompokkan Light, Dark, Warm; keputusan 2026-12-07)
| Kode | Nama | Latar halaman | Aksen | Catatan |
|---|---|---|---|---|
| B | Light putih berkartu | #F6F7F9 | biru #3A5CB8 | Kartu putih di atas halaman abu sangat muda. Disetel ulang 2026-12-15 mengikuti pedoman kenyamanan baca lama (latar off-white, teks bukan hitam pekat, kejenuhan rendah, satu aksen, warna status bukan warna merek): teks #2A3548 (11,5:1 di atas halaman, dulu #111827 16,5:1), aksen #3A5CB8 (6,2:1 dengan teks putih, kejenuhan turun dari 64% ke 52%, dulu #2D5BD0), batas isian #767E8D (4,1:1 di atas kartu), status Menunggu #FBF0CF, grafik dilembutkan dan tiap warna minimal 3,7:1. |
| C | Dark arang | #12161C | biru muda #84A6EA | Arang kebiruan, bukan hitam murni. Disetel ulang 2026-12-15 dengan pedoman yang sama seperti Light: halaman #12161C (dulu #0F1217), teks #DDE1E8 (13,8:1 di atas halaman, dulu #E8EBF0 15,7:1), aksen #84A6EA (kejenuhan turun dari 89% ke 71%, 7,5:1 di atas halaman, dulu #7BA3F7), teks pendukung #A0A9B7 (6,1:1 di atas tint), batas isian #757E8D (3,6:1 di atas tint), sidebar #0D1015, grafik diredam dan tiap warna minimal 5,2:1. Status OK, Menunggu, dan galat tidak berubah (8,5 sampai 9,1:1). |
| D | Custom | #FFFCFB (sama dengan ladangsehat.id, kartu #FFFFFF, tint #F7EFE7) | hijau daun #42721C | Dirancang untuk dilihat berjam-jam (2026-12-15), mengikuti pedoman umum: latar putih yang dihangatkan, teks bukan hitam pekat, kejenuhan rendah, satu aksen, dan warna status tidak dipakai sebagai warna merek. Teks #453930 (10,9:1 di atas latar, 9,8:1 di atas tint), teks pendukung #6B5F55 (5,4:1 di atas tint). Aksen #42721C (hijau daun yang sama dengan tema Ladang Lima, menggantikan biru kehijauan #0D666E atas permintaan 2026-12-16): 5,8:1 dengan teks putih, 5,1:1 di atas tint. Hijau aksen kini berdekatan dengan hijau status OK, jadi status tetap dibedakan lewat teks, bukan warna saja. Warna logo lain: hijau #3F7029 dipertua untuk status OK (pucat #E4EFD6, teks #33581F), oren #BD650A dipertua khusus status Menunggu (pucat #FBE3C0, teks #7A4308), cokelat untuk teks pendukung dan sidebar gelap #58493D (7,9:1). Garis #E8DDD1, sidebar terang #F4EBE1, batas isian #876E54 (4,8:1). Grafik: biru #00777F, oren #BD650A, hijau #5A9040, cokelat #7A6F66, minimal 3,4:1. Sebelumnya hijau dipakai sebagai aksen, diganti karena sama dengan warna status OK. Dulu bernama Gading. |
| E | ladangsehat.id (dulu Ladang Lima, diganti nama 2026-12-16 karena warnanya dari aplikasi utama) | #FFFCFB (kartu #FFFFFF, tint #FFEED6) | cokelat tua #4A3020 sebagai tombol utama (--primary aplikasi utama, 12,1:1 dengan teks krem #FFEED6; dikoreksi 2026-12-17, sebelumnya hijau #3D6B3A yang salah ambil) | Warna pokok disamakan persis dengan aplikasi utama (`tailwind.config.js` dan `resources/css/app.css`): teks cokelat #4A3020 (11,9:1 di atas halaman), teks pendukung #6E594C (#4A3020 pada 80%, 5,8:1 di atas tint), sidebar cokelat #8B5E3C dengan teks putih (5,6:1) dan teks redup #FFEED6 (4,9:1), status OK pucat #E6EFDB dengan teks #2B4D29 (8,1:1). Krem #FFFCFB dan #FFEED6 sudah sama. Yang sengaja tidak diubah: lapisan permukaan (kartu tetap putih, krem hanya tint, karena di aplikasi utama kartu ikut krem dan garis tebal yang memisahkan), garis, status Menunggu dan galat (merah aplikasi utama #D90000 hanya 4,1:1 di atas pucatnya, jadi teks galat tetap #9B2C22), serta grafik. Di aplikasi utama, aksi "berhasil, setuju, aktif" justru dicokelatkan (#4A3020) lewat app.css dan hijau hanya muncul di grafik, tombol konfirmasi (#73C051, 2,3:1 dengan teks putih), dan halaman Personal Hygiene (#3D6B3A), jadi hijau aksen di sini mengikuti yang terakhir |

Aksen Light dan Dark biru (keputusan 2026-12-07 setelah aksen cokelat tua dan cokelat muda dicoba dan dinilai tidak cocok). Grafik tetap berwarna-warni (7 warna, minimal 3:1 terhadap latar) di Light dan Dark. Grafik tetap berwarna-warni (7 warna, minimal 3:1 terhadap latar) di Light dan Dark. Warm (Custom dan Ladang Lima) memakai versi redup. Status memakai arti yang sama di semua tema: hijau (Disetujui), kuning tua (Menunggu), merah (Ditolak). Semua pasangan teks dan batas komponen diperiksa saat token dibuat dan diaudit lagi di browser.

### Font (3 pilihan)
Inter (angka rata untuk tabel, paling dikenal di aplikasi kerja), IBM Plex Sans (kesan dokumen kerja), Plus Jakarta Sans (hangat, dekat dengan konteks lokal).

### Bentuk (3 pilihan)
Tajam (4px), Sedang (6px sampai 8px, bawaan), Lembut (10px sampai 14px, kontrol lebih tinggi).

### Ukuran teks (3 pilihan)
Sedang (bawaan, isi 15px), Kecil (sekitar 7% lebih kecil), Besar (sekitar 12% lebih besar). Semua ukuran teks, tinggi kontrol, dan lebar sidebar ikut dikalikan, jadi proporsinya tetap.

### Per komponen (punya pilihan)
| Komponen | Pilihan |
|---|---|
| Sidebar | Terang, Gelap (opsi Warna aksen dihapus 2026-12-07). Logo Ladang Sehat Indonesia di sidebar berwarna, dan di sidebar gelap tulisannya berganti putih |
| Grup menu | Lipat bebas, Akordeon, Tanpa lipat |
| Posisi logo 4PRO | Header kiri, Bawah sidebar |
| Gaya baris tabel | Garis tipis, Selang-seling |
| Kepadatan tabel | Normal, Padat, Lapang |
| Gaya tab | Garis bawah, Segmen |
| Label status | Pil lembut, Solid kecil |
| Pagination | Nomor lengkap dengan jumlah baris, Ringkas |
| Dialog konfirmasi | Tengah standar, Tengah dengan ikon, Panel samping |
| Gaya toast | Gelap solid, Warna status lembut, Kartu dengan judul |
| Posisi toast | Kanan atas, Tengah atas, Kanan bawah, Tengah bawah |

### Sudah dikunci (keputusan 2026-12-05, tanpa pilihan)
| Komponen | Gaya tetap |
|---|---|
| Tombol utama | Solid warna aksen |
| Kolom isian | Berkotak |
| Dropdown | Cari dan pilih (ketik untuk menyaring, panah dan Enter untuk memilih). Bila pilihannya bukan default, muncul tombol x yang mengembalikan dropdown itu saja ke default ("Semua"), tanpa mengubah filter lain; bisa dijangkau dengan Tab. Tidak muncul pada dropdown tanpa nilai default (allowAll false) atau bila clearable dimatikan |
| Filter | Bar sebaris |
| Penanda menu aktif | Latar dan garis tepi kiri |
| Header | Menyatu dengan halaman (warna sama dengan latar halaman), dipisah dari isi oleh garis tipis dan bayangan tipis di bawah (token `--hdr-sh`; di Dark bayangannya hitam yang lebih pekat). Dikunci 2026-12-07 karena dua pilihan lama sulit dibedakan; bayangan ditambah 2026-12-15 karena garis saja terlalu sama dengan isi |
| Halaman masuk | Dua bagian: kiri panel merek 4PRO, kanan form dengan logo Ladang Sehat Indonesia. Panel kiri (2026-12-16) kembali ke susunan awal: logo 4PRO di atas, empat nilai berawalan P bertumpuk di tengah dengan garis pemisah, dan watermark lambang "lsi" yang samar di kanan atas. Huruf P memakai merah logo 4PRO (`--l4-red` #F83302, kontras 3,4 sampai 3,8:1 sebagai teks besar tebal). Semua tulisan lain di panel kiri dihapus (label "Cara kerja kami", baris "Lab desain", ringkasan produk). Lingkaran, pola gelombang, dan lingkaran sepusat dicoba lalu dihapus. Form kanan: sapaan menurut jam di bawah judul, akun apa pun diterima selama email atau nama pengguna dan kata sandi tidak kosong (tanpa kartu "Akun contoh", tanpa tautan "Lupa kata sandi", tanpa galat akun salah), dan nama PT Ladang Sehat Indonesia di dasar form. Di layar sempit panel kiri menjadi pita ringkas di atas form |

## Logo dan Hubungi IT

- **Logo Ladang Sehat Indonesia**: di atas form halaman masuk dan di puncak sidebar (lambang saja saat sidebar diciutkan). Berwarna di latar terang dan krem. Di sidebar, logo diletakkan di tengah dan tetap berwarna. Saat sidebar gelap, tulisan LSI, Ladang Sehat Indonesia, dan tanaman di tengah lambang berganti putih (berkas `logo-lsi-putih.png` dan `logo-lsi-lambang-putih.png`, dibuat dari logo asli dengan memutihkan piksel abu-abu cokelat, lambang hijau, biru, dan oranye tetap). Di luar sidebar, logo di tema Dark dipakai satu warna mengikuti warna teks.
- **Logo 4PRO dan tagline**: posisi dipilih pengguna (header kiri, bawah sidebar, atau sembunyi) dan selalu ada di panel kiri halaman masuk. Berkas gambar sementara dipotong dari tangkapan layar, perlu diganti berkas asli. Di bawah sidebar, logo setinggi 22 px berada di kiri dan tagline dua baris bertumpuk di kanannya, sejajar atas dan bawah dengan logo: "Profesional, Proactive" di atas, "Productive, Progressive" di bawahnya. Logo tetap merah di sidebar terang maupun gelap (versi satu warna hanya lewat prop `mono`).
- **Tema dan ukuran teks untuk pengguna**: ada di menu pengguna pada header (klik nama pengguna). Isinya tiga tombol tema Light, Dark, Warm (Warm memunculkan Custom dan Ladang Lima), tiga tombol ukuran teks Kecil, Sedang, Besar, lalu tombol Keluar berwarna seperti tombol utama lain. Di bagian atas menu ada tautan Profil yang membuka halaman Profil (`#/halaman/profil`, src/pages/Profil.vue), mengikuti halaman asli Profile/Edit.vue: informasi profil (nama, email), aset yang saya bawa, ubah kata sandi, dan hapus akun. Semua isinya data contoh dan aksinya hanya simulasi. Berkas serah terima aset (tautan di aplikasi asli) tidak dibuat karena lab tidak punya berkasnya. Di halaman masuk, yang tidak punya menu pengguna, ada satu ikon (matahari, bulan, atau matahari terbenam sesuai tema aktif) di pojok kanan atas yang membuka tiga pilihan tema. Semuanya memakai pilihan yang sama dengan panel Opsi. Menggantikan tombol Mode gelap di header.
- **Watermark**: panel kiri halaman masuk berisi watermark berupa gambar "lsi" dan lambang berwarna (tanpa tulisan Ladang Sehat Indonesia, opacity 20%) yang melayang di kanan atas panel kiri tanpa terpotong. Panel kiri hanya berisi logo 4PRO, empat nilai, dan watermark ini.
- **Hubungi IT** (disesuaikan dengan aplikasi asli 2026-12-07, Pages/Ticketing): tombol di header membuka menu dua pilihan, Buat Laporan dan Riwayat Laporan, dengan angka laporan yang perlu perhatian. Tiga halaman sisi pelapor, semuanya data contoh dan tanpa backend:
  - **Buat Laporan**: pelapor otomatis, kategori berupa kartu pilihan (Web / Sistem, Hardware, Jaringan, Akses / Akun), isian ikut kategori, judul, deskripsi minimal 30 huruf dengan penghitung, urgensi (Rendah, Sedang, Tinggi) berupa kartu, gambar opsional maksimal 3, lalu ringkasan "Periksa laporan Anda" sebelum kirim. Validasi memakai ringkasan galat yang bisa diklik.
  - **Riwayat Laporan**: tab Aktif, Perlu konfirmasi, Selesai, Semua, kolom cari, tabel (Dibuat, Laporan, Urgensi, Status, Diproses oleh, Aksi) dan pagination. Titik merah pada judul berarti ada pembaruan baru dari IT.
  - **Detail laporan**: ringkasan, kotak konfirmasi "Sudah selesai" atau "Belum selesai" (alasan wajib) saat IT sudah menyelesaikan, rincian, masalah, utas Progres dan komentar.
  - Sisi tim IT (Kelola Tiket, Laporan, Pengaturan Alarm) belum dibuat. Status memakai label status tema, dengan satu nada tambahan "info" (abu-abu netral) untuk Diproses.
- **Menu sidebar**: memuat semua menu aplikasi asli (20 grup, 123 menu) tanpa melihat peran. Menu yang belum punya contoh membuka halaman keterangan.

## Pencarian menu (Ctrl+K)

Kolom Cari menu di header dioperasikan tanpa mouse: Ctrl+K (atau Cmd+K) memfokuskan kolom dan langsung membuka daftar menu tepat di bawahnya (bukan menyaring sidebar yang letaknya jauh). Ketik untuk menyaring, hasil pertama tersorot otomatis, panah untuk memilih, Enter untuk membuka, Escape untuk menutup.

## Dashboard

Dua tab dengan pola tab yang sama dengan halaman lain (panah kiri dan kanan berpindah):
- **Dashboard Utama**: tiga kartu ringkasan dokumen, ringkasan pencapaian produksi (dengan tombol ke tab Produksi), grafik dokumen, panel Technical Work Request aktif (tombol Dismiss, bisa diurungkan), tabel dokumen menunggu.
- **Dashboard Produksi**: periode analisa, kartu Target, Aktual, Selisih, panel pencapaian dengan persen sebagai angka terbesar, grafik pencapaian per lini dan porsi aktual, tabel rincian per lini.

Catatan keputusan: di aplikasi sekarang tab Utama memuat seluruh isi Produksi. Di lab ini isinya dibuat berbeda supaya kedua tab punya fungsi sendiri. Semua angka adalah data contoh.

## Booking (menu Booking Saya, 2026-12-07)

Penataan ulang jadwal booking ruang meeting besar, ruang meeting kecil, dan mobil. Dua tampilan lewat tab:
- **Per minggu**: kolom Senin sampai Sabtu, tiap booking diurutkan menurut jam. Urutan isi kartu: jam (paling besar) dan lama pemakaian, nama tempat berikon, pemesan dan departemen, keperluan. Garis kiri kartu berwarna menurut tempat. Booking yang belum disetujui memakai garis putus-putus dan label Menunggu, yang sudah disetujui tanpa label supaya tidak ramai. Kolom menjadi 3 lalu 1 saat area sempit.
- **Per ruang (satu hari)**: pilih hari, lalu satu baris per tempat dengan jam di sumbu mendatar (07:00 sampai 18:00). Jam kosong dan hari yang padat terlihat sekilas, dan tiap baris menyebut "Terpakai X dari 11 jam". Bila layar sempit jalur waktu bisa digeser mendatar, kolom nama tempat tetap menempel.
- Chip tempat (Semua, Meeting Besar, Meeting Kecil, Mobil, masing-masing dengan jumlah) sekaligus menjadi keterangan warna dan menyaring kedua tampilan. Warna hanya penanda tambahan, nama tempat dan ikon selalu tertulis.
- Pembaruan 2026-12-14: Booking Saya kini dibuka di tab **Booking saya** (bawaan): daftar kartu booking milik pemohon, dikelompokkan Akan datang dan Riwayat, dengan chip status (Semua, Menunggu, Disetujui, Ditolak), Lihat rincian, dan Batalkan dengan konfirmasi di tempat. Dua tab lama menjadi Jadwal per minggu dan Jadwal per ruang. Booking milik pemohon diberi tanda "Anda" di jadwal.
- Tombol **Tambah booking** membuka pages/BookingBaru.vue (#/halaman/book-baru), mengikuti Booking/Create.vue di aplikasi asli: pilih fasilitas (Ruang Rapat Kecil, Ruang Meeting, Ruang Meeting Pasuruan, Mobil), lalu isian pemohon dan waktu serta detail yang berbeda per fasilitas, dengan jadwal fasilitas di sisi kanan. Bentrok jadwal diperiksa langsung dan memblokir pengajuan. Booking baru berstatus Menunggu persetujuan dan masuk ke daftar Booking saya (penyimpanan `mine` di booking.js, memori saja). Approval Booking memakai data terpisah, belum terhubung.
- Data contoh ada di src/pages/booking.js (nama pemesan generik). Mobil dianggap satu kendaraan, bila ada beberapa unit tinggal ditambah baris di RES.

## Admin PRF (menu Admin PRF, 2026-12-07)

Mengikuti Pages/PRF/AdminIndex.vue di aplikasi asli, data contoh di src/pages/prf.js, tanpa backend.
- **Tab**: Perlu Diproses, Sedang Berjalan, Selesai, Semua PRF, Summary Progress Item (masing-masing dengan jumlah), ditambah pilihan jenis Semua, Operasional, Non Operasional dan penanda jumlah Urgent dan Perlu Diproses.
- **Filter** memakai bar sebaris yang sama dengan halaman lain: cari, prioritas, divisi, urutkan, arah (di tab ringkasan item: category, type, status, decision). Tabel PRF: Nomor FPP, Divisi, Nama Barang, Approved Head Dept, Prioritas, Progress (batang dan persen), Detail. Ringkasan item: kepala kolom bisa diklik untuk mengurutkan (aria-sort).
- **Detail PRF** (dialog): alur approval, deskripsi, daftar item dengan riwayat keputusan. Tiap item diputuskan Proses, Hold, atau Reject. Hold dan Reject wajib beralasan minimal 12 karakter dan tercatat di riwayat. "Tandai In Process" aktif setelah semua item diputuskan. Item yang diproses punya enam langkah pengadaan: langkah 3 memilih CBD atau TOP (TOP melewati langkah 4), langkah lain Selesai dengan catatan opsional, langkah terakhir yang selesai bisa dibatalkan (langkah setelahnya ikut direset). "Selesaikan PRF" muncul saat progres 100%.
- Catatan tafsir: progres PRF dihitung dari item berkeputusan Proses saja. Tandai In Process dan Selesaikan PRF bisa diurungkan lewat toast.

## Pemangkasan menu untuk prototipe sebelum dan sesudah (2026-12-07)

Tiap grup menu dipangkas menjadi maksimal dua halaman: yang paling rumit dan ramai di aplikasi asli, untuk dibandingkan ke pengguna (halaman asli yang rumit lawan hasil desain ini). Menu lain di grup itu dihapus dari sidebar. Kriteria pemilihan: ukuran dan kerumitan tampilan (jumlah kolom tabel, isian, dialog, percabangan) yang dihitung dari berkas halaman asli, ditambah seberapa sering dipakai banyak orang. Tahap pertama:

| Grup | Dua halaman | Alasan |
|---|---|---|
| Human Resource | Buat Dokumen (sudah jadi), KPI Saya | KPI Saya: tiga tab, tabel penilaian, form komponen dengan bobot dan skor, grade (Kpi/Index.vue, 2.598 baris) |
| General Affairs | Approval Division Head, Admin TWR | Approval Division Head paling rumit di grup (PRF dan RAB, empat tabel, lima dialog; 2.449 baris). Admin TWR: rencana kerja berurutan, delegasi, vendor (2.669 baris) |
| PROTECH | Technical Work Request, Admin TWR | Halaman TWR dipakai bersama dengan General Affairs. Menu PROTECH membuka form dengan tujuan PROTECH |
| Other | Booking Saya (sudah jadi), Daily Activity | Daily Activity dipakai harian oleh semua karyawan: form panjang dengan batas karakter, kalender, detail (886 baris) |

Tahap kedua (2026-12-07) memangkas semua grup lain kecuali Timbangan Digital dan Accurate Online (belum disentuh):

| Grup | Dua halaman | Alasan singkat |
|---|---|---|
| Utama | Dashboard (Management Dashboard), ERP Dashboard | Dashboard asli 12.059 baris dan paling rumit. ERP Dashboard: ringkasan penjualan dan tren |
| FPEB | Approval Warehouse, Stok Gudang | Stok Gudang punya 21 isian dan 20 dialog, approval warehouse memeriksa ketersediaan stok per item |
| Purchase | Approval GM, Admin PRF (sudah jadi) | Approval GM paling rumit di antara approval PRF (39 kolom tabel, 27 dialog) |
| Finance | RAB PROJECT, Form Budgeting Saya | RAB dengan approver berurutan, budgeting tahunan dengan item per kategori, CAPEX, dan plant |
| Sales | Retur, Form Complain | Retur punya enam tahap lintas divisi (2.992 baris), complain punya 48 isian dan 41 dialog |
| Warehouse | Retur Masuk, Berita Acara Pemusnahan | Pemusnahan: tujuh tahap approval. Retur masuk: penerimaan dengan selisih jumlah |
| QAQC | Disposisi QAQC, Approval Head Dept QAQC | Head Dept QAQC asli 9.680 baris (178 kolom tabel, belasan jenis form). Disposisi: form panjang dengan approval berjenjang |
| Document Control | Kelola Dokumen, Permohonan Unduh | Dua halaman paling rumit di grup |
| PPIC | Master SKU Produk, PPIC Target Produksi | Master SKU paling rumit, target berupa kapasitas 5, 8, 12 jam |
| Produksi SBY dan PSN | Leader Approval, Produktivitas dan Efisiensi | Leader Approval 2.069 baris dengan 60 kolom tabel. Halaman dipakai bersama SBY dan PSN dengan lokasi berbeda |

- **Management Dashboard** mengikuti dua gambar acuan: tab Dashboard Utama (undangan sosialisasi, ringkasan Leader HRGA NOT OK, kartu per tim, daftar per kategori yang bisa dibuka dan ditugaskan) dan Dashboard Produksi (kartu Downtime, Reject, Waste yang bisa dipilih, kartu target dan aktual, grafik per minggu, donat capaian, analisa per kategori). Filter Wilayah Kerja dan Periode Analisa mengubah angka.
- Sebagian besar halaman baru memakai satu mesin (components/app/ModulPage.vue) yang dikonfigurasi di src/pages/modul/*.js: kartu ringkasan, tab, filter sebaris, tabel, detail dalam dialog, keputusan dengan catatan atau angka, dan form tambah. Ini menjaga pola yang sama di semua halaman dan mempermudah menambah halaman berikutnya.

Tahap ketiga (2026-12-08): empat grup pertama (Human Resource, General Affairs, PROTECH, Other) dilengkapi lagi sampai semua menunya punya halaman, 31 halaman tambahan. Sidebar kembali memuat semua menu keempat grup itu (79 menu terlihat bersama grup lain). Halaman memakai mesin ModulPage dengan konfigurasi di src/pages/modul/hr.js, ga.js, dan other.js, kecuali Server Analytics yang berupa halaman sendiri.
- **Alur bersama antar halaman** (data dibagi dalam satu sesi): Approval Leader, SPV QC, SPV, Top Management, dan HRGA memakai satu alur dokumen (dokumen yang disetujui di satu tahap muncul di tahap berikutnya). Rekap Pengunduran Diri dan Tanda Tangan BAT berbagi data. Daftarkan Tamu, Data Tamu (HRGA), dan Approval Kedatangan Tamu (satpam) berbagi satu alur tamu. Digital Checklist dan Pending Approvals berbagi checklist. Pengajuan dan Monitoring Sosialisasi berbagi data. Tugas Saya dipakai bersama menu General Affairs dan PROTECH.
- Halaman Pending Approvals contoh lama tidak lagi terhubung ke menu (menu Pending Approvals sekarang adalah approval Digital Checklist).

Tahap keempat (2026-12-08): semua grup lain dilengkapi sampai tiap menu punya halaman (105 menu terverifikasi tanpa halaman kosong, tanpa galat konsol, tanpa gulir mendatar). Timbangan Digital (16 menu) dan Accurate Online (2 menu) tetap belum dikerjakan dan masih memakai halaman Placeholder.
- **Prinsip data**: hanya tata letak dan tampilan yang diubah. Kepala kolom tabel dan isian yang ditampilkan disamakan dengan aplikasi asli (diambil dari berkas halaman asli: label th, field detail, status dari model). Contoh: Stok Gudang memisahkan Kategori, Approval PRF memakai kolom per tahap (Divisi, Pemohon, Nama Barang, Budget, Prioritas, Jalur Berikutnya), Admin PRF dan Approval Division Head memakai kolom No dan Divisi, dokumen QAQC memakai kolom Tertaut Pada. Semua nama dan angka tetap data contoh.
- **Alur bersama antar halaman** (satu sesi): PRF (Saya, Division Head, OM, GM, Management; item disetujui atau ditolak satu per satu, jalur Management bila total aktif di atas Rp 15.000.000), FPEB (Finance, Warehouse, Procurement; Procurement mengurangi Stok Gudang), FPP (Saya, Kepala Divisi, Management, Top Management, AP), retur (Sales, QC, Produksi, Finance), form QAQC dan disposisi, checksheet Produksi SBY dan PSN.
- **Fitur mesin ModulPage yang ditambah**: pilih beberapa baris lalu aksi massal (needPick), pilihan prioritas pada dialog aksi, filter tanggal, dan kolom berbeda per tab.
- **Halaman sendiri baru**: PpicAvt.vue (Actual vs Target PPIC, plant tetap untuk SBY dan PSN) dan ShiftSchedule.vue (jadwal shift bulanan per Karu). Konfigurasi modul baru: purchase.js, finance2.js, warehouse2.js, docnum.js, qaqc2.js, utama2.js, produksi2.js.

Halaman Pending Approvals contoh lama dan Dashboard lama tetap ada sebagai berkas, tetapi tidak dipakai di sidebar.

- **KPI Saya**: tab KPI Saya (penilaian yang diterima dari atasan dan rekan, hanya dilihat), KPI Rekan, KPI Bawahan. Daftar berupa tabel dengan cari dan periode, aksi sembunyikan yang bisa diurungkan. Detail penilaian per komponen dengan rentang grade. Form evaluasi: total bobot harus 100%, skor dan grade dihitung langsung.
- **Approval Division Head**: tab PRF dan RAB, sub-tab Menunggu dan Riwayat, tabel, detail dalam dialog. PRF: Setujui (pilih prioritas), Revisi, Tolak (catatan wajib). RAB: status approver berurutan, Setujui atau Tolak.
- **Technical Work Request** dan **Admin TWR** berbagi data: laporan dari pelapor muncul di Admin TWR, admin memproses dengan rencana kerja, rencana bertanda Close by user ditutup pelapor dari halaman Technical Work Request.
- **Daily Activity**: kartu ringkasan, form (uraian minimal 25, hasil minimal 100 karakter, lampiran maksimal 3 MB, selain Lembur dan Loyalitas hanya untuk hari ini), kalender bulanan, daftar dan detail per tanggal.

## Lab desain

Dua mode dengan satu state bersama (disimpan di alamat halaman):
1. **Komponen**: daftar komponen di kiri, pratinjau di tengah, panel opsi menempel di kanan yang bisa disembunyikan. Di layar sempit panel menjadi lembar dari bawah dan pratinjau tetap terlihat di atasnya. Mengganti opsi langsung terlihat tanpa menggulir.
2. **Halaman penuh**: dashboard ERP layar penuh (Dashboard, Pending Approvals dengan setujui dan tolak, Buat Dokumen) dengan tombol melayang "Opsi" yang membuka semua pilihan di atas halaman. Bagian Dialog konfirmasi dan Toast di panel itu punya tombol uji: dialog setujui, tolak, dan hapus (dengan kotak "Simulasikan gagal menyimpan" untuk melihat pesan galat dan tombol Coba lagi), serta toast berhasil, gagal, perlu perhatian, info, dan Urungkan.

## Mode terang dan gelap

Tema gelap adalah salah satu pilihan tema (C). Menu pengguna di header berisi pilihan Light, Dark, Warm. Tema awal: pilihan yang tersimpan di alamat, kalau tidak ada Light (pengaturan gelap perangkat tidak lagi diikuti). Alamat kosong membuka halaman masuk, dan berhasil masuk membuka dashboard layar penuh dengan tema yang sama. Kontrol bawaan browser (tanggal, daftar pilihan) ikut gelap lewat `color-scheme`.

## Pilihan (diisi setelah Anda memilih)

- Tema: ?
- Font: ?
- Bentuk: ?
- Sidebar, penanda menu aktif, grup menu, header: ?
- Gaya baris tabel dan kepadatan: ?
- Gaya tab: ?
- Tombol utama: ?
- Label status: ?
- Kolom isian: ?
- Dropdown, filter, pagination: ?
- Dialog konfirmasi, gaya toast, posisi toast: ?
- Dial: ENERGY 1 / RHYTHM 1 / MOTION 1 (ubah hanya kalau ada alasan)

Setelah semua terisi, pilihan di atas dan bagian "Katalog komponen" di bawah menjadi acuan tetap. Halaman baru wajib memakai komponen yang ada di katalog, dan komponen baru hanya boleh ditambah dengan melengkapi syarat minimalnya lebih dulu.

## Aturan konsistensi (diisi detailnya setelah pilihan final)

Satu aturan per komponen, berlaku di semua halaman umum:

- **Judul halaman**: satu `PageHeader` per halaman, urutan: jejak halaman (kecil), judul, satu kalimat penjelas. Tombol kembali hanya di halaman detail.
- **Navigasi**: menu dikelompokkan dengan label grup kecil. Menu aktif ditandai latar, ketebalan huruf, dan penanda tepi, dan tetap terlihat saat sidebar diciutkan. Menu ikon saja punya nama yang bisa dibaca pembaca layar. Di layar sempit menu menjadi panel geser dengan tombol pembuka, Escape menutup, fokus kembali ke tombol.
- **Tabel**: kolom penentu keputusan (status) di depan. Angka dan nomor memakai angka rata (tabular). Di layar sempit tabel bergulir di dalam kartunya, bukan melebarkan halaman.
- **Status**: label teks, bukan hanya warna. Tiga arti tetap: Menunggu, Disetujui, Ditolak. Label dipakai hanya untuk status yang nyata.
- **Pagination**: "Sebelumnya", nomor halaman, "Berikutnya". Halaman aktif ditandai warna brand dan `aria-current`. Tombol nonaktif terlihat berbeda.
- **Tombol**: satu tombol utama per area, tombol berbahaya berbingkai merah, tombol nonaktif terlihat jelas nonaktif. Tinggi minimal 44px di layar sentuh.
- **Form**: satu kolom isian per baris di layar sempit, dua kolom di layar lebar, dikelompokkan dengan judul bagian. Label selalu terlihat di atas kolom (bukan placeholder). Wajib diisi ditandai `*` dan terbaca pembaca layar. Garis tepi kolom minimal 3:1 terhadap latar, galat ditandai teks, garis merah, dan `aria-invalid`, bukan warna saja. Saat kirim gagal validasi, ringkasan galat muncul di atas form dan fokus pindah ke sana, tiap butir bisa diklik untuk menuju kolomnya. Kolom yang tidak boleh diubah memakai `readonly` dengan tampilan berbeda. Tombol: Batal, Simpan draf, lalu tombol utama di paling kanan. Saat mengirim, tombol utama nonaktif dan berubah teks. Kalau gagal kirim, isian tetap ada dan ada tombol coba lagi.
- **Dashboard**: dua tab (Dashboard Utama dan Dashboard Produksi) memakai pola tab yang sama dengan halaman lain, dengan panah kiri dan kanan untuk berpindah. Periode analisa di kanan judul. Label kartu memakai huruf biasa (bukan huruf kapital berjarak lebar, R-06). Hierarki: tiga kartu ringkasan, lalu satu panel pencapaian dengan persen sebagai angka terbesar (target, aktual, gap sebagai pendukung, bukan empat kartu sama besar), lalu grafik, lalu tabel kategori. Grafik batang horizontal dengan angka tertulis di tiap batang (terbaca pembaca layar dan tetap terbaca di HP), donat punya teks alternatif. Warna grafik minimal 3:1 terhadap latar. Setiap bagian punya keadaan kosong, memuat, dan gagal yang menyebut penyebab dan langkah berikutnya. Di layar sempit tabel TWR menjadi kartu bertumpuk agar tombol Dismiss tidak tersembunyi. Catatan untuk diputuskan: di aplikasi sekarang tab Dashboard Utama sudah memuat seluruh isi Dashboard Produksi, jadi tab Produksi hanya menghilangkan panel TWR. Pratinjau mengikuti perilaku itu, tetapi sebaiknya dipertimbangkan apakah isi Utama perlu berbeda.
- **Keadaan**: setiap daftar punya keadaan kosong (menjelaskan penyebab dan langkah berikutnya), memuat, dan gagal (menyebut apa yang gagal dan tombol coba lagi).
- **Gerak**: hanya transisi warna saat hover dan fokus. Tanpa animasi berulang. Hormati `prefers-reduced-motion`.

## Katalog komponen: syarat minimal (patokan)

Tampilan tiap komponen beserta keadaannya ada di pratinjau (tombol "Katalog komponen"). Berikut syarat minimalnya. Keadaan wajib untuk semua komponen interaktif: biasa, hover, fokus (cincin 2px), ditekan, nonaktif. Semua teks minimal 4,5:1 dan batas komponen minimal 3:1 terhadap latarnya, di mode terang maupun gelap.

1. **Tombol**: satu tombol utama per area, label kata kerja yang spesifik (Kirim dokumen, bukan OK). Tinggi sesuai bentuk terpilih, minimal 44px di layar sentuh. Nonaktif harus terlihat berbeda, bukan sekadar pudar. Tombol berbahaya hanya untuk aksi yang tidak bisa dibatalkan. Tombol tanpa fungsi tidak ditampilkan.
2. **Kolom isian**: label selalu terlihat di atas kolom. Wajib ditandai `*` dan terbaca pembaca layar. Galat ditandai teks penjelas, garis merah, dan `aria-invalid`. Bantuan di bawah kolom. Hanya-baca tampil beda dari nonaktif.
3. **Pilihan (centang, radio)**: area klik mencakup label, minimal 44px di layar sentuh. Radio untuk 2 sampai 5 pilihan yang saling meniadakan. Grup radio memakai `legend`.
4. **Label status**: selalu ada teks, makna tidak hanya di warna. Tiga arti tetap: Menunggu, Disetujui, Ditolak. Hanya untuk status nyata, tanpa titik berkedip.
5. **Tab**: pola tablist (`role=tab`, `aria-selected`, panel berlabel). Panah kiri dan kanan berpindah, hanya tab aktif yang `tabindex=0`. Fokus tetap di tab setelah berpindah.
6. **Pagination**: Sebelumnya, nomor halaman, Berikutnya. Halaman aktif memakai `aria-current`. Tombol di ujung nonaktif. Ada keterangan Halaman x dari y. Di layar sempit boleh turun baris, bukan terpotong.
7. **Menu sidebar dan grup menu**: grup bisa ditampilkan atau disembunyikan lewat tombol dengan `aria-expanded` dan `aria-controls`, menu di grup tertutup tidak bisa difokus. Grup tertutup menunjukkan jumlah menu dan tanda jika memuat halaman aktif. Menu aktif ditandai bentuk dan `aria-current`. Mode ikon menjaga nama yang terbaca dan penanda aktif. Pencarian membuka grup yang cocok. Di layar sempit menjadi panel geser: tombol pembuka, Escape menutup, fokus kembali. Tidak ada menu tanpa tujuan.
8. **Judul halaman**: satu `h1` per halaman, urutan jejak halaman kecil, judul, satu kalimat penjelas. Tombol Kembali hanya di halaman detail dan form, kembali ke halaman sebelumnya. Fokus pindah ke judul saat berpindah halaman.
9. **Kartu ringkasan**: label huruf biasa, angka rata (tabular), satuan di samping angka. Angka nyata atau berlabel data contoh, tanpa tren tanpa periode pembanding. Satu angka utama per layar.
10. **Tabel**: kolom penentu keputusan di depan, angka rata kanan, header `th scope=col`. Baris dengan aksi menjadi kartu bertumpuk di HP. Tabel lebar bergulir di dalam kartunya. Selalu punya keadaan kosong, memuat, gagal.
11. **Pemberitahuan**: alert galat dibacakan langsung (`role=alert`) dan menyebut apa yang gagal dan langkah berikutnya. Toast hilang sendiri dan hanya untuk umpan balik singkat. Tanpa animasi berulang, hormati `prefers-reduced-motion`.
12. **Keadaan kosong, memuat, gagal**: kosong menyebut penyebab dan satu langkah pengisinya. Memuat memakai `aria-busy` dan teks untuk pembaca layar. Gagal menyebut apa yang gagal, tidak menghapus isian, dan menyediakan Coba lagi.

## Penyesuaian per peran atau modul (nanti)

Kosong. Diisi saat masuk ke produksi atau modul tertentu yang butuh beda (misalnya kepadatan lebih tinggi untuk admin, ukuran lebih besar untuk layar produksi).

## Rencana bertahap

1. Pilih opsi di pratinjau, lalu isi bagian "Pilihan".
2. Token: pindahkan warna, font, radius, bayangan ke variabel di `resources/css/app.css` dan `tailwind.config.js`.
3. Shell: sidebar dan header di `AuthenticatedLayout.vue`.
4. Komponen dasar: `ui/button`, `ui/table`, `ui/pagination`, `ui/badge`, `PageHeader.vue`.
5. Satu halaman acuan (Pending Approvals), lalu jadikan contoh untuk halaman lain.
6. Halaman lain per modul, satu per satu, tiap tahap dites dan di-commit terpisah.

## Larangan yang berlaku (dari antislop)

Tanpa tanda pisah panjang di teks, tanpa emoji sebagai hiasan, tanpa gradien ungu-biru, tanpa angka atau nama karangan di layar yang terlihat seperti data asli (data contoh harus diberi label), tanpa tombol atau menu yang tidak berfungsi, tanpa fokus yang hilang, kontras minimal 4,5:1.

## Penjelasan halaman (tombol "i")

Di samping judul halaman ada tombol bulat "i". Menekannya membuka dialog "Tentang halaman ini" berisi: untuk apa halaman itu, siapa yang memakai, alur langkah demi langkah (daftar bernomor dengan garis penghubung dan label pelaku, serta kotak kecil untuk percabangan seperti "Jika ditolak"), dan arti status. Bagian "Perlu diketahui" dan "Terhubung dengan menu lain" sengaja tidak ada (dihapus atas permintaan pemilik, 2026-12-08). Tujuannya agar pengguna yang bingung bisa memahami halaman sendiri.
- Komponen: components/app/PageInfo.vue (dialog dan tombol), dipasang otomatis di PageHeader.vue. Tombol hanya muncul di halaman utama menu yang punya penjelasan, tidak di halaman detail atau form (yang memakai backHref).
- Isi: src/pages/info/<grup>.js, satu entri per id menu, digabung di src/pages/info/index.js (PAGE_INFO). Gaya: design/themes/info.css.
- Tahap pertama (2026-12-08): 20 menu grup Human Resource (hr.js). Grup lain belum punya isi, jadi tombolnya belum muncul.
- Menulis isi baru: pahami cara kerja halaman asli (siapa memakai, urutan langkah, apa yang terjadi setelah tombol ditekan), pakai istilah yang sama dengan label di halaman, jangan menjanjikan hal yang tidak ada di halaman.

## Ukuran teks

Ukuran teks (Kecil, Sedang, Besar) tidak lagi ada di panel Opsi (laci Opsi dan panel Opsi mode komponen). Pengguna memilihnya sendiri lewat menu akun di header (TextSizeChoices.vue), jadi hanya ada satu tempat pilihan. Nilai awalnya tetap Sedang.

## Letak panel Opsi

Di kepala panel Opsi (mode Halaman penuh) ada dua tombol ikon, Kiri dan Kanan. Pilihannya memindahkan panel dan tombol "Opsi" yang melayang ke sisi itu, diingat di peramban (localStorage, kunci lab-opsi-side), dan toast bergeser menjauhi panel di kedua sisi. Bawaan: kanan. Panel Opsi mode Komponen belum punya pilihan ini.

## Ikon

Ikon memakai lucide-vue-next. Alasan: aplikasi asli (hrga-app) memakai paket yang sama (lucide-vue-next ^0.577), jadi ikon tetap konsisten saat desain ini dipindahkan, dan tidak perlu mengganti satu pun ikon di halaman yang sudah ada. Pemilihan glyph tetap berdasarkan arti isinya, bukan ikon generik.

## State data (memuat dan gagal)

Halaman berdaftar (ModulPage) punya empat kondisi: berisi, kosong atau hasil filter kosong, memuat (kerangka baris statis dan teks "Memuat daftar ..."), dan gagal (kotak galat dengan tombol Coba lagi). Data lab ada di memori, jadi memuat dan gagal tidak terjadi sendiri. Bagian "Uji state data" (Normal, Memuat, Gagal) sudah dihapus dari panel Opsi atas permintaan, jadi kedua kondisi itu hanya bisa dilihat lewat kode (`dataState` di `useDataState.js`). Saat memuat atau gagal, kartu ringkasan dan jumlah hasil disembunyikan supaya tidak menampilkan angka yang belum ada.

## Target sentuh

Di layar sempit (640px ke bawah) atau perangkat dengan pointer kasar, semua kontrol yang bisa ditekan minimal 44px: tombol (termasuk ukuran kecil dan ikon), kolom isian, dropdown, dan tautan nomor dokumen. Tombol "i" berukuran 44x44 dengan lingkaran 32px yang terlihat.

## Menu yang belum ada halamannya

Timbangan Digital (16 menu) dan Accurate Online (2 menu) disembunyikan dari sidebar dan pencarian menu sampai halamannya dibuat. Daftar menunya tetap ada di `src/components/app/nav.js`; menampilkannya lagi cukup menghapus baris `splice` di bawah `BELUM_ADA`.

## Checksheet Produksi (SBY dan PSN)

Halaman asli Production/ProductionCheck.vue bukan satu tabel, melainkan menu: tiga tab (Form Checksheet, Riwayat Data, Revisi), status tiga shift hari ini, dan tombol Unduh Laporan (ZIP). Tab Form Checksheet berisi kartu kategori, subkategori cleaning (Harian, Mingguan, Bulanan), lalu kartu form per kelompok produk. Lab mengikuti susunan itu di src/pages/ProduksiChecksheet.vue (satu halaman untuk SBY dan PSN), dengan daftar kategori dan form di src/pages/produksi-check.js yang disalin dari aplikasi asli (SBY 37 form, PSN 42 form). Ikon emoji di aplikasi asli diganti ikon Lucide.
- Kartu form membuka src/pages/ProduksiForm.vue. Arah dari pemilik: contoh per tipe, bukan salinan persis. Puluhan form asli hanya dibuat empat bentuk isian, dipilih lewat `KIND` (kategori ke bentuk) di produksi-check.js: data material (tabel bahan), parameter proses (mixing, proses), checklist cleaning (butir Sesuai/Tidak sesuai, daftar butir menurut harian/mingguan/bulanan), dan data per jam (packing, coding, pengupasan, penepungan). Halaman isian ini pengecualian dari ukuran halaman kantor karena dipakai operator di lantai pabrik: bentuknya meniru lembar kertas yang sudah biasa diisi (kotak kepala, bagian I dan II, tabel bergaris bernomor, kotak tanda tangan Dibuat, Diperiksa, Kepala regu), huruf 17 sampai 18px, kolom dan tombol setinggi 52px, shift dipilih dengan tiga tombol besar, butir cleaning dengan tombol Sesuai dan Tidak sesuai berikon centang dan silang (kolom catatan baru aktif bila Tidak sesuai), penghitung "Terisi X dari Y", dan bilah Simpan draft dan Submit yang menempel di bawah layar. Gayanya di bagian `ck-*` pada themes/produksi.css, memakai token tema biasa sehingga tetap ikut Light, Dark, dan Krem. Simpan draft atau Submit menambah satu baris ke Riwayat Data (hanya di memori). Butir dan parameter di produksi-check.js adalah contoh, bukan kolom asli tiap form.
- Riwayat Data memakai tombol Terapkan Filter seperti aslinya, bukan penyaringan langsung.
- Production Approvals (pages/modul/produksi2.js) memakai riwayat yang sama dengan Checksheet Produksi (`history` di produksi-check.js), jadi checksheet yang disubmit dari halaman isian langsung muncul di tab Menunggu approval dan bisa di-approve, di-reject, atau diminta revisi. Rincian di dialog memakai tabel sesuai bentuk isian (`kind` pada baris riwayat). Nama form di Leader Approval ikut nama form asli.
- Halaman Produksi lain (Leader Approval, Shift Schedule, Nomor Dok. Produksi, Produktivitas & Efisiensi, Actual vs Target) satu contoh per tipe dan dipakai bersama SBY dan PSN.

## Halaman "Buat ..." (isian dokumen) dan isian pemeriksaan QAQC

- Dokumen yang di aplikasi asli punya halaman Create sendiri dibuat sebagai halaman penuh, bukan dialog: Berita Acara Pemusnahan (bapem-baru), FPEB (fpeb-baru), PRF (prf-baru), RAB (rab-baru), Form Budgeting (budget-baru), FPP (fpp-baru), Disposisi QAQC (disposisi-baru), dan Analisa Organoleptik (organoleptik-baru), Target Produksi PPIC (ppictarget-baru), Ajukan Retur Sales (retur-baru), Form Complain Sales (complain-baru), dan Daftarkan Tamu (guest-baru). FPP dan Disposisi tidak punya daftar barang, jadi hanya kartu Informasi. Satu komponen, pages/FormBaru.vue, dengan konfigurasi di pages/modul/formbaru.js (ditulis di berkas data masing-masing).
- Urutannya: kartu Informasi dokumen, kartu daftar barang (tiap barang satu kotak berlabel dengan tombol Hapus, tombol Tambah, dan total bila ada), lalu Batal dan Simpan sebagai draft. Barang tidak dibuat tabel agar tidak ada geseran samping di HP.
- Tombol "Buat ..." di halaman daftar menjadi tautan ke halaman ini (`create.page` pada konfigurasi ModulPage). Isian kecil tanpa halaman sendiri (tambah barang stok, tambah komponen OPEX, data Vendor) tetap dialog. Aksi di dialog detail juga bisa berupa tautan (`page` pada aksi), dipakai Isi form baru di Checklist Operasional.
- Halaman bisa disusun dari beberapa kartu (`sections` pada konfigurasi, dengan `{ items: true }` sebagai letak daftar barang). Jenis isian tambahan: pilihan kartu (`choice`, dipakai Jenis penanganan retur, Prioritas complain, dan Jumlah tamu), berkas lampiran contoh (`file`, hanya menampilkan nama berkas, tidak diunggah), jam (`time`), batas jumlah kotak (`items.max`, tamu individu hanya satu), dan satu pengajuan dengan banyak barang (retur). Galat dihitung ulang saat isian diperbaiki.
- Validasi memakai ringkasan galat yang bisa diklik, menuju kolom yang salah, termasuk kolom di baris barang. Hasil simpan masuk ke daftar di memori.
- Isi checklist GA: tombol Isi checklist baru di Digital Checklist membuka pages/GaChecklistForm.vue (#/halaman/dc-baru), lembar ck-* yang sama dengan form QAQC. Kategori, plant, dan lokasi dipilih lebih dulu, lalu butir pengecekan muncul sesuai kategori (Kendaraan menambah jenis mobil dan level BBM). Butir NOT OK wajib diberi keterangan. Butir di lab adalah contoh. Satu pengiriman menjadi satu baris di daftar.
- Form tambah dengan banyak isian bisa bertab (`create.tabs` pada konfigurasi ModulPage: tab berisi bagian berjudul, bagian berisi isian). Dipakai Tambah user baru di Manajemen User, yang mengikuti modal asli di HRGA/UserManagement/Index.vue: Data utama, Data pribadi, Pajak BPJS dan bank, Keluarga, serta Role dan akses (daftar role berkelompok, cakupan divisi yang dikelola, dan Jadikan Admin HRGA). Galat dihitung per tab dan tab yang bermasalah diberi angka. Katalog role di lab adalah contoh, aslinya dari server. Kelola user (Manajemen User) juga mengikuti aplikasi asli: dialog detail punya tab Data user (chip role dan akses, lalu bagian Data utama, Data pribadi, Pajak BPJS dan bank, Data keluarga, kolom kosong tampil tanda strip) dan Aset dibawa (tabel aset yang dipegang, atau keterangan bila tidak ada). Footer berisi Tutup, Hapus, Nonaktifkan atau Aktifkan (dengan konfirmasi), dan Edit user. Edit user membuka dialog bertab yang sama dengan Tambah, terisi data user, dengan password boleh dikosongkan (`edit` pada konfigurasi ModulPage; detail bisa bertab lewat `detail.tabs` dan `tab` pada bagian, serta bagian jenis `chips`). Freeze akun di aplikasi asli hanya muncul untuk satu akun admin tertentu, jadi tidak dibuat di lab. Isian dirender komponen ModulField.vue (teks, email, password, tanggal, pilihan, kotak centang berkelompok, dan satu kotak centang).
- Yang di aplikasi asli juga berupa dialog dan karena itu tetap dialog di lab: Buat aset (Digital Recording Asset), Tambah user, Tambah course LMS, dan Kirim pengumuman (form tertanam di halaman Digital Sosialisasi).
- Isian pemeriksaan QAQC: Checklist Operasional (qchk) memuat 19 form pemeriksaan. Aksi Isi form baru membuka pages/QaqcForm.vue (#/halaman/qaqc-isi/<nomor>), satu bentuk untuk semua form: kepala form (tanggal, shift, petugas QC, supplier atau batch), tabel parameter dengan standar dan tombol Sesuai atau Tidak sesuai (catatan wajib bila tidak sesuai), catatan, dan kotak tanda tangan Dibuat, Admin QAQC, Head Dept QAQC. Lembarnya memakai gaya `ck-*` yang sama dengan Checksheet Produksi. Parameter diambil dari daftar contoh `PARAM` di pages/modul/qaqc.js menurut jenis form (incoming, analisa WIP, delivery check, kadar air, oven), form lain memakai pemeriksaan umum. Kirim menambah satu baris ke Approvals Surabaya atau Pasuruan (menunggu Admin QAQC) dengan hasil per parameter yang sama seperti yang diisi.

## Detail sebagai halaman atau dialog

Tiap detail mengikuti aplikasi asli: bila di aplikasi asli baris daftar berpindah ke halaman (route `show`), konfigurasi memakai `detail.page: true` dan detailnya tampil sebagai halaman di `#/halaman/<menu>/<id>` (tombol Kembali peramban berfungsi). Bila di aplikasi asli berupa modal, detailnya tetap dialog. Isinya sama untuk keduanya (`ModulDetail.vue`): bagian, tab, tabel, tahapan, daftar, dan aksi. Item daftar boleh punya tombol sendiri (`action`), misalnya Unduh PDF.

Hasil pemeriksaan HR dan GA (2026-12-15):

| Halaman | Aplikasi asli | Lab |
|---|---|---|
| Approval dokumen ketenagakerjaan (Leader, SPV QC, SPV, Top, HRGA) | modal | dialog |
| Rekap Pengunduran Diri | halaman `resignation.show` | halaman |
| Tanda Tangan Serah Terima (BAT) | halaman `resignation.bat-sign` | halaman |
| LMS (course) | halaman `lms.course.show` | halaman, tab Materi dan Test |
| Digital Recording Asset | halaman `digital-recording-asset.show` | halaman |
| Pending Approvals GA | halaman `digital-checklist.detail` | halaman |
| Nomor Dokumen HRGA, Manajemen User, Tambah course, Buat aset | modal | dialog |

Hasil pemeriksaan FPEB dan Purchase (2026-12-15):

| Halaman | Aplikasi asli | Lab |
|---|---|---|
| FPEB Saya | halaman `fpeb.show` | halaman |
| Approval FPEB Finance, Warehouse, Procurement | modal | dialog |
| Tambah barang di Stok Gudang | modal | dialog |
| PRF Saya | halaman `prf.show` | halaman |
| Approval PRF (Kepala Divisi, OM, GM, Top Management) | modal | dialog |

Approval Warehouse menanyakan jumlah disetujui per barang (`items` pada aksi keputusan), seperti modal aslinya.

Hasil pemeriksaan Finance dan Sales (2026-12-15):

| Halaman | Aplikasi asli | Lab |
|---|---|---|
| FPP saya, Approval Kadiv, Management, Top Management, Finance AP | halaman `fpp.show` | halaman |
| Form Budgeting Saya | halaman `budget.show` | halaman |
| Monitoring Budget | modal pemakaian, tautan ke `budget.show` | dialog dengan tombol "Buka form budget" |
| RAB PROJECT dan Approval RAB | modal | dialog |
| Retur Saya, Retur Masuk, Retur QC, Produksi, Finance | halaman `retur.show` | halaman |
| Form Complain dan Manajemen Complain QAQC | halaman `complain.show` | halaman |

Status mengikuti label aplikasi asli: Budget (Menunggu Persetujuan Kepala Divisi, Menunggu Approval GM, Approved, Revisi), Retur (Diajukan, Barang Tiba, Diproses QC, Sedang Diproses Produksi, Selesai Produksi, Selesai, QC Tidak Lulus), Complain (Submitted, Waiting ACC, Approved, Meeting Scheduled, Meeting Completed, CAPA Submitted, CAPA Accepted, Completed, Revisi, Overdue). Prioritas complain Low, Medium, High, Critical.

Hasil pemeriksaan QAQC, Document Control, Warehouse, Other, KPI, dan Produksi (2026-12-15):

| Halaman | Aplikasi asli | Lab |
|---|---|---|
| Disposisi QAQC (daftar) | halaman `qaqc.disposisi.show` | halaman, bagian Deskripsi barang, Kejadian, Disposisi, Persetujuan |
| Organoleptik | halaman `organoleptic.show` | halaman |
| Approval Disposisi, Releasing, Approval QA tier 1 dan Division Head, Vendor, Master SKU | modal | dialog |
| Kelola Document Control | halaman lihat dan riwayat | halaman |
| BAP Pemusnahan (Warehouse) | halaman `destruction-report.show` | halaman |
| Approval Booking dan Booking Saya | halaman `booking.show` | halaman, bagian Informasi booking, Detail jadwal, Keperluan |
| Tamu, Daily Activity, Sosialisasi, Security | modal | dialog |
| Leader Approval, Produktivitas, Approval Produksi (SBY dan PSN) | halaman `production.leader.show`, `produktivitas.show`, halaman cek | halaman |
| Target Produksi PPIC dan Master SKU | modal | dialog |
| Laporan KPI | halaman per divisi (`DivisionDetail`) | halaman per karyawan (bentuk beda, perlu keputusan) |

Penyamaan isi halaman QAQC, Document Control, BAP, dan Produksi (2026-12-15):

| Halaman | Yang disamakan dengan aplikasi asli |
|---|---|
| Disposisi QAQC | Nomor `LSI/01/DISP/QAQC/bulan/tahun/urut`, nilai Disposisi RELEASE, REWORK, REJECT, EXCEPTIONAL RELEASE, kategori barang BB, BK, WIP, FG, status Draft, Menunggu Admin QC, Menunggu Head Dept QC, Approved (Final), Rejected, Perlu Revisi, kolom Dibuat, kepala formulir (No. Dokumen, Tgl Berlaku, Status Revisi, Halaman), bagian Deskripsi barang, Ringkasan kejadian, Disposisi, Pengesahan, tombol Export PDF, form dengan Tanggal Kejadian |
| Analisa Organoleptik | Skor 1 sampai 5 untuk Aroma, Warna, Rasa, Tekstur per panelis, skor akhir dan kesimpulan Release, Sampling Ulang, Reject, kolom # sampai Dibuat, status tes (Draft, Sedang Diisi, Selesai) terpisah dari status releasing, form buat hanya berisi tanggal dan daftar produk (maksimal 15), skor diisi panelis dari detail |
| Kelola Document Control | Status Aktif, Draft, Usang, Tidak Aktif, tanpa kartu statistik, Hak Akses berupa daftar departemen, halaman History Dokumen berisi versi dan perubahan antar versi, dialog Edit Dokumen, tombol Activity Log dan Tambah Dokumen |
| BAP Pemusnahan | Nomor `urut/BA/PT LSI/WHS/bulan romawi/tahun`, kartu Total Laporan, Draft, Pending Approval, Selesai, label tahap dan status asli, Informasi Berita Acara, tabel barang dengan kode, customer, value satuan, tombol Download PDF |
| Leader Approval | Kolom Shift terpisah, status Approved (Karu), Approved (Leader), Rejected, Perlu Revisi, detail Informasi Laporan, Status Approval, Tabel Downtime (ON, DONE, Total Waktu, Kategori, Keterangan) |
| Produktivitas dan Efisiensi | Nomor `PCF-tanggal-urut`, kolom No Dokumen sampai Status, tanpa kartu statistik, detail Informasi Produksi, Produktivitas, Tenaga Kerja dan Raw Material, Waste dan Reject, tombol Setujui, Tolak, Minta Revisi, Export PDF, dan tombol Tambah Data yang membuka halaman form sendiri |

Rincian waste (mixer, cetakan, sapuan, reject), jumlah batch, dan skor panelis adalah data contoh yang diturunkan, bukan dari aplikasi asli. Menu Timbangan Digital dan Accurate Online disembunyikan dari sidebar dan pencarian menu sampai halamannya ada.

Penyamaan grup PPIC (2026-12-15):

| Halaman | Yang disamakan dengan aplikasi asli |
|---|---|
| Target Produksi PPIC | Judul "Target Produksi PPIC", tanpa kartu statistik dan tanpa detail, filter Plant dan "Cari SKU / Produk", kolom SKU / Produk (nama, lalu kode dan kategori di bawahnya), Plant, Stage, Batch Size, Cap 5J, 8J, 12J, Total Cap 5J, 8J, 12J, Man Power, tombol Hapus per baris dengan konfirmasi. Stage hanya All, Cetak, Packing |
| Tambah / Edit Target | Judul dan tombol "Tambah / Edit Target", Filter Plant yang mempersempit pilihan SKU, pilihan SKU berbentuk "Nama (kode)", sepuluh isian per baris dengan Total Cap diisi sendiri (bukan dihitung), simpan bersifat upsert: SKU dan stage yang sudah ada diperbarui, sisanya ditambahkan |
| Master SKU Produk | Tanpa kartu statistik dan tanpa detail, filter hanya Plant, tombol Edit (dialog) dan Hapus (konfirmasi) per baris, dialog "Tambah SKU / Produk" dan "Edit SKU / Produk" dengan Kode Produk, Nama Produk, Kategori, Plant, Aktif. Kategori Cassava Flour, Cookies, Noodle, Pasta, Premix |
| Actual vs Target | Judul "Dashboard Produksi: Actual vs Target", deskripsi, nama filter, dan kategori SKU mengikuti aslinya. Bagian dan kolom sudah sama sejak putaran sebelumnya |

Dua pola baru di `ModulPage.vue` untuk halaman yang di aslinya tidak punya detail: `rowActions` (daftar tombol langsung di baris, bisa `{ edit: true }` untuk membuka dialog ubah atau aksi dengan dialog konfirmasi) dan `dense: true` (sel lebih rapat dan judul kolom boleh turun baris, dipakai tabel 12 kolom supaya kolom Aksi tidak tergeser keluar layar).

Penyamaan sisa HR (2026-12-15):

| Halaman | Yang disamakan dengan aplikasi asli |
|---|---|
| Laporan KPI & Master Komponen | Halaman tiga tab `KpiHrga.vue` mengikuti `Kpi/HrgaKpi.vue`. Tab Laporan KPI Divisi: kartu Total Karyawan dan Total KPI, kartu per divisi (jumlah staff, KPI, rata-rata dan grade) yang membuka halaman KPI Leader per divisi (`#/halaman/kpimaster/<divisi>`: filter Cari Karyawan, Periode, Status, daftar karyawan dengan KPI dan rincian komponen). Tab Master Komponen KPI: kotak panduan, catatan Total Bobot Aktif, tabel Nama Komponen, Bobot, Target, Dinilai Oleh, Status, Edit, Hapus; form tambah dan ubah ada di halaman sendiri (`kpimaster-baru`, `kpimaster-edit/<id>`, mengikuti `Kpi/ComponentMaster.vue`: Nama, Deskripsi, Bobot, Target, Satuan Target, Tipe Kalkulasi, Dinilai Oleh, Batasi Target Divisi, Aktif). Tab Semua Penilaian: filter Cari Karyawan, Divisi, Periode, tabel No, Penilai, Karyawan, Divisi, Periode, Leader, Rekan, Total, Grade, Aksi (Lihat membuka detail laporan, Hapus menyembunyikan baris dan muncul tombol Tampilkan tersembunyi), pagination |
| Semester LMS | Halaman sendiri `SemesterLms.vue` mengikuti `Admin/Lms/Semesters.vue`: pilihan tahun, Tambah Tahun (dialog), kartu per semester dengan status Dibuka, Menunggu Penutupan, Ditutup, KKM, tombol status, Atur User (dialog), tabel User, Aktivasi, Status Akhir, 3 Nilai Terbaru, Aksi, serta halaman Riwayat Pengerjaan di `#/halaman/semester/<semester>/<user>` |

Di `FormBaru.vue` ditambah tipe isian `multi` dan `check` (lewat `ModulField`) dan isian bersyarat `show: (v) => ...`. Di `ModulPage.vue` ditambah `headNote` (satu baris catatan di atas daftar) dan `sub` yang boleh berupa larik. Menu "Laporan KPI" (`Kpi/TopManagement.vue`, lalu `DivisionDetail.vue`) masih memakai halaman lama per karyawan di lab. Skor Leader dan Rekan, nama penilai, dan jabatan di halaman tiga tab adalah data contoh turunan.

## Kelola Materi LMS

Daftar course (`lmsadmin`) memakai `rowLinks` pada baris: Kelola materi, Kelola soal, Hasil test, Kelola akses, dan Edit atau hapus. Keempat sub-halaman (`lmsmateri`, `lmssoal`, `lmshasil`, `lmsakses`, file `src/pages/modul/lmsadmin.js`) dibuka di `#/halaman/<sub>/<id course>`, tidak ada di sidebar, dan punya tombol kembali (`back`, `backLabel`). Isinya data contoh yang dibangkitkan dari id course. Tingkat kemiripan ringan: kolom, filter, dan tombol utama.

## Cari menu (Ctrl K)

Kata kunci dicocokkan ke nama grup digabung nama menu. "finance" menampilkan seluruh menu grup Finance, "finance rab" menyempit ke RAB. Grup yang namanya cocok tampil di urutan pertama, sebelum menu grup lain yang judulnya memuat kata itu.

## Halaman edit dokumen

`FormBaru.vue` juga melayani `#/halaman/<menu>-edit/<id>` (fpp-edit, budget-edit, rab-edit). Konfigurasinya memakai isian yang sama dengan halaman "Buat ...", ditambah blok `edit` (`load`, `save`, `toast`, `detailPage`). Tombol Edit muncul di detail hanya pada status yang boleh diubah: FPP draft atau revisi, Budget draft atau revisi, RAB draft. Dokumen yang tidak ada menampilkan "Dokumen tidak ditemukan". Edit complain tetap dialog, seperti modal "Edit Form Complain" di aplikasi asli.

### Penyamaan Approval Division Head dan TWR (2026-12-15)

Menu "Approval Division Head" di aplikasi asli adalah `DivisionHeadApproval/Index.vue` dan `Detail.vue` (persetujuan laporan Digital Checklist oleh Head Dept), bukan persetujuan PRF dan RAB. Lab sebelumnya memakai halaman PRF dan RAB (`DivisionHead.vue`), sekarang diganti `src/pages/ApprovalDh.vue`. File lama (`DivisionHead.vue`) dan data contohnya (`divhead.js`) sudah dihapus karena tidak dipakai.

| Halaman | Aplikasi asli | Di lab |
|---|---|---|
| Approval Division Head | Kartu Ringkasan Aksi Approval Anda, filter (Kategori, Tanggal Mulai, Tanggal Berakhir), tiga tab (Laporan Pending, Summary Not OK, Riwayat Laporan) | `ApprovalDh.vue`, tab dan kartu sama. Pending dikelompokkan per tanggal (chip Shift 1 sampai 3, Total form, Select All Approve), dibagi per 3 tanggal |
| Aksi laporan | Lihat Detail membuka halaman, Approve dan Reject berupa dialog catatan (Reject wajib minimal 10 karakter) | Sama. Detail di `#/halaman/appdh/<id>`, laporan kedaluwarsa hanya bisa Lihat Detail |
| Technical Work Request | Satu halaman: tombol Buat TWR membuka form di atas, di bawahnya Riwayat TWR Saya, detail berupa dialog | `TwrIndex.vue` tanpa tab. Kategori mengikuti tujuan (HRGA: Building dan Fasilitas, PROTECH: Mesin / Alat), area mengikuti plant, opsi plant, area, dan jenis kerusakan memakai daftar asli |
| Admin TWR | Tab Menunggu Tindakan dan Sudah Diproses, tombol TWR GA dan TWR PROTECH, filter Status, kolom per tab | `TwrAdmin.vue` disamakan, termasuk kolom dan label dialog detail |

Belum sama: tombol Revisi di baris Approval Division Head hanya muncul pada laporan NOT OK dan membuka halaman detail (perilaku aslinya tidak diperiksa), Buka Kunci Massal dan penanda Kadaluarsa di Admin TWR, serta halaman Tugas Saya (`MyTasks.vue`) yang belum dibandingkan.

### Penyamaan sisa HR: Laporan KPI dan Penugasan Rekan (2026-12-15)

| Halaman | Aplikasi asli | Di lab |
|---|---|---|
| Laporan KPI | `Kpi/TopManagement.vue`: judul "Laporan KPI (Top Management)", dua kartu (Total Karyawan, Total KPI), "Data KPI Per Divisi", kartu divisi membuka `DivisionDetail` | `KpiTop.vue` memakai `KpiHrga.vue` dengan `top` (tanpa tab), kartu membuka `#/halaman/kpilap/<divisi>`. Halaman laporan per karyawan yang lama dipindah ke id `kpidetail` (tidak ada di sidebar), dipakai tombol Lihat di tab Semua Penilaian |
| Penugasan Penilaian Rekan | `Kpi/PeerAssignments.vue`: filter Periode, Komponen, Penilai, Dinilai; kolom Penilai, Dinilai, Komponen, Periode, Status Penilaian, Aktif, Aksi; aksi Nonaktifkan atau Aktifkan dan Hapus; form "Tambah Penugasan (Bulk)" | `#/halaman/peer` (menu `peer`, dibuka dari tombol Penugasan Rekan di tab Master Komponen KPI) dan form `peer-baru`. Tiap pasangan penilai dan dinilai menjadi satu penugasan, pasangan yang sudah ada dan penilai yang sama dengan yang dinilai dilewati |
| KPI Saya | `Kpi/Index.vue`: tab KPI Saya, KPI Rekan, KPI Bawahan | Sudah memakai susunan yang sama dari putaran sebelumnya. Kolom dan isian tidak dibandingkan ulang |

### Penyamaan Tugas Saya TWR (2026-12-15)

Aplikasi asli (`FacilityDamageReport/MyTasks.vue`, judul "Technical Work Request Tasks Saya") bukan tabel: tiga tab (Belum Dikerjakan, Sedang Diproses, Selesai) berisi kartu tugas, dan formulirnya tampil langsung di kartu, bukan dialog. Lab sebelumnya memakai tabel dengan dialog detail, sekarang diganti `src/pages/TwrTugas.vue` untuk menu `tugas` (GA) dan `ptugas` (PROTECH). Kartu memuat pelapor, tanggal, lokasi, kategori dan jenis, Keterangan Kerusakan, Jenis Pengerjaan, dan Rencana Pengerjaan (Plan) berurutan. Belum Dikerjakan: Mulai Mengerjakan Tugas (rencana atau alasan). Sedang Diproses: tiap plan diselesaikan berurutan lewat Laporan Penyelesaian Tugas, plan "Close by user" menunggu konfirmasi pelapor. Konfigurasi lama `tugas` di `modul/ga.js` tidak dipakai lagi.

### Penyamaan Approval Booking dan Production Approvals (2026-12-15)

| Halaman | Aplikasi asli | Di lab |
|---|---|---|
| Approval Booking | `Booking/Approvals.vue`: tanpa kartu statistik dan tanpa pencarian, satu pilihan Status (Menunggu sebagai awal, Disetujui, Ditolak, Semua), daftar baris berisi fasilitas, status, "nomor · nama (email)", "divisi · waktu dibuat", dengan ikon Detail, Setujui, Tolak. Tolak membuka dialog "Alasan Penolakan" | `appbook` disamakan lewat filter Status berawal Menunggu (`def` pada filter), kolom Fasilitas, Divisi, Status, dan tombol Setujui dan Tolak di baris. Nama fasilitas membuka halaman detail. Sejak 2026-12-16 daftarnya berbentuk kartu seperti aslinya (`cards` pada konfigurasi, dirender `ModulPage.vue`): ikon fasilitas (Mobil, Ruang Rapat Kecil, Ruang Meeting memakai ikon garis, bukan emoji seperti di aslinya), nama sebagai tautan ke detail, badge status, dua baris keterangan, lalu tombol ikon Detail, Setujui, Tolak (tinggi 44 px, berjudul dan berlabel untuk pembaca layar). Di layar sempit tombol turun ke bawah kartu dengan label teks. Dialog konfirmasi berjudul "Setujui booking ini?" |
| Production Approvals | `Production/ProductionApprovals.vue`: judul "Production Approvals", empat ringkasan (Pending Approval, Approved, Rejected, Revisi), tab Pending Approval, Revisi Report, Revisi Operator, Approve, Riwayat Laporan, kolom Tanggal (hari), Shift, Diinput Oleh (jabatan), Form Type, Submitted (jam) | `sbyapp` dan `psnapp` memakai ringkasan, tab (kecuali Revisi Operator), dan kolom yang sama |

Belum sama: pilihan Rows per halaman dan Approve per bulan di Production Approvals.

**Perapian Semester dan ERP Dashboard (2026-12-16).** Di Semester, tombol aksi tiap user berlebar tetap (Riwayat 96 px, Aktifkan atau Nonaktifkan 140 px) supaya kolom Aksi rapi. Tombol Nonaktifkan diberi ikon PowerOff dan warna merah, tombol Aktifkan diberi ikon Power dan warna hijau, jadi keduanya tidak tertukar dan tidak mengandalkan warna saja (kontras 6,6 sampai 10,3:1 di empat tema). Di ERP Dashboard, empat domain kini berwarna: Operations hijau (warna OK), Commerce oren (warna Menunggu), Finance & Assets biru dan People & Projects ungu (warna grafik 1 dan 4, di tema Custom grafik 1 dan 5 lewat `--eh-c3` dan `--eh-c4`). Ikon kategori di atas tint 14% warna itu, kontras ikon 4,05 sampai 9,08:1.

**Tabel Checklist Perbaikan di Dashboard Utama (2026-12-16).** `DashMtcTugas.vue` (acuan: blok MTC Pending Tasks di Pages/Dashboard.vue dan DashboardController::getMtcPendingTasks): judul "Checklist Perbaikan" dengan badge "N Tasks", kolom Status & Kategori (OVERDUE atau NEW TASK dengan nama kategori), Komponen, Kriteria, Alasan / Catatan, Tenggat, dan Aksi (Finish), diurutkan menurut tenggat, lima baris per halaman. Finish membuka dialog "Selesaikan Tugas" dengan Catatan Penyelesaian (opsional), lalu tugas hilang dari tabel. Blok disembunyikan bila tidak ada tugas. Label asli (OVERDUE, NEW TASK, Finish, N Tasks) dipertahankan, teks pager diindonesiakan. Kategori, komponen, dan alasan adalah data contoh.

**Ringkasan OB dan MTC di Dashboard Utama (2026-12-16).** `DashObMtc.vue` menambah blok "Status Target OB Surabaya / OB Pasuruan / MTC" (acuan: blok OB/MTC Manager Summary di Pages/Dashboard.vue dan DashboardController::getObManagerSummary): judul dengan periode, total laporan terkirim dari total target, badge Semua Tercapai atau Belum Semua Tercapai, lalu kartu per petugas (inisial, nama, email, jumlah kirim dari target, badge Tercapai, Kurang N, Belum Mulai, atau Belum diatur, dan bilah capaian). Target periode = target harian x jumlah hari periode. Pilihan lokasi hanya ada di lab, karena aslinya satu pengguna hanya melihat satu lokasi sesuai perannya. Peringatan target OB per pengguna, tabel Checklist Perbaikan MTC, dan NOT OK MTC belum dibuat.

**Sisa Production Approvals (2026-12-16).** Tab Revisi Operator ditambahkan (status `oprev`: laporan yang sudah direvisi operator dan menunggu approval, kolom Tanggal, Shift, Operator, Form, Catatan Revisi, Submitted, dan hanya Approve atau Reject). Tab Pending Approval kini punya Approve massal (kotak centang per baris, bilah "N checksheet dipilih", form bulanan dikecualikan seperti aslinya), filter Form Type berupa chip dengan hitungan (`filters[].chips` di ModulPage, menggantikan dropdown), dan panel "Informasi Batas Waktu Approval" dengan empat aturan yang teksnya disalin dari `ProductionSummaryService::getApprovalRules` (`rules` di ModulPage). Kalimat "data contoh" yang tampil dobel di deskripsi halaman dihapus.

### Penyamaan Retur Masuk Gudang (2026-12-15)

Acuan: `Sales/Retur/WarehouseIndex.vue` dan `ReturController` (daftar Perlu Diproses berisi semua retur yang belum berstatus selesai, Riwayat Selesai berisi yang selesai).

| Bagian | Aplikasi asli | Di lab |
|---|---|---|
| Kartu | Total, Diajukan, Diterima, Diproses, Selesai | sama, dihitung dari data retur yang sama dengan halaman Retur Saya |
| Tab | Perlu Diproses (jumlah), Riwayat Selesai (jumlah) | sama |
| Filter | pencarian "Cari nama sales, produk, nomor DO, customer..." dan pilihan Semua Sales, Sales ECM, Sales CNC, Sales MT | sama |
| Kolom | kotak centang, Retur (nomor, "sales · tipe"), Produk (nama, DO, Customer), Qty, Jenis, Status, Aksi berupa tautan ke detail retur | sama, tombol Lihat membuka detail di `#/halaman/retur/<id>` |
| Pilih banyak | retur yang belum masuk berita acara bisa dicentang, muncul "N retur dipilih" dengan Batal dan Buat Berita Acara, catatan minimal 10 karakter | sama lewat `bulk` di ModulPage. Retur yang sudah dibuatkan berita acara menampilkan "di BA", dan satu draft muncul di Berita Acara Pemusnahan |

Retur Masuk tidak lagi punya halaman detail sendiri dengan tombol Terima barang, karena di aplikasi asli tombol itu ada di halaman detail retur.

### Detail Retur dengan form tahap (2026-12-15)

Acuan: `Sales/Retur/Show.vue`. Detail retur kini komponen sendiri (`src/pages/ReturShow.vue`), dipakai oleh Retur Saya, Retur Masuk, Retur QC, Retur Produksi, dan Retur Finance. ModulPage memilihnya lewat `detail.view: "retur"`.

| Bagian | Aplikasi asli | Di lab |
|---|---|---|
| Kepala | Kembali, tombol retur sebelumnya dan berikutnya, tahapan 7 langkah (Diajukan, Barang Tiba, Disetujui, QC, Hasil QC, Produksi, Selesai) | sama |
| Kartu tindakan | satu kartu inline sesuai status, tampil bagi peran yang berhak | satu kartu inline sesuai status, tampil untuk semua (lab tidak punya peran) |
| Tahap gudang | Terima Barang di Gudang (tanggal kedatangan, qty diterima per barang, catatan), Konfirmasi Sales bila qty berbeda, Kirim ke QC | sama |
| Tahap QC | Hasil Pemeriksaan QC: disposisi Release, Reject, Repack, Recoding, target produksi Surabaya atau Pasuruan, catatan | sama. Reject membuka kartu Berita Acara Penolakan |
| Jalur Finance | Proses Pengembalian Dana (jumlah refund, catatan), lalu rilis barang | sama |
| Jalur Produksi | Terima Barang untuk Diproses, Update Progress Produksi, Pengecekan Akhir QA/QC (Release atau Proses Ulang), Tindakan Produk Minus, Ambil Barang dari Produksi | sama |
| Kartu informasi | Informasi retur, Penerimaan Gudang, Hasil QC, Finance, Produksi, Final QC, dan seterusnya, bertambah sesuai tahap | sama |

Sengaja berbeda: judul dan teks tombol Rilis Barang, label "Catatan Konfirmasi Sales", dan pilihan status pengerjaan produksi adalah tebakan dari kode asli yang teksnya dinamis. Retur yang baru dibuat dari form Ajukan retur tetap bisa masuk ke tahap Terima Barang.

Status Retur Saya ikut berubah: Qty Tidak Sesuai, Disetujui Gudang, "QC Lulus - Perlu Tindakan Finance", dan Diproses Finance kini muncul sesuai tahap.

## Detail Complain: Meeting dan CAPA (putaran 13)

Acuan: `Complain/Show.vue`. Detail complain kini komponen sendiri (`src/pages/ComplainShow.vue`), dipakai oleh Form Complain, Manajemen Complain (QAQC), dan Dashboard Complain.

| Bagian | Isi |
|---|---|
| Tahapan | 7 langkah: Submitted, ACC, Validated, Meeting, Hasil Meeting, CAPA, Completed |
| Tombol aksi (rata kanan) | Edit Form Complain (Submitted, Waiting ACC, Revisi), Teruskan ke ACC, ACC Complain, Minta Revisi, Validasi & Generate No, Jadwalkan Meeting, Input Hasil Meeting, Submit CAPA, Terima CAPA, Tolak CAPA |
| Dialog (semua modal seperti aplikasi asli) | Jadwalkan Meeting (tanggal dan waktu, lokasi, judul, agenda, pemilih peserta dengan pencarian, pilih lalu Tambah, chip, daftar kotak centang 10 per halaman), Hasil Meeting, Submit dan Edit CAPA (item berulang: problem, root cause, corrective, preventive, PIC), Tolak CAPA, Minta Revisi, Edit form |
| Kartu | Hitung mundur CAPA (merah bila terlambat), Meeting (jadwal, lokasi, judul, agenda, peserta, hasil dan pencatat), CAPA Items (Pending atau Selesai, kolom penyelesaian PIC per item), kotak CAPA Ditolak, Riwayat urut waktu |

Sengaja berbeda: Validated ditambahkan sebagai status. CAPA yang ditolak mengembalikan status ke Meeting Completed dan tombolnya menjadi Submit Ulang CAPA. Tenggat CAPA diatur 14 hari sejak CAPA dikirim (aturan asli tidak diperiksa). Kolom wajib di dialog CAPA (preventive opsional) adalah dugaan. Berkas bukti hanya dicatat namanya. Riwayat per item CAPA dan unggah berkas sungguhan belum ada.

## Contoh halaman tes LMS

`#/halaman/lmstest/<course>` (`src/pages/LmsTest.vue`). Peserta membukanya dari tombol "Mulai Test Sekarang" atau "Ulangi Test" di detail course (tab Test / Ujian, setelah materi ditandai sudah dibaca). Nilai dan status Lulus atau Tidak lulus ikut tercatat di course itu dan tampil di menu LMS. Admin membukanya dari "Lihat contoh halaman tes" di Kelola Soal (`/admin` di akhir alamat), dan pratinjau itu tidak mengubah nilai peserta. Acuan: `Lms/TestConfirmation.vue` dan `Lms/TakeTest.vue`. Tiga tahap: persiapan (doa, informasi test, perhatian, persetujuan, Mulai Test aktif setelah dicentang), pengerjaan (bilah status, navigasi soal, pilihan A sampai D, dialog soal belum lengkap, dialog konfirmasi submit), dan hasil (nilai, lulus bila minimal KKM 70). Delapan soal K3 adalah data contoh. Dialog nama operator versi asli, layar hasil, dan beberapa label adalah tambahan atau tebakan.

## Stok Gudang FPEB (putaran 14)

Disamakan dengan `FPEB/StockManagement.vue` dan `StockLogs.vue` di aplikasi asli (menu "Stok Gudang").

| Bagian | Aplikasi asli | Di lab |
|---|---|---|
| Kartu statistik | Total Item, Stok Rendah, Stok Habis | Sama. Stok Rendah tidak menghitung barang yang habis. |
| Filter | Cari nama atau kode, Kategori | Sama. Tombol Cari dan Reset diganti penyaring langsung dan Setel ulang. |
| Kolom | Kode, Nama Barang (dengan deskripsi), Kategori, Stok, Min. Stok, Satuan, Lokasi, Status, Aksi | Sama. Status: Tersedia, Stok Rendah, Habis. |
| Tombol baris | Riwayat (halaman), Sesuaikan Stok (modal), Edit (modal) | Sama. Riwayat membuka `#/halaman/stok/<id>`. |
| Sesuaikan Stok | Jenis (Tambah, Kurangi, Koreksi), Jumlah atau Stok Baru, Keterangan wajib | Sama. Pemilih jenis memakai `act.choice` di ModulPage. |
| Tambah dan Edit Barang | Kode dibuat otomatis saat tambah, bisa diubah saat edit | Saat tambah, kode dibuat otomatis lewat catatan di bawah Kategori. Saat edit, kode bisa diubah. |
| Riwayat Stok | Tanggal, Jenis, Sebelum, Perubahan, Sesudah, Referensi, Keterangan, Oleh | Sama. Persetujuan Procurement di FPEB menambah satu baris Keluar dengan nomor FPEB sebagai referensi. |
| Log Stok | Tombol di kepala halaman | Halaman gabungan `#/halaman/stoklog`. Di aplikasi asli rute `fpeb.stock-logs` tidak terdaftar, jadi isi halaman ini adalah tafsiran lab. |

Tabel `dense` kini menjaga tombol baris tetap satu baris (`.mp-dense .mp-rowact`).

## Menu tanpa grup dan PROTECH (putaran 15)

| Menu | Aplikasi asli | Di lab |
|---|---|---|
| PROTECH: Technical Work Request, Tugas Saya, Admin TWR | Tiga rute yang sama dengan TWR di grup GA (`twr.index`, `twr.my-tasks`, `twr.admin`) | Sudah sama sejak putaran TWR. Menu PROTECH membuka halaman yang sama dengan tujuan PROTECH. Tidak ada yang diubah. |
| ERP Dashboard | `Erp/Index.vue`: daftar 8 modul ERP dalam 4 kategori, bukan dashboard penjualan | `ErpHub.vue` di `#/halaman/erp`. Dashboard Sales dipindah ke `#/halaman/erpsales`, dibuka dari kartu Sales. Kartu Procurement membuka `ErpProcurement.vue` (`erpsc`, 2026-12-17): filter dan pencarian, enam kartu ringkasan, aging hutang dengan jatuh tempo 7 hari, pipeline PO (kartu status bisa diklik sebagai filter), top vendor, pembayaran per bulan dan metode, kedatangan barang, dan kesehatan sinkronisasi, semua dari `Erp/SupplyChain/Procurement.vue`. Pencarian, vendor, dan status menyaring tabel dan daftar. Rentang tanggal hanya mengubah label karena angka ringkasan tetap. Kartu modul yang direncanakan membuka dialog "Modul belum tersedia"; khusus Manufacturing dialog itu punya tautan lab ke `ErpManufacturing.vue` (`erpmfg`), prototype dari `Erp/Module.vue` dengan angka dari generator dummy aslinya (di aplikasi asli halaman itu hanya bisa dibuka lewat alamat langsung). |
| Dokumen Perusahaan | `CompanyDocuments/Index.vue` dan `View.vue`: folder kategori, daftar per kategori, halaman baca dengan watermark. Unduh hanya untuk FORMULIR | `DokPer.vue`. Tombol Unduh aktif hanya untuk kategori Formulir. Halaman baca `#/halaman/dokper/<id>` berisi pratinjau tanpa berkas PDF. |
| Dashboard | `Dashboard.vue` (12 ribu baris, bergantung peran). Empat tab: Dashboard Utama, Dashboard QAQC, Laporan Bulanan, Dashboard Produksi | Empat tab, sama dengan aslinya. Dashboard QAQC (`DashQaqc.vue`, judul isi "Dashboard Analisa QAQC") punya sub-tab Summary Reject dan Summary Waste, mengikuti filter Wilayah kerja dan Periode analisa. Laporan Bulanan (`DashBulanan.vue`) memuat 13 blok rekap modul. Putaran 17: Dashboard Utama dan Dashboard Produksi dibandingkan dengan aslinya. Banner undangan: Lihat membuka halaman Digital Sosialisasi (bukan dialog), tiap undangan punya tombol Tutup, dan muncul "Lihat semua (N)" bila lebih dari 3. Blok Leader HRGA: judul "Dashboard Leader HRGA Summary NOT OK", badge "Semua OK" bila kosong, daftar temuan per kategori berisi komponen, pengecek, tanggal, tim, dan keterangan penugasan (tanpa tombol Tugaskan, karena di aslinya hanya tampilan). Dashboard Produksi: tiga kartu memilih bagian yang tampil. Downtime (`DashDowntime.vue`) punya filter Kategori, Form, pencarian, donat, rincian per kategori dan form, serta detail per tanggal dengan Export Excel. Reject dan Waste memakai `DashQaqc.vue` dengan prop `only`, kini dengan filter seperti aslinya. |

## Digital Checklist: menu dulu, baru form (2026-12-16)

Acuan: `DigitalChecklist/Index.vue` dan `Form.vue` di aplikasi asli. Sebelumnya tombol "Isi checklist baru" langsung membuka satu form dengan dropdown kategori. Di aplikasi asli orang memilih dulu, baru masuk form.

| Langkah | Halaman lab | Isi |
|---|---|---|
| 1. Folder | `DcMenu.vue` di `#/halaman/dc` | Kartu OB, MTC, Driver, Security dengan jumlah form atau periode. Security menuju halaman Personal Hygiene yang belum dibuat di lab, jadi kartunya nonaktif dan berlabel. |
| 2. Periode (khusus MTC) | `DcMenu.vue` | Harian (AC, Kendaraan), Mingguan (APAR, Filter Air, Bangunan, Exhaust), 2 Mingguan (AHU). Pilihan folder dan periode disimpan di dalam halaman, jadi Kembali naik satu tingkat. |
| 3. Kategori | `DcMenu.vue` | Kartu kategori berisi nama, deskripsi, dan jumlah butir. |
| 4. Form | `GaChecklistForm.vue` di `#/halaman/dc-baru/<kode>` | Kategori tetap dari alamat. Kepala form: tanggal, plant, lokasi (jenis mobil dan level BBM untuk Kendaraan). Butir dikelompokkan per bagian. |
| Riwayat | `#/halaman/dchist` | Daftar lama, dibuka dari tombol "Riwayat Checklist" di menu. Setelah kirim, pengguna mendarat di sini. |

- **Data butir:** `src/pages/modul/dcdata.js` dibuat dari `ChecklistTemplateSeeder.php` aplikasi asli: 11 kategori dan 91 butir. Daftar kategori contoh lama (6 kategori karangan) diganti ke kategori asli di data riwayat, blok Leader HRGA, dan Approval Division Head.
- **Aturan form asli yang ikut dipakai:** butir bulanan hanya muncul di minggu 4 (Tandon) atau minggu 2 (Filter Air), butir hari Sabtu hanya pada hari Sabtu, bagian Coffee Maker hanya untuk Pengecekan Ruangan di Surabaya SIER dan Meeting, butir bertipe angka dan tanggal berupa isian, dan butir NOT OK wajib diberi keterangan. Aturan dihitung dari tanggal yang dipilih.
- **Belum sama:** banner target OB di menu, halaman Personal Hygiene, riwayat berbentuk kartu dengan filter Plant, Lokasi, Kategori, Status, dan halaman detail per catatan (Riwayat Checklist masih tabel lama). Pilihan plant dan lokasi adalah contoh.

## Pintasan Ctrl B dan pembersihan kode (2026-12-16)

- **Ctrl B:** menciutkan atau membuka sidebar. Di layar lebar tombolnya berganti antara sidebar penuh dan hanya ikon. Di layar sempit (kontainer di bawah 760 px) pintasan yang sama membuka dan menutup panel menu. Bila dialog lain sedang terbuka, pintasan diabaikan supaya sidebar di belakangnya tidak berubah. Pintasan dipasang di `AppShell.vue`.
- **Tooltip:** tombol ciutkan dan tombol Buka menu di header menampilkan tooltip berisi nama aksi dan "Ctrl B" setelah ditahan sebentar, juga saat tombol difokus lewat papan ketik. Nama aksi mengikuti keadaan ("Ciutkan sidebar" atau "Buka sidebar"). Warna tooltip dibalik dari halaman (`.ds-tip` di `header.css`), jadi terbaca di keempat tema. Label tombol dan `aria-keyshortcuts` ikut diperbarui.
- **Dihapus karena tidak dipakai:** `src/pages/DivisionHead.vue` dan `src/pages/divhead.js`, konfigurasi Tugas Saya lama di `src/pages/modul/ga.js` (digantikan `TwrTugas.vue`), `scoreOf` di `kpi.js`, serta `LINI`, `PERIODE_OPTIONS`, `PERIODE_KALI`, dan `TWR_AWAL` di `sample.js`.


### Daftar kartu (2026-12-16)

`ModulPage.vue` kini punya mode kartu lewat `cards: { icon, title, badge, lines }` pada konfigurasi. Isi tiap kartu: ikon di kotak tint, judul sebagai tautan detail, badge status, baris keterangan, lalu tombol ikon dari `rowActions` (aksi yang punya `icon` tampil sebagai tombol ikon). Pencarian, filter, penomoran halaman, dialog keputusan, dan detail memakai mesin yang sama dengan mode tabel. Baru dipakai Approval Booking. Ikon tombol tidak bergantung warna: bentuk centang, silang, dan mata, ditambah `title` dan `aria-label`.

Perapian warna menu Digital Checklist (2026-12-16): kartu folder dan periode tidak lagi ada yang abu-abu. Folder memakai hijau (OB), oranye (MTC), biru (Driver), dan ungu (Security, termasuk kartu Personal Hygiene yang nonaktif). Periode MTC memakai hijau (Harian), oranye (Mingguan), dan biru (2 Mingguan). Warna ungu dan biru memakai variabel yang sama dengan domain ERP Dashboard (`--eh-c3`, `--eh-c4`), jadi ikut menyesuaikan tema.

Catatan Custom (2026-12-16): hijau aksen diganti dari biru kehijauan #0D666E ke hijau Ladang Lima #42721C. Grafik pertama (biru #00777F) tidak diubah, jadi biru tetap muncul di grafik dan warna domain ERP, bukan di tombol atau tautan.

Penyamaan tema ladangsehat.id (2026-12-16): tema E diganti nama dari Ladang Lima menjadi ladangsehat.id. Nilai warna pokok disalin dari aplikasi utama, bukan dari perkiraan. Tema lain (Light, Dark, Custom) tidak disentuh. Custom tetap memakai hijau daun #42721C yang dulu juga aksen tema E, jadi kini kedua tema hangat berbeda hijau.

Penyelesaian kekurangan fitur (2026-12-16), semua data contoh:
- Dashboard Utama: `DashTwrNotif.vue` (banner Technical Work Request untuk admin TWR dan Delegated Tasks dengan Mark as Completed berisi tanggal dan catatan wajib, serta Dismiss for Now), `DashNotOk.vue` (Summary NOT OK untuk MTC dengan tiga tab status, Division Head dengan daftar per kategori, dan QAQC per lokasi mengikuti filter Wilayah Kerja), dan `DashHrgaAdmin.vue` (System Monitoring khusus admin: peringatan proses PHP, empat kartu, lalu lintas harian, halaman terpopuler, user paling aktif, rekap harian). Peringatan target OB per pengguna sengaja tidak dibuat atas permintaan pemilik.
- Production Approvals: penanda "Expired Laporan" untuk laporan submitted lebih dari dua hari (tidak bisa diapprove dari baris, tombol aksi disembunyikan, ikut dikeluarkan dari Approve massal), tombol Approve Bulan dan Reject Bulan pada form bulanan, dan tab Summary Report (`ProdSummary.vue`: empat kartu dan laporan per bulan yang bisa dibuka). Pilihan Rows per halaman (10, 25, 50) sudah ada lewat pagination bawaan. ModulPage mendapat properti `tabs[].view` supaya satu tab bisa memuat komponen sendiri.
- Admin TWR: laporan menunggu tindakan lebih dari empat hari kadaluarsa (batas empat hari adalah tebakan, aslinya dihitung server), berlencana Kadaluarsa, tombol Proses diganti lencana Expired, ada kotak centang per baris dan pilih semua, bilah "N laporan dipilih" dengan Buka Kunci Massal, dan tombol Buka Kunci (Admin IT) di detail. Peran Admin IT tidak dipisah di lab, kontrolnya tampil untuk semua.
- Riwayat Semester: tiap percobaan punya "Lihat snapshot soal dan jawaban" (jawaban user, jawaban benar, penanda benar atau salah). Percobaan paling lama sengaja tanpa snapshot, seperti percobaan lama di aplikasi asli.
- Tes LMS: soal diambil dari bank soal course (Kelola Materi LMS, Soal) sehingga ikut berubah saat soal diedit, ditambah, atau dihapus. Course tanpa bank soal memakai delapan soal contoh (`modul/lmssample.js`).
- Complain: tiap item CAPA punya History (dibuat, diperbarui, ditandai selesai) berisi pelaku, waktu, dan catatan. Unggah bukti sudah ada, hanya nama berkas yang dicatat.
- Retur: tiap kartu tindakan berlabel peran yang menerimanya di aplikasi asli (Warehouse, Sales, QC Incoming, Finance, Produksi, QA/QC). Kartu rilis memakai teks asli: "Kirim Barang Pengganti" untuk tukar guling dan "Release Barang dari Inventaris" untuk retur.

Penyesuaian 2026-12-17: warna kartu Digital Checklist dan domain ERP (token `--eh-c3` dan `--eh-c4` di modul.css) kini serumpun dengan tiap tema. ladangsehat.id memakai cokelat sidebar #8B5E3C (Driver) dan merah bata grafik (Security), Custom memakai biru dan cokelat logo LSI, Light dan Dark tetap biru dan ungu grafik. Di tema Dark, logo sidebar di atas dipakai putih penuh (lambang dan tulisan) di sidebar gelap maupun terang. Logo 4PRO di header dikecilkan dari 30 ke 22 px dengan tagline 10,5 px. Dicek di 390, 820, 1100, dan 1366 px: tanpa geseran samping dan tanpa tombol di bawah 40 px pada halaman Digital Checklist.


**Penyesuaian 2026-12-17 (tab browser dan Shift Schedule).** Judul tab tetap "Ladang Lima" dan tidak berganti per halaman. Ikon tab memakai lambang bulat LSI berwarna (hijau, biru, oren) tanpa teks, dipotong penuh sampai tepi kanvas supaya terbaca sebesar mungkin: `public/favicon.png` (256 px), `public/favicon.ico` (16, 32, 48 px), dan `public/apple-touch-icon.png` (180 px), semuanya dari `src/assets/logo-lsi-lambang.png`. Tombol "+" tambah jadwal di Shift Schedule membesar dari 32 ke 44 px pada layar sempit (820 px ke bawah) atau perangkat sentuh, supaya memenuhi area ketuk minimum.

Koreksi logo sidebar tema Dark (2026-12-17): putih penuh sebelumnya salah dibaca. Yang dimaksud adalah gambar yang sama dengan sidebar gelap di tema Light dan Warm, yaitu lambang berwarna dengan tulisan putih. Di tema Dark logo sidebar atas memakai gambar itu, baik sidebar gelap maupun terang.

Sidebar gelap kini memakai tepi 1 px transparan (sebelumnya tanpa tepi), sama lebar dengan sidebar terang yang bergaris. Sebelumnya lebar isi berbeda 1 px sehingga logo atas bergeser setengah piksel dan tulisannya tampak sedikit beda antara sidebar terang dan gelap.

Menu Hubungi IT dipadatkan (2026-12-17): ikon polos tanpa kotak tint seperti pilihan Profil di menu pengguna, lebar 230 ke 204 px, tinggi pilihan 38 px (44 px untuk layar sentuh dan layar sempit). Titik merah tetap di ujung kanan Riwayat Laporan.
Penyesuaian lanjutan: kotak putih menu Hubungi IT memakai padding 3 px (sebelumnya 6 px) dan lebar mengikuti isi, bukan lebar tetap 204 px. Tinggi pilihan 36 px di desktop.
Koreksi menu Hubungi IT: padding 3 px dan lebar mengikuti isi sebelumnya tidak pernah berlaku karena aturan .ds-pop (lebar 300, padding 14) menimpanya. Sekarang .ds-pop.ds-pop--menu: padding 8 px (jarak tepi kotak ke pilihan sama dengan pilihan Profil di menu pengguna, yang berasal dari padding 14 dikurangi margin -6), lebar mengikuti isi dengan minimum 208 px, pilihan setinggi 40 px (44 px di layar sentuh) dengan padding 0 12 px seperti Profil, ikon 20 px.
Menu Hubungi IT, jarak samping: pilihan tidak bergaris sehingga padding kotak 8 px ditambah padding pilihan 12 px terlihat terlalu jauh dari ikon. Sekarang padding kotak 4 px dan padding pilihan 8 px (kiri) dan 10 px (kanan), jadi ikon berjarak 12 px dari tepi kotak putih.
Logo halaman masuk di tema Dark memakai gambar yang sama dengan logo sidebar (lambang berwarna, tulisan putih), bukan versi satu warna putih penuh.
Halaman masuk (2026-12-17): sapaan "Selamat siang. Gunakan akun kantor Anda." dihapus beserta hitungan jamnya, judul cukup, kemudian diganti dari "Masuk ke HRGA" menjadi "Masuk ke Ladang Lima" karena HRGA adalah nama divisi, bukan nama aplikasi. "PT Ladang Sehat Indonesia" dipindah ke dasar panel kanan (posisi absolut 20 px dari bawah, rata tengah) dan padding bawah panel ditambah supaya tidak menempel ke formulir.
Data contoh Approval Checklist ditambah untuk uji pagination (2026-12-17): dari 116 menjadi 488 checklist (tab Menunggu 285, Disetujui 132, Ditolak 71), berpola tetap supaya hasil selalu sama. Data ini dipakai bersama halaman Digital Checklist.

Koreksi tema ladangsehat.id dan nilai awal Opsi (2026-12-17):
- Tema E: tombol utama dan penanda aktif kini cokelat tua #4A3020, sesuai `--primary` di `resources/css/app.css` aplikasi utama. Hijau #3D6B3A yang saya pakai sebelumnya salah ambil (nilai itu tidak dipakai di kode aplikasi utama, dan hijau di sana hanya untuk status OK). Tautan dan ikon aksen #7A512F, fokus #B0620A (sama dengan outline fokus aplikasi utama), teks tombol krem #FFEED6.
- Nilai awal (pengguna baru dan tombol Setel ulang komponen): sidebar Gelap, logo 4PRO Bawah sidebar, tab Segmen, label status Solid kecil, dialog Tengah dengan ikon, toast Kartu dengan judul di Kanan atas. Tabel Garis tipis Normal, pagination Nomor lengkap, bentuk Sedang, dan font Inter sudah menjadi nilai awal.
- Pilihan "Sembunyi" pada Posisi logo 4PRO dihapus. Alamat lama yang memuat `p4=C` diabaikan dan memakai nilai awal.

Beralih ke tema Dark otomatis memilih sidebar Terang (2026-12-17), lewat tombol tema di header, panel Opsi, maupun halaman masuk. Pengguna tetap bisa mengubah sidebar sesudahnya. Bila alamat halaman membuka tema Dark tanpa menyebut sidebar (`th=C`), sidebar Terang juga dipakai. Alamat yang menyebut keduanya (`th=C&sb=B`) tidak ditimpa. Keluar dari Dark (ke Light, Custom, atau ladangsehat.id) mengembalikan sidebar ke nilai awal, Gelap (revisi 2026-12-17). Berpindah antar tema selain Dark tidak mengubah sidebar.

Pilihan Sidebar (Terang atau Gelap) di panel Opsi dipindah ke atas, tepat di bawah Tema dan di atas Font dan Bentuk (2026-12-17), karena dipilih bersama tema. Bagian "Sidebar dan header" yang bisa dilipat kini hanya berisi Grup menu dan Posisi logo 4PRO.

Grup menu sidebar (2026-12-17): angka jumlah menu di samping judul grup yang tertutup dihapus. Awalnya semua grup tertutup (sebelumnya terbuka pada Lipat bebas, dan satu grup terbuka pada Akordeon). Hanya grup yang memuat halaman aktif yang dibuka, supaya menu yang sedang dilihat tetap terlihat. Mengetik di Cari menu tetap membuka grup yang cocok.
