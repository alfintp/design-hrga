/*
 * Data contoh untuk lab desain. Bukan data asli perusahaan: nama pemohon dan nomor dokumen sengaja generik.
 * status: wait (Menunggu), ok (Disetujui), bad (Ditolak).
 */
export const STATUS_LABEL = { wait: "Menunggu", ok: "Disetujui", bad: "Ditolak" };

const J = ["Surat Cuti", "Surat Izin", "Surat Lembur"];
const S = ["wait", "ok", "wait", "bad", "ok", "wait", "wait", "ok", "bad", "wait", "ok", "wait"];
const H = [3, 1, 2, 5, 1, 2, 4, 1, 3, 2, 1, 6];

export const ROWS = S.map((status, i) => ({
    no: "DOK-" + String(i + 1).padStart(4, "0"),
    jenis: J[i % 3],
    pemohon: "Pemohon contoh " + String.fromCharCode(65 + i),
    hari: H[i],
    status,
}));

export const JENIS_OPTIONS = J.map((j) => ({ value: j, label: j }));
export const STATUS_OPTIONS = Object.entries(STATUS_LABEL).map(([value, label]) => ({ value, label }));

/*
 * Daftar panjang untuk halaman Pending Approvals (data contoh, bukan data asli): 37 dokumen, sebagian besar menunggu.
 */
const NAMA = ["Pemohon contoh A", "Pemohon contoh B", "Pemohon contoh C", "Pemohon contoh D", "Pemohon contoh E", "Pemohon contoh F", "Pemohon contoh G", "Pemohon contoh H"];
const POLA = ["wait", "wait", "ok", "wait", "bad", "wait", "wait", "ok", "wait", "wait", "bad", "wait", "ok", "wait", "wait"];
const HARI_POLA = [1, 2, 1, 3, 1, 2, 4, 1, 2, 3, 1, 5, 2, 1, 3, 6, 1, 2, 4, 1];
export const ROWS_LONG = Array.from({ length: 37 }, (_, i) => ({
    no: "DOK-" + String(i + 1).padStart(4, "0"),
    jenis: J[(i * 2 + (i >> 2)) % 3],
    pemohon: NAMA[(i * 3) % NAMA.length],
    hari: HARI_POLA[i % HARI_POLA.length],
    status: POLA[i % POLA.length],
}));

/* ===== Data contoh untuk Dashboard Produksi dan panel TWR (bukan data asli) ===== */
export const LINI = [
    { nama: "Lini A", target: 120, aktual: 104 },
    { nama: "Lini B", target: 90, aktual: 93 },
    { nama: "Lini C", target: 150, aktual: 117 },
    { nama: "Lini D", target: 60, aktual: 48 },
];
export const PERIODE_OPTIONS = [
    { value: "hari", label: "Hari ini" },
    { value: "minggu", label: "Minggu ini" },
    { value: "bulan", label: "Bulan ini" },
];
// pengali target per periode dan faktor capaian contoh, supaya angka tiap periode berbeda
export const PERIODE_KALI = { hari: [1, 1], minggu: [5, 1.02], bulan: [22, 0.97] };

export const TWR_AWAL = [
    { id: "TWR-0001", fasilitas: "Gedung A", tingkat: "Tinggi", pekerjaan: "Perbaikan pendingin ruangan", tanggal: "2026-12-02" },
    { id: "TWR-0002", fasilitas: "Gudang 1", tingkat: "Sedang", pekerjaan: "Penggantian lampu area bongkar muat", tanggal: "2026-12-03" },
    { id: "TWR-0003", fasilitas: "Kantin", tingkat: "Rendah", pekerjaan: "Pengecekan keran wastafel", tanggal: "2026-12-03" },
    { id: "TWR-0004", fasilitas: "Lini C", tingkat: "Tinggi", pekerjaan: "Penyetelan sabuk konveyor", tanggal: "2026-12-04" },
    { id: "TWR-0005", fasilitas: "Parkiran", tingkat: "Rendah", pekerjaan: "Pengecatan ulang marka", tanggal: "2026-12-04" },
];
