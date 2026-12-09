/*
 * Grup General Affairs dan PROTECH, halaman tambahan. Tugas Saya (FacilityDamageReport/MyTasks.vue di aplikasi asli): tugas TWR
 * yang ditugaskan ke teknisi, dimulai dengan rencana lalu dilaporkan selesai. Digital Checklist (DigitalChecklist.vue): petugas
 * mencatat hasil pengecekan area dan barang. Pending Approvals (DigitalChecklist/PendingApprovals.vue): leader menyetujui,
 * menolak, atau menugaskan tindak lanjut untuk checklist. Data contoh.
 */
import { R, ago, dayOf, dt, eq, nextNo, opt, pad, ymd } from "./util.js";

const TOAST = (title, desc = "") => ({ title, desc });

/* ===== Tugas Saya (TWR), dipakai bersama menu GA dan PROTECH ===== */
const TS = { todo: { label: "Belum dikerjakan", tone: "wait" }, doing: { label: "Sedang diproses", tone: "info" }, done: { label: "Selesai", tone: "ok" } };
const tk = (i, dest, fasilitas, jenis, plant, area, deadline, status, o = {}) => ({ id: "tk" + i, no: "TWR-" + pad(30 - i), dest, fasilitas, jenis, plant, area, deadline, status, keterangan: o.ket || "Laporan kerusakan dari pelapor, perlu ditindaklanjuti sesuai rencana kerja.", rencana: o.rencana || "", hasil: o.hasil || "", at: ago(i % 6) });
const tasks = R([
    tk(1, "GA", "AC Ruang Meeting Lt.2", "Perbaikan", "Kantor pusat", "Ruang meeting", "2026-12-09", "todo"), tk(2, "GA", "Keran wastafel kantin", "Penggantian komponen", "Kantor pusat", "Kantin", "2026-12-10", "todo"), tk(3, "PROTECH", "Lampu area packing", "Penggantian komponen", "Plant A", "Area produksi", "2026-12-08", "todo"),
    tk(4, "GA", "Pintu toilet lantai 1", "Perbaikan", "Kantor pusat", "Toilet", "2026-12-08", "doing", { rencana: "Ganti engsel dan gerendel, bawa suku cadang dari gudang." }), tk(5, "PROTECH", "Mesin pengemas sekunder", "Pengecekan", "Plant B", "Area produksi", "2026-12-11", "doing", { rencana: "Cek sensor dan kabel, lanjut kalibrasi bila perlu." }),
    tk(6, "GA", "Kursi ruang tunggu", "Perbaikan", "Kantor pusat", "Lobi dan resepsionis", "2026-12-04", "done", { rencana: "Kencangkan baut.", hasil: "Baut dikencangkan, kursi stabil kembali." }), tk(7, "PROTECH", "Lampu parkiran belakang", "Penggantian komponen", "Kantor pusat", "Parkiran", "2026-12-03", "done", { rencana: "Ganti lampu sorot.", hasil: "Diganti dengan lampu LED." }),
]);
export const tugas = (dest) => ({
    crumb: (dest === "GA" ? "General Affairs" : "PROTECH") + " / Tugas Saya", title: "Technical Work Request: Tugas Saya", description: "Tugas perbaikan yang ditugaskan kepada Anda. Mulai tugas dengan rencana pengerjaan, lalu kirim laporan penyelesaian.", unit: "tugas", rowLabel: (t) => t.fasilitas,
    rows: tasks,
    seg: { label: "Tujuan", options: [{ value: "dest", label: dest === "GA" ? "HRGA" : "PROTECH", match: (t) => t.dest === dest }, { value: "all", label: "Semua", match: () => true }] },
    stats: (r) => [{ label: "Belum dikerjakan", value: r.filter((t) => t.status === "todo").length, unit: "tugas", tone: "wait" }, { label: "Sedang diproses", value: r.filter((t) => t.status === "doing").length, unit: "tugas" }, { label: "Selesai", value: r.filter((t) => t.status === "done").length, unit: "tugas", tone: "ok" }],
    tabs: [{ value: "todo", label: "Belum dikerjakan", match: (t) => t.status === "todo" }, { value: "doing", label: "Sedang diproses", match: (t) => t.status === "doing" }, { value: "done", label: "Selesai", match: (t) => t.status === "done" }], tabsLabel: "Status tugas",
    search: { label: "Cari fasilitas atau area", placeholder: "Contoh: AC", text: (t) => [t.fasilitas, t.area, t.no].join(" ") },
    cols: [{ label: "Fasilitas", cell: (t) => t.fasilitas, link: true, bold: true, sub: (t) => t.no }, { label: "Pekerjaan", cell: (t) => t.jenis }, { label: "Lokasi", cell: (t) => t.plant, sub: (t) => t.area }, { label: "Deadline", nowrap: true, cell: (t) => dayOf(new Date(t.deadline)) }, { label: "Status", badge: (t) => TS[t.status] }],
    rowPrimary: (t) => t.status !== "done", rowVerb: (t) => ({ todo: "Mulai", doing: "Lapor", done: "Lihat" })[t.status],
    detail: {
        title: (t) => t.fasilitas, meta: (t) => `${t.no} / ${t.plant} / ${t.area}`, badges: (t) => [TS[t.status]],
        sections: [{ kind: "dl", items: (t) => [["Pekerjaan", t.jenis], ["Lokasi", t.plant], ["Area", t.area], ["Deadline", dayOf(new Date(t.deadline))]] }, { kind: "text", title: "Keterangan kerusakan", text: (t) => t.keterangan }, { kind: "note", tone: "info", text: (t) => "Rencana pengerjaan: " + t.rencana, show: (t) => !!t.rencana }, { kind: "note", tone: "info", text: (t) => "Laporan penyelesaian: " + t.hasil, show: (t) => !!t.hasil }],
        actions: (t) => t.status === "todo" ? [{ key: "mulai", label: "Mulai mengerjakan", title: "Mulai mengerjakan tugas?", desc: "Tulis rencana pengerjaan supaya pelapor tahu langkahnya.", note: "required", noteLabel: "Rencana pengerjaan", placeholder: "Jelaskan rencana pengerjaan", confirm: "Mulai tugas", run: (x, n) => { x.status = "doing"; x.rencana = n; return TOAST("Tugas " + x.fasilitas + " dimulai"); } }] : t.status === "doing" ? [{ key: "selesai", label: "Tandai selesai", title: "Kirim laporan selesai?", desc: "Jelaskan pekerjaan yang telah dilakukan. Pelapor akan memeriksanya.", note: "required", noteLabel: "Laporan penyelesaian", placeholder: "Jelaskan pekerjaan yang telah dilakukan", confirm: "Kirim laporan selesai", run: (x, n) => { x.status = "done"; x.hasil = n; return TOAST("Laporan " + x.fasilitas + " terkirim"); } }] : [],
    },
});

/* ===== Digital Checklist dan Pending Approvals (data bersama) ===== */
const CAT = ["Pengecekan AC", "Pengecekan Bangunan", "Pengecekan Kendaraan", "Pengecekan Listrik", "Pengecekan Kebersihan", "Pengecekan Peralatan Kantor"];
const cl = (i, kat, barang, lokasi, ok, status, o = {}) => ({ id: "cl" + i, no: i, kat, barang, lokasi, ok, status, at: ago(i % 8), by: o.by || "Petugas contoh " + "ABC"[i % 3], ket: ok ? "Kondisi baik." : o.ket || "Perlu tindak lanjut.", note: o.note || "", tugas: o.tugas || "" });
const cls = R([
    cl(1, CAT[0], "AC Ruang Meeting", "Lantai 2, Ruang Rapat", false, "pending", { ket: "Tidak dingin dan berisik." }), cl(2, CAT[1], "Plafon ruang tunggu", "Lantai 1, Lobi", false, "pending", { ket: "Ada noda rembesan air." }), cl(3, CAT[3], "Panel listrik gudang", "Plant A, Gudang", false, "pending", { ket: "Kabel terkelupas." }),
    cl(4, CAT[4], "Toilet lantai 1", "Lantai 1", true, "pending"), cl(5, CAT[5], "Printer resepsionis", "Lantai 1, Resepsionis", false, "pending", { ket: "Sering macet kertas." }), cl(6, CAT[2], "Mobil operasional B 1234 XY", "Parkiran", false, "approved", { ket: "Oli rembes.", tugas: "Tim MTC, servis berkala" }),
    cl(7, CAT[0], "AC Lobi", "Lantai 1", true, "approved"), cl(8, CAT[1], "Pintu darurat", "Plant A", false, "rejected", { ket: "Engsel longgar.", note: "Data lokasi kurang jelas, ulangi pengecekan." }),
]);
const CLS = { pending: { label: "Menunggu approval", tone: "wait" }, approved: { label: "Disetujui", tone: "ok" }, rejected: { label: "Ditolak", tone: "bad" } };
/* Data tambahan untuk menguji pagination: 108 checklist contoh (60 menunggu, 30 disetujui, 18 ditolak), berpola supaya hasilnya selalu sama. */
const BARANG = [["Pengecekan AC", ["AC ruang rapat", "AC lobi", "AC ruang kerja", "AC gudang"]], ["Pengecekan Bangunan", ["Plafon", "Pintu darurat", "Lantai", "Dinding"]], ["Pengecekan Kendaraan", ["Mobil operasional", "Motor kurir", "Forklift", "Truk box"]], ["Pengecekan Listrik", ["Panel listrik", "Lampu koridor", "Stop kontak", "Genset"]], ["Pengecekan Kebersihan", ["Toilet", "Pantry", "Area parkir", "Tempat sampah"]], ["Pengecekan Peralatan Kantor", ["Printer", "Proyektor", "Dispenser", "Mesin fotokopi"]]];
const LOK = ["Lantai 1", "Lantai 2", "Plant A", "Plant B", "Gudang", "Parkiran", "Lobi", "Kantin"];
const KET_NOK = ["Perlu perbaikan segera.", "Ada kerusakan ringan.", "Tidak berfungsi normal.", "Perlu penggantian komponen.", "Ada kebocoran.", "Berisik saat dipakai."];
const GEN = Array.from({ length: 108 }, (_, k) => {
    const i = 9 + k, [kat, brg] = BARANG[k % 6], nama = brg[(k >> 1) % 4] + " " + (1 + (k % 9));
    const status = k < 60 ? "pending" : k < 90 ? "approved" : "rejected";
    const row = cl(i, kat, nama, LOK[(k * 3) % 8] + (k % 2 ? ", Area " + "ABC"[k % 3] : ""), k % 3 === 0, status, { ket: KET_NOK[k % 6], note: status === "rejected" ? "Data kurang jelas, ulangi pengecekan." : "" });
    row.at = ago(k % 45);
    return row;
});
cls.push(...GEN);
export const dc = {
    crumb: "General Affairs / Digital Checklist", title: "Digital Checklist HRGA", description: "Catat hasil pengecekan area dan barang, lalu kirim untuk disetujui leader.", unit: "checklist", rowLabel: (c) => c.barang,
    rows: cls,
    stats: (r) => [{ label: "Checklist bulan ini", value: r.length }, { label: "NOT OK", value: r.filter((c) => !c.ok).length, tone: "bad" }, { label: "Menunggu approval", value: r.filter((c) => c.status === "pending").length, tone: "wait" }],
    seg: { label: "Hasil", options: [{ value: "all", label: "Semua", match: () => true }, { value: "nok", label: "NOT OK", match: (c) => !c.ok }, { value: "ok", label: "OK", match: (c) => c.ok }] },
    search: { label: "Cari barang atau lokasi", placeholder: "Contoh: AC ruang meeting", text: (c) => [c.barang, c.lokasi, c.kat].join(" ") },
    filters: [{ key: "kat", label: "Kategori", empty: "Semua kategori", options: opt(CAT), test: eq("kat") }, { key: "st", label: "Status approval", empty: "Semua status", options: Object.entries(CLS).map(([value, v]) => ({ value, label: v.label })), test: eq("status") }],
    cols: [{ label: "Tanggal cek", nowrap: true, cell: (c) => dayOf(c.at) }, { label: "Barang", cell: (c) => c.barang, link: true, bold: true, sub: (c) => c.kat }, { label: "Lokasi", cell: (c) => c.lokasi }, { label: "Hasil", badge: (c) => (c.ok ? { label: "OK", tone: "ok" } : { label: "NOT OK", tone: "bad" }) }, { label: "Keterangan", cell: (c) => c.ket }, { label: "Approval", badge: (c) => CLS[c.status] }],
    detail: { title: (c) => c.barang, meta: (c) => `${c.kat} / ${c.lokasi} / ${dayOf(c.at)}`, badges: (c) => [c.ok ? { label: "OK", tone: "ok" } : { label: "NOT OK", tone: "bad" }, CLS[c.status]], sections: [{ kind: "dl", items: (c) => [["Kategori", c.kat], ["Barang", c.barang], ["Lokasi", c.lokasi], ["Dicek oleh", c.by], ["Tanggal cek", dayOf(c.at)]] }, { kind: "text", title: "Keterangan", text: (c) => c.ket }, { kind: "note", tone: "wait", text: (c) => "Ditolak leader: " + c.note, show: (c) => c.status === "rejected" }, { kind: "note", tone: "info", text: (c) => "Tindak lanjut: " + c.tugas, show: (c) => !!c.tugas }] },
    create: { button: "Tambah checklist baru", title: "Tambah checklist baru", submit: "Kirim checklist", fields: [{ k: "tgl", label: "Tanggal cek", type: "date", req: true, def: ymd(new Date(2026, 11, 7)) }, { k: "kat", label: "Kategori", type: "select", options: CAT, req: true }, { k: "barang", label: "Nama barang", req: true, ph: "Contoh: AC Ruang Meeting" }, { k: "lokasi", label: "Lokasi", req: true, ph: "Contoh: Lantai 2, Ruang Rapat" }, { k: "hasil", label: "Status", type: "select", options: ["OK", "NOT OK"], req: true }, { k: "ket", label: "Keterangan", type: "textarea", ph: "Catatan singkat atau tindak lanjut yang dibutuhkan" }], make: (v) => ({ ...cl(cls.length + 1, v.kat, v.barang.trim(), v.lokasi.trim(), v.hasil === "OK", "pending", { ket: v.ket.trim() || undefined }), at: new Date(v.tgl + "T08:00:00"), by: "Pemohon contoh A" }), toast: (r) => TOAST("Checklist " + r.barang + " terkirim", "Menunggu approval leader.") },
};
export const pending = {
    crumb: "General Affairs / Pending Approvals", title: "Approval Checklist", description: "Setujui, tolak, atau tugaskan tindak lanjut untuk checklist yang masuk.", unit: "checklist", rowLabel: (c) => c.barang,
    rows: cls,
    stats: (r) => [{ label: "Menunggu", value: r.filter((c) => c.status === "pending").length, tone: "wait" }, { label: "Disetujui", value: r.filter((c) => c.status === "approved").length, tone: "ok" }, { label: "Ditolak", value: r.filter((c) => c.status === "rejected").length, tone: "bad" }],
    tabs: [{ value: "p", label: "Menunggu", match: (c) => c.status === "pending" }, { value: "a", label: "Disetujui", match: (c) => c.status === "approved" }, { value: "r", label: "Ditolak", match: (c) => c.status === "rejected" }], tabsLabel: "Status checklist",
    search: { label: "Cari nama user, plant, atau lokasi", placeholder: "Contoh: lantai 2", text: (c) => [c.by, c.lokasi, c.barang].join(" ") },
    filters: [{ key: "kat", label: "Kategori", empty: "Semua kategori", options: opt(CAT), test: eq("kat") }],
    cols: [{ label: "No", num: true, cell: (c) => c.no }, { label: "Kategori", cell: (c) => c.kat, link: true, bold: true, sub: (c) => c.barang }, { label: "Dibuat oleh", cell: (c) => c.by }, { label: "Jadwal", nowrap: true, cell: (c) => dayOf(c.at) }, { label: "Lokasi", cell: (c) => c.lokasi }, { label: "Hasil", badge: (c) => (c.ok ? { label: "OK", tone: "ok" } : { label: "NOT OK", tone: "bad" }) }],
    rowPrimary: (c) => c.status === "pending", rowVerb: (c) => (c.status === "pending" ? "Tinjau" : "Lihat"),
    detail: {
        title: (c) => c.barang, meta: (c) => `${c.kat} / ${c.lokasi} / ${c.by}`, badges: (c) => [c.ok ? { label: "OK", tone: "ok" } : { label: "NOT OK", tone: "bad" }, CLS[c.status]],
        sections: [{ kind: "dl", items: (c) => [["Kategori", c.kat], ["Barang", c.barang], ["Lokasi", c.lokasi], ["Dibuat oleh", c.by], ["Jadwal", dayOf(c.at)]] }, { kind: "text", title: "Keterangan", text: (c) => c.ket }, { kind: "note", tone: "wait", text: (c) => "Ditolak: " + c.note, show: (c) => c.status === "rejected" }, { kind: "note", tone: "info", text: (c) => "Tindak lanjut ditugaskan: " + c.tugas, show: (c) => !!c.tugas }],
        actions: (c) => c.status !== "pending" ? [] : [
            { key: "tolak", label: "Tolak", variant: "destructive", title: "Tolak checklist?", desc: "Petugas perlu mengulang pengecekan.", note: "required", noteLabel: "Alasan penolakan", placeholder: "Tuliskan alasan penolakan", confirm: "Tolak checklist", kind: "bad", run: (x, n) => { x.status = "rejected"; x.note = n; return TOAST("Checklist " + x.barang + " ditolak", n); } },
            !c.ok && { key: "tugas", label: "Tugaskan tindak lanjut", variant: "outline", title: "Tugaskan tindak lanjut", desc: "Checklist disetujui dan tim menerima tugas perbaikan.", note: "required", noteLabel: "Instruksi untuk tim", placeholder: "Tuliskan instruksi tindak lanjut", confirm: "Tugaskan", run: (x, n) => { x.status = "approved"; x.tugas = n; return TOAST("Tugas tindak lanjut dibuat", x.barang); } },
            { key: "setuju", label: "Setujui", title: "Setujui checklist?", desc: "Checklist dinyatakan final.", note: "none", confirm: "Ya, setujui", run: (x) => { x.status = "approved"; return TOAST("Checklist " + x.barang + " disetujui"); } },
        ],
    },
};
