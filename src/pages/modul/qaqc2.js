/*
 * Grup QAQC, halaman tambahan. Dashboard QAQC (QAQC/QaqcDashboard.vue di aplikasi asli: ringkasan reject dan waste), Checklist
 * Operasional (daftar form pemeriksaan), Approvals Surabaya dan Pasuruan (approval tier pertama untuk semua jenis form),
 * Analisa Organoleptik dan Approval Releasing (admin lalu Head Department), Approval Disposisi (Admin QC dan Head Department),
 * Vendor, Manajemen Complain, dan Dashboard Complain. Kolom mengikuti halaman asli. Data contoh.
 */
import { Download } from "lucide-vue-next";
import { complain } from "./sales.js";
import { DS, FORMS, QST, ap, apRows, dRows, dpSteps, params } from "./qaqc.js";
import { R, ago, dayOf, dt, eq, nextNo, num, opt, pad, steps } from "./util.js";

const TOAST = (title, desc = "") => ({ title, desc });

/* ===== Dashboard QAQC ===== */
const sr = (i, kind, o) => ({ id: "sr" + i, kind, tgl: ago(i % 20), shift: (i % 3) + 1, bulan: i % 20 < 8 ? "Bulan ini" : "Bulan lalu", ...o });
const sumRows = R([
    sr(1, "reject", { source: "Incoming", jenis: "Bahan baku", form: "Incoming Raw Material", op: "Panelis contoh A", batch: "BATCH-4421", g: 1200, pcs: 0 }), sr(2, "reject", { source: "Produksi", jenis: "Produk jadi", form: "Organoleptik Releasing", op: "Panelis contoh B", batch: "BATCH-4430", g: 0, pcs: 48 }), sr(3, "reject", { source: "Packing", jenis: "Kemasan", form: "Pengecekan Kemasan", op: "Operator contoh C", batch: "BATCH-4433", g: 0, pcs: 120 }), sr(4, "reject", { source: "Incoming", jenis: "Bahan kemas", form: "Incoming Packaging", op: "Operator contoh D", batch: "BATCH-4409", g: 0, pcs: 300 }), sr(12, "reject", { source: "Produksi", jenis: "Produk jadi", form: "Outgoing Inspection", op: "Panelis contoh E", batch: "BATCH-4371", g: 600, pcs: 24 }),
    sr(5, "waste", { form: "Mixing Cookies", op: "Operator contoh A", produk: "Cookies cokelat 500 gram", extru: 820, cetak: 640, hasil: 4620, kemasan: 36 }), sr(6, "waste", { form: "Cetak Cookies", op: "Operator contoh B", produk: "Cookies keju 250 gram", extru: 540, cetak: 910, hasil: 5370, kemasan: 22 }), sr(7, "waste", { form: "Packing Cookies", op: "Operator contoh C", produk: "Cookies matcha 250 gram", extru: 0, cetak: 0, hasil: 3590, kemasan: 58 }), sr(13, "waste", { form: "Cetak Mie", op: "Operator contoh D", produk: "Mie kering 200 gram", extru: 730, cetak: 480, hasil: 8730, kemasan: 41 }),
]);
const rejCols = [{ label: "Source", cell: (r) => r.source }, { label: "Jenis Barang", cell: (r) => r.jenis }, { label: "Tanggal", nowrap: true, cell: (r) => dayOf(r.tgl) }, { label: "Shift", cell: (r) => r.shift }, { label: "Form", cell: (r) => r.form, link: true }, { label: "Operator / Panelis", cell: (r) => r.op }, { label: "Kode Batch", cell: (r) => r.batch }, { label: "Qty (gr)", num: true, cell: (r) => num(r.g) }, { label: "Qty (pcs)", num: true, cell: (r) => num(r.pcs) }];
const wasteCols = [{ label: "Tanggal", nowrap: true, cell: (r) => dayOf(r.tgl) }, { label: "Shift", cell: (r) => r.shift }, { label: "Form", cell: (r) => r.form, link: true }, { label: "Operator", cell: (r) => r.op }, { label: "Produk", cell: (r) => r.produk }, { label: "Waste Extru (gr)", num: true, cell: (r) => num(r.extru) }, { label: "Waste Cetak (gr)", num: true, cell: (r) => num(r.cetak) }, { label: "Hasil Cetak (pcs)", num: true, cell: (r) => num(r.hasil) }, { label: "Waste Kemasan (pcs)", num: true, cell: (r) => num(r.kemasan) }];
export const qdash = {
    crumb: "QAQC / Dashboard QAQC", title: "Dashboard QAQC: Summary", description: "Ringkasan data reject dan waste dari semua form QAQC dan produksi.", unit: "data", rowLabel: (r) => r.form + " " + dayOf(r.tgl),
    rows: sumRows, minWidth: 1000,
    stats: (r) => [{ label: "Data reject", value: r.filter((x) => x.kind === "reject").length, tone: "bad" }, { label: "Data waste", value: r.filter((x) => x.kind === "waste").length, tone: "wait" }, { label: "Total reject (pcs)", value: num(r.filter((x) => x.kind === "reject").reduce((s, x) => s + x.pcs, 0)) }, { label: "Total waste cetak (gr)", value: num(r.filter((x) => x.kind === "waste").reduce((s, x) => s + x.cetak, 0)) }],
    tabs: [{ value: "rj", label: "Data Summary Reject", match: (r) => r.kind === "reject", cols: rejCols }, { value: "ws", label: "Data Summary Waste", match: (r) => r.kind === "waste", cols: wasteCols }], tabsLabel: "Jenis ringkasan",
    filters: [{ key: "per", label: "Filter periode", empty: "Semua periode", options: opt(["Bulan ini", "Bulan lalu"]), test: eq("bulan") }, { key: "shift", label: "Shift", empty: "Semua shift", options: opt(["1", "2", "3"]), test: (r, v) => String(r.shift) === v }],
    cols: rejCols, rowVerb: () => "Lihat detail",
    detail: { title: (r) => r.form, meta: (r) => `${dayOf(r.tgl)} / Shift ${r.shift} / ${r.op}`, badges: (r) => [r.kind === "reject" ? { label: "Reject", tone: "bad" } : { label: "Waste", tone: "wait" }], sections: [{ kind: "dl", items: (r) => (r.kind === "reject" ? [["Source", r.source], ["Jenis barang", r.jenis], ["Kode batch", r.batch], ["Qty (gr)", num(r.g)], ["Qty (pcs)", num(r.pcs)]] : [["Produk", r.produk], ["Waste extru (gr)", num(r.extru)], ["Waste cetak (gr)", num(r.cetak)], ["Hasil cetak (pcs)", num(r.hasil)], ["Waste kemasan (pcs)", num(r.kemasan)]]) }] },
};

/* ===== Checklist Operasional ===== */
export const FORMS_OP = [["Incoming Bahan Kemas", "Incoming", "SBY"], ["Incoming Bahan Baku", "Incoming", "SBY"], ["Incoming Bahan Kimia", "Incoming", "SBY"], ["Analisa WIP Noodle dan Spaghetti", "Analisa WIP", "SBY"], ["Analisa WIP Pasta", "Analisa WIP", "SBY"], ["Pengecekan Pengiriman Barang", "Pengecekan", "SBY"], ["Pengecekan Operasional Produksi", "Pengecekan", "SBY"], ["Verifikasi Waktu Oven", "Verifikasi", "SBY"], ["Kadar Air", "Pengujian", "SBY"], ["Form Produksi SBY", "Produksi", "SBY"], ["Form Produksi PSN", "Produksi", "PSN"], ["Incoming Packaging Material", "Incoming", "PSN"], ["Incoming Raw Material", "Incoming", "PSN"], ["Inspeksi Kedatangan Singkong", "Inspeksi", "PSN"], ["Inspeksi Outgoing Produk", "Inspeksi", "PSN"], ["Control Sheet Line Proses", "Control Sheet", "PSN"], ["Control Sheet Line Tepung Mocaf", "Control Sheet", "PSN"], ["Control Sheet Proses Pengupasan Singkong", "Control Sheet", "PSN"], ["Form Umum", "Umum", "SBY"]];
export const chk = R(FORMS_OP.map(([nama, grup, lok], i) => ({ id: "ck" + i, nama, grup, lok, bulan: 8 + ((i * 7) % 40), terakhir: ago(i % 6) })));
export const qchk = {
    crumb: "QAQC / Checklist Operasional", title: "Checklist Operasional QAQC", description: "Pilih form pemeriksaan yang akan diisi dan unduh laporan form dalam satu berkas.", unit: "form", rowLabel: (f) => f.nama,
    rows: chk,
    headActions: [{ label: "Unduh Laporan (ZIP)", icon: Download, run: () => TOAST("Unduhan disimulasikan", "Berkas ZIP tidak dibuat di lab.") }],
    stats: (r) => [{ label: "Jenis form", value: r.length }, { label: "Terisi bulan ini", value: r.reduce((s, f) => s + f.bulan, 0), unit: "form" }],
    search: { label: "Cari nama form", placeholder: "Contoh: kadar air", text: (f) => f.nama + " " + f.grup },
    filters: [{ key: "lok", label: "Lokasi", empty: "Semua lokasi", options: opt(["SBY", "PSN"]), test: eq("lok") }, { key: "grup", label: "Kelompok", empty: "Semua kelompok", options: opt([...new Set(chk.map((f) => f.grup))]), test: eq("grup") }],
    cols: [{ label: "Form", cell: (f) => f.nama, link: true, bold: true }, { label: "Kelompok", cell: (f) => f.grup }, { label: "Lokasi", cell: (f) => f.lok }, { label: "Terisi bulan ini", num: true, cell: (f) => f.bulan }, { label: "Terakhir diisi", nowrap: true, cell: (f) => dayOf(f.terakhir) }],
    rowVerb: () => "Buka", rowPrimary: () => true,
    detail: { title: (f) => f.nama, meta: (f) => `${f.grup} / ${f.lok}`, badges: () => [], sections: [{ kind: "dl", items: (f) => [["Form", f.nama], ["Kelompok", f.grup], ["Lokasi", f.lok], ["Terisi bulan ini", f.bulan], ["Terakhir diisi", dayOf(f.terakhir)]] }], actions: (f) => [{ key: "isi", label: "Isi form baru", page: "qaqc-isi/" + f.id.slice(2) }] },
};

/* ===== Approvals Surabaya dan Pasuruan (tier pertama) ===== */
const t1 = (r) => r.status === "tier1";
export const tier1 = (plant) => ({
    crumb: "QAQC / Approvals " + (plant === "SBY" ? "Surabaya" : "Pasuruan"), title: "Approvals QAQC " + (plant === "SBY" ? "Surabaya" : "Pasuruan"), description: "Tinjau hasil pemeriksaan semua jenis form di plant ini sebagai approver tier pertama, lalu teruskan ke Head Dept QAQC.", unit: "form", rowLabel: (r) => r.form + " " + r.no,
    rows: apRows, minWidth: 940,
    stats: (r) => { const m = r.filter((x) => x.plant === plant); return [{ label: "Menunggu Admin QAQC", value: m.filter(t1).length, unit: "form", tone: "wait" }, { label: "Memuat Not OK", value: m.filter((x) => t1(x) && x.notOk).length, unit: "form", tone: "bad" }, { label: "Diteruskan ke Head Dept", value: m.filter((x) => x.status === "pending").length, unit: "form" }]; },
    seg: { label: "Plant", options: [{ value: "p", label: plant === "SBY" ? "Surabaya" : "Pasuruan", match: (r) => r.plant === plant }, { value: "all", label: "Semua plant", match: () => true }] },
    tabs: [{ value: "w", label: "Menunggu approval", match: t1 }, { value: "h", label: "Riwayat", match: (r) => !t1(r) }], tabsLabel: "Status form",
    search: { label: "Cari jenis form, operator, atau detail", placeholder: "Contoh: kadar air", text: (r) => [r.form, r.operator, r.ringkas, r.no].join(" ") },
    filters: [{ key: "form", label: "Jenis form", empty: "Semua jenis form", options: opt(FORMS), test: eq("form") }],
    cols: [{ label: "Jenis Form", cell: (r) => r.form, link: true, sub: (r) => r.no }, { label: "Operator", cell: (r) => r.operator, sub: (r) => r.shift }, { label: "Detail", cell: (r) => r.ringkas }, { label: "Parameter Not OK", badge: (r) => (r.notOk ? { label: r.notOk + " Not OK", tone: "bad" } : { label: "Semua OK", tone: "ok" }) }, { label: "Status", badge: (r) => QST[r.status] }, { label: "Tanggal", nowrap: true, cell: (r) => dayOf(r.at) }],
    rowPrimary: t1, rowVerb: (r) => (t1(r) ? "Tinjau" : "Lihat"),
    detail: {
        title: (r) => r.form, meta: (r) => `${r.no} / ${r.operator} / ${r.shift} / ${dt(r.at)}`, badges: (r) => [QST[r.status]],
        sections: [{ kind: "dl", items: (r) => [["Jenis form", r.form], ["Operator", r.operator], ["Plant", r.plant], ["Detail", r.ringkas]] }, { kind: "note", tone: "wait", text: (r) => r.notOk + " parameter Not OK. Periksa sebelum menyetujui.", show: (r) => r.notOk > 0 }, { kind: "table", title: "Parameter pemeriksaan", head: ["No.", "Parameter", "Standar", "Hasil", "Status"], minWidth: 520, rows: params }, { kind: "steps", title: "Alur approval", steps: (r) => steps(["Operator mengisi form", "Approver tier 1 (Admin QAQC)", "Head Dept QAQC"], t1(r) ? 1 : 2, [], r.status === "rejected") }],
        actions: (r) => !t1(r) ? [] : [{ key: "tolak", label: "Tolak", variant: "destructive", title: "Tolak " + r.form + "?", desc: "Operator perlu mengulang pemeriksaan.", note: "required", noteLabel: "Catatan", confirm: "Ya, tolak", kind: "bad", run: (x, n) => { x.status = "rejected"; x.note = n; x.decided = new Date(); return TOAST(x.no + " ditolak", n); } }, { key: "ok", label: "Setujui dan teruskan", title: "Setujui sebagai tier 1?", desc: "Form diteruskan ke Head Dept QAQC.", note: r.notOk ? "required" : "optional", noteLabel: "Catatan", confirm: "Setujui", run: (x, n) => { x.status = "pending"; return TOAST(x.no + " diteruskan ke Head Dept", n); } }],
    },
});

/* ===== Analisa Organoleptik dan Approval Releasing ===== */
/* Aslinya (OrganolepticTest/Show.vue): tiap produk dinilai 3 panelis, tiap panelis memberi skor 1 sampai 5 untuk Aroma, Warna, Rasa, Tekstur.
   Skor akhir = rata-rata rata-rata panelis. Kesimpulan: skor di bawah 3,5 Reject; 3,5 sampai 4,0 Sampling Ulang; 4,25 ke atas Release; skor parameter 2 atau kurang selalu Sampling Ulang. */
const OS = { draft: { label: "Draft", tone: "info" }, wait: { label: "Menunggu Approval", tone: "wait" }, head: { label: "Approved Admin", tone: "wait" }, ok: { label: "Approved Final", tone: "ok" }, no: { label: "Ditolak", tone: "bad" } };
const TST = (r) => (r.panel >= 3 ? { label: "Selesai", tone: "ok" } : r.panel > 0 ? { label: "Sedang Diisi", tone: "wait" } : { label: "Draft", tone: "info" });
const PROG = ["P1", "P2", "P3"];
const SK = [5, 4, 4, 5, 3, 4, 5, 4];
const nilai = (i, k, p, j, low) => (low && k === 0 && j === 2 ? 2 : SK[(i + k + p + j) % SK.length]);
const op = (i, tgl, produk, status, o = {}) => ({ id: "or" + i, no: "LSI/01/QAQC/ORG/" + pad(i, 3), tgl: ago(tgl), by: "Analis contoh " + "ABC"[i % 3], status, panel: o.panel ?? 3, produk: produk.map((p, k) => ({ nama: p, kode: "KP-" + (2300 + i * 3 + k), s: [0, 1, 2].map((q) => (q < (o.panel ?? 3) ? [0, 1, 2, 3].map((j) => nilai(i, k, q, j, o.low)) : null)) })), note: o.note || "" });
const orRows = R([op(1, 0, ["Cookies cokelat 500 gram", "Cookies keju 250 gram"], "wait"), op(2, 1, ["Mie kering 200 gram"], "wait"), op(3, 2, ["Pasta spaghetti 500 gram", "Pasta penne 500 gram", "Mie kuah instan"], "head"), op(4, 4, ["Rice crunch 100 gram"], "head"), op(5, 6, ["Cookies matcha 250 gram"], "ok"), op(6, 7, ["Tepung mocaf 1 kg"], "draft", { panel: 1 }), op(7, 9, ["Cookies cokelat 250 gram"], "no", { low: true, note: "Skor panelis ketiga belum lengkap." })]);
const rataP = (s) => (s ? s.reduce((x, y) => x + y, 0) / 4 : null);
const skorOf = (p) => { const v = p.s.map(rataP).filter((x) => x !== null); return v.length ? v.reduce((x, y) => x + y, 0) / v.length : null; };
const kes = (p) => { const sk = skorOf(p); if (sk === null) return "-"; if (p.s.some((s) => s && s.some((x) => x <= 2))) return "Sampling Ulang"; if (sk < 3.5) return "Reject"; if (sk <= 4.0) return "Sampling Ulang"; if (sk >= 4.25) return "Release"; return "Sampling Ulang"; };
const f1 = (x) => (x === null ? "-" : x.toFixed(2));
const HEAD_ORG = ["No", "Nama Produk", "Kode Produksi", ...PROG.flatMap((p) => [p + " A", p + " W", p + " R", p + " T", p + " Rata"]), "Skor Akhir", "Kesimpulan"];
const prodTable = { kind: "table", title: (r) => "Hasil analisa, " + Math.min(r.panel, 3) + " panelis", head: HEAD_ORG, num: HEAD_ORG.map((_, i) => i).filter((i) => i >= 3 && i < HEAD_ORG.length - 1), minWidth: 1180, rows: (r) => r.produk.map((p, k) => [k + 1, p.nama, p.kode, ...p.s.flatMap((s) => (s ? [...s, f1(rataP(s))] : ["-", "-", "-", "-", "-"])), f1(skorOf(p)), kes(p)]) };
const SKOR_GUIDE = [["5", "Sangat suka: aroma dan rasa sesuai khas produk, warna merata, tekstur konsisten."], ["4", "Suka: aroma khas dominan dengan sedikit aroma yang tidak biasa, warna sedikit lebih gelap atau terang namun masih dalam range gold standard."], ["3", "Netral: aroma khas lemah cenderung hambar, warna tidak merata, rasa khas lemah dan ada sedikit rasa asing."], ["2", "Tidak suka: aroma mulai tengik atau asam, warna sangat tidak merata, rasa cukup terganggu."], ["1", "Sangat tidak suka: aroma tidak enak dan menyengat, warna gosong atau rusak parah, rasa pahit atau asam."]];
const DOK_ORG = [["Tgl Berlaku", "12 September 2025"], ["Status Revisi", "00"], ["Halaman", "1 dari 1"]];
const panelDots = (r) => PROG.map((p, k) => (k < r.panel ? "●" : "○")).join(" ") + "  " + Math.min(r.panel, 3) + "/3 Panelis";
export const qorg = {
    crumb: "QAQC / Analisa Organoleptik", title: "Analisa Organoleptik Produk Jadi", description: "Buat formulir analisa, isi skor panelis, lalu ajukan untuk releasing.", unit: "analisa", rowLabel: (r) => r.no,
    rows: orRows, minWidth: 980,
    search: { label: "Cari nama produk atau nomor dokumen", placeholder: "Contoh: cookies", text: (r) => r.no + " " + r.produk.map((p) => p.nama + " " + p.kode).join(" ") },
    filters: [{ key: "st", label: "Status releasing", empty: "Semua status", options: Object.entries(OS).map(([value, v]) => ({ value, label: v.label })), test: eq("status") }],
    cols: [{ label: "#", num: true, cell: (r) => +r.id.slice(2) }, { label: "Tanggal Analisa", nowrap: true, cell: (r) => dayOf(r.tgl), bold: true }, { label: "No. Dokumen", cell: (r) => r.no, link: true, nowrap: true }, { label: "Jumlah Produk", cell: (r) => r.produk.length + " produk" }, { label: "Progress Panelis", nowrap: true, cell: panelDots }, { label: "Status", badge: TST }, { label: "Status Releasing", badge: (r) => (r.status === "draft" ? null : OS[r.status]) }, { label: "Dibuat", nowrap: true, cell: (r) => dayOf(r.tgl) }],
    rowVerb: (r) => (r.panel >= 3 ? "Lihat hasil" : "Isi panelis"),
    detail: {
        page: true, title: () => "Analisa Organoleptik Produk Jadi", meta: (r) => `${r.no} / Tanggal analisa ${dayOf(r.tgl)}`, badges: (r) => [TST(r), ...(r.status === "draft" ? [] : [OS[r.status]])],
        sections: [
            { kind: "note", tone: "bad", text: (r) => "Catatan revisi: " + r.note, show: (r) => r.status === "no" },
            { kind: "dl", title: "Formulir analisa organoleptik", items: (r) => [["Tanggal Analisa", dayOf(r.tgl)], ["No Dokumen", r.no], ...DOK_ORG, ["Panelis 1", r.panel >= 1 ? "Sudah mengisi" : "Belum mengisi"], ["Panelis 2", r.panel >= 2 ? "Sudah mengisi" : "Belum mengisi"], ["Panelis 3", r.panel >= 3 ? "Sudah mengisi" : "Belum mengisi"]] },
            prodTable,
            { kind: "list", title: "Kriteria skor", items: () => SKOR_GUIDE.map(([skor, d]) => ({ head: "Skor " + skor, body: d })) },
            { kind: "dl", title: "Pengesahan", items: (r) => [["Dibuat oleh", r.by], ["Mengetahui (Head Department QC)", r.status === "ok" ? "Head Dept QC contoh" : "-"]] },
        ],
        actions: (r) => (r.panel < 3 ? [{ key: "panel", label: "Isi panelis " + (r.panel + 1), title: "Simpan penilaian panelis " + (r.panel + 1) + "?", desc: "Skor contoh Aroma, Warna, Rasa, dan Tekstur dicatat untuk semua produk.", note: "none", confirm: "Simpan penilaian", run: (x) => { x.panel += 1; x.produk.forEach((p, k) => { p.s[x.panel - 1] = [0, 1, 2, 3].map((j) => nilai(+x.id.slice(2), k, x.panel - 1, j)); }); return TOAST("Panelis " + x.panel + " tersimpan", x.panel >= 3 ? "Semua panelis sudah mengisi. Ajukan releasing." : "Menunggu panelis berikutnya."); } }] : r.status === "draft" || r.status === "no" ? [{ key: "ajukan", label: "Ajukan releasing", title: "Ajukan releasing?", desc: "Hasil analisa dikirim ke Admin QAQC.", note: "none", confirm: "Ajukan", run: (x) => { x.status = "wait"; return TOAST(x.no + " diajukan", "Menunggu Admin QAQC."); } }] : []),
    },
    create: { button: "Buat formulir baru", page: "organoleptik-baru" },
};
export const qrel = (tier) => ({
    crumb: "QAQC / Approval Releasing" + (tier === "head" ? " Head Dept" : ""), title: "Approval Releasing" + (tier === "head" ? " Head Department" : " (Admin QAQC)"), description: "Tinjau hasil analisa organoleptik dan pengecekan kemasan sebelum produk dirilis.", unit: "dokumen", rowLabel: (r) => r.no,
    rows: orRows,
    stats: (r) => [{ label: "Menunggu Anda", value: r.filter((x) => x.status === (tier === "head" ? "head" : "wait")).length, tone: "wait" }, { label: "Disetujui", value: r.filter((x) => x.status === "ok").length, tone: "ok" }],
    tabs: [{ value: "w", label: "Menunggu", match: (r) => r.status === (tier === "head" ? "head" : "wait") }, { value: "h", label: "Riwayat", match: (r) => (tier === "head" ? ["ok", "no"].includes(r.status) : ["head", "ok", "no"].includes(r.status)) }], tabsLabel: "Status releasing",
    search: { label: "Cari nomor dokumen atau produk", placeholder: "Contoh: LSI/01/QAQC/ORG/001", text: (r) => r.no + " " + r.produk.map((p) => p.nama).join(" ") },
    cols: [{ label: "No", num: true, cell: (r) => +r.no.slice(-3) }, { label: "Tanggal", nowrap: true, cell: (r) => dayOf(r.tgl) }, { label: "No Dokumen", cell: (r) => r.no, link: true, nowrap: true }, { label: "Diajukan Oleh", cell: (r) => r.by }, { label: "Status", badge: (r) => OS[r.status] }],
    rowPrimary: (r) => r.status === (tier === "head" ? "head" : "wait"), rowVerb: (r) => (r.status === (tier === "head" ? "head" : "wait") ? "Tinjau" : "Lihat"),
    detail: {
        title: (r) => "Analisa Organoleptik dan Releasing", meta: (r) => `${r.no} / ${dayOf(r.tgl)} / ${r.by}`, badges: (r) => [OS[r.status]],
        sections: [prodTable, { kind: "table", title: "Pengecekan kemasan produk jadi", head: ["Produk", "Format", "Konten", "Terbaca", "Bocor", "Align", "Hasil"], minWidth: 600, rows: (r) => r.produk.map((p) => [p.nama, "OK", "OK", "OK", "Tidak", "OK", "Lolos"]) }, { kind: "steps", title: "Alur releasing", steps: (r) => steps(["Analis mengisi", "Admin QAQC", "Head Department", "Rilis"], { draft: 0, wait: 1, head: 2, ok: 4, no: 1 }[r.status], [], r.status === "no") }],
        actions: (r) => r.status !== (tier === "head" ? "head" : "wait") ? [] : [{ key: "tolak", label: "Reject", variant: "destructive", title: "Reject releasing?", desc: "Dokumen kembali ke analis.", note: "required", noteLabel: "Alasan reject", confirm: "Reject", kind: "bad", run: (x, n) => { x.status = "no"; x.note = n; return TOAST(x.no + " ditolak", n); } }, { key: "ok", label: tier === "head" ? "Approve (final)" : "Approve dan teruskan", title: "Approve releasing?", desc: tier === "head" ? "Produk dinyatakan layak rilis." : "Diteruskan ke Head Department.", note: "optional", confirm: "Approve", run: (x) => { x.status = tier === "head" ? "ok" : "head"; return TOAST(x.no + (tier === "head" ? " disetujui" : " diteruskan"), ""); } }],
    },
});

/* ===== Approval Disposisi (Admin QC dan Head Dept), data sama dengan Disposisi QAQC ===== */
const dispCols = (head) => [{ label: "#", num: true, cell: (r) => +r.id.slice(1) }, { label: "No. Disposisi", cell: (r) => r.no, link: true, nowrap: true }, { label: "Nama Barang", cell: (r) => r.barang, bold: true }, { label: "Kode Batch", cell: (r) => r.batch }, { label: "Suplier", cell: (r) => r.suplier }, head ? { label: "Approved by Admin", cell: (r) => (["head", "done"].includes(r.status) ? "Admin QC contoh" : "-") } : { label: "Tgl Kejadian", nowrap: true, cell: (r) => dayOf(r.kej) }, { label: "Pengaju", cell: () => "Pemohon contoh A" }, { label: "Disposisi", cell: (r) => r.disposisi }, { label: "Status", badge: (r) => DS[r.status] }];
const dispDetail = (head) => ({
    title: (r) => "Detail disposisi " + r.no, meta: (r) => `${r.barang} / ${r.batch}`, badges: (r) => [DS[r.status]],
    sections: [{ kind: "steps", title: "Alur approval", steps: dpSteps }, { kind: "dl", title: "Deskripsi barang", items: (r) => [["No. Disposisi", r.no], ["Nama barang", r.barang], ["Kode batch", r.batch], ["Qty", r.jumlah], ["Suplier", r.suplier]] }, { kind: "dl", title: "Ringkasan kejadian", items: (r) => [["Tanggal kejadian", dayOf(r.kej)], ["Lokasi kejadian", r.lokasi], ["Deskripsi isu", r.isu], ["Penyimpangan", r.simpang], ["Standard", r.standar], ["Akar sebab", r.sebab], ["Tindakan koreksi", r.koreksi]] }, { kind: "dl", title: "Disposisi", items: (r) => [["Disposisi", r.disposisi], ["Kategori barang", r.kat]] }],
    actions: (r) => r.status !== (head ? "head" : "admin") ? [] : [
        { key: "tolak", label: "Reject", variant: "destructive", title: "Reject disposisi?", desc: "Disposisi dikembalikan ke pengaju.", note: "required", noteLabel: "Alasan", confirm: "Reject", kind: "bad", run: (x, n) => { x.status = "rejected"; x.note = n; return TOAST(x.no + " ditolak", n); } },
        ...(head ? [] : [{ key: "rev", label: "Revisi", variant: "outline", title: "Kirim revisi ke pengaju?", desc: "Jelaskan apa yang perlu direvisi.", note: "required", noteLabel: "Catatan revisi", placeholder: "Jelaskan apa yang perlu direvisi", confirm: "Kirim revisi ke pengaju", kind: "wait", run: (x, n) => { x.status = "revise"; x.note = n; return TOAST(x.no + " dikirim untuk revisi", n); } }]),
        { key: "ok", label: head ? "Approve (Final)" : "Approve dan teruskan ke Head Dept", title: head ? "Approve final?" : "Teruskan ke Head Dept?", desc: head ? "Disposisi dinyatakan final." : "Disposisi menunggu Head Department.", note: "optional", noteLabel: "Catatan approval", confirm: "Approve", run: (x) => { x.status = head ? "done" : "head"; return TOAST(x.no + (head ? " disetujui (final)" : " diteruskan"), ""); } },
    ],
});
export const qappdisp = (head) => ({
    crumb: "QAQC / Approval Disposisi" + (head ? " Head Dept" : ""), title: head ? "Approval Disposisi: Head Department QC" : "Approval Disposisi: Admin QC", description: head ? "Tahap final approval disposisi QAQC." : "Tinjau disposisi dari pengaju lalu teruskan ke Head Department.", unit: "disposisi", rowLabel: (r) => r.no,
    rows: dRows, minWidth: 980,
    stats: (r) => [{ label: "Menunggu Anda", value: r.filter((x) => x.status === (head ? "head" : "admin")).length, tone: "wait" }, { label: "Disetujui final", value: r.filter((x) => x.status === "done").length, tone: "ok" }],
    tabs: [{ value: "w", label: "Menunggu", match: (r) => r.status === (head ? "head" : "admin") }, { value: "h", label: "Riwayat", match: (r) => (head ? ["done", "revise", "rejected"].includes(r.status) : ["head", "done", "revise", "rejected"].includes(r.status)) }], tabsLabel: "Status disposisi",
    search: { label: "Cari nomor disposisi, barang, batch, atau suplier", placeholder: "Contoh: LSI/01/DISP/QAQC/12/2026/012", text: (r) => [r.no, r.barang, r.batch, r.suplier].join(" ") },
    cols: dispCols(head), rowPrimary: (r) => r.status === (head ? "head" : "admin"), rowVerb: (r) => (r.status === (head ? "head" : "admin") ? "Tinjau" : "Lihat"), detail: dispDetail(head),
});

/* ===== Vendor ===== */
const vd = (i, kind, nama, alamat, tel, cp, aktif = true, o = {}) => ({ id: "vd" + i, kind, nama, alamat, tel, cp, aktif, kategori: o.kategori || "", jenis: o.jenis || "", min: o.min, max: o.max });
const vdRows = R([vd(1, "sup", "Supplier contoh Tani Makmur", "Jl. Contoh Raya 12, Surabaya", "031-555-0101", "Bapak contoh A"), vd(2, "sup", "Supplier contoh Gula Manis", "Jl. Industri 5, Sidoarjo", "031-555-0102", "Ibu contoh B"), vd(3, "sup", "Supplier contoh Kemas Abadi", "Jl. Kemasan 8, Gresik", "031-555-0103", "Bapak contoh C", false), vd(4, "pro", "Produsen contoh Mocaf Jaya", "Jl. Pertanian 3, Pasuruan", "0343-555-0201", "Ibu contoh D"), vd(5, "pro", "Produsen contoh Minyak Sejahtera", "Jl. Kebun 9, Malang", "0341-555-0202", "Bapak contoh E"), vd(6, "sam", "Tepung mocaf", "", "", "", true, { jenis: "Bahan Baku", kategori: "Tepung" }), vd(7, "sam", "Gula pasir", "", "", "", true, { jenis: "Bahan Baku", kategori: "Pemanis" }), vd(8, "sam", "Kartonboks kecil", "", "", "", true, { jenis: "Bahan Kemas", kategori: "Kemasan" }), vd(9, "prod", "Cookies cokelat 500 gram", "", "", "", true, { kategori: "Cookies" }), vd(10, "prod", "Mie kering 200 gram", "", "", "", true, { kategori: "Mie" }), vd(11, "std", "Ketebalan kartonboks", "", "", "", true, { kategori: "Kemasan", min: 1.2, max: 1.8 }), vd(12, "std", "Ketebalan plastik kemasan", "", "", "", true, { kategori: "Kemasan", min: 0.04, max: 0.07 })]);
const st = (v) => (v.aktif ? { label: "Aktif", tone: "ok" } : { label: "Nonaktif", tone: "info" });
const vcols = [{ label: "No", num: true, cell: (v) => +v.id.slice(2) }, { label: "Nama", cell: (v) => v.nama, link: true, bold: true }, { label: "Alamat", cell: (v) => v.alamat }, { label: "Telepon", cell: (v) => v.tel }, { label: "Contact Person", cell: (v) => v.cp }, { label: "Status", badge: st }];
export const vendor = {
    crumb: "QAQC / Vendor", title: "Vendor Management", description: "Kelola supplier, produsen, nama sampel, produk, dan standar ketebalan yang dipakai form QAQC.", unit: "data", rowLabel: (v) => v.nama,
    rows: vdRows, minWidth: 900,
    tabs: [{ value: "sup", label: "Supplier", match: (v) => v.kind === "sup", cols: vcols }, { value: "pro", label: "Produsen", match: (v) => v.kind === "pro", cols: vcols }, { value: "sam", label: "Nama Sampel", match: (v) => v.kind === "sam", cols: [{ label: "No", num: true, cell: (v) => +v.id.slice(2) }, { label: "Nama Sampel", cell: (v) => v.nama, link: true, bold: true }, { label: "Jenis", cell: (v) => v.jenis }, { label: "Kategori", cell: (v) => v.kategori }, { label: "Status", badge: st }] }, { value: "prod", label: "Produk", match: (v) => v.kind === "prod", cols: [{ label: "No", num: true, cell: (v) => +v.id.slice(2) }, { label: "Nama Produk", cell: (v) => v.nama, link: true, bold: true }, { label: "Kategori", cell: (v) => v.kategori }, { label: "Status", badge: st }] }, { value: "std", label: "Standar Ketebalan", match: (v) => v.kind === "std", cols: [{ label: "No", num: true, cell: (v) => +v.id.slice(2) }, { label: "Kategori Standar", cell: (v) => v.nama, link: true, bold: true }, { label: "Standar Min-Maks", cell: (v) => `${v.min} - ${v.max} mm` }, { label: "Minimal", num: true, cell: (v) => v.min }, { label: "Maksimal", num: true, cell: (v) => v.max }, { label: "Status", badge: st }] }], tabsLabel: "Jenis data vendor",
    search: { label: "Cari nama", placeholder: "Ketik nama", text: (v) => v.nama + " " + v.kategori },
    cols: vcols, rowVerb: () => "Kelola",
    detail: { title: (v) => v.nama, meta: (v) => ({ sup: "Supplier", pro: "Produsen", sam: "Nama sampel", prod: "Produk", std: "Standar ketebalan" })[v.kind], badges: (v) => [st(v)], sections: [{ kind: "dl", items: (v) => (v.kind === "sup" || v.kind === "pro" ? [["Nama", v.nama], ["Alamat", v.alamat], ["Telepon", v.tel], ["Contact person", v.cp]] : v.kind === "std" ? [["Kategori standar", v.nama], ["Minimal", v.min + " mm"], ["Maksimal", v.max + " mm"]] : [["Nama", v.nama], ["Jenis", v.jenis || "-"], ["Kategori", v.kategori || "-"]]) }], actions: (v) => [{ key: "tog", label: v.aktif ? "Nonaktifkan" : "Aktifkan", variant: "outline", title: (v.aktif ? "Nonaktifkan " : "Aktifkan ") + v.nama + "?", desc: "Data nonaktif tidak muncul di pilihan form.", note: "none", confirm: "Ya", closes: false, run: (x) => { x.aktif = !x.aktif; return TOAST(x.nama + (x.aktif ? " diaktifkan" : " dinonaktifkan")); } }] },
    create: { button: "Tambah data", title: "Tambah data vendor", submit: "Simpan", fields: [{ k: "kind", label: "Jenis data", type: "select", options: [{ value: "sup", label: "Supplier" }, { value: "pro", label: "Produsen" }, { value: "sam", label: "Nama sampel" }, { value: "prod", label: "Produk" }], req: true }, { k: "nama", label: "Nama", req: true }, { k: "alamat", label: "Alamat (supplier atau produsen)" }, { k: "tel", label: "Telepon" }, { k: "cp", label: "Contact person" }], make: (v) => vd(vdRows.length + 1, v.kind, v.nama.trim(), v.alamat.trim(), v.tel.trim(), v.cp.trim()), toast: (r) => TOAST(r.nama + " ditambahkan") },
};

/* ===== Manajemen Complain dan Dashboard Complain (data sama dengan Form Complain) ===== */
export const qcomp = { ...complain, crumb: "QAQC / Manajemen Complain", title: "Manajemen Complain", description: "Tinjau dan tangani complain customer sebagai QA.", create: undefined };
const cdc = [{ label: "No", cell: (r) => r.no, link: true, nowrap: true }, { label: "Customer", cell: (r) => r.customer }, { label: "Produk", cell: (r) => r.produk }, { label: "Status", badge: (r) => complain.cols[4].badge(r) }, { label: "Tanggal", nowrap: true, cell: (r) => dayOf(r.at) }];
export const qcompdash = {
    crumb: "QAQC / Dashboard Complain", title: "Dashboard Complain", description: "Ringkasan complain, peringatan tenggat CAPA, dan tugas CAPA Anda.", unit: "complain", rowLabel: (r) => r.no,
    rows: complain.rows,
    stats: (r) => [{ label: "Total complain", value: r.length }, { label: "Baru", value: r.filter((x) => x.status === "sub").length, tone: "wait" }, { label: "Dalam penanganan", value: r.filter((x) => !["sub", "done"].includes(x.status)).length, tone: "wait" }, { label: "Selesai", value: r.filter((x) => x.status === "done").length, tone: "ok" }],
    tabs: [{ value: "recent", label: "Complain Terbaru", match: () => true }, { value: "alert", label: "CAPA Deadline Alerts", match: (r) => r.pri === "high" && r.status !== "done" }, { value: "tugas", label: "Tugas CAPA Saya", match: (r) => ["capa", "capaok"].includes(r.status) }], tabsLabel: "Tampilan dashboard",
    cols: cdc, detail: complain.detail,
};

/* Halaman Buat Analisa Organoleptik (OrganolepticTest/Index.vue di aplikasi asli): tanggal analisa dan daftar produk (nama, kode produksi, maksimal 15). Skor diisi panelis setelahnya. */
export const organolepticBaru = {
    rows: orRows, back: "qorg", backLabel: "Analisa Organoleptik", title: "Buat formulir analisa baru", description: "Isi tanggal dan produk yang dianalisa. Skor diisi panelis setelah formulir disimpan.",
    infoTitle: "Informasi analisa",
    fields: [{ k: "tgl", label: "Tanggal analisa", type: "date", req: true, def: "2026-12-15" }],
    items: {
        title: "Daftar produk", desc: "Satu kotak untuk tiap produk, maksimal 15.", noun: "Produk", addLabel: "Tambah baris", max: () => 15, blank: () => ({ nama: "", kode: "" }),
        cols: [{ k: "nama", label: "Nama produk", req: true, wide: true, ph: "Nama Produk" }, { k: "kode", label: "Kode produksi", req: true, ph: "Kode Produksi" }],
    },
    make: (v, items) => ({ ...op(Math.max(...orRows.map((x) => +x.no.slice(-3))) + 1, 0, items.map((i) => i.nama.trim()), "draft", { panel: 0 }), tgl: new Date(v.tgl + "T09:00:00"), produk: items.map((i) => ({ nama: i.nama.trim(), kode: i.kode.trim(), s: [null, null, null] })) }),
    toast: (r) => ({ title: "Formulir " + r.no + " disimpan", desc: "Lanjutkan dengan mengisi panelis dari detail." }),
};
