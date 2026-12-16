/*
 * Grup QAQC. Approval Head Dept QAQC (QAQC/DivisionHeadApprovals.vue di aplikasi asli, hampir 10.000 baris): satu pusat approval
 * untuk belasan jenis form pemeriksaan (incoming bahan baku, analisa WIP, delivery check, kadar air, verifikasi oven, dan lainnya),
 * tiap form punya parameter dan hasil, serta parameter Not OK yang perlu perhatian. Disposisi QAQC (QAQC/DisposisiQaqc/Index.vue):
 * formulir disposisi barang bermasalah dengan approval Admin QC lalu Head Department. Data contoh.
 */
import { R, ago, dayOf, dt, eq, nextNo, opt, pad, steps } from "./util.js";

/* ===== Approval Head Dept QAQC ===== */
export const FORMS = ["Incoming Raw Material", "Analisa WIP Pasta", "Analisa WIP Mie", "Delivery Check", "Kadar Air", "Verifikasi Oven", "Incoming Packaging", "Organoleptik Releasing", "Pemeriksaan Umum"];
export const PARAM = {
    "Incoming Raw Material": [["Warna", "Putih kekuningan"], ["Aroma", "Khas, tidak apek"], ["Kadar air", "Maks. 13%"], ["Benda asing", "Tidak ada"]],
    "Analisa WIP Pasta": [["MC (%)", "30 - 34"], ["Elastisitas", "Min. 60"], ["Kering Not OK", "Maks. 2"], ["Rebus Not OK", "Maks. 2"]],
    "Analisa WIP Mie": [["MC (%)", "28 - 32"], ["Elastisitas", "Min. 55"], ["Warna", "Kuning merata"], ["Dimensi", "1,0 mm"]],
    "Delivery Check": [["Kebersihan kendaraan", "Bersih, tidak berbau"], ["Segel muatan", "Utuh"], ["Suhu", "Maks. 30 C"], ["Dokumen", "Lengkap"]],
    "Kadar Air": [["MC (%)", "Maks. 13"], ["PH (%)", "5,5 - 7,0"], ["80 Mesh", "Min. 95%"], ["100 Mesh", "Min. 90%"]],
    "Verifikasi Oven": [["Suhu zona 1", "170 C"], ["Suhu zona 2", "180 C"], ["Waktu panggang", "12 menit"], ["Warna produk", "Cokelat keemasan"]],
    "Incoming Packaging": [["Dimensi", "Sesuai spesifikasi"], ["Cetakan", "Jelas dan tidak bergeser"], ["Segel", "Rapat"], ["Kebersihan", "Bersih"]],
    "Organoleptik Releasing": [["Bentuk", "Utuh"], ["Warna", "Sesuai standar"], ["Aroma", "Khas"], ["Rasa", "Sesuai standar"]],
    "Pemeriksaan Umum": [["Kondisi area", "Bersih dan rapi"], ["Kondisi alat", "Berfungsi baik"], ["Kesesuaian SOP", "Sesuai prosedur"], ["Kelengkapan dokumen", "Lengkap"]],
};
const HASIL = { ok: ["Sesuai", "Sesuai", "Sesuai", "Sesuai"], bad: ["Sesuai", "Tidak sesuai", "Sesuai", "Sesuai"] };
export const ap = (i, form, operator, ringkas, status, notOk, o = {}) => ({ plant: i % 2 ? "SBY" : "PSN", id: "q" + i, no: "QA-" + pad(i), form, operator, ringkas, status, notOk, at: ago(i % 14), tier1: "Admin QAQC contoh", note: o.note || "", decided: o.decided || null, shift: "Shift " + ((i % 3) + 1) });
export const apRows = R([
    ap(51, "Incoming Raw Material", "Operator contoh A", "Supplier contoh Tani Makmur, tepung terigu", "tier1", 0), ap(50, "Analisa WIP Pasta", "Analis contoh B", "Pasta penne, kode WIP PN-2305", "tier1", 1), ap(49, "Delivery Check", "Operator contoh C", "Driver contoh, B 4321 ZZ, SJ-0102", "tier1", 0), ap(48, "Kadar Air", "Analis contoh D", "Tepung mocaf batch 4435", "tier1", 0), ap(47, "Verifikasi Oven", "Operator contoh E", "Oven 1, cookies keju", "tier1", 0), ap(46, "Organoleptik Releasing", "Analis contoh F", "Cookies cokelat 500 gram", "tier1", 2),
    ap(41, "Incoming Raw Material", "Operator contoh A", "Supplier contoh Tani Makmur, tepung mocaf", "pending", 1), ap(40, "Analisa WIP Pasta", "Analis contoh B", "Pasta spaghetti, kode WIP PS-2211", "pending", 0), ap(39, "Delivery Check", "Operator contoh C", "Driver contoh, B 1234 XY, SJ-0098", "pending", 0), ap(38, "Kadar Air", "Analis contoh D", "Tepung mocaf batch 4421", "pending", 1),
    ap(37, "Analisa WIP Mie", "Analis contoh B", "Mie kuah, kode WIP MK-1804", "pending", 2), ap(36, "Verifikasi Oven", "Operator contoh E", "Oven 2, cookies cokelat", "pending", 0), ap(35, "Incoming Packaging", "Operator contoh A", "Supplier contoh Kemas Abadi, kartonboks", "pending", 0), ap(34, "Organoleptik Releasing", "Analis contoh F", "Cookies keju 250 gram", "pending", 0),
    ap(33, "Incoming Raw Material", "Operator contoh C", "Supplier contoh Gula Manis, gula pasir", "approved", 0, { decided: ago(2), note: "Sesuai standar." }), ap(32, "Delivery Check", "Operator contoh E", "Driver contoh, L 5678 AB", "approved", 0, { decided: ago(3) }), ap(31, "Kadar Air", "Analis contoh D", "Tepung mocaf batch 4410", "rejected", 1, { decided: ago(4), note: "Ulangi pengujian, kadar air di atas batas." }),
]);
export const QST = { tier1: { label: "Menunggu Admin QAQC", tone: "wait" }, pending: { label: "Menunggu", tone: "wait" }, approved: { label: "Disetujui", tone: "ok" }, rejected: { label: "Ditolak", tone: "bad" } };
export const params = (r) => PARAM[r.form].map(([p, std], k) => { const bad = r.hasil ? r.hasil[k] === "tidak" : r.notOk > k; return [k + 1, p, std, bad ? "Tidak sesuai" : "Sesuai", bad ? "Not OK" : "OK"]; });
export const qhd = {
    crumb: "QAQC / Approval Head Dept QAQC", title: "Approval Head Dept QAQC", description: "Tinjau hasil pemeriksaan semua jenis form QAQC yang sudah disetujui tier pertama, lalu putuskan.", unit: "form", rowLabel: (r) => r.form + " " + r.no,
    rows: apRows, minWidth: 940,
    stats: (r) => [{ label: "Menunggu Head Dept", value: r.filter((x) => x.status === "pending").length, unit: "form", tone: "wait" }, { label: "Memuat Not OK", value: r.filter((x) => x.status === "pending" && x.notOk > 0).length, unit: "form", tone: "bad", caption: "Perlu perhatian lebih" }, { label: "Disetujui", value: r.filter((x) => x.status === "approved").length, unit: "form", tone: "ok" }, { label: "Jenis form", value: new Set(r.map((x) => x.form)).size, caption: "Dalam daftar ini" }],
    tabs: [{ value: "pending", label: "Menunggu approval", match: (r) => r.status === "pending" }, { value: "hist", label: "Riwayat", match: (r) => ["approved", "rejected"].includes(r.status) }], tabsLabel: "Status form",
    search: { label: "Cari jenis form, operator, atau detail", placeholder: "Contoh: kadar air", text: (r) => [r.form, r.operator, r.ringkas, r.no].join(" ") },
    filters: [{ key: "form", label: "Jenis form", empty: "Semua jenis form", options: opt(FORMS), test: eq("form") }, { key: "nok", label: "Hasil", empty: "Semua hasil", options: [{ value: "ok", label: "Semua parameter OK" }, { value: "nok", label: "Ada parameter Not OK" }], test: (r, v) => (v === "nok" ? r.notOk > 0 : r.notOk === 0) }],
    cols: [
        { label: "Jenis Form", cell: (r) => r.form, link: true, sub: (r) => r.no }, { label: "Operator", cell: (r) => r.operator, sub: (r) => r.shift }, { label: "Detail", cell: (r) => r.ringkas },
        { label: "Approver Tier 1", cell: (r) => r.tier1 }, { label: "Parameter", badge: (r) => (r.notOk ? { label: r.notOk + " Not OK", tone: "bad" } : { label: "Semua OK", tone: "ok" }) }, { label: "Status", badge: (r) => QST[r.status] }, { label: "Tanggal", nowrap: true, cell: (r) => dayOf(r.at) },
    ],
    rowPrimary: (r) => r.status === "pending", rowVerb: (r) => (r.status === "pending" ? "Tinjau" : "Lihat"),
    detail: {
        title: (r) => r.form, meta: (r) => `${r.no} / ${r.operator} / ${r.shift} / ${dt(r.at)}`, badges: (r) => [QST[r.status], r.notOk ? { label: r.notOk + " Not OK", tone: "bad" } : { label: "Semua OK", tone: "ok" }],
        sections: [
            { kind: "dl", title: "Informasi form", items: (r) => [["Jenis form", r.form], ["Operator", r.operator], ["Detail", r.ringkas], ["Approver tier 1", r.tier1]] },
            { kind: "note", tone: "wait", text: (r) => `${r.notOk} parameter Not OK. Periksa sebelum menyetujui.`, show: (r) => r.notOk > 0 },
            { kind: "table", title: "Parameter pemeriksaan", head: ["No.", "Parameter", "Standar", "Hasil", "Status"], minWidth: 520, rows: params },
            { kind: "steps", title: "Alur approval", steps: (r) => steps(["Operator mengisi form", "Approver tier 1 (Admin QAQC)", "Head Dept QAQC"], r.status === "pending" ? 2 : 3, [r.operator, r.tier1, r.decided ? dt(r.decided) : ""], r.status === "rejected") },
            { kind: "note", tone: "info", text: (r) => `${QST[r.status].label} / ${dt(r.decided)}${r.note ? " / Catatan Head Dept: " + r.note : ""}`, show: (r) => r.status !== "pending" },
        ],
        actions: (r) => r.status !== "pending" ? [] : [
            { key: "tolak", label: "Tolak", variant: "destructive", title: `Tolak ${r.form}?`, desc: "Form dikembalikan dan operator perlu mengulang pemeriksaan.", note: "required", noteLabel: "Catatan Head Dept", confirm: "Ya, tolak", kind: "bad", run: (x, n) => { x.status = "rejected"; x.note = n; x.decided = new Date(); return { title: x.no + " ditolak", desc: n }; } },
            { key: "setuju", label: "Setujui", title: `Setujui ${r.form}?`, desc: r.notOk ? "Form ini memuat parameter Not OK. Pastikan tindak lanjutnya sudah jelas." : "Form dinyatakan final.", note: r.notOk ? "required" : "optional", noteLabel: "Catatan Head Dept", confirm: "Ya, setujui", run: (x, n) => { x.status = "approved"; x.note = n; x.decided = new Date(); return { title: x.no + " disetujui", desc: n }; } },
        ],
    },
};

/* ===== Disposisi QAQC ===== */
export const DS = { draft: { label: "Draft", tone: "info" }, admin: { label: "Menunggu Admin QC", tone: "wait" }, head: { label: "Menunggu Head Dept QC", tone: "wait" }, done: { label: "Approved (Final)", tone: "ok" }, revise: { label: "Perlu Revisi", tone: "wait" }, rejected: { label: "Rejected", tone: "bad" } };
const DISP = ["RELEASE", "REWORK", "REJECT", "EXCEPTIONAL RELEASE"];
const KAT = [{ value: "BB", label: "BB", desc: "Bahan baku" }, { value: "BK", label: "BK", desc: "Bahan kemas" }, { value: "WIP", label: "WIP", desc: "Barang setengah jadi" }, { value: "FG", label: "FG", desc: "Barang jadi" }];
export const DOK = [["No. Dokumen", "LSI/01/FORM/QAQC/014.01"], ["Tgl Berlaku", "12 Maret 2026"], ["Status Revisi", "00"], ["Halaman", "1 dari 1"]];
const dp = (i, barang, batch, suplier, disposisi, status, o = {}) => ({ id: "d" + i, no: "LSI/01/DISP/QAQC/12/2026/" + pad(i, 3), kat: o.kat || (/karton|plastik|label|kemasan/i.test(barang) ? "BK" : "BB"), kej: ago((i % 20) + 1), barang, batch, suplier, disposisi, status, jumlah: o.jumlah || "120 kg", isu: o.isu || "Hasil pemeriksaan incoming tidak sesuai spesifikasi pada beberapa parameter.", lokasi: o.lokasi || "Gudang bahan baku", simpang: "Kadar air di atas batas maksimum.", standar: "Maks. 13%", sebab: "Penyimpanan supplier kurang kering.", koreksi: "Barang ditahan dan supplier diminta mengirim ulang.", at: ago(i % 20), note: o.note || "" });
export const dRows = R([
    dp(12, "Tepung mocaf", "BATCH-4421", "Supplier contoh Tani Makmur", "EXCEPTIONAL RELEASE", "admin"), dp(11, "Gula pasir", "BATCH-4417", "Supplier contoh Gula Manis", "REJECT", "head", { jumlah: "500 kg" }), dp(10, "Kartonboks kecil", "BATCH-4403", "Supplier contoh Kemas Abadi", "REWORK", "revise", { note: "Lengkapi akar sebab dengan data pemeriksaan." }),
    dp(9, "Minyak kelapa sawit", "BATCH-4399", "Supplier contoh Minyak Sejahtera", "RELEASE", "done", { jumlah: "200 liter" }), dp(8, "Tepung terigu", "BATCH-4380", "Supplier contoh Tani Makmur", "REJECT", "done", { jumlah: "75 kg" }), dp(7, "Plastik kemasan", "BATCH-4366", "Supplier contoh Kemas Abadi", "EXCEPTIONAL RELEASE", "draft", { jumlah: "30 roll" }),
]);
const PDF = (r) => ({ key: "pdf", label: "Export PDF", variant: "outline", title: "Export PDF", desc: "Formulir disposisi dibuat sebagai berkas PDF.", note: "none", closes: false, confirm: "Export", kind: "info", run: () => ({ title: "Export " + r.no + " disimulasikan", desc: "Tidak ada berkas yang dibuat." }) });
export const dpSteps = (r) => steps(["Draft", "Admin QC", "Head Dept QC", "Disetujui"], { draft: 0, admin: 1, head: 2, done: 4, revise: 0, rejected: 1 }[r.status], [], ["revise", "rejected"].includes(r.status));
export const qdisp = {
    crumb: "QAQC / Disposisi QAQC", title: "Formulir Disposisi QAQC", description: "Catat barang bermasalah beserta disposisinya, lalu kirim untuk approval Admin QC dan Head Department.", unit: "disposisi", rowLabel: (r) => r.no,
    rows: dRows, minWidth: 940,
    chips: (rows) => [{ n: rows.filter((r) => r.status === "revise").length, label: "perlu direvisi", tone: "bad" }],
    seg: { label: "Daftar disposisi", options: [{ value: "all", label: "Semua", match: () => true }, { value: "aktif", label: "Dalam proses", match: (r) => ["draft", "admin", "head", "revise"].includes(r.status) }, { value: "done", label: "Selesai", match: (r) => ["done", "rejected"].includes(r.status) }] },
    search: { label: "Cari nomor disposisi, barang, batch, atau suplier", placeholder: "Contoh: LSI/01/DISP/QAQC/12/2026/012", text: (r) => [r.no, r.barang, r.batch, r.suplier].join(" ") },
    filters: [{ key: "st", label: "Status", empty: "Semua status", options: Object.entries(DS).map(([value, v]) => ({ value, label: v.label })), test: eq("status") }, { key: "dsp", label: "Disposisi", empty: "Semua disposisi", options: opt(DISP), test: eq("disposisi") }],
    cols: [
        { label: "#", num: true, cell: (r) => +r.id.slice(1) }, { label: "No. Disposisi", cell: (r) => r.no, link: true, nowrap: true }, { label: "Nama Barang", cell: (r) => r.barang, bold: true }, { label: "Kode Batch", cell: (r) => r.batch }, { label: "Suplier", cell: (r) => r.suplier },
        { label: "Tgl Kejadian", nowrap: true, cell: (r) => dayOf(r.kej) }, { label: "Disposisi", cell: (r) => r.disposisi }, { label: "Status", badge: (r) => DS[r.status] }, { label: "Dibuat", nowrap: true, cell: (r) => dayOf(r.at) },
    ],
    detail: {
        page: true,
        title: () => "Detail Disposisi QAQC", meta: (r) => `${r.no} / ${r.barang} / ${r.batch}`, badges: (r) => [DS[r.status]],
        sections: [
            { kind: "note", tone: "wait", text: (r) => "Revisi diminta: " + r.note, show: (r) => r.status === "revise" },
            { kind: "steps", title: "Alur approval", steps: dpSteps },
            { kind: "dl", title: "Formulir disposisi QAQC", items: () => DOK },
            { kind: "dl", title: "Deskripsi barang", items: (r) => [["No. Disposisi", r.no], ["Nama barang", r.barang], ["Kode batch", r.batch], ["Qty", r.jumlah], ["Suplier", r.suplier], ["Deskripsi isu", r.isu]] },
            { kind: "dl", title: "Ringkasan kejadian", items: (r) => [["Tanggal kejadian", dayOf(r.kej)], ["Lokasi kejadian", r.lokasi], ["Penyimpangan", r.simpang], ["Standard", r.standar], ["Akar sebab", r.sebab], ["Tindakan koreksi", r.koreksi]] },
            { kind: "dl", title: "Disposisi", items: (r) => [["Disposisi", r.disposisi], ["Kategori barang", r.kat]] },
            { kind: "dl", title: "Pengesahan", items: (r) => [["Dibuat oleh (Quality Control)", "Pemohon contoh A"], ["Disetujui oleh", ["head", "done"].includes(r.status) ? "Admin QC contoh" : "-"], ["Mengetahui (Head Department QC)", r.status === "done" ? "Head Dept QC contoh" : "-"]] },
            { kind: "list", title: "Persetujuan", show: (r) => ["head", "done"].includes(r.status), items: (r) => [{ head: "Admin QC", body: "Admin QC contoh · " + dayOf(new Date(r.at.getTime() + 864e5)), badge: { label: "Disetujui", tone: "ok" } }, ...(r.status === "done" ? [{ head: "Head Dept QC", body: "Head Dept QC contoh · " + dayOf(new Date(r.at.getTime() + 2 * 864e5)), badge: { label: "Disetujui", tone: "ok" } }] : [])] },
        ],
        actions: (r) => [PDF(r), ...({
            draft: [{ key: "kirim", label: "Simpan dan kirim ke Admin QC", title: `Kirim ${r.no}?`, desc: "Formulir dikirim ke Admin QC untuk ditinjau.", note: "none", confirm: "Ya, kirim", run: (x) => { x.status = "admin"; return { title: x.no + " dikirim", desc: "Menunggu Admin QC." }; } }],
            revise: [{ key: "ulang", label: "Kirim ulang ke Admin QC", title: `Kirim ulang ${r.no}?`, desc: "Pastikan semua catatan revisi sudah diperbaiki.", note: "optional", noteLabel: "Ringkasan perbaikan", confirm: "Kirim ulang", run: (x) => { x.status = "admin"; x.note = ""; return { title: x.no + " dikirim ulang", desc: "Menunggu Admin QC." }; } }],
            admin: [{ key: "revisi", label: "Minta revisi", variant: "outline", title: "Minta revisi?", desc: "Formulir kembali ke pembuat.", note: "required", noteLabel: "Catatan revisi", confirm: "Minta revisi", kind: "wait", run: (x, n) => { x.status = "revise"; x.note = n; return { title: x.no + " perlu revisi", desc: n }; } }, { key: "teruskan", label: "Teruskan ke Head Dept", title: "Teruskan ke Head Dept QC?", desc: "Formulir menunggu keputusan Head Department.", note: "optional", confirm: "Teruskan", run: (x) => { x.status = "head"; return { title: x.no + " diteruskan", desc: "Menunggu Head Dept QC." }; } }],
            head: [{ key: "revisi", label: "Minta revisi", variant: "outline", title: "Minta revisi?", desc: "Formulir kembali ke pembuat.", note: "required", noteLabel: "Catatan revisi", confirm: "Minta revisi", kind: "wait", run: (x, n) => { x.status = "revise"; x.note = n; return { title: x.no + " perlu revisi", desc: n }; } }, { key: "setuju", label: "Setujui disposisi", title: "Setujui disposisi?", desc: "Disposisi " + r.disposisi + " dinyatakan final.", note: "optional", confirm: "Ya, setujui", run: (x) => { x.status = "done"; return { title: x.no + " disetujui", desc: "Disposisi " + x.disposisi + "." }; } }],
        })[r.status] || []],
    },
    create: { button: "Buat disposisi baru", page: "disposisi-baru" },
};

/* Halaman Buat Disposisi (DisposisiQaqc/Index.vue di aplikasi asli): satu formulir kejadian tanpa daftar barang. */
export const disposisiBaru = {
    rows: dRows, back: "qdisp", backLabel: "Disposisi QAQC", title: "Buat disposisi QAQC", description: "Catat barang bermasalah dan disposisinya. Formulir disimpan sebagai draft, kirim ke Admin QC dari detailnya.",
    infoTitle: "Barang dan kejadian",
    fields: [
        { k: "barang", label: "Nama Barang", req: true, ph: "Nama barang..." }, { k: "batch", label: "Kode Batch", req: true, ph: "Kode batch..." }, { k: "jumlah", label: "Qty", req: true, ph: "Jumlah..." }, { k: "suplier", label: "Suplier", req: true, ph: "Nama suplier..." },
        { k: "isu", label: "Deskripsi Isu", type: "textarea", req: true, ph: "Deskripsi isu yang ditemukan..." }, { k: "tgl", label: "Tanggal Kejadian", type: "date", req: true, def: "2026-12-15" }, { k: "lokasi", label: "Lokasi Kejadian", ph: "Lokasi kejadian..." },
        { k: "simpang", label: "Penyimpangan", type: "textarea", ph: "Penyimpangan yang terjadi..." }, { k: "standar", label: "Standard", ph: "Standard yang berlaku..." }, { k: "sebab", label: "Akar Sebab", type: "textarea", ph: "Akar sebab masalah..." }, { k: "koreksi", label: "Tindakan Koreksi", type: "textarea", ph: "Tindakan koreksi yang diambil..." },
        { k: "disposisi", label: "Disposisi", type: "choice", req: true, options: DISP.map((d) => ({ value: d, label: d })) }, { k: "kat", label: "Kategori barang", type: "choice", req: true, options: KAT },
    ],
    make: (v) => ({ ...dp(Math.max(...dRows.map((x) => +x.no.slice(-3))) + 1, v.barang.trim(), v.batch.trim(), v.suplier.trim(), v.disposisi, "draft", { kat: v.kat, jumlah: v.jumlah.trim(), isu: v.isu.trim(), lokasi: v.lokasi.trim() || "-" }), kej: new Date(v.tgl + "T09:00:00"), simpang: v.simpang.trim() || "-", standar: v.standar.trim() || "-", sebab: v.sebab.trim() || "-", koreksi: v.koreksi.trim() || "-", at: new Date() }),
    toast: (r) => ({ title: r.no + " disimpan sebagai draft", desc: "Kirim ke Admin QC dari detail disposisi." }),
};
