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

