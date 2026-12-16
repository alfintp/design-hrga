/*
 * Grup PPIC dan Produksi. Master SKU Produk (Production/ProductMaster/Index.vue di aplikasi asli) dan PPIC Target Produksi
 * (Production/PpicTarget/Index.vue dan Form.vue): kapasitas per SKU untuk 5, 8, dan 12 jam. Leader Approval
 * (Production/LeaderApproval/Index.vue): leader produksi menyetujui laporan checksheet harian per shift, dengan ringkasan downtime
 * dan reject atau waste. Produktivitas dan Efisiensi (Production/ProduktivitasEfisiensi/Form.vue): form produktivitas, yield, dan
 * waste per produk dan shift. Halaman Leader Approval dan Produktivitas dipakai bersama Produksi SBY dan PSN. Data contoh.
 */
import { R, ago, dayOf, dt, eq, nextNo, num, opt, pad } from "./util.js";

/* ===== Master SKU ===== */
const PLANT = { SBY: "Surabaya (SBY)", PSN: "Pasuruan (PSN)", BOTH: "Keduanya (PSN & SBY)" };
// kategori mengikuti daftar CATEGORIES di Production/ProductMaster/Index.vue
const KATP = ["Cassava Flour", "Cookies", "Noodle", "Pasta", "Premix"];
const sk = (i, nama, kat, plant, aktif = true) => ({ id: "k" + i, kode: "INV-A" + pad(i, 5), nama, kat, plant, aktif });
const skuRows = R([
    sk(1, "Cookies cokelat 500 gram", "Cookies", "SBY"), sk(2, "Cookies keju 250 gram", "Cookies", "SBY"), sk(3, "Cookies matcha 250 gram", "Cookies", "BOTH"), sk(4, "Mie kering 200 gram", "Noodle", "PSN"), sk(5, "Mie kuah instan", "Noodle", "PSN"),
    sk(6, "Pasta spaghetti 500 gram", "Pasta", "PSN"), sk(7, "Tepung mocaf 1 kg", "Cassava Flour", "PSN"), sk(8, "Tepung mocaf 25 kg", "Cassava Flour", "PSN"), sk(9, "Premix cookies cokelat", "Premix", "SBY"), sk(10, "Cookies blackmond 250 gram", "Cookies", "SBY", false),
]);
const plantTag = (p) => (p === "BOTH" ? "PSN,SBY" : p);
const plantOpts = [{ value: "SBY", label: PLANT.SBY }, { value: "PSN", label: PLANT.PSN }, { value: "BOTH", label: PLANT.BOTH }];
const skuFields = [
    { k: "kode", label: "Kode Produk", ph: "mis. INV-A00001" }, { k: "nama", label: "Nama Produk", req: true, ph: "Nama SKU / Produk" },
    { k: "kat", label: "Kategori", type: "select", options: KATP, ph: "- Pilih Kategori -" }, { k: "plant", label: "Plant", type: "select", options: plantOpts, ph: "- Pilih Plant -" },
    { k: "aktif", label: "Aktif", type: "check", def: true },
];
export const sku = {
    crumb: "PPIC / Master SKU Produk", title: "Master SKU Produk", description: "Kelola daftar SKU produk yang dipakai target, checksheet, dan laporan produksi.", unit: "SKU", rowLabel: (r) => r.nama,
    rows: skuRows,
    search: { label: "Cari SKU / Produk", placeholder: "Ketik nama atau kode produk...", text: (r) => r.kode + " " + r.nama },
    filters: [{ key: "plant", label: "Plant", empty: "Semua Plant", options: Object.entries(PLANT).filter(([k]) => k !== "BOTH").map(([value, label]) => ({ value, label })), test: (r, v) => r.plant === v || r.plant === "BOTH" }],
    cols: [{ label: "Kode", cell: (r) => r.kode || "-", nowrap: true }, { label: "Nama Produk", cell: (r) => r.nama, bold: true }, { label: "Kategori", cell: (r) => r.kat || "-" }, { label: "Plant", badge: (r) => (r.plant ? { label: plantTag(r.plant), tone: "info" } : null) }, { label: "Status", badge: (r) => (r.aktif ? { label: "Aktif", tone: "ok" } : { label: "Nonaktif", tone: "info" }) }],
    // aplikasi asli tidak punya detail: tiap baris hanya punya Edit (dialog) dan Hapus (konfirmasi)
    rowActions: (r) => [
        { label: "Edit", edit: true },
        { key: "hapus", label: "Hapus", variant: "destructive", title: "Hapus SKU?", desc: "Hapus SKU \"" + r.nama + "\"?", note: "none", confirm: "Ya, hapus", kind: "wait", run: (x) => { skuRows.splice(skuRows.indexOf(x), 1); return { title: "SKU berhasil dihapus.", desc: x.nama }; } },
    ],
    create: {
        button: "Tambah SKU", title: "Tambah SKU / Produk", submit: "Simpan",
        fields: skuFields,
        make: (v) => ({ ...sk(skuRows.length + 1, v.nama.trim(), v.kat, v.plant, !!v.aktif), kode: v.kode.trim() }),
        toast: (r) => ({ title: "SKU berhasil ditambahkan.", desc: r.nama }),
    },
    edit: {
        title: "Edit SKU / Produk", desc: "Kolom bertanda bintang wajib diisi.", submit: "Simpan",
        load: (r) => ({ kode: r.kode, nama: r.nama, kat: r.kat, plant: r.plant, aktif: r.aktif }),
        save: (r, v) => Object.assign(r, { kode: v.kode.trim(), nama: v.nama.trim(), kat: v.kat, plant: v.plant, aktif: !!v.aktif }),
        toast: (r) => ({ title: "SKU berhasil diperbarui.", desc: r.nama }),
    },
};

/* ===== Target Produksi ===== */
// stage di aplikasi asli hanya All, Cetak, dan Packing (PpicTarget/Form.vue)
const STAGE = ["All", "Cetak", "Packing"];
const PLANT_TAG = { SBY: "Surabaya", PSN: "Pasuruan", BOTH: "PSN, SBY" };
const tg = (i, produk, plant, stage, batch, c5, c8, c12, mp) => ({ id: "t" + i, produk, plant, stage, batch, c5, c8, c12, t5: c5 * batch, t8: c8 * batch, t12: c12 * batch, mp });
const tgRows = R([
    tg(1, "Cookies cokelat 500 gram", "SBY", "All", 120, 3, 5, 8, 4), tg(2, "Cookies cokelat 500 gram", "SBY", "Cetak", 120, 4, 7, 10, 6), tg(3, "Cookies keju 250 gram", "SBY", "Packing", 100, 4, 6, 9, 5), tg(4, "Mie kering 200 gram", "PSN", "All", 150, 5, 8, 12, 5),
    tg(5, "Mie kering 200 gram", "PSN", "Packing", 150, 6, 10, 15, 8), tg(6, "Pasta spaghetti 500 gram", "PSN", "Cetak", 90, 3, 5, 8, 6), tg(7, "Tepung mocaf 1 kg", "PSN", "Packing", 200, 7, 11, 17, 7),
]);
const skuOf = (nama) => skuRows.find((s) => s.nama === nama);
const fmt = (v) => (v === null || v === undefined || v === "" ? "-" : num(v));
const ppicStageTone = { All: "info", Cetak: "wait", Packing: "ok" };
export const ppictarget = {
    crumb: "PPIC / Target Produksi", title: "Target Produksi PPIC", description: "Target kapasitas per SKU, stage, dan jam kerja sebagai acuan perencanaan produksi.", unit: "target", rowLabel: (r) => r.produk + " " + r.stage,
    rows: tgRows,
    search: { label: "Cari SKU / Produk", placeholder: "Ketik nama atau kode produk...", text: (r) => r.produk + " " + (skuOf(r.produk)?.kode || "") + " " + r.stage },
    filters: [{ key: "plant", label: "Plant", empty: "Semua Plant", options: Object.entries(PLANT).filter(([k]) => k !== "BOTH").map(([value, label]) => ({ value, label })), test: eq("plant") }],
    dense: true, minWidth: 900,
    emptyTitle: "Belum ada target produksi", emptyText: "Klik Tambah / Edit Target untuk mengisi.",
    cols: [
        { label: "SKU / Produk", cell: (r) => r.produk, bold: true, sub: (r) => (skuOf(r.produk) ? skuOf(r.produk).kode + " \u00b7 " + skuOf(r.produk).kat : "") },
        { label: "Plant", badge: (r) => ({ label: r.plant === "BOTH" ? "PSN, SBY" : r.plant, tone: "info" }) }, { label: "Stage", badge: (r) => ({ label: r.stage, tone: ppicStageTone[r.stage] || "info" }) },
        { label: "Batch Size", num: true, cell: (r) => fmt(r.batch) },
        { label: "Cap 5J", num: true, cell: (r) => fmt(r.c5) }, { label: "Cap 8J", num: true, cell: (r) => fmt(r.c8) }, { label: "Cap 12J", num: true, cell: (r) => fmt(r.c12) },
        { label: "Total Cap 5J", num: true, cell: (r) => fmt(r.t5) }, { label: "Total Cap 8J", num: true, cell: (r) => fmt(r.t8) }, { label: "Total Cap 12J", num: true, cell: (r) => fmt(r.t12) },
        { label: "Man Power", num: true, cell: (r) => fmt(r.mp) },
    ],
    // aplikasi asli tidak punya halaman atau dialog detail, hanya tombol Hapus dengan konfirmasi
    rowActions: (r) => [{ key: "hapus", label: "Hapus", variant: "destructive", title: "Hapus target produksi?", desc: "Hapus target produksi untuk " + r.produk + "?", note: "none", confirm: "Ya, hapus", kind: "wait", run: (x) => { tgRows.splice(tgRows.indexOf(x), 1); return { title: "Target produksi PPIC berhasil dihapus.", desc: x.produk }; } }],
    create: { button: "Tambah / Edit Target", page: "ppictarget-baru" },
};

const PLANT2 = [{ value: "all", label: "Semua Plant" }, ...Object.entries(PLANT).filter(([k]) => k !== "BOTH").map(([value, label]) => ({ value, label }))];
const nOrNull = (v) => (v === "" || v === null || v === undefined ? null : Number(v));
let ppicUpdated = 0;
export const ppictargetBaru = {
    rows: tgRows, back: "ppictarget", backLabel: "Target Produksi", title: "Tambah / Edit Target Produksi", description: "Isi kapasitas per SKU dan stage. SKU dan stage yang sudah punya target akan diperbarui, yang belum akan ditambahkan.",
    infoTitle: "Daftar target",
    fields: [{ k: "plant", label: "Filter Plant", type: "select", options: PLANT2, def: "all" }],
    submit: "Simpan Target",
    items: {
        title: "Target per SKU", desc: "Filter Plant mempersempit pilihan SKU. Total kapasitas diisi sendiri, tidak dihitung otomatis.", noun: "SKU", addLabel: "Tambah Baris",
        blank: () => ({ produk: "", stage: "All", batch: "", c5: "", c8: "", c12: "", t5: "", t8: "", t12: "", mp: "" }),
        cols: [
            { k: "produk", label: "SKU / Produk", type: "select", req: true, wide: true, ph: "Pilih SKU / Produk...", options: (v) => skuRows.filter((s) => s.aktif && (!v.plant || v.plant === "all" || s.plant === v.plant || s.plant === "BOTH")).map((s) => ({ value: s.nama, label: s.nama + " (" + s.kode + ")" })) },
            { k: "stage", label: "Stage", type: "select", req: true, options: [{ value: "All", label: "All (Gabungan)" }, { value: "Cetak", label: "Cetak" }, { value: "Packing", label: "Packing" }] },
            { k: "batch", label: "Batch Size", type: "number" }, { k: "mp", label: "Man Power", type: "number" },
            { k: "c5", label: "Cap 5J", type: "number" }, { k: "c8", label: "Cap 8J", type: "number" }, { k: "c12", label: "Cap 12J", type: "number" },
            { k: "t5", label: "Total Cap 5J", type: "number" }, { k: "t8", label: "Total Cap 8J", type: "number" }, { k: "t12", label: "Total Cap 12J", type: "number" },
        ],
        check: (items) => {
            const seen = new Set();
            for (let i = 0; i < items.length; i++) {
                const k = items[i].produk + "|" + items[i].stage;
                if (seen.has(k)) return [{ id: "fb-" + i + "-produk", msg: "Terdapat SKU / Produk duplikat pada stage yang sama (baris " + (i + 1) + ")." }];
                seen.add(k);
            }
            return [];
        },
    },
    // simpan bersifat upsert seperti aplikasi asli: target yang sudah ada diperbarui, sisanya ditambahkan
    make: (v, items) => {
        const baru = [];
        ppicUpdated = 0;
        items.forEach((i) => {
            const vals = { batch: nOrNull(i.batch), c5: nOrNull(i.c5), c8: nOrNull(i.c8), c12: nOrNull(i.c12), t5: nOrNull(i.t5), t8: nOrNull(i.t8), t12: nOrNull(i.t12), mp: nOrNull(i.mp) };
            const ada = tgRows.find((x) => x.produk === i.produk && x.stage === i.stage);
            if (ada) { Object.assign(ada, vals); ppicUpdated++; return; }
            baru.push({ id: "t" + (tgRows.length + baru.length + 1 + Math.floor(Math.random() * 1e4)), produk: i.produk, plant: skuOf(i.produk)?.plant || "SBY", stage: i.stage, ...vals });
        });
        return baru;
    },
    toast: (r) => ({ title: "Target produksi PPIC berhasil disimpan.", desc: r.length + " ditambahkan, " + ppicUpdated + " diperbarui." }),
};

/* ===== Leader Approval (SBY dan PSN) ===== */
const LS = { wait: { label: "Approved (Karu)", tone: "wait" }, ok: { label: "Approved (Leader)", tone: "ok" }, no: { label: "Rejected", tone: "bad" }, rev: { label: "Perlu Revisi", tone: "info" } };
const hm = (m) => String(Math.floor(m / 60) % 24).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0");
const dtRows = (r) => r.dt.map((d, k) => { const on = 8 * 60 + k * 90; return [hm(on), hm(on + d[1]), d[1] + " menit", "Downtime", d[0]]; });
const dtAvg = (r) => Math.round(r.dt.reduce((s, d) => s + d[1], 0) / r.dt.length);
const FORMS = { SBY: ["Mixing Mie", "Pengovenan Cookies", "Packing Cookies", "Cleaning Harian Area Oven", "Formulasi Pasta"], PSN: ["Data Pengupasan Singkong", "Penepungan", "Packing Tepung 25 KG", "Cleaning Area Pasta", "Premix Sweet Brownies"] };
const OPR = ["Operator contoh A", "Operator contoh B", "Operator contoh C", "Operator contoh D"];
const lp = (loc, i, status, o = {}) => ({ id: loc + i, loc, no: i, form: FORMS[loc][i % 5], operator: OPR[i % 4], shift: (i % 3) + 1, at: ago(i % 6), sub: ago(i % 6, 16), approved: o.approved || null, status, reject: !!o.reject, dt: [["Mesin macet", 25], ["Menunggu bahan baku", 40], ["Ganti produk", 30]].slice(0, (i % 3) + 1), note: o.note || "" });
const mk = (loc) => R([lp(loc, 1, "wait"), lp(loc, 2, "wait", { reject: true }), lp(loc, 3, "wait"), lp(loc, 4, "wait"), lp(loc, 5, "ok", { approved: ago(1) }), lp(loc, 6, "ok", { approved: ago(2) }), lp(loc, 7, "no", { note: "Data jam mulai tidak konsisten." }), lp(loc, 8, "rev", { note: "Lengkapi alasan downtime." }), lp(loc, 9, "wait"), lp(loc, 10, "ok", { approved: ago(4) })]);
const stores = { SBY: mk("SBY"), PSN: mk("PSN") };
export const leaderApproval = (loc) => ({
    crumb: (loc === "SBY" ? "Produksi SBY" : "Produksi PSN") + " / Leader Approval", title: "Leader Produksi: Approval Laporan " + (loc === "SBY" ? "Surabaya" : "Pasuruan"), description: "Setujui laporan checksheet harian per shift dari operator.", unit: "laporan", rowLabel: (r) => r.form + " " + dayOf(r.at),
    rows: stores[loc], minWidth: 940,
    stats: (r) => [{ label: "Menunggu Anda", value: r.filter((x) => x.status === "wait").length, unit: "laporan", tone: "wait" }, { label: "Disetujui", value: r.filter((x) => x.status === "ok").length, unit: "laporan", tone: "ok" }, { label: "Ditolak", value: r.filter((x) => x.status === "no").length, unit: "laporan", tone: "bad" }, { label: "Revisi diminta", value: r.filter((x) => x.status === "rev").length, unit: "laporan" }],
    tabs: [{ value: "wait", label: "Menunggu approval", match: (r) => r.status === "wait" }, { value: "hist", label: "Riwayat", match: (r) => r.status !== "wait" }], tabsLabel: "Status laporan",
    search: { label: "Cari nama form atau operator", placeholder: "Contoh: oven", text: (r) => r.form + " " + r.operator },
    filters: [{ key: "form", label: "Nama form", empty: "Semua form", options: opt(FORMS[loc]), test: eq("form") }, { key: "shift", label: "Shift", empty: "Semua shift", options: opt(["1", "2", "3"]), test: (r, v) => String(r.shift) === v }],
    cols: [{ label: "No", num: true, cell: (r) => r.no }, { label: "Tanggal", nowrap: true, cell: (r) => dayOf(r.at), bold: true }, { label: "Shift", cell: (r) => "S" + r.shift }, { label: "Form", cell: (r) => r.form, bold: true, link: true }, { label: "Operator", cell: (r) => r.operator }, { label: "Submitted", nowrap: true, cell: (r) => dt(r.sub) }, { label: "Approved", nowrap: true, cell: (r) => (r.status === "ok" ? dt(r.approved) : "-") }, { label: "Status", badge: (r) => LS[r.status] }],
    rowPrimary: (r) => r.status === "wait", rowVerb: (r) => (r.status === "wait" ? "Tinjau" : "Lihat"),
    detail: {
        page: true,
        title: () => "Detail Laporan Produksi", meta: (r) => `${r.form} / ${dayOf(r.at)} / Shift ${r.shift}`, badges: (r) => [LS[r.status], ...(r.reject ? [{ label: "Ada data reject atau waste", tone: "wait" }] : [])],
        sections: [
            { kind: "dl", title: "Informasi Laporan", items: (r) => [["Form", r.form], ["Tanggal", dayOf(r.at)], ["Status hari", "Hari kerja"], ["Shift", r.shift], ["Nama operator", r.operator]] },
            { kind: "dl", title: "Status Approval", items: (r) => [["Submitted at", dt(r.sub)], ["Approved at", r.status === "ok" ? dt(r.approved) : "-"], ["Approver", r.status === "ok" ? "Leader produksi contoh" : "-"]] },
            { kind: "table", title: "Tabel Downtime", head: ["ON", "DONE", "Total Waktu", "Kategori", "Keterangan"], minWidth: 520, rows: dtRows, foot: (r) => ["", "Rata-rata", dtAvg(r) + " menit", "", ""] },
            { kind: "note", tone: "wait", text: () => "Laporan ini memuat data reject atau waste. Periksa sebelum menyetujui.", show: (r) => r.reject },
            { kind: "note", tone: "ok", text: (r) => "Laporan sudah di-approve pada " + dt(r.approved) + (r.note ? ". Catatan: " + r.note : ""), show: (r) => r.status === "ok" },
            { kind: "note", tone: "bad", text: (r) => "Laporan di-reject. Alasan: " + r.note, show: (r) => r.status === "no" },
            { kind: "note", tone: "wait", text: (r) => "Laporan perlu revisi. Catatan: " + r.note, show: (r) => r.status === "rev" },
        ],
        actions: (r) => r.status !== "wait" ? [] : [
            { key: "rev", label: "Request Revisi", variant: "outline", title: "Request revisi laporan?", desc: "Laporan dikembalikan ke operator untuk diperbaiki.", note: "required", noteLabel: "Catatan revisi", confirm: "Kirim Revisi", kind: "wait", run: (x, n) => { x.status = "rev"; x.note = n; return { title: "Revisi diminta", desc: n }; } },
            { key: "tolak", label: "Reject", variant: "destructive", title: "Reject laporan?", desc: "Laporan ditolak dan operator diberi tahu.", note: "required", noteLabel: "Alasan reject", confirm: "Reject laporan", kind: "bad", run: (x, n) => { x.status = "no"; x.note = n; return { title: "Laporan ditolak", desc: n }; } },
            { key: "ok", label: "Approve", title: "Approve laporan?", desc: "Laporan diteruskan sebagai disetujui Leader.", note: "optional", confirm: "Approve laporan", run: (x, n) => { x.status = "ok"; x.approved = new Date(); x.note = n; return { title: "Laporan disetujui", desc: x.form }; } },
        ],
    },
});

/* ===== Produktivitas dan Efisiensi ===== */
/* Mengikuti ProduktivitasEfisiensi/Index.vue, Show.vue, dan Form.vue di aplikasi asli. Nomor dokumen PCF-tanggal-urut. Rincian waste (mixer, cetakan, sapuan, reject)
   dan jumlah batch diturunkan dari total waste sebagai data contoh. */
const PRS = { draft: { label: "Draft", tone: "info" }, submitted: { label: "Menunggu Approval Leader", tone: "wait" }, approved: { label: "Disetujui", tone: "ok" }, rejected: { label: "Ditolak", tone: "bad" }, revision: { label: "Perlu Revisi", tone: "wait" } };
const PE_STAGE = ["All", "Cetak", "Packing"];
const ST_I = { 1: "approved", 2: "submitted", 3: "approved", 4: "revision", 5: "submitted" };
const ymdKey = (d) => d.getFullYear() + String(d.getMonth() + 1).padStart(2, "0") + String(d.getDate()).padStart(2, "0");
const pr = (loc, i, produk, shift, target, aktual, mp, rm, fg, waste, issue = "", koreksi = "", st) => { const at = ago(i); return { id: loc + "p" + i, loc, doc: "PCF-" + ymdKey(at) + "-" + pad(i, 4), stage: PE_STAGE[i % 3], status: st || ST_I[i] || "submitted", produk, kode: skuRows.find((s) => s.nama === produk)?.kode || "-", shift, at, karu: "Karu contoh " + "ABC"[i % 3], target, aktual, mp, batch: 2 + (i % 3), rm, fg, fgPcs: Math.round(aktual * 0.97), waste, issue: issue || "Tidak ada kendala berarti.", koreksi: koreksi || "-", note: "" }; };
const pct = (a, b) => (b ? Math.round((a / b) * 1000) / 10 : 0);
const prods = { SBY: R([pr("SBY", 1, "Cookies cokelat 500 gram", 1, 4800, 4620, 18, 520, 480, 12.4), pr("SBY", 2, "Cookies keju 250 gram", 2, 6000, 5370, 20, 610, 540, 18.6, "Mesin cetak berhenti dua kali.", "Penggantian sensor dan penyetelan ulang."), pr("SBY", 3, "Cookies matcha 250 gram", 1, 3600, 3590, 14, 380, 360, 8.1), pr("SBY", 4, "Rice crunch 100 gram", 3, 5200, 4630, 16, 450, 410, 15.8, "Bahan baku terlambat datang.", "Koordinasi jadwal dengan gudang."), pr("SBY", 5, "Cookies cokelat 500 gram", 2, 4800, 4790, 18, 520, 495, 9.2)]), PSN: R([pr("PSN", 1, "Mie kering 200 gram", 1, 9000, 8730, 22, 900, 860, 21.5), pr("PSN", 2, "Pasta spaghetti 500 gram", 2, 6500, 5890, 19, 700, 640, 26.3, "Pengering kurang panas.", "Perbaikan pemanas dan pemantauan suhu."), pr("PSN", 3, "Tepung mocaf 1 kg", 1, 7000, 7020, 15, 820, 800, 11.2), pr("PSN", 4, "Mie kuah instan", 3, 8200, 7380, 21, 780, 720, 19.9, "Gangguan listrik singkat.", "Pemasangan penstabil tegangan."), pr("PSN", 5, "Mie kering 200 gram", 2, 9000, 9010, 22, 900, 880, 10.4)]) };
const PLANT_NAMA = { SBY: "Surabaya", PSN: "Pasuruan" };
const gr = (r, p) => Math.round(r.waste * 1000 * p).toLocaleString("id-ID");
const prodTone = (p) => (p >= 95 ? "ok" : p >= 85 ? "wait" : "bad");
const PROD_OPTS = (loc) => skuRows.filter((s) => (loc === "SBY" ? s.plant !== "PSN" : s.plant !== "SBY")).map((s) => s.nama);
const prodFields = (loc) => [{ k: "produk", label: "Nama produk", type: "select", options: PROD_OPTS(loc), req: true }, { k: "stage", label: "Stage", type: "select", options: [{ value: "All", label: "All (Gabungan)" }, { value: "Cetak", label: "Proses Cetak" }, { value: "Packing", label: "Proses Packing" }], req: true, def: "All" }, { k: "tgl", label: "Tanggal produksi", type: "date", req: true }, { k: "shift", label: "Shift", type: "select", options: ["1", "2", "3"], req: true }, { k: "karu", label: "Nama Karu", req: true, ph: "Nama Karu" }, { k: "target", label: "Plan target (pcs)", type: "number", req: true }, { k: "aktual", label: "Aktual (pcs)", type: "number", req: true }, { k: "mp", label: "Man power", type: "number", req: true }, { k: "rm", label: "Raw material (kg)", type: "number", req: true }, { k: "fg", label: "Finished goods (kg)", type: "number", req: true }, { k: "waste", label: "Total waste (kg)", type: "number", req: true }, { k: "issue", label: "Issue atau problem", type: "textarea", req: true, ph: "Deskripsikan issue yang terjadi" }, { k: "koreksi", label: "Correction action", type: "textarea", req: true, ph: "Deskripsikan tindakan korektif" }];
const prodMake = (loc) => (v) => ({ ...pr(loc, prods[loc].length + 1, v.produk, Number(v.shift), Number(v.target), Number(v.aktual), Number(v.mp), Number(v.rm), Number(v.fg), Number(v.waste), v.issue.trim(), v.koreksi.trim(), "submitted"), stage: v.stage, at: new Date(v.tgl + "T09:00:00"), karu: v.karu.trim() });
const decide = (key, label, variant, title, desc, status, noteMode) => ({ key, label, variant, title, desc, note: noteMode, noteLabel: noteMode === "required" ? "Catatan" : "Catatan approval", confirm: label, kind: status === "rejected" ? "bad" : status === "revision" ? "wait" : undefined, run: (x, n) => { x.status = status; x.note = n || ""; return { title: x.doc + " " + PRS[status].label.toLowerCase(), desc: n || "" }; } });
export const produktivitas = (loc) => ({
    crumb: (loc === "SBY" ? "Produksi SBY" : "Produksi PSN") + " / Produktivitas dan Efisiensi", title: "Produktivitas dan Efisiensi " + PLANT_NAMA[loc], description: "Catat produktivitas, yield, dan waste per produk dan shift beserta masalah dan tindakan korektifnya.", unit: "catatan", rowLabel: (r) => r.doc,
    rows: prods[loc], minWidth: 1100,
    search: { label: "Cari no dokumen, karu, atau produk", placeholder: "No Dok / Karu / Produk", text: (r) => r.doc + " " + r.karu + " " + r.produk },
    filters: [{ key: "shift", label: "Shift", empty: "Semua", options: ["1", "2", "3"].map((v) => ({ value: v, label: "Shift " + v })), test: (r, v) => String(r.shift) === v }, { key: "st", label: "Status", empty: "Semua", options: Object.entries(PRS).map(([value, v]) => ({ value, label: v.label })), test: eq("status") }],
    cols: [{ label: "No Dokumen", cell: (r) => r.doc, link: true, nowrap: true }, { label: "Plant", cell: () => PLANT_NAMA[loc] }, { label: "Produk", cell: (r) => r.produk, bold: true }, { label: "Stage", cell: (r) => r.stage }, { label: "Tanggal", nowrap: true, cell: (r) => dayOf(r.at) }, { label: "Shift", num: true, cell: (r) => r.shift }, { label: "Karu", cell: (r) => r.karu }, { label: "Produktivitas", num: true, cell: (r) => pct(r.aktual, r.target) + "%" }, { label: "Efisiensi", num: true, cell: (r) => pct(r.fg, r.rm) + "%" }, { label: "Waste %", num: true, cell: (r) => pct(r.waste, r.rm) + "%" }, { label: "Status", badge: (r) => PRS[r.status] }],
    detail: {
        page: true,
        title: (r) => r.doc, meta: (r) => PLANT_NAMA[loc] === "Surabaya" ? "Pabrik Surabaya" : "Pabrik Pasuruan", badges: (r) => [PRS[r.status]],
        sections: [
            { kind: "note", tone: "wait", text: (r) => "Perlu revisi. Catatan: " + r.note, show: (r) => r.status === "revision" },
            { kind: "note", tone: "bad", text: (r) => "Ditolak. Alasan: " + r.note, show: (r) => r.status === "rejected" },
            { kind: "dl", title: "Informasi Produksi", items: (r) => [["Nama produk", r.produk], ["Kode produk", r.kode], ["Tanggal produksi", dayOf(r.at)], ["Shift", "Shift " + r.shift], ["Nama Karu", r.karu], ["Plant", PLANT_NAMA[loc]]] },
            { kind: "dl", title: "Produktivitas", items: (r) => [["Plan Target (PCS)", num(r.target)], ["Aktual (PCS)", num(r.aktual)], ["Produktivitas", pct(r.aktual, r.target) + "%"]] },
            { kind: "dl", title: "Tenaga Kerja dan Raw Material", items: (r) => [["Man Power", r.mp + " orang"], ["Jumlah Batch", r.batch], ["Raw Material (Kg)", num(r.rm)], ["Finished Goods (PCS)", num(r.fgPcs)], ["Finished Goods (Kg)", num(r.fg)], ["Efisiensi Yield (%)", pct(r.fg, r.rm) + "%"]] },
            { kind: "dl", title: "Waste dan Reject", items: (r) => [["Waste Mixer (gr)", gr(r, 0.4)], ["Waste Cetakan (gr)", gr(r, 0.25)], ["Waste Sapuan (gr)", gr(r, 0.15)], ["Reject Mesin/QC (gr)", gr(r, 0.2)], ["Total Waste (Kg)", r.waste.toFixed(3)], ["Waste (%)", pct(r.waste, r.rm) + "%"]] },
            { kind: "text", title: "Issue atau problem", text: (r) => r.issue }, { kind: "text", title: "Correction action", text: (r) => r.koreksi },
            { kind: "dl", title: "Approval", items: (r) => [["Disubmit oleh", r.karu + " / " + dt(r.at)], ["Disetujui oleh", r.status === "approved" ? "Leader produksi contoh / " + dt(r.at) : "-"], ["Catatan approval", r.status === "approved" ? r.note || "-" : "-"]] },
        ],
        actions: (r) => [
            { key: "pdf", label: "Export PDF", variant: "outline", title: "Export PDF", desc: "Laporan dibuat sebagai berkas PDF.", note: "none", closes: false, confirm: "Export", kind: "info", run: (x) => ({ title: "Export " + x.doc + " disimulasikan", desc: "Tidak ada berkas yang dibuat." }) },
            ...(r.status === "submitted" ? [decide("revisi", "Minta Revisi", "outline", "Minta revisi data?", "Data dikembalikan ke Karu untuk diperbaiki.", "revision", "required"), decide("tolak", "Tolak", "destructive", "Tolak data?", "Data ditolak dan Karu diberi tahu.", "rejected", "required"), decide("setuju", "Setujui", undefined, "Setujui Data?", "Data produktivitas dinyatakan disetujui.", "approved", "optional")] : []),
        ],
    },
    create: { button: "Tambah Data", page: (loc === "SBY" ? "sby" : "psn") + "prod-baru" },
});
export const produktivitasBaru = (loc) => ({
    rows: prods[loc], back: (loc === "SBY" ? "sby" : "psn") + "prod", backLabel: "Produktivitas dan Efisiensi " + PLANT_NAMA[loc], title: "Form produktivitas dan efisiensi", description: "Isi data produktivitas, waste, dan issue per produk dan shift. Data dikirim ke Leader Produksi untuk approval.",
    infoTitle: "Data produksi", fields: prodFields(loc), make: prodMake(loc), toast: (r) => ({ title: r.doc + " dikirim", desc: "Menunggu approval Leader. Produktivitas " + pct(r.aktual, r.target) + "%." }),
});
