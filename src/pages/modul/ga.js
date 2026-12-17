/*
 * Grup General Affairs, halaman tambahan. Digital Checklist (DigitalChecklist.vue): petugas
 * mencatat hasil pengecekan area dan barang. Pending Approvals (DigitalChecklist/PendingApprovals.vue): leader menyetujui,
 * menolak, atau menugaskan tindak lanjut untuk checklist. Data contoh.
 */
import { R, ago, dayOf, eq, opt } from "./util.js";
import { DC_CATS } from "./dcdata.js";

const TOAST = (title, desc = "") => ({ title, desc });

/* ===== Digital Checklist dan Pending Approvals (data bersama) ===== */
// Kategori mengikuti ChecklistCategory di aplikasi asli (11 kategori). Enam pertama dipakai data contoh di bawah.
const URUT = ["pengecekan_ac", "pengecekan_bangunan", "pengecekan_kendaraan", "pengecekan_toilet", "pengecekan_ruangan", "pengecekan_wastafel", "pengecekan_tandon", "pengecekan_apar", "pengecekan_filter_air", "pengecekan_ahu", "pengecekan_exhaust"];
export const CAT = URUT.map((c) => DC_CATS.find((x) => x.code === c).name);
export const cl = (i, kat, barang, lokasi, ok, status, o = {}) => ({ id: "cl" + i, no: i, kat, barang, lokasi, ok, status, at: ago(i % 8), by: o.by || "Petugas contoh " + "ABC"[i % 3], ket: ok ? "Kondisi baik." : o.ket || "Perlu tindak lanjut.", note: o.note || "", tugas: o.tugas || "" });
export const cls = R([
    cl(1, CAT[0], "AC Ruang Meeting", "Lantai 2, Ruang Rapat", false, "pending", { ket: "Tidak dingin dan berisik." }), cl(2, CAT[1], "Plafon ruang tunggu", "Lantai 1, Lobi", false, "pending", { ket: "Ada noda rembesan air." }), cl(3, CAT[3], "Toilet gudang", "Plant A, Gudang", false, "pending", { ket: "Keran bocor." }),
    cl(4, CAT[4], "Ruang meeting lantai 1", "Lantai 1", true, "pending"), cl(5, CAT[5], "Wastafel lobi", "Lantai 1, Lobi", false, "pending", { ket: "Saluran pembuangan lambat." }), cl(6, CAT[2], "Mobil operasional B 1234 XY", "Parkiran", false, "approved", { ket: "Oli rembes.", tugas: "Tim MTC, servis berkala" }),
    cl(7, CAT[0], "AC Lobi", "Lantai 1", true, "approved"), cl(8, CAT[1], "Pintu darurat", "Plant A", false, "rejected", { ket: "Engsel longgar.", note: "Data lokasi kurang jelas, ulangi pengecekan." }),
]);
const CLS = { pending: { label: "Menunggu approval", tone: "wait" }, approved: { label: "Disetujui", tone: "ok" }, rejected: { label: "Ditolak", tone: "bad" } };
/* Data tambahan untuk menguji pagination: 480 checklist contoh (280 menunggu, 130 disetujui, 70 ditolak), berpola supaya hasilnya selalu sama. */
const BARANG = [["Pengecekan AC", ["AC ruang rapat", "AC lobi", "AC ruang kerja", "AC gudang"]], ["Pengecekan Bangunan", ["Plafon", "Pintu darurat", "Lantai", "Dinding"]], ["Pengecekan Kendaraan", ["Mobil operasional", "Motor kurir", "Forklift", "Truk box"]], ["Pengecekan Toilet", ["Toilet lantai 1", "Toilet lantai 2", "Toilet pria", "Toilet wanita"]], ["Pengecekan Ruangan", ["Ruang meeting", "Ruang kerja", "Lobi", "Kantin"]], ["Pengecekan Wastafel", ["Wastafel lobi", "Wastafel pantry", "Wastafel toilet", "Wastafel kantin"]]];
const LOK = ["Lantai 1", "Lantai 2", "Plant A", "Plant B", "Gudang", "Parkiran", "Lobi", "Kantin"];
const KET_NOK = ["Perlu perbaikan segera.", "Ada kerusakan ringan.", "Tidak berfungsi normal.", "Perlu penggantian komponen.", "Ada kebocoran.", "Berisik saat dipakai."];
const GEN = Array.from({ length: 480 }, (_, k) => {
    const i = 9 + k, [kat, brg] = BARANG[k % 6], nama = brg[(k >> 1) % 4] + " " + (1 + (k % 9));
    const status = k < 280 ? "pending" : k < 410 ? "approved" : "rejected";
    const row = cl(i, kat, nama, LOK[(k * 3) % 8] + (k % 2 ? ", Area " + "ABC"[k % 3] : ""), k % 3 === 0, status, { ket: KET_NOK[k % 6], note: status === "rejected" ? "Data kurang jelas, ulangi pengecekan." : "" });
    row.at = ago(k % 45);
    return row;
});
cls.push(...GEN);
export const dc = {
    crumb: "General Affairs / Digital Checklist", back: "dc", backLabel: "Digital Checklist", title: "Riwayat Checklist", description: "Riwayat pengecekan yang sudah dikirim, beserta hasil dan status approval leader.", unit: "checklist", rowLabel: (c) => c.barang,
    rows: cls,
    stats: (r) => [{ label: "Checklist bulan ini", value: r.length }, { label: "NOT OK", value: r.filter((c) => !c.ok).length, tone: "bad" }, { label: "Menunggu approval", value: r.filter((c) => c.status === "pending").length, tone: "wait" }],
    seg: { label: "Hasil", options: [{ value: "all", label: "Semua", match: () => true }, { value: "nok", label: "NOT OK", match: (c) => !c.ok }, { value: "ok", label: "OK", match: (c) => c.ok }] },
    search: { label: "Cari barang atau lokasi", placeholder: "Contoh: AC ruang meeting", text: (c) => [c.barang, c.lokasi, c.kat].join(" ") },
    filters: [{ key: "kat", label: "Kategori", empty: "Semua kategori", options: opt(CAT), test: eq("kat") }, { key: "st", label: "Status approval", empty: "Semua status", options: Object.entries(CLS).map(([value, v]) => ({ value, label: v.label })), test: eq("status") }],
    cols: [{ label: "Tanggal cek", nowrap: true, cell: (c) => dayOf(c.at) }, { label: "Barang", cell: (c) => c.barang, link: true, bold: true, sub: (c) => c.kat }, { label: "Lokasi", cell: (c) => c.lokasi }, { label: "Hasil", badge: (c) => (c.ok ? { label: "OK", tone: "ok" } : { label: "NOT OK", tone: "bad" }) }, { label: "Keterangan", cell: (c) => c.ket }, { label: "Approval", badge: (c) => CLS[c.status] }],
    detail: { title: (c) => c.barang, meta: (c) => `${c.kat} / ${c.lokasi} / ${dayOf(c.at)}`, badges: (c) => [c.ok ? { label: "OK", tone: "ok" } : { label: "NOT OK", tone: "bad" }, CLS[c.status]], sections: [{ kind: "dl", items: (c) => [["Kategori", c.kat], ["Barang", c.barang], ["Lokasi", c.lokasi], ["Dicek oleh", c.by], ["Tanggal cek", dayOf(c.at)]] }, { kind: "text", title: "Keterangan", text: (c) => c.ket }, { kind: "note", tone: "wait", text: (c) => "Ditolak leader: " + c.note, show: (c) => c.status === "rejected" }, { kind: "note", tone: "info", text: (c) => "Tindak lanjut: " + c.tugas, show: (c) => !!c.tugas }] },
    create: { button: "Isi checklist baru", page: "dc" },
};
/* Approval checklist mengikuti DigitalChecklist/PendingApprovals.vue dan Detail.vue: kolom daftar, lalu halaman detail berisi kepala pengecekan, tabel butir, dan catatan approval. Butir dan plant di lab adalah contoh turunan dari baris. */
const plantOf = (c) => (c.no % 3 === 0 ? "Pasuruan" : "Surabaya SIER");
const butir = (c) => (DC_ITEMS[c.kat] || []).map(([n, krit], k) => {
    const gagal = !c.ok && k === c.no % (DC_ITEMS[c.kat].length);
    return [k + 1, n, krit, gagal ? "NOT OK" : "OK", gagal ? c.ket : "-"];
});
const AKSI_P = [{ label: "No", num: true, cell: (c) => c.no }, { label: "Kategori", cell: (c) => c.kat, link: true, bold: true, sub: (c) => "#" + c.id.slice(2) }, { label: "Dibuat oleh", cell: (c) => c.by, sub: () => "HRGA" }, { label: "Jadwal", nowrap: true, cell: (c) => dayOf(c.at) }, { label: "Lokasi", cell: (c) => plantOf(c), sub: (c) => c.lokasi }];
export const pending = {
    crumb: "General Affairs / Pending Approvals", title: "Approval Checklist", description: "Setujui, tolak, atau tugaskan tindak lanjut untuk checklist yang masuk.", unit: "checklist", rowLabel: (c) => c.kat + " #" + c.id.slice(2),
    rows: cls,
    stats: (r) => [{ label: "Menunggu", value: r.filter((c) => c.status === "pending").length, tone: "wait" }, { label: "Disetujui", value: r.filter((c) => c.status === "approved").length, tone: "ok" }, { label: "Ditolak", value: r.filter((c) => c.status === "rejected").length, tone: "bad" }],
    tabs: [{ value: "p", label: "Menunggu", match: (c) => c.status === "pending" }, { value: "a", label: "Disetujui", match: (c) => c.status === "approved", cols: [...AKSI_P, { label: "Diproses", cell: () => "Leader contoh A" }] }, { value: "r", label: "Ditolak", match: (c) => c.status === "rejected", cols: [...AKSI_P, { label: "Diproses", cell: () => "Leader contoh A" }] }], tabsLabel: "Status checklist",
    search: { label: "Cari nama user, plant, atau lokasi", placeholder: "Contoh: lantai 2", text: (c) => [c.by, c.lokasi, plantOf(c)].join(" ") },
    filters: [{ key: "kat", label: "Kategori", empty: "Semua kategori", options: opt(CAT), test: eq("kat") }],
    cols: AKSI_P,
    rowPrimary: (c) => c.status === "pending", rowVerb: (c) => (c.status === "pending" ? "Tinjau" : "Lihat"),
    detail: {
        page: true,
        title: (c) => c.kat, meta: (c) => `#${c.id.slice(2)} / ${plantOf(c)} / ${c.by}`, badges: (c) => [CLS[c.status]],
        sections: [
            { kind: "dl", title: "Informasi pengecekan", items: (c) => [["Tanggal", dayOf(c.at)], ["Periode", dayOf(c.at).slice(3)], ["Sub kategori", c.barang], ["Plant", plantOf(c)], ["Lokasi", c.lokasi], ...(c.kat === "Pengecekan Kendaraan" ? [["Jenis mobil", JENIS_MOBIL[c.no % JENIS_MOBIL.length]], ["Bensin", "50%"]] : [])] },
            { kind: "table", title: "Butir pengecekan", head: ["No", "Komponen", "Kriteria", "Hasil", "Keterangan"], minWidth: 620, rows: butir },
            { kind: "dl", title: "Pembuat", items: (c) => [["Dibuat oleh", c.by], ["Divisi", "HRGA"], ["Tanggal dibuat", dayOf(c.at)]] },
            { kind: "note", tone: "wait", title: "Catatan approval", text: (c) => "Ditolak: " + c.note, show: (c) => c.status === "rejected" },
            { kind: "note", tone: "info", text: (c) => "Tindak lanjut ditugaskan: " + c.tugas, show: (c) => !!c.tugas },
        ],
        actions: (c) => c.status !== "pending" ? [] : [
            { key: "tolak", label: "Tolak", variant: "destructive", title: "Tolak checklist?", desc: "Petugas perlu mengulang pengecekan.", note: "required", noteLabel: "Alasan penolakan", placeholder: "Jelaskan alasan penolakan...", confirm: "Tolak checklist", kind: "bad", run: (x, n) => { x.status = "rejected"; x.note = n; return TOAST("Checklist " + x.kat + " ditolak", n); } },
            !c.ok && { key: "tugas", label: "Tugaskan tindak lanjut", variant: "outline", title: "Tugaskan tindak lanjut", desc: "Checklist disetujui dan tim menerima tugas perbaikan.", note: "required", noteLabel: "Instruksi untuk tim", placeholder: "Tuliskan instruksi tindak lanjut", confirm: "Tugaskan", run: (x, n) => { x.status = "approved"; x.tugas = n; return TOAST("Tugas tindak lanjut dibuat", x.barang); } },
            { key: "setuju", label: "Setujui", title: "Setujui checklist?", desc: "Checklist dinyatakan final.", note: "optional", noteLabel: "Catatan approval", placeholder: "Tambahkan catatan...", confirm: "Ya, setujui", run: (x) => { x.status = "approved"; return TOAST("Checklist " + x.kat + " disetujui"); } },
        ],
    },
};

/* Butir pemeriksaan contoh per kategori untuk halaman isi checklist (GaChecklistForm.vue). Butir asli datang dari basis data aplikasi. */
// Daftar butir per kategori, dipakai halaman approval: [komponen, kriteria].
export const DC_ITEMS = Object.fromEntries(DC_CATS.map((c) => [c.name, c.sections.flatMap((s) => s.items.map((i) => [i[0], i[1]]))]));
export const DC_LOK = { "Surabaya SIER": ["Lantai 1", "Lantai 2", "Ruang meeting", "Gudang", "Parkiran"], Pasuruan: ["Kantor", "Area loading", "Gudang barang jadi", "Pantry", "Halaman depan"] };
export const JENIS_MOBIL = ["Traga", "T120", "Expander", "HRV", "Innova"];
