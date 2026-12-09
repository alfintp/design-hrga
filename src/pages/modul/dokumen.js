/*
 * Grup Document Control. Kelola Dokumen (DocumentControl/Index.vue di aplikasi asli): daftar dokumen terkendali dengan nomor,
 * kategori, kepemilikan divisi, hak akses, revisi, halaman, status, dan tanggal efektif; revisi baru membuat versi baru.
 * Permohonan Unduh (DocumentControl/DownloadRequests.vue): permohonan karyawan untuk mengunduh dokumen yang aksesnya terbatas,
 * disetujui atau ditolak document control. Data contoh.
 */
import { R, ago, dayOf, dt, eq, nextNo, opt, pad } from "./util.js";

export const KAT = ["SOP", "Instruksi Kerja", "Formulir", "Kebijakan", "Spesifikasi", "Manual Mutu"];
export const DIV = ["HRGA", "QAQC", "Produksi", "Purchasing", "Warehouse", "Finance", "R&D", "IT"];
const AKSES = ["Semua karyawan", "Divisi pemilik", "Terbatas"];
const ST = { effective: { label: "Efektif", tone: "ok" }, review: { label: "Dalam review", tone: "wait" }, draft: { label: "Draft", tone: "info" }, obsolete: { label: "Obsolete", tone: "bad" } };
const doc = (i, nama, kat, div, akses, rev, hal, status) => ({ id: "dc" + i, no: "DOC-" + pad(i, 3), nama, kat, div, akses, rev, hal, status, at: ago(30 + i * 3), hist: Array.from({ length: rev + 1 }, (_, k) => ({ rev: rev - k, at: ago(30 + i * 3 + k * 60), by: "Document control contoh", ket: k === rev ? "Penerbitan pertama" : "Perbaikan isi prosedur dan lampiran" })) });
export const docRows = R([
    doc(1, "Prosedur penerimaan bahan baku", "SOP", "QAQC", "Divisi pemilik", 3, 12, "effective"), doc(2, "Instruksi kerja pengoperasian oven", "Instruksi Kerja", "Produksi", "Divisi pemilik", 2, 6, "effective"), doc(3, "Formulir permohonan cuti", "Formulir", "HRGA", "Semua karyawan", 1, 2, "effective"),
    doc(4, "Kebijakan keselamatan dan kesehatan kerja", "Kebijakan", "HRGA", "Semua karyawan", 4, 18, "effective"), doc(5, "Spesifikasi tepung mocaf", "Spesifikasi", "R&D", "Terbatas", 5, 8, "review"), doc(6, "Prosedur pengadaan barang", "SOP", "Purchasing", "Divisi pemilik", 2, 14, "effective"),
    doc(7, "Manual mutu perusahaan", "Manual Mutu", "QAQC", "Semua karyawan", 6, 46, "effective"), doc(8, "Instruksi kerja penimbangan digital", "Instruksi Kerja", "IT", "Divisi pemilik", 0, 5, "draft"), doc(9, "Formulir serah terima barang", "Formulir", "Warehouse", "Divisi pemilik", 3, 2, "obsolete"), doc(10, "Prosedur pembayaran vendor", "SOP", "Finance", "Terbatas", 1, 9, "effective"),
]);
export const dckelola = {
    crumb: "Document Control / Kelola Dokumen", title: "Document Control", description: "Kelola dokumen terkendali: nomor, kategori, kepemilikan, hak akses, revisi, dan status.", unit: "dokumen", rowLabel: (r) => r.no,
    rows: docRows, minWidth: 1000,
    headActions: [{ label: "Activity log", run: () => ({ title: "Activity log", desc: "Di aplikasi asli ini membuka riwayat aktivitas dokumen. Riwayat revisi tiap dokumen ada di detail." }) }],
    stats: (r) => [{ label: "Total dokumen", value: r.length }, { label: "Efektif", value: r.filter((x) => x.status === "effective").length, tone: "ok" }, { label: "Dalam review", value: r.filter((x) => x.status === "review").length, tone: "wait" }, { label: "Obsolete", value: r.filter((x) => x.status === "obsolete").length, tone: "bad" }],
    search: { label: "Cari nomor atau nama dokumen", placeholder: "Contoh: SOP penerimaan", text: (r) => r.no + " " + r.nama },
    filters: [{ key: "kat", label: "Kategori", empty: "Semua kategori", options: opt(KAT), test: eq("kat") }, { key: "div", label: "Kepemilikan", empty: "Semua kepemilikan", options: opt(DIV), test: eq("div") }, { key: "st", label: "Status", empty: "Semua status", options: Object.entries(ST).map(([value, v]) => ({ value, label: v.label })), test: eq("status") }],
    cols: [
        { label: "No", num: true, cell: (r) => +r.id.slice(2) }, { label: "No. Dokumen", cell: (r) => r.no, link: true, nowrap: true }, { label: "Nama Dokumen", cell: (r) => r.nama, bold: true }, { label: "Kategori", cell: (r) => r.kat }, { label: "Kepemilikan", cell: (r) => r.div }, { label: "Hak Akses", cell: (r) => r.akses },
        { label: "Revisi", num: true, cell: (r) => "Rev. " + r.rev }, { label: "Hal", num: true, cell: (r) => r.hal }, { label: "Status", badge: (r) => ST[r.status] }, { label: "Tgl Efektif", nowrap: true, cell: (r) => dayOf(r.at) },
    ],
    detail: {
        title: (r) => r.nama, meta: (r) => `${r.no} / ${r.kat} / ${r.div} / Rev. ${r.rev}`, badges: (r) => [ST[r.status]],
        sections: [
            { kind: "dl", items: (r) => [["Nomor", r.no], ["Kategori", r.kat], ["Kepemilikan", r.div], ["Hak akses", r.akses], ["Revisi", "Rev. " + r.rev], ["Jumlah halaman", r.hal], ["Tanggal efektif", dayOf(r.at)]] },
            { kind: "table", title: "Riwayat revisi", head: ["Revisi", "Tanggal", "Oleh", "Keterangan"], minWidth: 520, rows: (r) => r.hist.map((h) => ["Rev. " + h.rev, dayOf(h.at), h.by, h.ket]) },
        ],
        actions: (r) => [
            r.status !== "obsolete" && { key: "revisi", label: "Unggah revisi baru", variant: "outline", title: "Unggah revisi baru?", desc: "File baru membuat versi Rev. " + (r.rev + 1) + ", versi lama tetap tersimpan di riwayat.", note: "required", noteLabel: "Ringkasan perubahan", placeholder: "Apa yang berubah pada revisi ini", confirm: "Unggah revisi", closes: false, run: (x, n) => { x.rev += 1; x.at = new Date(); x.status = "review"; x.hist.unshift({ rev: x.rev, at: new Date(), by: "Document control contoh", ket: n }); return { title: x.no + " menjadi Rev. " + x.rev, desc: "Status dalam review." }; } },
            r.status === "review" && { key: "efektif", label: "Tetapkan efektif", title: "Tetapkan dokumen efektif?", desc: "Dokumen berlaku mulai hari ini dan dapat diakses sesuai hak akses.", note: "none", confirm: "Tetapkan efektif", run: (x) => { x.status = "effective"; x.at = new Date(); return { title: x.no + " efektif", desc: "Berlaku mulai hari ini." }; } },
            r.status === "effective" && { key: "obs", label: "Tandai obsolete", variant: "destructive", title: "Tandai obsolete?", desc: "Dokumen tidak lagi berlaku dan tidak boleh dipakai.", note: "required", noteLabel: "Alasan", confirm: "Tandai obsolete", kind: "wait", run: (x) => { x.status = "obsolete"; return { title: x.no + " obsolete", desc: "Dokumen tidak berlaku lagi." }; } },
        ],
    },
    create: {
        button: "Tambah dokumen", title: "Tambah dokumen", submit: "Simpan dokumen",
        fields: [{ k: "no", label: "Nomor dokumen", req: true, ph: "Contoh: DOC-011" }, { k: "nama", label: "Nama dokumen", req: true }, { k: "kat", label: "Kategori", type: "select", options: KAT, req: true }, { k: "div", label: "Divisi pemilik", type: "select", options: DIV, req: true }, { k: "akses", label: "Hak akses", type: "select", options: AKSES, req: true }, { k: "hal", label: "Jumlah halaman", type: "number", req: true }, { k: "tgl", label: "Tanggal efektif", type: "date", req: true }],
        make: (v) => ({ ...doc(docRows.length + 1, v.nama.trim(), v.kat, v.div, v.akses, 0, Number(v.hal), "draft"), no: v.no.trim().toUpperCase(), at: new Date(v.tgl + "T09:00:00") }),
        toast: (r) => ({ title: "Dokumen " + r.no + " ditambahkan", desc: "Status draft, tetapkan efektif setelah direview." }),
    },
};

/* ===== Permohonan Unduh ===== */
const RS = { wait: { label: "Menunggu", tone: "wait" }, ok: { label: "Disetujui", tone: "ok" }, no: { label: "Ditolak", tone: "bad" } };
const rq = (i, user, div, d, keperluan, status, note = "") => ({ id: "rq" + i, no: i, user, div, d, keperluan, status, note, at: ago(i % 9), decided: status === "wait" ? null : ago(1) });
const rqRows = R([
    rq(1, "Pemohon contoh A", "Produksi", "Spesifikasi tepung mocaf (DOC-005)", "Acuan penyetelan mesin dan cek mutu di lini.", "wait"), rq(2, "Pemohon contoh B", "Purchasing", "Prosedur pembayaran vendor (DOC-010)", "Mempelajari alur pembayaran untuk pelatihan staf baru.", "wait"),
    rq(3, "Pemohon contoh C", "QAQC", "Prosedur penerimaan bahan baku (DOC-001)", "Audit internal bulan depan.", "wait"), rq(4, "Pemohon contoh D", "Marketing", "Manual mutu perusahaan (DOC-007)", "Lampiran proposal kerja sama dengan pelanggan.", "ok", "Hanya untuk keperluan internal."),
    rq(5, "Pemohon contoh E", "Sales", "Spesifikasi tepung mocaf (DOC-005)", "Diminta pelanggan.", "no", "Dokumen terbatas, hubungi R&D untuk ringkasan resmi."),
]);
export const dcunduh = {
    crumb: "Document Control / Permohonan Unduh", title: "Permohonan Unduh Dokumen", description: "Setujui atau tolak permohonan karyawan untuk mengunduh dokumen berakses terbatas.", unit: "permohonan", rowLabel: (r) => "permohonan " + r.no,
    rows: rqRows,
    stats: (r) => [{ label: "Menunggu", value: r.filter((x) => x.status === "wait").length, unit: "permohonan", tone: "wait" }, { label: "Disetujui", value: r.filter((x) => x.status === "ok").length, unit: "permohonan", tone: "ok" }, { label: "Ditolak", value: r.filter((x) => x.status === "no").length, unit: "permohonan", tone: "bad" }],
    tabs: [{ value: "wait", label: "Menunggu", match: (r) => r.status === "wait" }, { value: "hist", label: "Riwayat", match: (r) => r.status !== "wait" }], tabsLabel: "Status permohonan",
    search: { label: "Cari pemohon atau dokumen", placeholder: "Contoh: spesifikasi", text: (r) => [r.user, r.d, r.keperluan].join(" ") },
    filters: [{ key: "div", label: "Divisi pemohon", empty: "Semua divisi", options: opt([...new Set(rqRows.map((r) => r.div))].sort()), test: eq("div") }],
    cols: [{ label: "No", num: true, cell: (r) => r.no }, { label: "User", cell: (r) => r.user, sub: (r) => r.div }, { label: "Dokumen", cell: (r) => r.d, bold: true }, { label: "Keperluan", cell: (r) => r.keperluan }, { label: "Tanggal", nowrap: true, cell: (r) => dayOf(r.at) }, { label: "Status", badge: (r) => RS[r.status] }],
    rowPrimary: (r) => r.status === "wait", rowVerb: (r) => (r.status === "wait" ? "Tinjau" : "Lihat"),
    detail: {
        title: () => "Detail permohonan", meta: (r) => `${r.user} (${r.div}) / ${dt(r.at)}`, badges: (r) => [RS[r.status]],
        sections: [
            { kind: "dl", items: (r) => [["Pemohon", r.user], ["Divisi", r.div], ["Dokumen", r.d], ["Tanggal", dt(r.at)]] }, { kind: "text", title: "Keperluan", text: (r) => r.keperluan },
            { kind: "note", tone: "info", text: (r) => `${RS[r.status].label} / ${dt(r.decided)}${r.note ? " / " + r.note : ""}`, show: (r) => r.status !== "wait" },
        ],
        actions: (r) => r.status !== "wait" ? [] : [
            { key: "tolak", label: "Tolak", variant: "destructive", title: "Tolak permohonan?", desc: "Pemohon akan menerima alasannya.", note: "required", noteLabel: "Alasan penolakan", placeholder: "Jelaskan alasan penolakan", confirm: "Ya, tolak", kind: "bad", run: (x, n) => { x.status = "no"; x.note = n; x.decided = new Date(); return { title: "Permohonan " + x.no + " ditolak", desc: n }; } },
            { key: "setuju", label: "Setujui", title: "Setujui permohonan?", desc: "Pemohon dapat mengunduh dokumen ini untuk waktu terbatas.", note: "optional", confirm: "Ya, setujui", run: (x, n) => { x.status = "ok"; x.note = n; x.decided = new Date(); return { title: "Permohonan " + x.no + " disetujui", desc: "Tautan unduh dikirim ke pemohon." }; } },
        ],
    },
};
