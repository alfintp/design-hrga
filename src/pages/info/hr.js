/*
 * Penjelasan halaman (tombol "i") untuk grup Human Resource. Satu entri per id menu di components/app/nav.js.
 * Format entri dijelaskan di components/app/PageInfo.vue. Isinya mengikuti cara kerja aplikasi HRGA: siapa yang memakai,
 * urutan langkah, dan apa yang terjadi setelah sebuah tombol ditekan. Istilah sama dengan yang tampil di halaman.
 */

/* ===== Approval dokumen ketenagakerjaan: satu alur, lima halaman ===== */
const DOC_FLOW = (stageName, stageDesc, next) => [
    { t: "Karyawan mengajukan dokumen", who: "Pemohon", d: "Lewat menu Buat Dokumen: cuti, lembur, perjalanan dinas, ijin keluar kantor, dan jenis lain. Sistem menentukan jalur approval sesuai jenis dokumen dan divisi pemohon." },
    { t: "Dokumen masuk ke tab Menunggu", who: stageName, d: stageDesc },
    { t: "Buka dokumen dengan tombol Tinjau", who: stageName, d: "Periksa informasi pemohon, isi dokumen, dan alur approval. Posisi dokumen saat ini ditandai pada alur." },
    { t: "Putuskan: Setujui atau Tolak", who: stageName, d: "Bila Anda menyetujui, " + next + ".", alt: "Tolak wajib disertai alasan. Dokumen berhenti dan pemohon melihat alasan Anda di riwayatnya." },
    { t: "Dokumen pindah ke tab Sudah diproses", who: stageName, d: "Keputusan Anda tercatat. Dokumen tetap bisa dibuka untuk dilihat, tetapi tidak bisa diubah lagi." },
];
const DOC_STATUS = [
    ["Menunggu (nama tahap)", "Dokumen sedang di tahap itu. Tahap lain hanya bisa melihat.", "wait"],
    ["Disetujui", "Semua tahap di jalur sudah menyetujui.", "ok"],
    ["Ditolak oleh (nama tahap)", "Salah satu tahap menolak. Alasannya ada di bagian bawah detail dokumen.", "bad"],
];
const docStage = (name, who, desc, next) => ({
    summary: `Halaman approval ${name} untuk dokumen ketenagakerjaan karyawan (cuti, lembur, perjalanan dinas, dan sejenisnya). Anda memutuskan dokumen yang sudah sampai di tahap ini.`,
    who,
    flowTitle: "Alur persetujuan dokumen",
    flow: DOC_FLOW(name, desc, next),
    status: DOC_STATUS,
});

export const INFO_HR = {
    kpi: {
        summary: "Tempat melihat hasil penilaian KPI Anda dan membuat penilaian untuk rekan atau bawahan. Setiap penilaian berisi komponen dengan target, hasil, dan bobot, lalu dihitung menjadi skor dan grade.",
        who: "Semua karyawan untuk melihat KPI sendiri. Tab KPI Bawahan dipakai atasan.",
        flowTitle: "Cara memakai",
        flow: [
            { t: "Pilih tab sesuai kebutuhan", d: "KPI Saya berisi penilaian yang Anda terima dan hanya bisa dilihat. KPI Rekan berisi penilaian yang Anda buat untuk rekan. KPI Bawahan berisi penilaian yang Anda buat untuk bawahan." },
            { t: "Cari atau saring penilaian", d: "Ketik nama atau pilih periode untuk mempersempit daftar. Tombol Setel ulang mengembalikan semua filter." },
            { t: "Buka detail dengan tombol Lihat", d: "Detail memperlihatkan tiap komponen, target, hasil, skor, dan rentang grade." },
            { t: "Buat penilaian baru", d: "Di tab KPI Rekan atau KPI Bawahan, tekan Buat evaluasi. Pilih penerima, periode, dan frekuensi, lalu isi komponen: nama, target, hasil, dan bobot." },
            { t: "Pastikan total bobot 100 persen", d: "Skor dan grade dihitung langsung saat Anda mengisi, jadi hasilnya terlihat sebelum disimpan.", alt: "Total bobot selain 100 persen tidak bisa dikirim." },
            { t: "Simpan draf atau Kirim evaluasi", d: "Draf masih bisa diubah. Setelah dikirim, penerima melihatnya di tab KPI Saya. Penilaian bawahan masih bisa diedit selama belum berstatus Selesai." },
        ],
        status: [["Draft", "Baru disimpan, belum dikirim ke penerima.", "info"], ["Terkirim", "Sudah dikirim, belum difinalkan.", "wait"], ["Selesai", "Sudah final dan masuk laporan.", "ok"], ["Ditolak", "Dikembalikan, perlu diperbaiki.", "bad"]],
    },
    kpimaster: {
        summary: "Daftar komponen penilaian KPI beserta bobot, target, arah penilaian, dan divisi yang memakainya. Komponen di sini menjadi bahan form KPI karyawan.",
        who: "Admin HRGA yang mengatur standar penilaian.",
        flowTitle: "Cara mengelola komponen",
        flow: [
            { t: "Cari komponen", d: "Ketik nama komponen atau saring berdasarkan status Aktif atau Nonaktif." },
            { t: "Tambah komponen baru", d: "Tekan Tambah komponen, isi nama, deskripsi, bobot, target, satuan, dan arah penilaian, lalu simpan." },
            { t: "Buka komponen dengan tombol Kelola", d: "Detail memperlihatkan bobot, target default, arah penilaian, dan divisi yang memakainya." },
            { t: "Aktifkan, nonaktifkan, atau hapus", d: "Komponen nonaktif tidak muncul di form KPI baru.", alt: "KPI lama yang sudah memakai komponen tetap tersimpan walau komponennya dinonaktifkan atau dihapus." },
        ],
        status: [["Aktif", "Komponen muncul di form KPI baru.", "ok"], ["Nonaktif", "Disembunyikan dari form baru, data lama aman.", "info"]],
    },
    kpilap: {
        summary: "Laporan hasil penilaian KPI semua karyawan, dikelompokkan per divisi dan periode, lengkap dengan skor dan grade.",
        who: "Admin HRGA dan pimpinan yang memantau kinerja.",
        flowTitle: "Cara membaca laporan",
        flow: [
            { t: "Pilih periode dan divisi", d: "Saring daftar agar hanya menampilkan kelompok yang Anda butuhkan." },
            { t: "Lihat ringkasan di kartu atas", d: "Kartu memperlihatkan jumlah penilaian yang sudah tersubmit, yang masih draft, rata-rata skor, dan jumlah penilaian berstatus grade A dan B." },
            { t: "Buka satu penilaian", d: "Detail memuat tiap komponen, target, hasil, dan skor yang membentuk nilai akhir." },
            { t: "Unduh atau tandai selesai", d: "Tombol Unduh laporan di atas halaman mengunduh daftar. Penilaian yang masih draft bisa ditandai selesai dari detailnya: skor dikunci dan masuk laporan resmi.", alt: "Penilaian berstatus Selesai tidak bisa ditandai ulang." },
        ],
        status: [["Draft", "Belum difinalkan, skor masih bisa berubah.", "info"], ["Selesai", "Final dan terhitung dalam laporan.", "ok"]],
    },
    doc: {
        summary: "Tempat karyawan mengajukan dokumen ketenagakerjaan secara digital dan memantau posisinya. Anda memilih jenis dokumen, mengisi form, lalu dokumen berjalan sendiri melewati atasan sampai HRGA.",
        who: "Semua karyawan.",
        flowTitle: "Dari pengajuan sampai disetujui",
        flow: [
            { t: "Pilih jenis dokumen", who: "Anda", d: "Kartu pilihan memuat perjalanan dinas, tidak masuk kerja, lembur, ijin keluar kantor, dan jenis lain. Tiga jenis (Pengunduran Diri, Kecelakaan Kerja, Penilaian Kinerja) membuka modulnya sendiri." },
            { t: "Isi form lalu Kirim dokumen", who: "Anda", d: "Isian wajib ditandai. Bila ada yang kurang, ringkasan galat muncul di atas form dan menunjuk ke isian yang perlu diperbaiki." },
            { t: "Leader memeriksa", who: "Leader", d: "Dokumen berstatus Menunggu Leader. Selama masih di tahap ini Anda masih bisa membatalkannya." },
            { t: "SPV memeriksa bila jalurnya melewati SPV", who: "SPV", d: "Tidak semua dokumen melalui tahap ini. Sistem menentukannya dari jenis dokumen dan divisi Anda." },
            { t: "HRGA memberi persetujuan akhir", who: "HRGA", d: "Setelah HRGA setuju, dokumen berstatus Disetujui dan dianggap sah.", alt: "Bila ada tahap yang menolak, dokumen berstatus Ditolak dan proses berhenti." },
        ],
        status: [["Menunggu Leader / SPV / HRGA", "Dokumen sedang di tahap itu.", "wait"], ["Disetujui", "Semua tahap menyetujui.", "ok"], ["Ditolak", "Ada tahap yang menolak.", "bad"]],
    },
    appldr: docStage("Leader", "Leader atau kepala tim yang menjadi atasan langsung pemohon.", "Dokumen dari anggota tim Anda yang jalurnya melewati Leader tampil di tab Menunggu.", "dokumen diteruskan ke HRGA, atau ke Top Management bila jalurnya melewati pimpinan"),
    appqc: docStage("SPV QC", "Orang yang bertugas sebagai SPV QC.", "Dokumen dari divisi QAQC yang jalurnya melewati SPV QC tampil di tab Menunggu.", "dokumen diteruskan ke HRGA"),
    appspv: docStage("SPV", "SPV (supervisor) untuk divisi yang jalurnya melewati SPV.", "Dokumen yang jalurnya melewati SPV tampil di tab Menunggu.", "dokumen diteruskan ke HRGA"),
    apptop: docStage("Top Management", "Top Management, hanya untuk dokumen yang jalurnya melewati pimpinan.", "Dokumen yang sudah disetujui Leader dan membutuhkan tingkat pimpinan tampil di tab Menunggu.", "dokumen diteruskan ke HRGA"),
    hrga: docStage("HRGA", "Tim HRGA sebagai tahap akhir persetujuan dokumen.", "Dokumen yang sudah melewati tahap sebelumnya tampil di tab Menunggu.", "dokumen dinyatakan disetujui penuh, karena HRGA adalah tahap terakhir"),
    bat: {
        summary: "Berita Acara Terima (BAT): bukti bahwa barang milik perusahaan sudah dikembalikan karyawan yang akan keluar. Halaman ini untuk memeriksa barang lalu menandatangani BAT.",
        who: "Petugas HRGA yang menerima barang dari karyawan yang mengundurkan diri.",
        flowTitle: "Dari pengunduran diri sampai BAT",
        flow: [
            { t: "Karyawan mengajukan pengunduran diri", who: "Karyawan", d: "Pengajuan masuk ke Rekap Pengunduran Diri." },
            { t: "Atasan dan HRD menyetujui", who: "Atasan, HRD", d: "Kasus baru muncul di halaman ini setelah kedua persetujuan selesai.", alt: "Kasus yang ditolak atau belum disetujui tidak muncul di tab Perlu ditandatangani." },
            { t: "Periksa barang yang diserahkan", who: "HRGA", d: "Buka kasus dengan tombol Tinjau. Tabel memuat daftar barang yang harus dikembalikan." },
            { t: "Tanda tangani BAT", who: "HRGA", d: "Dengan menandatangani, Anda menyatakan semua barang sudah diterima. Catatan serah terima boleh diisi." },
            { t: "Pengunduran diri selesai", d: "Kasus pindah ke tab Sudah ditandatangani dan status di Rekap Pengunduran Diri menjadi Selesai." },
        ],
        status: [["Menunggu tanda tangan", "Barang belum diperiksa dan BAT belum ditandatangani.", "wait"], ["Sudah ditandatangani", "Semua barang diterima, kasus selesai.", "ok"]],
    },
    resign: {
        summary: "Rekap semua pengajuan pengunduran diri beserta posisi persetujuannya. Dipakai untuk memantau, bukan untuk memutuskan.",
        who: "HRGA dan pimpinan yang memantau karyawan yang akan keluar.",
        flowTitle: "Tahapan sebuah pengunduran diri",
        flow: [
            { t: "Pengajuan", who: "Karyawan", d: "Karyawan mengajukan lewat menu Buat Dokumen, jenis Pengunduran Diri, dengan tanggal efektif dan alasan." },
            { t: "Approval atasan", who: "Atasan", d: "Kolom Atasan berubah dari Menunggu menjadi Setuju atau Tolak." },
            { t: "Approval HRD", who: "HRD", d: "Dilakukan setelah atasan menyetujui. Kolom HRD menunjukkan hasilnya." },
            { t: "Serah terima barang (BAT)", who: "HRGA", d: "Barang perusahaan dikembalikan dan BAT ditandatangani di menu Tanda Tangan Serah Terima." },
            { t: "Selesai", d: "Status keseluruhan menjadi Selesai.", alt: "Bila atasan atau HRD menolak, status menjadi Ditolak dan proses berhenti." },
        ],
        status: [["Menunggu atasan / HRD", "Persetujuan masih berjalan.", "wait"], ["Menunggu tanda tangan BAT", "Sudah disetujui, tinggal serah terima barang.", "info"], ["Selesai", "Semua tahap tuntas.", "ok"], ["Ditolak", "Pengajuan tidak disetujui.", "bad"]],
    },
    semester: {
        summary: "Mengatur siapa saja yang ikut semester LMS pada tahun berjalan, dan melihat status akhir serta nilai tes tiap user.",
        who: "Admin HRGA yang mengelola program pembelajaran.",
        flowTitle: "Cara mengelola peserta semester",
        flow: [
            { t: "Lihat kartu ringkasan", d: "Tahun semester, jumlah user aktif, serta jumlah yang lulus dan tidak lulus. KKM (nilai minimal lulus) tertera di kartu." },
            { t: "Cari user", d: "Ketik nama atau email, atau saring berdasarkan Aktivasi." },
            { t: "Buka user dengan tombol Atur", d: "Detail memperlihatkan riwayat nilai tiap pengerjaan tes." },
            { t: "Aktifkan atau nonaktifkan dari semester", d: "User nonaktif tidak ikut semester ini.", alt: "Pengaturan hanya berlaku untuk tahun semester yang tampil, tidak mengubah tahun lain." },
        ],
        status: [["Aktif / Nonaktif", "Apakah user ikut semester tahun ini.", "info"], ["Lulus", "Nilai tes mencapai KKM.", "ok"], ["Tidak lulus", "Pengerjaan ada, nilai di bawah KKM.", "bad"], ["Belum mengerjakan", "Belum ada tes yang dikerjakan.", "info"]],
    },
    lmsadmin: {
        summary: "Pengelolaan isi LMS: course, materi, soal tes, hasil tes, dan akses user. Course yang dibuat di sini muncul di menu LMS untuk dipelajari karyawan.",
        who: "Admin HRGA atau pengelola pelatihan.",
        flowTitle: "Dari menyusun course sampai dipelajari",
        flow: [
            { t: "Tambah course", d: "Tekan Tambah course, isi nama dan deskripsi. Course baru masih kosong." },
            { t: "Isi materi dan soal", d: "Buka course dengan tombol Kelola untuk mengatur materi, soal tes, dan akses user." },
            { t: "Karyawan belajar", who: "Karyawan", d: "Course muncul di menu LMS. Karyawan membaca semua materi lalu mengerjakan tes." },
            { t: "Pantau hasil", d: "Kolom Peserta menunjukkan jumlah yang terdaftar. Hasil tes tiap user bisa dilihat dari course dan dari menu Semester." },
        ],
    },
    lms: {
        summary: "Tempat belajar. Setiap course berisi materi dan tes. Nilai tes di atas KKM dinyatakan lulus.",
        who: "Semua karyawan yang terdaftar di semester LMS.",
        flowTitle: "Cara menyelesaikan sebuah course",
        flow: [
            { t: "Pilih course", d: "Baris course memperlihatkan jumlah materi yang sudah dibaca, nilai tes, dan hasil. Tekan Belajar untuk membuka." },
            { t: "Baca semua materi", d: "Tandai materi selesai satu per satu. Tes baru bisa dikerjakan setelah semua materi dibaca." },
            { t: "Kerjakan tes", d: "Tombol Kerjakan test muncul setelah materi selesai. Nilai minimal untuk lulus adalah KKM yang tertera di kartu." },
            { t: "Lihat hasil", d: "Hasil tampil di kolom Hasil.", alt: "Bila belum lulus, tes bisa dikerjakan lagi. Nilai tiap pengerjaan tersimpan." },
        ],
        status: [["Lulus", "Nilai mencapai KKM.", "ok"], ["Tidak lulus", "Nilai di bawah KKM, bisa mengulang.", "bad"], ["Belum", "Tes belum dikerjakan.", "info"]],
    },
    nodochrga: {
        summary: "Daftar nomor dokumen resmi untuk formulir HRGA, lengkap dengan nomor revisi, jumlah halaman, dan formulir yang tertaut.",
        who: "Admin HRGA yang menjaga standar dokumen.",
        flowTitle: "Cara mengelola nomor dokumen",
        flow: [
            { t: "Cari atau saring nomor", d: "Cari berdasarkan nomor atau jenis form, atau saring berdasarkan status." },
            { t: "Buka nomor", d: "Detail memperlihatkan nomor, jenis form, revisi, halaman, tertaut pada dokumen mana, dan tanggal berlaku." },
            { t: "Aktifkan atau nonaktifkan", d: "Nomor aktif dipakai di form baru. Nomor yang dinonaktifkan tidak dipakai lagi di form baru." },
        ],
        status: [["Aktif", "Dipakai di form baru.", "ok"], ["Tidak aktif", "Tidak dipakai di form baru.", "info"]],
    },
    asset: {
        summary: "Pencatatan aset perusahaan secara digital dan penghitungan fisiknya. Setiap aset punya kode unik, jumlah yang tercatat, jumlah yang ditemukan, dan kondisi.",
        who: "Petugas HRGA dan penanggung jawab aset di tiap divisi.",
        flowTitle: "Dari mencatat aset sampai opname fisik",
        flow: [
            { t: "Buat aset baru", d: "Tekan Buat aset baru. Isi nama, kategori, divisi, lokasi, jumlah, kondisi, dan nilai satuan. Kode aset dibuat otomatis dengan pola LSI / DIVISI / KATEGORI / TANGGAL / NO URUT." },
            { t: "Hitung fisik", who: "Petugas", d: "Di lokasi aset, buka aset lalu tekan Scan dan hitung. Isi jumlah yang benar-benar ditemukan." },
            { t: "Sistem membandingkan", d: "Jumlah ditemukan dibandingkan jumlah tercatat. Selisih langsung dicatat dan tertera di tabel.", alt: "Bila jumlah tidak sama, isi Catatan di dialog scan supaya sebabnya tercatat." },
            { t: "Pantau kondisi dan riwayat", d: "Detail aset menyimpan riwayat setiap scan: kapan, siapa, dan berapa yang ditemukan." },
        ],
    },
    tob: obInfo("OB", "petugas kebersihan (OB)"),
    tmtc: obInfo("MTC", "petugas maintenance (MTC)"),
    user: {
        summary: "Pengelolaan akun karyawan: siapa yang bisa masuk ke aplikasi, di divisi mana, dan dengan role apa.",
        who: "Admin HRGA atau admin sistem.",
        flowTitle: "Cara mengelola akun",
        flow: [
            { t: "Cari karyawan", d: "Cari berdasarkan nama, email, atau divisi. Saring berdasarkan divisi, role, atau status." },
            { t: "Tambah user baru", d: "Tekan Tambah user baru, isi nama lengkap, divisi, dan role, lalu simpan." },
            { t: "Buka akun dengan tombol Kelola", d: "Detail memperlihatkan email, divisi, role, dan tanggal akun dibuat." },
            { t: "Reset kata sandi bila lupa", d: "Tautan atur ulang dikirim ke email karyawan, jadi karyawan sendiri yang memilih kata sandi barunya." },
            { t: "Nonaktifkan bila karyawan keluar", d: "Akun nonaktif tidak bisa masuk ke aplikasi.", alt: "Akun yang dinonaktifkan bisa diaktifkan kembali dengan tombol yang sama." },
        ],
        status: [["Aktif", "Bisa masuk ke aplikasi.", "ok"], ["Nonaktif", "Tidak bisa masuk.", "info"]],
    },
    server: {
        summary: "Memantau seberapa banyak aplikasi dipakai dan bagaimana kondisi server: kunjungan, halaman terpopuler, jam sibuk, perangkat, user paling aktif, serta disk, memori, beban, dan database.",
        who: "Admin sistem dan HRGA yang ingin tahu apakah aplikasi dipakai dan berjalan sehat.",
        flowTitle: "Cara membaca halaman",
        flow: [
            { t: "Pilih periode", d: "Tombol 7 hari, 30 hari, atau 90 hari mengubah semua angka dan grafik di halaman." },
            { t: "Baca kartu ringkasan di atas", d: "Total kunjungan, pengunjung unik, rata-rata durasi, dan halaman per sesi pada periode itu." },
            { t: "Lihat grafik pemakaian", d: "Kunjungan harian, halaman terpopuler, sumber kunjungan, jam sibuk, browser, dan perangkat menunjukkan kapan dan bagaimana aplikasi dipakai." },
            { t: "Periksa kondisi server", d: "Disk, memori, beban, dan database ditampilkan sebagai persen pemakaian." },
            { t: "Lihat aktivitas terkini", d: "Tabel di bawah memuat halaman yang baru dibuka, siapa, dan dari perangkat apa." },
        ],
    },
};

function obInfo(kind, petugas) {
    return {
        summary: `Mengatur target jumlah laporan checklist harian untuk ${petugas}, dan memantau berapa yang sudah terkirim hari ini.`,
        who: "Admin HRGA atau atasan yang mengawasi kerja harian.",
        flowTitle: "Cara mengatur target",
        flow: [
            { t: "Lihat kartu ringkasan", d: "Total target per hari, jumlah laporan yang sudah terkirim hari ini, dan jumlah petugas yang belum mencapai target." },
            { t: "Cari petugas" + (kind === "OB" ? " atau saring lokasi" : ""), d: "Ketik nama petugas untuk menemukan barisnya." },
            { t: "Buka petugas dengan tombol Atur", d: "Detail memperlihatkan lokasi, target per hari, terkirim hari ini, dan rata-rata 7 hari." },
            { t: "Ubah target harian", d: "Isi angka target baru lalu simpan. Target baru berlaku mulai hari ini." },
        ],
    };
}
