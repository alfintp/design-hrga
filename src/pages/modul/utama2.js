/*
 * Dokumen Perusahaan (CompanyDocuments/Index.vue di aplikasi asli): daftar dokumen terkendali per kategori (folder) yang bisa
 * dilihat dan diunduh karyawan, dengan penyaring departemen. Kolom: No, No. Dokumen, Nama Dokumen, Kepemilikan, Versi, Hal,
 * Tgl Efektif. Activity Log Dokumen (DocumentControl/AccessLogs.vue): catatan siapa melihat, men-stream, atau mengunduh dokumen.
 * Data dokumen sama dengan halaman Kelola Dokumen di grup Document Control. Data contoh.
 */
import { DIV, KAT, docRows } from "./dokumen.js";
import { R, ago, dayOf, dt, eq, opt, ymd } from "./util.js";

const DOC_STATUS = (d) => d.status === "effective";
export const dokper = {
    crumb: "Utama / Dokumen Perusahaan", title: "Dokumen Perusahaan", description: "Dokumen yang berlaku di perusahaan, dikelompokkan per kategori. Lihat atau unduh sesuai hak akses Anda.", unit: "dokumen", rowLabel: (d) => d.nama,
    rows: docRows, minWidth: 940,
    tabs: [{ value: "all", label: "Semua kategori", match: () => true }, ...KAT.map((k) => ({ value: k, label: k, match: (d) => d.kat === k }))], tabsLabel: "Kategori dokumen",
    search: { label: "Cari berdasarkan nomor atau nama dokumen", placeholder: "Cari berdasarkan nomor atau nama dokumen", text: (d) => d.no + " " + d.nama },
    filters: [{ key: "div", label: "Departemen", empty: "Semua", options: opt(DIV), test: eq("div") }],
    cols: [{ label: "No", num: true, cell: (d) => +d.id.slice(2) }, { label: "No. Dokumen", cell: (d) => d.no, link: true, nowrap: true }, { label: "Nama Dokumen", cell: (d) => d.nama, bold: true }, { label: "Kepemilikan", cell: (d) => d.div }, { label: "Versi", cell: (d) => "Rev. " + d.rev }, { label: "Hal", num: true, cell: (d) => d.hal }, { label: "Tgl Efektif", nowrap: true, cell: (d) => dayOf(d.at) }],
    rowVerb: () => "Lihat",
    detail: {
        title: (d) => d.nama, meta: (d) => `${d.no} / ${d.kat} / ${d.div} / Rev. ${d.rev}`, badges: (d) => [DOC_STATUS(d) ? { label: "Efektif", tone: "ok" } : { label: "Tidak efektif", tone: "info" }],
        sections: [{ kind: "dl", items: (d) => [["Nomor dokumen", d.no], ["Kategori", d.kat], ["Kepemilikan", d.div], ["Versi", "Rev. " + d.rev], ["Jumlah halaman", d.hal], ["Tanggal efektif", dayOf(d.at)]] }],
        actions: (d) => [{ key: "unduh", label: "Unduh", variant: "outline", title: "Unduh " + d.no + "?", desc: "Pengunduhan dicatat di Activity Log dokumen.", note: "none", confirm: "Unduh", closes: false, kind: "info", run: (x) => ({ title: "Unduhan " + x.no + " disimulasikan", desc: "Tidak ada berkas yang dibuat." }) }],
    },
};

const USERS = ["Pemohon contoh A", "Pemohon contoh B", "Pemohon contoh C", "Pemohon contoh D", "Pemohon contoh E"];
const AKSI = { view: "Lihat", stream: "Stream", download: "Download" };
const logs = R(Array.from({ length: 24 }, (_, i) => { const d = docRows[i % docRows.length]; return { id: "lg" + i, at: ago(i % 9, 8 + (i % 9)), user: USERS[i % 5], dok: d.no + " " + d.nama, aksi: ["view", "stream", "download"][i % 3], ip: `10.20.${i % 5}.${20 + i}` }; }));
export const dclog = {
    crumb: "Document Control / Log Akses", title: "Activity Log Dokumen", description: "Catatan siapa yang melihat, men-stream, atau mengunduh dokumen terkendali.", unit: "aktivitas", rowLabel: (l) => l.user + " " + dt(l.at),
    rows: logs, minWidth: 820, sort: (a, b) => b.at - a.at,
    stats: (r) => [{ label: "Total aktivitas", value: r.length }, { label: "Lihat", value: r.filter((l) => l.aksi === "view").length }, { label: "Download", value: r.filter((l) => l.aksi === "download").length, tone: "wait" }],
    filters: [{ key: "dok", label: "Dokumen", empty: "Semua dokumen", options: opt([...new Set(docRows.map((d) => d.no + " " + d.nama))]), test: (l, v) => l.dok === v }, { key: "user", label: "Pengguna", empty: "Semua pengguna", options: opt(USERS), test: eq("user") }, { key: "aksi", label: "Aksi", empty: "Semua aksi", options: Object.entries(AKSI).map(([value, label]) => ({ value, label })), test: eq("aksi") }, { key: "dari", label: "Dari tanggal", kind: "date", test: (l, v) => ymd(l.at) >= v }, { key: "sampai", label: "Sampai tanggal", kind: "date", test: (l, v) => ymd(l.at) <= v }],
    cols: [{ label: "Waktu", nowrap: true, cell: (l) => dt(l.at) }, { label: "Pengguna", cell: (l) => l.user, bold: true }, { label: "Dokumen", cell: (l) => l.dok }, { label: "Aksi", badge: (l) => ({ label: AKSI[l.aksi], tone: l.aksi === "download" ? "wait" : "info" }) }, { label: "IP Address", cell: (l) => l.ip }],
    rowVerb: () => "Detail",
    detail: { title: (l) => AKSI[l.aksi] + " dokumen", meta: (l) => dt(l.at), badges: (l) => [{ label: AKSI[l.aksi], tone: l.aksi === "download" ? "wait" : "info" }], sections: [{ kind: "dl", items: (l) => [["Waktu", dt(l.at)], ["Pengguna", l.user], ["Dokumen", l.dok], ["Aksi", AKSI[l.aksi]], ["IP address", l.ip]] }] },
};
