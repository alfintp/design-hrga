import { reactive } from "vue";

/*
 * Data contoh halaman Booking (bukan data asli perusahaan): nama pemesan generik, jadwal rekaan.
 * Pola mingguan yang sama dipakai di setiap minggu (digeser beberapa hari) supaya perpindahan minggu tidak selalu kosong.
 * Tiga sumber daya yang dibooking: ruang meeting besar, ruang meeting kecil, dan mobil. Dalam satu sumber daya jadwal tidak tumpang tindih.
 */
export const RES = [
    { id: "besar", name: "Ruang Meeting", short: "Meeting", chart: 1, type: "ruang_meeting", desc: "Meeting internal atau eksternal" },
    { id: "kecil", name: "Ruang Rapat Kecil", short: "Rapat Kecil", chart: 3, type: "ruang_rapat_kecil", desc: "Menerima tamu atau rapat kecil" },
    { id: "pasuruan", name: "Ruang Meeting Pasuruan", short: "Meeting Pasuruan", chart: 4, type: "ruang_meeting_pasuruan", desc: "Meeting internal atau eksternal di Pasuruan" },
    { id: "mobil", name: "Mobil", short: "Mobil", chart: 2, type: "mobil", desc: "Untuk keperluan operasional" },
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

    ["pasuruan", 1, "10:00", "12:00", "Pemesan contoh V", "Produksi", "Rapat koordinasi plant Pasuruan", "ok"],
    ["pasuruan", 3, "13:00", "15:00", "Pemesan contoh W", "QAQC", "Evaluasi hasil pemeriksaan bulanan", "wait"],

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

/* ===== Booking milik pengguna (Booking Saya dan Tambah Booking), hanya di memori ===== */
export const PEMOHON = { nama: "Nama Pengguna", divisi: "Divisi contoh", email: "pengguna@contoh.id" };
const DAY_MS = 86400000;
export const startOfWeek = (d) => {
    const x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    x.setDate(x.getDate() - ((x.getDay() + 6) % 7));
    return x;
};
/** Tanggal n hari kerja dari hari ini (Minggu dilewati). */
const hariKerja = (n) => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    const arah = n < 0 ? -1 : 1;
    for (let sisa = Math.abs(n); sisa > 0; ) {
        d.setDate(d.getDate() + arah);
        if (d.getDay() !== 0) sisa--;
    }
    if (d.getDay() === 0) d.setDate(d.getDate() + 1);
    return d;
};
const my = (i, res, tgl, mulai, selesai, status, keperluan, o = {}) => ({ id: "BS-" + String(i).padStart(3, "0"), res, tgl, tglAkhir: o.akhir || null, mulai, selesai, status, keperluan, jenis: o.jenis || null, prioritas: o.prioritas || null, detail: o.detail || [], alasan: o.alasan || "", dibuat: o.dibuat || hariKerja(-3) });
export const mine = reactive([
    my(5, "mobil", hariKerja(5), "08:00", "17:00", "wait", "Kunjungan ke pabrik cabang", { akhir: hariKerja(6), detail: [["Tujuan", "Pabrik cabang contoh"], ["Durasi", "Per hari, 2 hari"]] }),
    my(4, "kecil", hariKerja(1), "09:00", "10:30", "wait", "Menerima tamu dari calon pelanggan", { jenis: "eksternal", prioritas: 3, detail: [["Nama tamu", "Tamu contoh A"], ["Jumlah tamu", "3 orang"], ["Asal instansi", "Instansi contoh"]] }),
    my(3, "besar", hariKerja(3), "13:00", "15:00", "ok", "Rapat koordinasi divisi", { jenis: "internal", prioritas: 2, detail: [["Penanggung jawab", PEMOHON.email], ["Peserta", "Pemohon contoh B, Pemohon contoh C"]] }),
    my(2, "mobil", hariKerja(-2), "10:00", "12:00", "ok", "Mengantar dokumen ke kantor pajak", { detail: [["Tujuan", "Kantor pajak contoh"], ["Durasi", "Per jam"]] }),
    my(1, "kecil", hariKerja(-4), "14:00", "15:00", "no", "Wawancara kandidat staf", { jenis: "internal", prioritas: 3, alasan: "Ruang dipakai kegiatan lain pada jam yang sama.", detail: [["Peserta", "Pemohon contoh D"]] }),
]);
export const tambahBooking = (rec) => {
    const n = Math.max(0, ...mine.map((m) => +m.id.slice(3))) + 1;
    const b = my(n, rec.res, rec.tgl, rec.mulai, rec.selesai, "wait", rec.keperluan, { ...rec, dibuat: new Date() });
    mine.unshift(b);
    return b;
};
export const batalkanBooking = (id) => {
    const i = mine.findIndex((m) => m.id === id);
    if (i >= 0) mine.splice(i, 1);
};

/** Booking satu minggu: pola digeser (indeks minggu mod 3) agar tiap minggu tidak persis sama, ditambah booking milik pengguna. */
export function bookingMinggu(indeksMinggu) {
    const geser = ((indeksMinggu % 3) + 3) % 3;
    const senin = new Date(startOfWeek(new Date()).getTime() + indeksMinggu * 7 * DAY_MS);
    const milik = [];
    for (const m of mine) {
        if (m.status === "no") continue;
        for (let d = new Date(m.tgl), n = 1; d <= (m.tglAkhir || m.tgl); d.setDate(d.getDate() + 1), n++) {
            const hari = Math.round((new Date(d.getFullYear(), d.getMonth(), d.getDate()) - senin) / DAY_MS);
            if (hari < 0 || hari > 5) continue;
            milik.push({ id: m.id + (m.tglAkhir ? "-" + n : ""), res: m.res, hari, mulai: m.tglAkhir ? "08:00" : m.mulai, selesai: m.tglAkhir ? "17:00" : m.selesai, nama: PEMOHON.nama, dept: PEMOHON.divisi, keperluan: m.keperluan, status: m.status, mine: true });
        }
    }
    return [...milik, ...POLA.map(([res, hari, mulai, selesai, nama, dept, keperluan, status], i) => ({
        id: "BK-" + String(i + 1).padStart(3, "0"),
        res,
        hari: (hari + geser) % 6,
        mulai,
        selesai,
        nama,
        dept,
        keperluan,
        status,
    }))].sort((a, b) => a.hari - b.hari || jam(a.mulai) - jam(b.mulai) || a.res.localeCompare(b.res));
}

/** Booking tempat itu pada satu tanggal, urut menurut jam. */
export function bookingHari(res, tgl) {
    const off = Math.round((startOfWeek(tgl) - startOfWeek(new Date())) / (7 * DAY_MS));
    const hari = (tgl.getDay() + 6) % 7;
    return bookingMinggu(off).filter((b) => b.res === res && b.hari === hari);
}
/** Booking lain yang jamnya beririsan di tempat dan tanggal yang sama (menunggu maupun disetujui), atau null. */
export const bentrok = (res, tgl, mulai, selesai) => bookingHari(res, tgl).find((b) => jam(b.mulai) < jam(selesai) && jam(mulai) < jam(b.selesai)) || null;

export const PRIORITAS = { 1: "Prioritas 1: Direksi / CEO (tertinggi)", 2: "Prioritas 2: Manajer / Kepala Divisi", 3: "Prioritas 3: Staf / Karyawan" };
