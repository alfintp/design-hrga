/*
 * Data contoh halaman Buat Dokumen (bukan data asli). Jenis dokumen dan urutannya mengikuti halaman asli
 * (Pages/EmploymentDocuments/Index.vue di aplikasi HRGA). modul: jenis yang di aplikasi asli membuka modul sendiri, bukan form ini.
 * fields: isian khusus tiap jenis (ringkas dari Create.vue asli), cukup untuk memperlihatkan bentuk form per jenis.
 */
const TGL = { k: "tgl", label: "Tanggal", type: "date", req: true };
const KET = (label = "Keterangan", req = false) => ({ k: "ket", label, type: "textarea", req, wide: true });

export const DOC_TYPES = [
    {
        id: "perjalanan", label: "Surat Ijin Perjalanan Dinas", short: "Perjalanan Dinas", icon: "Plane",
        desc: "Ijin perjalanan dinas ke luar kota atau kantor cabang",
        fields: [
            { k: "tujuan", label: "Tempat tujuan", type: "text", req: true, ph: "Contoh: Kantor cabang contoh" },
            { k: "berangkat", label: "Tanggal berangkat", type: "date", req: true },
            { k: "pulang", label: "Tanggal pulang", type: "date", req: true, after: "berangkat" },
            KET("Keperluan", true),
        ],
    },
    {
        id: "tidak_masuk", label: "Surat Permohonan Tidak Masuk Kerja", short: "Tidak Masuk Kerja", icon: "FileText",
        desc: "Permohonan ijin tidak masuk kerja karena sakit atau keperluan",
        fields: [
            { k: "jenis", label: "Alasan", type: "select", req: true, options: ["Sakit", "Keperluan keluarga", "Lainnya"] },
            { k: "mulai", label: "Tanggal mulai", type: "date", req: true },
            { k: "selesai", label: "Tanggal selesai", type: "date", req: true, after: "mulai" },
            { k: "pelimpahan", label: "Pelimpahan tugas", type: "text", ph: "Siapa yang menggantikan" },
            KET(),
        ],
    },
    {
        id: "lembur", label: "Surat Perintah Lembur", short: "Perintah Lembur", icon: "Clock3",
        desc: "Perintah kerja lembur di luar jam kerja normal",
        fields: [
            { ...TGL, k: "tgl", label: "Tanggal lembur" },
            { k: "lokasi", label: "Lokasi", type: "text", req: true },
            { k: "jm", label: "Jam mulai", type: "time", req: true },
            { k: "js", label: "Jam selesai", type: "time", req: true },
            KET("Uraian tugas", true),
        ],
    },
    {
        id: "cuti", label: "Surat Keterangan Cuti", short: "Keterangan Cuti", icon: "CalendarDays",
        desc: "Cuti tahunan, menikah, melahirkan, atau cuti lainnya",
        fields: [
            { k: "jenis", label: "Jenis cuti", type: "select", req: true, options: ["Cuti tahunan", "Cuti menikah", "Cuti melahirkan", "Cuti lainnya"] },
            { k: "mulai", label: "Tanggal mulai", type: "date", req: true },
            { k: "selesai", label: "Tanggal selesai", type: "date", req: true, after: "mulai" },
            { k: "alamat", label: "Alamat selama cuti", type: "text" },
            KET(),
        ],
    },
    {
        id: "pribadi", label: "Surat Ijin Keperluan Pribadi", short: "Keperluan Pribadi", icon: "BriefcaseBusiness",
        desc: "Datang terlambat, pulang awal, atau keluar untuk urusan pribadi",
        fields: [
            { k: "jenis", label: "Jenis keperluan", type: "select", req: true, options: ["Datang terlambat", "Pulang awal", "Keluar sebentar"] },
            TGL,
            { k: "keluar", label: "Jam keluar", type: "time", req: true },
            { k: "kembali", label: "Jam kembali", type: "time" },
            KET("Keperluan", true),
        ],
    },
    {
        id: "tenaga_kerja", label: "Formulir Permintaan Tenaga Kerja", short: "Permintaan Tenaga Kerja", icon: "Users",
        desc: "Permintaan penambahan atau pergantian tenaga kerja baru",
        fields: [
            { k: "jenis", label: "Jenis permintaan", type: "select", req: true, options: ["Penambahan", "Pergantian"] },
            { k: "jabatan", label: "Jabatan yang dibutuhkan", type: "text", req: true },
            { k: "jumlah", label: "Jumlah kebutuhan", type: "number", req: true },
            { k: "mulai", label: "Tanggal mulai kerja", type: "date", req: true },
            KET("Deskripsi jabatan", true),
        ],
    },
    {
        id: "keluar_kantor", label: "Form Ijin Keluar Kantor", short: "Ijin Keluar Kantor", icon: "DoorOpen",
        desc: "Ijin keluar kantor saat jam kerja untuk keperluan operasional",
        fields: [
            TGL,
            { k: "keluar", label: "Jam keluar", type: "time", req: true },
            { k: "tujuan", label: "Tujuan keluar", type: "text", req: true },
            KET("Keperluan", true),
        ],
    },
    {
        id: "resign", label: "Pengunduran Diri", short: "Pengunduran Diri", icon: "LogOut",
        desc: "Offboarding: NDA, Surat Pernyataan, Exit Interview, dan Serah Terima (BAT)",
        modul: "Pengunduran Diri",
    },
    {
        id: "kecelakaan", label: "Form Kecelakaan Kerja", short: "Kecelakaan Kerja", icon: "HardHat",
        desc: "Laporkan kejadian kecelakaan kerja untuk ditindaklanjuti oleh atasan",
        modul: "Kecelakaan Kerja",
    },
    {
        id: "kinerja", label: "Penilaian Kinerja Karyawan", short: "Penilaian Kinerja", icon: "ClipboardCheck",
        desc: "Nilai karyawan, laporan dikirim ke admin HRGA untuk diproses",
        modul: "Penilaian Kinerja",
    },
];

/*
 * Status mengikuti backend asli: tab Menunggu = belum diputuskan akhir (pending dan persetujuan bertahap),
 * tab Diproses = sudah final (disetujui HRGA atau ditolak). st: wait, ok, bad.
 */
export const DOC_STATUS = {
    leader: { label: "Menunggu Leader", tone: "wait", final: false },
    spv: { label: "Menunggu SPV", tone: "wait", final: false },
    hrga: { label: "Menunggu HRGA", tone: "wait", final: false },
    ok: { label: "Disetujui", tone: "ok", final: true },
    tolak: { label: "Ditolak", tone: "bad", final: true },
};

const ST = ["leader", "hrga", "ok", "spv", "ok", "tolak", "leader", "ok", "hrga", "tolak", "ok", "ok", "spv", "ok"];
const TY = ["cuti", "lembur", "tidak_masuk", "perjalanan", "keluar_kantor", "pribadi", "cuti", "tenaga_kerja", "lembur", "tidak_masuk", "cuti", "keluar_kantor", "perjalanan", "pribadi"];
const ALL_TYPES = Object.fromEntries(DOC_TYPES.map((d) => [d.id, d]));
export const typeLabel = (id) => ALL_TYPES[id]?.label ?? id;

export const RIWAYAT_AWAL = ST.map((st, i) => ({
    id: "EMP-2026-" + String(14 - i).padStart(4, "0"),
    type: TY[i],
    tgl: new Date(2026, 11, 7 - Math.floor(i * 1.6)),
    st,
}));
