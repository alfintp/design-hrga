/*
 * Grup Document Control. Kelola Dokumen (DocumentControl/Index.vue di aplikasi asli): daftar dokumen terkendali dengan nomor,
 * kategori, kepemilikan divisi, hak akses, revisi, halaman, status, dan tanggal efektif; revisi baru membuat versi baru.
 * Permohonan Unduh (DocumentControl/DownloadRequests.vue): permohonan karyawan untuk mengunduh dokumen yang aksesnya terbatas,
 * disetujui atau ditolak document control. Data contoh.
 */
import { R, ago, dayOf, dt, eq, nextNo, opt, pad, ymd } from "./util.js";

export const KAT = ["SOP", "Instruksi Kerja", "Formulir", "Kebijakan", "Spesifikasi", "Manual Mutu"];
export const DIV = ["HRGA", "QAQC", "Produksi", "Purchasing", "Warehouse", "Finance", "R&D", "IT"];
/* Status dan kolom mengikuti DocumentControl/Index.vue: Draft, Aktif, Usang, Tidak Aktif. Hak akses berupa daftar departemen. */
const ST = { active: { label: "Aktif", tone: "ok" }, draft: { label: "Draft", tone: "info" }, obsolete: { label: "Usang", tone: "bad" }, archived: { label: "Tidak Aktif", tone: "info" } };
const TOAST = (title, desc = "") => ({ title, desc });
const aksesOf = (r) => (r.depts.length > 3 ? r.depts.slice(0, 3).join(", ") + " +" + (r.depts.length - 3) : r.depts.join(", "));
const doc = (i, nama, kat, div, depts, rev, hal, status) => ({ id: "dc" + i, no: "DOC-" + pad(i, 3), nama, kat, div, depts, rev, hal, status, at: ago(30 + i * 3), file: "DOC-" + pad(i, 3) + ".pdf", hist: Array.from({ length: rev + 1 }, (_, k) => ({ rev: rev - k, at: ago(30 + i * 3 + k * 60), by: "Document control contoh", appr: "Head document control contoh", hal: Math.max(1, hal - (k % 2) * 2), file: "DOC-" + pad(i, 3) + "-rev" + (rev - k) + ".pdf" })) });
export const docRows = R([
    doc(1, "Prosedur penerimaan bahan baku", "SOP", "QAQC", ["QAQC", "Warehouse"], 3, 12, "active"), doc(2, "Instruksi kerja pengoperasian oven", "Instruksi Kerja", "Produksi", ["Produksi"], 2, 6, "active"), doc(3, "Formulir permohonan cuti", "Formulir", "HRGA", DIV, 1, 2, "active"),
    doc(4, "Kebijakan keselamatan dan kesehatan kerja", "Kebijakan", "HRGA", DIV, 4, 18, "active"), doc(5, "Spesifikasi tepung mocaf", "Spesifikasi", "R&D", ["R&D", "QAQC"], 5, 8, "draft"), doc(6, "Prosedur pengadaan barang", "SOP", "Purchasing", ["Purchasing", "Finance"], 2, 14, "active"),
    doc(7, "Manual mutu perusahaan", "Manual Mutu", "QAQC", DIV, 6, 46, "active"), doc(8, "Instruksi kerja penimbangan digital", "Instruksi Kerja", "IT", ["IT", "Produksi"], 0, 5, "draft"), doc(9, "Formulir serah terima barang", "Formulir", "Warehouse", ["Warehouse"], 3, 2, "obsolete"), doc(10, "Prosedur pembayaran vendor", "SOP", "Finance", ["Finance", "Purchasing"], 1, 9, "active"),
]);
const dcFields = [
    { k: "no", label: "Nomor Dokumen", req: true, ph: "Contoh: DOC-001" }, { k: "nama", label: "Nama Dokumen", req: true }, { k: "rev", label: "Nomor Revisi", type: "number", req: true }, { k: "hal", label: "Jumlah Halaman", type: "number" },
    { k: "kat", label: "Kategori", type: "select", options: KAT, ph: "Pilih Kategori" }, { k: "div", label: "Kepemilikan Dokumen (Milik Divisi)", type: "select", options: DIV, ph: "Pilih Divisi" },
    { k: "depts", label: "Hak Akses (Bisa pilih lebih dari 1)", type: "multi", options: DIV }, { k: "tgl", label: "Tanggal Efektif", type: "date" }, { k: "status", label: "Status", type: "select", options: Object.entries(ST).map(([value, v]) => ({ value, label: v.label })), req: true },
];
export const dckelola = {
    crumb: "Document Control / Kelola Dokumen", title: "Document Control", description: "Kelola dokumen terkendali: nomor, kategori, kepemilikan, hak akses, revisi, dan status.", unit: "dokumen", rowLabel: (r) => r.no,
    rows: docRows, minWidth: 1000,
    headActions: [{ label: "Activity Log", page: "dclog" }],
    search: { label: "Cari nomor atau nama dokumen", placeholder: "Contoh: SOP penerimaan", text: (r) => r.no + " " + r.nama },
    filters: [{ key: "kat", label: "Kategori", empty: "Semua kategori", options: opt(KAT), test: eq("kat") }, { key: "div", label: "Kepemilikan", empty: "Semua kepemilikan", options: opt(DIV), test: eq("div") }, { key: "st", label: "Status", empty: "Semua status", options: Object.entries(ST).map(([value, v]) => ({ value, label: v.label })), test: eq("status") }],
    cols: [
        { label: "No", num: true, cell: (r) => +r.id.slice(2) }, { label: "No. Dokumen", cell: (r) => r.no, link: true, nowrap: true }, { label: "Nama Dokumen", cell: (r) => r.nama, bold: true }, { label: "Kategori", cell: (r) => r.kat }, { label: "Kepemilikan", cell: (r) => r.div }, { label: "Hak Akses", cell: aksesOf },
        { label: "Revisi", num: true, cell: (r) => r.rev }, { label: "Hal", num: true, cell: (r) => r.hal }, { label: "Status", badge: (r) => ST[r.status] }, { label: "Tgl Efektif", nowrap: true, cell: (r) => dayOf(r.at) },
    ],
    rowVerb: () => "History",
    detail: {
        page: true,
        title: () => "History Dokumen", meta: (r) => `${r.no} / ${r.nama}`, badges: (r) => [ST[r.status]],
        sections: [
            { kind: "dl", title: "Dokumen", items: (r) => [["No. Dokumen", r.no], ["Nama Dokumen", r.nama], ["Kategori", r.kat], ["Kepemilikan", r.div], ["Hak Akses", r.depts.join(", ") || "-"], ["Revisi terbaru", r.rev], ["Jumlah halaman", r.hal], ["Tgl Efektif", dayOf(r.at)], ["File", r.file]] },
            { kind: "table", title: "Versi dokumen", head: ["Versi", "Status", "Judul", "Halaman", "Tgl Efektif", "File", "Dibuat oleh", "Disetujui oleh"], num: [3], minWidth: 880, rows: (r) => r.hist.map((h, k) => ["Versi " + h.rev + (k === 0 ? " (Terbaru)" : ""), k === 0 ? ST[r.status].label : ST.archived.label, r.nama, h.hal, dayOf(h.at), h.file, h.by, h.appr + " (" + dayOf(h.at) + ")"]) },
            { kind: "list", title: "Perubahan antar versi", show: (r) => r.hist.length > 1, items: (r) => r.hist.slice(0, -1).map((h, k) => ({ head: "Dari versi " + r.hist[k + 1].rev + " ke versi " + h.rev, body: (h.hal !== r.hist[k + 1].hal ? "Halaman: " + r.hist[k + 1].hal + " menjadi " + h.hal + ". " : "") + "File: " + r.hist[k + 1].file + " menjadi " + h.file + "." })) },
        ],
        actions: (r) => [
            { key: "unduh", label: "Download", variant: "outline", title: "Download " + r.no + "?", desc: "Pengunduhan dicatat di Activity Log dokumen.", note: "none", closes: false, confirm: "Download", kind: "info", run: (x) => ({ title: "Unduhan " + x.no + " disimulasikan", desc: "Tidak ada berkas yang dibuat." }) },
            { key: "edit", label: "Edit", variant: "outline", edit: true },
            r.status === "draft" && { key: "approve", label: "Approve", title: "Approve dokumen?", desc: "Dokumen menjadi Aktif dan berlaku mulai hari ini.", note: "none", confirm: "Approve", run: (x) => { x.status = "active"; x.at = new Date(); return TOAST(x.no + " aktif", "Berlaku mulai hari ini."); } },
            { key: "hapus", label: "Hapus", variant: "destructive", title: "Hapus " + r.no + "?", desc: "Dokumen dan semua versinya dihapus.", note: "none", confirm: "Ya, hapus", kind: "wait", run: (x) => { docRows.splice(docRows.indexOf(x), 1); return TOAST("Dokumen " + x.no + " dihapus"); } },
        ].filter(Boolean),
    },
    create: {
        button: "Tambah Dokumen", title: "Tambah Dokumen Baru", submit: "Simpan",
        fields: dcFields.map((x) => (x.k === "rev" ? { ...x, def: "0" } : x.k === "status" ? { ...x, def: "draft" } : x.k === "depts" ? { ...x, def: [] } : x)),
        make: (v) => ({ ...doc(docRows.length + 1, v.nama.trim(), v.kat || "-", v.div || "-", v.depts || [], Number(v.rev) || 0, Number(v.hal) || 1, v.status), no: v.no.trim().toUpperCase(), at: v.tgl ? new Date(v.tgl + "T09:00:00") : new Date() }),
        toast: (r) => ({ title: "Dokumen " + r.no + " ditambahkan", desc: ST[r.status].label }),
    },
    edit: {
        title: "Edit Dokumen", desc: (r) => r.no + " / " + r.nama, submit: "Simpan",
        fields: dcFields,
        load: (r) => ({ no: r.no, nama: r.nama, rev: String(r.rev), hal: String(r.hal), kat: r.kat, div: r.div, depts: [...r.depts], tgl: ymd(r.at), status: r.status }),
        save: (r, v) => { const rev = Number(v.rev) || 0; if (rev !== r.rev) r.hist.unshift({ rev, at: new Date(), by: "Document control contoh", appr: "Head document control contoh", hal: Number(v.hal) || r.hal, file: r.no + "-rev" + rev + ".pdf" }); Object.assign(r, { no: v.no.trim().toUpperCase(), nama: v.nama.trim(), rev, hal: Number(v.hal) || r.hal, kat: v.kat, div: v.div, depts: v.depts, at: v.tgl ? new Date(v.tgl + "T09:00:00") : r.at, status: v.status }); },
        toast: (r) => TOAST("Perubahan " + r.no + " disimpan", "Revisi " + r.rev),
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
