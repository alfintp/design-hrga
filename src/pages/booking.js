/*
 * Data contoh halaman Booking (bukan data asli perusahaan): nama pemesan generik, jadwal rekaan.
 * Pola mingguan yang sama dipakai di setiap minggu (digeser beberapa hari) supaya perpindahan minggu tidak selalu kosong.
 * Tiga sumber daya yang dibooking: ruang meeting besar, ruang meeting kecil, dan mobil. Dalam satu sumber daya jadwal tidak tumpang tindih.
 */
export const RES = [
    { id: "besar", name: "Ruang Meeting Besar", short: "Meeting Besar", chart: 1 },
    { id: "kecil", name: "Ruang Meeting Kecil", short: "Meeting Kecil", chart: 3 },
    { id: "mobil", name: "Mobil operasional", short: "Mobil", chart: 2 },
];

// Jam yang tampil di jalur waktu (tampilan per ruang)
export const JAM_AWAL = 7;
export const JAM_AKHIR = 18;

// [sumber daya, hari (0 Senin sampai 5 Sabtu), mulai, selesai, pemesan, departemen, keperluan, status (ok atau wait)]
const POLA = [
    ["mobil", 0, "08:00", "16:00", "Pemesan contoh A", "Purchasing", "Kunjungan ke pemasok bahan baku", "ok"],
    ["kecil", 0, "09:00", "10:30", "Pemesan contoh B", "Marketing", "Diskusi materi presentasi pelanggan", "ok"],
    ["besar", 0, "10:00", "12:00", "Pemesan contoh D", "HRGA", "Rapat koordinasi bulanan", "ok"],
    ["kecil", 0, "13:00", "14:00", "Pemesan contoh C", "Purchasing", "Evaluasi harga pemasok", "wait"],

    ["mobil", 1, "08:00", "12:00", "Pemesan contoh E", "Marketing", "Menghadiri acara dukungan pelanggan di luar kota", "ok"],
    ["besar", 1, "09:00", "11:00", "Pemesan contoh F", "Operasional", "Meeting koordinasi QA dan QC", "ok"],
    ["kecil", 1, "09:30", "11:00", "Pemesan contoh H", "HRGA", "Menerima tamu", "ok"],
    ["kecil", 1, "13:00", "14:00", "Pemesan contoh B", "Marketing", "Pengarahan tim penjualan", "ok"],
    ["besar", 1, "14:30", "15:30", "Pemesan contoh G", "HRGA", "Wawancara kandidat staf", "ok"],

    ["besar", 2, "08:00", "10:00", "Pemesan contoh I", "Produksi", "Pelatihan keselamatan kerja", "ok"],
    ["mobil", 2, "09:00", "11:00", "Pemesan contoh C", "Purchasing", "Mengantar dokumen ke kantor pajak", "ok"],
    ["kecil", 2, "10:30", "11:30", "Pemesan contoh K", "Keuangan", "Rekonsiliasi akhir bulan", "ok"],
    ["besar", 2, "13:00", "16:00", "Pemesan contoh J", "HRGA", "Sosialisasi kebijakan baru", "wait"],

    ["kecil", 3, "08:00", "12:00", "Pemesan contoh L", "HRGA", "Menerima tamu dari instansi pendidikan", "ok"],
    ["besar", 3, "09:00", "11:00", "Pemesan contoh M", "HRGA", "Koordinasi dan pembaruan proyek", "ok"],
    ["mobil", 3, "10:00", "15:00", "Pemesan contoh N", "PPIC", "Kunjungan ke pabrik cabang", "wait"],

    ["besar", 4, "08:00", "11:00", "Pemesan contoh O", "BD", "Koordinasi dengan mitra baru", "ok"],
    ["kecil", 4, "08:00", "09:30", "Pemesan contoh Q", "HRGA", "Rapat mingguan tim IT", "ok"],
    ["kecil", 4, "10:00", "12:00", "Pemesan contoh R", "HRGA", "Menerima tamu", "ok"],
    ["mobil", 4, "10:30", "16:30", "Pemesan contoh E", "Marketing", "Kunjungan dan pertemuan di tempat pelanggan", "ok"],
    ["besar", 4, "13:00", "16:00", "Pemesan contoh P", "Operasional", "Rapat evaluasi mingguan", "ok"],
    ["kecil", 4, "14:00", "15:30", "Pemesan contoh S", "Marketing", "Presentasi produk ke calon pelanggan", "ok"],

    ["besar", 5, "08:00", "12:00", "Pemesan contoh T", "HRGA", "Pelatihan karyawan baru", "ok"],
    ["kecil", 5, "09:00", "10:00", "Pemesan contoh U", "Manajemen", "Rapat mingguan tim IT", "ok"],
];

export const jam = (hhmm) => {
    const [h, m] = hhmm.split(":").map(Number);
    return h + m / 60;
};
export const durasi = (b) => jam(b.selesai) - jam(b.mulai);
export const durasiTeks = (b) => {
    const d = durasi(b);
    const h = Math.floor(d);
    const m = Math.round((d - h) * 60);
    return (h ? h + " jam" : "") + (h && m ? " " : "") + (m ? m + " menit" : "");
};

/** Booking satu minggu: pola digeser (indeks minggu mod 3) agar tiap minggu tidak persis sama. */
export function bookingMinggu(indeksMinggu) {
    const geser = ((indeksMinggu % 3) + 3) % 3;
    return POLA.map(([res, hari, mulai, selesai, nama, dept, keperluan, status], i) => ({
        id: "BK-" + String(i + 1).padStart(3, "0"),
        res,
        hari: (hari + geser) % 6,
        mulai,
        selesai,
        nama,
        dept,
        keperluan,
        status,
    })).sort((a, b) => a.hari - b.hari || jam(a.mulai) - jam(b.mulai) || a.res.localeCompare(b.res));
}
