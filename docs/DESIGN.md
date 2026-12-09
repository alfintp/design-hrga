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
| B | Light putih berkartu | #F6F7F9 | biru #2D5BD0 | Kartu putih di atas halaman abu sangat muda |
| C | Dark arang | #0F1217 | biru muda #7BA3F7 | Arang kebiruan, bukan hitam murni |
| D | Krem Gading | #FBF6EE | hijau lumut #4A6B45 | Krem hangat lembut, terasa seperti kertas (menggantikan Krem Kertas, 2026-12-07) |
| E | Ladang Lima | #FFF6EA (kartu #FFFBF5, tint #FFEED6) | hijau daun #42721C (hue sama dengan daun di logo #77B93E, dibuat lebih gelap supaya teks putih terbaca) | Warna aplikasi utama: krem #FFEED6 dipakai sebagai tint (kepala tabel, hover, sidebar terang), bukan sebagai kartu, supaya tidak terlalu kontras dengan halaman. Sidebar gelap tetap cokelat #7D5436 dari aplikasi utama |

Aksen Light dan Dark biru (keputusan 2026-12-07 setelah aksen cokelat tua dan cokelat muda dicoba dan dinilai tidak cocok). Grafik tetap berwarna-warni (7 warna, minimal 3:1 terhadap latar) di Light dan Dark. Grafik tetap berwarna-warni (7 warna, minimal 3:1 terhadap latar) di Light dan Dark. Warm (Gading dan Ladang Lima) memakai versi redup. Status memakai arti yang sama di semua tema: hijau (Disetujui), kuning tua (Menunggu), merah (Ditolak). Semua pasangan teks dan batas komponen diperiksa saat token dibuat dan diaudit lagi di browser.

### Font (3 pilihan)
Inter (angka rata untuk tabel, paling dikenal di aplikasi kerja), IBM Plex Sans (kesan dokumen kerja), Plus Jakarta Sans (hangat, dekat dengan konteks lokal).

### Bentuk (3 pilihan)
Tajam (4px), Sedang (6px sampai 8px, bawaan), Lembut (10px sampai 14px, kontrol lebih tinggi).

### Ukuran teks (3 pilihan)
Sedang (bawaan, isi 15px), Kecil (sekitar 7% lebih kecil), Besar (sekitar 12% lebih besar). Semua ukuran teks, tinggi kontrol, dan lebar sidebar ikut dikalikan, jadi proporsinya tetap.

### Per komponen (punya pilihan)
| Komponen | Pilihan |
|---|---|
| Sidebar | Terang, Gelap (opsi Warna aksen dihapus 2026-12-07). Logo Ladang Sehat Indonesia di sidebar selalu berwarna asli |
| Grup menu | Lipat bebas, Akordeon, Tanpa lipat |
| Posisi logo 4PRO | Header kiri, Bawah sidebar, Sembunyi |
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
| Header | Menyatu dengan halaman (warna sama dengan latar halaman, hanya garis tipis di bawah). Dikunci 2026-12-07 karena dua pilihan lama sulit dibedakan |
| Halaman masuk | Dua bagian: kiri panel merek 4PRO (logo besar, empat nilai berawalan P), kanan form dengan logo Ladang Sehat Indonesia. Di layar sempit panel kiri menjadi pita ringkas di atas form |

## Logo dan Hubungi IT

- **Logo Ladang Sehat Indonesia**: di atas form halaman masuk dan di puncak sidebar (lambang saja saat sidebar diciutkan). Berwarna di latar terang dan krem. Di sidebar gelap atau aksen dan di tema Dark dipakai satu warna mengikuti warna teks.
- **Logo 4PRO dan tagline**: posisi dipilih pengguna (header kiri, bawah sidebar, atau sembunyi) dan selalu ada di panel kiri halaman masuk. Berkas gambar sementara dipotong dari tangkapan layar, perlu diganti berkas asli.
- **Tema dan ukuran teks untuk pengguna**: ada di menu pengguna pada header (klik nama pengguna). Isinya tiga tombol tema Light, Dark, Warm (Warm memunculkan Gading dan Ladang Lima), tiga tombol ukuran teks Kecil, Sedang, Besar, lalu tombol Keluar berwarna seperti tombol utama lain. Di bagian atas menu ada tautan Profil yang membuka halaman Profil (`#/halaman/profil`, src/pages/Profil.vue), mengikuti halaman asli Profile/Edit.vue: informasi profil (nama, email), aset yang saya bawa, ubah kata sandi, dan hapus akun. Semua isinya data contoh dan aksinya hanya simulasi. Berkas serah terima aset (tautan di aplikasi asli) tidak dibuat karena lab tidak punya berkasnya. Di halaman masuk, yang tidak punya menu pengguna, ada satu ikon (matahari, bulan, atau matahari terbenam sesuai tema aktif) di pojok kanan atas yang membuka tiga pilihan tema. Semuanya memakai pilihan yang sama dengan panel Opsi. Menggantikan tombol Mode gelap di header.
- **Watermark**: panel kiri halaman masuk berisi watermark berupa gambar "lsi" dan lambang berwarna (tanpa tulisan Ladang Sehat Indonesia, opacity 20%) yang melayang di kanan atas panel kiri tanpa terpotong, ditambah satu lingkaran dekoratif.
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

Halaman berdaftar (ModulPage) punya empat kondisi: berisi, kosong atau hasil filter kosong, memuat (kerangka baris statis dan teks "Memuat daftar ..."), dan gagal (kotak galat dengan tombol Coba lagi). Data lab ada di memori, jadi memuat dan gagal tidak terjadi sendiri: panel Opsi punya bagian "Uji state data" (Normal, Memuat, Gagal) untuk memunculkannya. Saat memuat atau gagal, kartu ringkasan dan jumlah hasil disembunyikan supaya tidak menampilkan angka yang belum ada.

## Target sentuh

Di layar sempit (640px ke bawah) atau perangkat dengan pointer kasar, semua kontrol yang bisa ditekan minimal 44px: tombol (termasuk ukuran kecil dan ikon), kolom isian, dropdown, dan tautan nomor dokumen. Tombol "i" berukuran 44x44 dengan lingkaran 32px yang terlihat.

## Menu yang belum ada halamannya

Timbangan Digital dan Accurate Online diberi teks kecil "Segera" di sidebar dan pencarian menu (hilang saat sidebar menjadi ikon).
