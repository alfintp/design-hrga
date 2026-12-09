/*
 * Grup PPIC dan Produksi. Master SKU Produk (Production/ProductMaster/Index.vue di aplikasi asli) dan PPIC Target Produksi
 * (Production/PpicTarget/Index.vue dan Form.vue): kapasitas per SKU untuk 5, 8, dan 12 jam. Leader Approval
 * (Production/LeaderApproval/Index.vue): leader produksi menyetujui laporan checksheet harian per shift, dengan ringkasan downtime
 * dan reject atau waste. Produktivitas dan Efisiensi (Production/ProduktivitasEfisiensi/Form.vue): form produktivitas, yield, dan
 * waste per produk dan shift. Halaman Leader Approval dan Produktivitas dipakai bersama Produksi SBY dan PSN. Data contoh.
 */
import { R, ago, dayOf, dt, eq, nextNo, num, opt, pad } from "./util.js";

/* ===== Master SKU ===== */
const PLANT = { SBY: "Surabaya (SBY)", PSN: "Pasuruan (PSN)", BOTH: "Keduanya (PSN dan SBY)" };
const KATP = ["Cookies", "Mie", "Pasta", "Tepung", "Snack"];
const sk = (i, nama, kat, plant, aktif = true) => ({ id: "k" + i, kode: "INV-A" + pad(i, 5), nama, kat, plant, aktif });
const skuRows = R([
    sk(1, "Cookies cokelat 500 gram", "Cookies", "SBY"), sk(2, "Cookies keju 250 gram", "Cookies", "SBY"), sk(3, "Cookies matcha 250 gram", "Cookies", "BOTH"), sk(4, "Mie kering 200 gram", "Mie", "PSN"), sk(5, "Mie kuah instan", "Mie", "PSN"),
    sk(6, "Pasta spaghetti 500 gram", "Pasta", "PSN"), sk(7, "Tepung mocaf 1 kg", "Tepung", "PSN"), sk(8, "Tepung mocaf 25 kg", "Tepung", "PSN"), sk(9, "Rice crunch 100 gram", "Snack", "SBY"), sk(10, "Cookies blackmond 250 gram", "Cookies", "SBY", false),
]);
export const sku = {
    crumb: "PPIC / Master SKU Produk", title: "Master SKU Produk", description: "Kelola daftar SKU produk yang dipakai target, checksheet, dan laporan produksi.", unit: "SKU", rowLabel: (r) => r.nama,
    rows: skuRows,
    stats: (r) => [{ label: "Total SKU", value: r.length }, { label: "Aktif", value: r.filter((x) => x.aktif).length, tone: "ok" }, { label: "Nonaktif", value: r.filter((x) => !x.aktif).length, tone: "wait" }],
    search: { label: "Cari SKU atau produk", placeholder: "Ketik nama atau kode produk", text: (r) => r.kode + " " + r.nama },
    filters: [{ key: "plant", label: "Plant", empty: "Semua plant", options: Object.entries(PLANT).map(([value, label]) => ({ value, label })), test: eq("plant") }, { key: "kat", label: "Kategori", empty: "Semua kategori", options: opt(KATP), test: eq("kat") }, { key: "st", label: "Status", empty: "Semua status", options: [{ value: "1", label: "Aktif" }, { value: "0", label: "Nonaktif" }], test: (r, v) => String(r.aktif ? 1 : 0) === v }],
    cols: [{ label: "Kode", cell: (r) => r.kode, link: true, nowrap: true }, { label: "Nama Produk", cell: (r) => r.nama, bold: true }, { label: "Kategori", cell: (r) => r.kat }, { label: "Plant", cell: (r) => PLANT[r.plant] }, { label: "Status", badge: (r) => (r.aktif ? { label: "Aktif", tone: "ok" } : { label: "Nonaktif", tone: "info" }) }],
    rowVerb: () => "Kelola",
    detail: {
        title: (r) => r.nama, meta: (r) => `${r.kode} / ${r.kat}`, badges: (r) => [r.aktif ? { label: "Aktif", tone: "ok" } : { label: "Nonaktif", tone: "info" }],
        sections: [{ kind: "dl", items: (r) => [["Kode produk", r.kode], ["Nama produk", r.nama], ["Kategori", r.kat], ["Plant", PLANT[r.plant]], ["Status", r.aktif ? "Aktif" : "Nonaktif"]] }],
        actions: (r) => [
            { key: "toggle", label: r.aktif ? "Nonaktifkan" : "Aktifkan", variant: "outline", title: (r.aktif ? "Nonaktifkan " : "Aktifkan ") + r.nama + "?", desc: r.aktif ? "SKU tidak muncul lagi di pilihan form baru." : "SKU muncul kembali di pilihan form.", note: "none", confirm: r.aktif ? "Nonaktifkan" : "Aktifkan", closes: false, run: (x) => { x.aktif = !x.aktif; return { title: x.nama + (x.aktif ? " diaktifkan" : " dinonaktifkan"), desc: "" }; } },
            { key: "hapus", label: "Hapus", variant: "destructive", title: "Hapus SKU " + r.nama + "?", desc: "SKU dihapus dari master. Data lama yang sudah memakainya tetap tersimpan.", note: "none", confirm: "Ya, hapus", kind: "wait", run: (x) => { skuRows.splice(skuRows.indexOf(x), 1); return { title: x.nama + " dihapus", desc: "" }; } },
        ],
    },
    create: {
        button: "Tambah SKU", title: "Tambah SKU produk", submit: "Simpan SKU",
        fields: [{ k: "kode", label: "Kode produk", ph: "mis. INV-A00001" }, { k: "nama", label: "Nama produk", req: true, ph: "Nama SKU atau produk" }, { k: "kat", label: "Kategori", type: "select", options: KATP, req: true }, { k: "plant", label: "Plant", type: "select", options: Object.entries(PLANT).map(([value, label]) => ({ value, label })), req: true }],
        make: (v) => ({ ...sk(skuRows.length + 1, v.nama.trim(), v.kat, v.plant), kode: v.kode.trim() || "INV-A" + pad(skuRows.length + 1, 5) }),
        toast: (r) => ({ title: "SKU " + r.nama + " ditambahkan", desc: r.kode }),
    },
};

/* ===== Target Produksi ===== */
const STAGE = ["Mixing", "Cetak", "Oven", "Packing"];
const tg = (i, produk, plant, stage, batch, c5, c8, c12, mp) => ({ id: "t" + i, produk, plant, stage, batch, c5, c8, c12, mp });
const tgRows = R([
    tg(1, "Cookies cokelat 500 gram", "SBY", "Mixing", 120, 3, 5, 8, 4), tg(2, "Cookies cokelat 500 gram", "SBY", "Cetak", 120, 4, 7, 10, 6), tg(3, "Cookies keju 250 gram", "SBY", "Oven", 100, 4, 6, 9, 5), tg(4, "Mie kering 200 gram", "PSN", "Mixing", 150, 5, 8, 12, 5),
    tg(5, "Mie kering 200 gram", "PSN", "Packing", 150, 6, 10, 15, 8), tg(6, "Pasta spaghetti 500 gram", "PSN", "Cetak", 90, 3, 5, 8, 6), tg(7, "Tepung mocaf 1 kg", "PSN", "Packing", 200, 7, 11, 17, 7),
]);
export const ppictarget = {
    crumb: "PPIC / Target Produksi", title: "PPIC Target Produksi", description: "Atur target kapasitas per SKU, stage, dan jam kerja sebagai acuan perencanaan produksi.", unit: "target", rowLabel: (r) => r.produk + " " + r.stage,
    rows: tgRows, minWidth: 1100,
    search: { label: "Cari SKU atau produk", placeholder: "Ketik nama atau kode produk", text: (r) => r.produk + " " + r.stage },
    filters: [{ key: "plant", label: "Plant", empty: "Semua plant", options: Object.entries(PLANT).filter(([k]) => k !== "BOTH").map(([value, label]) => ({ value, label })), test: eq("plant") }, { key: "stage", label: "Stage", empty: "Semua stage", options: opt(STAGE), test: eq("stage") }],
    cols: [
        { label: "SKU / Produk", cell: (r) => r.produk, link: true, bold: true }, { label: "Plant", cell: (r) => r.plant }, { label: "Stage", cell: (r) => r.stage }, { label: "Batch Size", num: true, cell: (r) => num(r.batch) },
        { label: "Cap 5J", num: true, cell: (r) => r.c5 }, { label: "Cap 8J", num: true, cell: (r) => r.c8 }, { label: "Cap 12J", num: true, cell: (r) => r.c12 },
        { label: "Total Cap 5J", num: true, cell: (r) => num(r.c5 * r.batch) }, { label: "Total Cap 8J", num: true, cell: (r) => num(r.c8 * r.batch) }, { label: "Total Cap 12J", num: true, cell: (r) => num(r.c12 * r.batch) }, { label: "Man Power", num: true, cell: (r) => r.mp },
    ],
    rowVerb: () => "Kelola",
    detail: {
        title: (r) => r.produk, meta: (r) => `${PLANT[r.plant]} / stage ${r.stage}`, badges: () => [],
        sections: [
            { kind: "dl", title: "Target", items: (r) => [["Batch size", num(r.batch)], ["Man power", r.mp], ["Plant", PLANT[r.plant]], ["Stage", r.stage]] },
            { kind: "table", title: "Kapasitas per jam kerja", head: ["Jam kerja", "Kapasitas (batch)", "Total kapasitas"], num: [1, 2], minWidth: 420, rows: (r) => [["5 jam", r.c5, num(r.c5 * r.batch)], ["8 jam", r.c8, num(r.c8 * r.batch)], ["12 jam", r.c12, num(r.c12 * r.batch)]] },
        ],
        actions: (r) => [{ key: "hapus", label: "Hapus", variant: "destructive", title: "Hapus target ini?", desc: "Target " + r.produk + " (" + r.stage + ") dihapus dari daftar.", note: "none", confirm: "Ya, hapus", kind: "wait", run: (x) => { tgRows.splice(tgRows.indexOf(x), 1); return { title: "Target dihapus", desc: x.produk }; } }],
    },
    create: {
        button: "Tambah target", title: "Tambah target produksi", submit: "Simpan target",
        fields: [{ k: "produk", label: "SKU / Produk", type: "select", options: skuRows.map((s) => s.nama), req: true }, { k: "plant", label: "Plant", type: "select", options: Object.entries(PLANT).filter(([k]) => k !== "BOTH").map(([value, label]) => ({ value, label })), req: true }, { k: "stage", label: "Stage", type: "select", options: STAGE, req: true }, { k: "batch", label: "Batch size", type: "number", req: true }, { k: "c5", label: "Cap 5J", type: "number", req: true }, { k: "c8", label: "Cap 8J", type: "number", req: true }, { k: "c12", label: "Cap 12J", type: "number", req: true }, { k: "mp", label: "Man power", type: "number", req: true }],
        make: (v) => tg(tgRows.length + 1, v.produk, v.plant, v.stage, Number(v.batch), Number(v.c5), Number(v.c8), Number(v.c12), Number(v.mp)),
        toast: (r) => ({ title: "Target " + r.produk + " ditambahkan", desc: r.stage }),
    },
};

/* ===== Leader Approval (SBY dan PSN) ===== */
const LS = { wait: { label: "Menunggu Leader", tone: "wait" }, ok: { label: "Disetujui", tone: "ok" }, no: { label: "Ditolak", tone: "bad" }, rev: { label: "Revisi diminta", tone: "info" } };
const FORMS = { SBY: ["Checksheet Cetak Cookies", "Checksheet Oven", "Checksheet Mixing Cookies", "Cleaning Harian Area Oven", "Packing Cookies"], PSN: ["Checksheet Cetak Mie", "Checksheet Pengeringan", "Checksheet Mixing Pasta", "Cleaning Harian Area Packing", "Packing Tepung Mocaf"] };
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
    cols: [{ label: "No", num: true, cell: (r) => r.no }, { label: "Tanggal", nowrap: true, cell: (r) => dayOf(r.at), sub: (r) => "Shift " + r.shift }, { label: "Form", cell: (r) => r.form, bold: true, link: true }, { label: "Operator", cell: (r) => r.operator }, { label: "Submitted", nowrap: true, cell: (r) => dt(r.sub) }, { label: "Approved (Karu)", nowrap: true, cell: (r) => (r.approved ? dt(r.approved) : "-") }, { label: "Status", badge: (r) => LS[r.status] }],
    rowPrimary: (r) => r.status === "wait", rowVerb: (r) => (r.status === "wait" ? "Tinjau" : "Lihat"),
    detail: {
        title: (r) => r.form, meta: (r) => `${loc === "SBY" ? "Produksi SBY" : "Produksi PSN"} / ${dayOf(r.at)} / Shift ${r.shift} / ${r.operator}`, badges: (r) => [LS[r.status], ...(r.reject ? [{ label: "Ada data reject atau waste", tone: "wait" }] : [])],
        sections: [
            { kind: "dl", items: (r) => [["Tanggal laporan", dayOf(r.at)], ["Nama operator", r.operator], ["Shift", r.shift], ["Disubmit", dt(r.sub)], ["Disetujui Karu", r.approved ? dt(r.approved) : "Belum"]] },
            { kind: "table", title: "Ringkasan downtime", head: ["Kategori", "Keterangan", "Total waktu (menit)"], num: [2], minWidth: 460, rows: (r) => r.dt.map((d) => ["Downtime", d[0], d[1]]), foot: (r) => ["", "Total", r.dt.reduce((s, d) => s + d[1], 0)] },
            { kind: "note", tone: "wait", text: () => "Laporan ini memuat data reject atau waste. Periksa sebelum menyetujui.", show: (r) => r.reject },
            { kind: "note", tone: "info", text: (r) => "Catatan: " + r.note, show: (r) => !!r.note },
        ],
        actions: (r) => r.status !== "wait" ? [] : [
            { key: "rev", label: "Minta revisi", variant: "outline", title: "Minta revisi laporan?", desc: "Laporan dikembalikan ke operator untuk diperbaiki.", note: "required", noteLabel: "Catatan revisi", confirm: "Minta revisi", kind: "wait", run: (x, n) => { x.status = "rev"; x.note = n; return { title: "Revisi diminta", desc: n }; } },
            { key: "tolak", label: "Reject", variant: "destructive", title: "Reject laporan?", desc: "Laporan ditolak dan operator diberi tahu.", note: "required", noteLabel: "Alasan reject", confirm: "Reject laporan", kind: "bad", run: (x, n) => { x.status = "no"; x.note = n; return { title: "Laporan ditolak", desc: n }; } },
            { key: "ok", label: "Approve", title: "Approve laporan?", desc: "Laporan diteruskan sebagai disetujui Leader.", note: "optional", confirm: "Approve laporan", run: (x, n) => { x.status = "ok"; x.approved = new Date(); x.note = n; return { title: "Laporan disetujui", desc: x.form }; } },
        ],
    },
});

/* ===== Produktivitas dan Efisiensi ===== */
const pr = (loc, i, produk, shift, target, aktual, mp, rm, fg, waste, issue = "", koreksi = "") => ({ id: loc + "p" + i, loc, produk, shift, at: ago(i), karu: "Karu contoh " + "ABC"[i % 3], target, aktual, mp, rm, fg, waste, issue: issue || "Tidak ada kendala berarti.", koreksi: koreksi || "-" });
const pct = (a, b) => (b ? Math.round((a / b) * 1000) / 10 : 0);
const prods = { SBY: R([pr("SBY", 1, "Cookies cokelat 500 gram", 1, 4800, 4620, 18, 520, 480, 12.4), pr("SBY", 2, "Cookies keju 250 gram", 2, 6000, 5370, 20, 610, 540, 18.6, "Mesin cetak berhenti dua kali.", "Penggantian sensor dan penyetelan ulang."), pr("SBY", 3, "Cookies matcha 250 gram", 1, 3600, 3590, 14, 380, 360, 8.1), pr("SBY", 4, "Rice crunch 100 gram", 3, 5200, 4630, 16, 450, 410, 15.8, "Bahan baku terlambat datang.", "Koordinasi jadwal dengan gudang."), pr("SBY", 5, "Cookies cokelat 500 gram", 2, 4800, 4790, 18, 520, 495, 9.2)]), PSN: R([pr("PSN", 1, "Mie kering 200 gram", 1, 9000, 8730, 22, 900, 860, 21.5), pr("PSN", 2, "Pasta spaghetti 500 gram", 2, 6500, 5890, 19, 700, 640, 26.3, "Pengering kurang panas.", "Perbaikan pemanas dan pemantauan suhu."), pr("PSN", 3, "Tepung mocaf 1 kg", 1, 7000, 7020, 15, 820, 800, 11.2), pr("PSN", 4, "Mie kuah instan", 3, 8200, 7380, 21, 780, 720, 19.9, "Gangguan listrik singkat.", "Pemasangan penstabil tegangan."), pr("PSN", 5, "Mie kering 200 gram", 2, 9000, 9010, 22, 900, 880, 10.4)]) };
const prodTone = (p) => (p >= 95 ? "ok" : p >= 85 ? "wait" : "bad");
export const produktivitas = (loc) => ({
    crumb: (loc === "SBY" ? "Produksi SBY" : "Produksi PSN") + " / Produktivitas dan Efisiensi", title: "Produktivitas dan Efisiensi " + (loc === "SBY" ? "Surabaya" : "Pasuruan"), description: "Catat produktivitas, yield, dan waste per produk dan shift beserta masalah dan tindakan korektifnya.", unit: "catatan", rowLabel: (r) => r.produk + " " + dayOf(r.at),
    rows: prods[loc], minWidth: 980,
    stats: (r) => {
        const t = r.reduce((s, x) => s + x.target, 0), a = r.reduce((s, x) => s + x.aktual, 0);
        return [{ label: "Produktivitas rata-rata", value: pct(a, t) + "%", caption: `${num(a)} dari target ${num(t)} pcs`, tone: prodTone(pct(a, t)) }, { label: "Efisiensi yield rata-rata", value: pct(r.reduce((s, x) => s + x.fg, 0), r.reduce((s, x) => s + x.rm, 0)) + "%", caption: "FG terhadap raw material" }, { label: "Total waste", value: r.reduce((s, x) => s + x.waste, 0).toFixed(1) + " kg", tone: "wait" }, { label: "Catatan", value: r.length, unit: "catatan" }];
    },
    search: { label: "Cari produk atau karu", placeholder: "Contoh: cookies", text: (r) => r.produk + " " + r.karu },
    filters: [{ key: "shift", label: "Shift", empty: "Semua shift", options: opt(["1", "2", "3"]), test: (r, v) => String(r.shift) === v }, { key: "ok", label: "Capaian", empty: "Semua capaian", options: [{ value: "ok", label: "95% ke atas" }, { value: "mid", label: "85 sampai 94%" }, { value: "bad", label: "Di bawah 85%" }], test: (r, v) => prodTone(pct(r.aktual, r.target)) === { ok: "ok", mid: "wait", bad: "bad" }[v] }],
    cols: [{ label: "Tanggal", nowrap: true, cell: (r) => dayOf(r.at), sub: (r) => "Shift " + r.shift }, { label: "Produk", cell: (r) => r.produk, link: true, bold: true }, { label: "Target (pcs)", num: true, cell: (r) => num(r.target) }, { label: "Aktual (pcs)", num: true, cell: (r) => num(r.aktual) }, { label: "Produktivitas", badge: (r) => ({ label: pct(r.aktual, r.target) + "%", tone: prodTone(pct(r.aktual, r.target)) }) }, { label: "Yield", num: true, cell: (r) => pct(r.fg, r.rm) + "%" }, { label: "Waste", num: true, cell: (r) => r.waste.toFixed(1) + " kg" }, { label: "Karu", cell: (r) => r.karu }],
    detail: {
        title: (r) => r.produk, meta: (r) => `${loc === "SBY" ? "Pabrik Surabaya" : "Pabrik Pasuruan"} / ${dayOf(r.at)} / Shift ${r.shift} / ${r.karu}`, badges: (r) => [{ label: "Produktivitas " + pct(r.aktual, r.target) + "%", tone: prodTone(pct(r.aktual, r.target)) }],
        sections: [
            { kind: "dl", title: "Produktivitas", items: (r) => [["Target", num(r.target) + " pcs"], ["Aktual", num(r.aktual) + " pcs"], ["Produktivitas", pct(r.aktual, r.target) + "%"], ["Gap", num(r.target - r.aktual) + " pcs"]] },
            { kind: "dl", title: "Tenaga kerja dan raw material", items: (r) => [["Man power", r.mp], ["Raw material", r.rm + " kg"], ["FG", r.fg + " kg"], ["Efisiensi yield", pct(r.fg, r.rm) + "%"]] },
            { kind: "dl", title: "Waste", items: (r) => [["Total waste", r.waste.toFixed(1) + " kg"], ["Persentase waste", pct(r.waste, r.rm) + "%"]] },
            { kind: "text", title: "Issue atau problem", text: (r) => r.issue }, { kind: "text", title: "Correction action", text: (r) => r.koreksi },
        ],
    },
    create: {
        button: "Isi form produktivitas", title: "Form produktivitas dan efisiensi", submit: "Simpan catatan",
        fields: [{ k: "produk", label: "Nama produk", type: "select", options: skuRows.filter((s) => (loc === "SBY" ? s.plant !== "PSN" : s.plant !== "SBY")).map((s) => s.nama), req: true }, { k: "tgl", label: "Tanggal produksi", type: "date", req: true }, { k: "shift", label: "Shift", type: "select", options: ["1", "2", "3"], req: true }, { k: "karu", label: "Nama Karu", req: true, ph: "Nama Karu" }, { k: "target", label: "Target (pcs)", type: "number", req: true }, { k: "aktual", label: "Aktual (pcs)", type: "number", req: true }, { k: "mp", label: "Man power", type: "number", req: true }, { k: "rm", label: "Raw material (kg)", type: "number", req: true }, { k: "fg", label: "FG (kg)", type: "number", req: true }, { k: "waste", label: "Total waste (kg)", type: "number", req: true }, { k: "issue", label: "Issue atau problem", type: "textarea", req: true, ph: "Deskripsikan issue yang terjadi" }, { k: "koreksi", label: "Correction action", type: "textarea", req: true, ph: "Deskripsikan tindakan korektif" }],
        make: (v) => ({ ...pr(loc, prods[loc].length + 1, v.produk, Number(v.shift), Number(v.target), Number(v.aktual), Number(v.mp), Number(v.rm), Number(v.fg), Number(v.waste), v.issue.trim(), v.koreksi.trim()), at: new Date(v.tgl + "T09:00:00"), karu: v.karu.trim() }),
        toast: (r) => ({ title: "Catatan " + r.produk + " disimpan", desc: "Produktivitas " + pct(r.aktual, r.target) + "%." }),
    },
});
