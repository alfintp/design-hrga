/*
 * Grup FPEB. Stok Gudang (FPEB/StockManagement.vue di aplikasi asli): daftar barang dengan status stok, penyesuaian stok
 * (tambah, kurangi, koreksi), log stok, dan tambah barang. Approval Warehouse (FPEB/WarehouseApproval.vue) dan alur FPEB
 * (FPEB Saya, Approval Finance, Warehouse, Procurement) berbagi satu data. Kolom mengikuti halaman asli. Data contoh.
 */
import { History } from "lucide-vue-next";
import { R, ago, dayOf, dt, eq, nextNo, num, opt, pad } from "./util.js";

const KAT = { "Alat Tulis": "ATK", Kebersihan: "KBR", "Safety (K3)": "SFT", Elektrikal: "ELK", Kemasan: "KMS" };
const SATUAN = ["pcs", "box", "rim", "liter", "roll", "pasang", "kg"];
const LOKASI = ["Surabaya", "Pasuruan"];
const PETUGAS = "Admin gudang contoh";
const item = (i, nama, kategori, stok, min, satuan, lokasi, deskripsi = "") => ({
    id: "s" + i, no: KAT[kategori] + "-" + pad(i % 9 + 1, 3), nama, kategori, stok, min, satuan, lokasi, deskripsi, aktif: true,
    // riwayat terbaru di atas, sama seperti StockLogs.vue di aplikasi asli
    logs: [
        { at: ago(3 + (i % 4)), type: "out", before: stok + 5, change: -5, after: stok, ref: "", ket: "Pemakaian bulanan", by: PETUGAS },
        { at: ago(10 + i), type: "in", before: 0, change: stok + 5, after: stok + 5, ref: "", ket: "Stok awal saat pendataan", by: PETUGAS },
    ],
});
const stokRows = R([
    item(1, "Kertas A4 80 gram", "Alat Tulis", 42, 20, "rim", "Surabaya", "Kertas fotokopi untuk kantor dan administrasi."),
    item(2, "Bolpoin hitam", "Alat Tulis", 8, 12, "box", "Surabaya"),
    item(3, "Map plastik berkancing", "Alat Tulis", 0, 30, "pcs", "Pasuruan"),
    item(4, "Cairan pembersih lantai", "Kebersihan", 18, 10, "liter", "Surabaya"),
    item(5, "Kain pel microfiber", "Kebersihan", 6, 8, "pcs", "Pasuruan"),
    item(6, "Sarung tangan anti potong", "Safety (K3)", 54, 25, "pasang", "Pasuruan"),
    item(7, "Masker medis", "Safety (K3)", 3, 10, "box", "Surabaya"),
    item(8, "Lampu LED 12 watt", "Elektrikal", 25, 10, "pcs", "Surabaya"),
    item(9, "Kabel roll 25 meter", "Elektrikal", 4, 5, "roll", "Pasuruan"),
    item(10, "Kardus pengiriman sedang", "Kemasan", 120, 60, "pcs", "Pasuruan"),
    item(11, "Lakban bening", "Kemasan", 9, 15, "roll", "Surabaya"),
    item(12, "Stapler besar", "Alat Tulis", 14, 4, "pcs", "Surabaya"),
]);
// label status mengikuti getStockBadge di StockManagement.vue: Habis, Stok Rendah, Tersedia
const stokStatus = (r) => (r.stok === 0 ? { label: "Habis", tone: "bad" } : r.stok <= r.min ? { label: "Stok Rendah", tone: "wait" } : { label: "Tersedia", tone: "ok" });
const LOGTYPE = { in: { label: "Masuk", tone: "ok" }, out: { label: "Keluar", tone: "bad" }, adjustment: { label: "Koreksi", tone: "info" } };
const signed = (n) => (n > 0 ? "+" : "") + num(n);
const pushLog = (r, type, after, ref, ket) => {
    const before = r.stok;
    r.stok = after;
    r.logs.unshift({ at: new Date(), type, before, change: after - before, after, ref, ket, by: PETUGAS });
};
const logRow = (l) => [dt(l.at), LOGTYPE[l.type].label, num(l.before), signed(l.change), num(l.after), l.ref || "-", l.ket || "-", l.by || "-"];
// modal "Sesuaikan Stok" di aplikasi asli: jenis penyesuaian, jumlah (atau stok baru), keterangan wajib
const sesuaikan = (r) => ({
    key: "sesuaikan", label: "Sesuaikan Stok", title: "Sesuaikan Stok", desc: r.nama + " (" + r.no + "). Stok saat ini " + num(r.stok) + " " + r.satuan + ".", confirm: "Simpan", variant: "outline",
    choice: { label: "Jenis Penyesuaian", def: "in", options: [{ value: "in", label: "Tambah Stok (Masuk)" }, { value: "out", label: "Kurangi Stok (Keluar)" }, { value: "adjustment", label: "Koreksi Stok (Set ke nilai tertentu)" }] },
    qty: { label: (row, ch) => (ch === "adjustment" ? "Stok Baru" : "Jumlah") + " (" + row.satuan + ")" },
    note: "required", noteLabel: "Keterangan", noteMin: 3, placeholder: "Alasan penyesuaian stok",
    run: (row, note, q, picked, prio, iq, ch) => {
        const before = row.stok;
        pushLog(row, ch, ch === "in" ? before + q : ch === "out" ? Math.max(0, before - q) : q, "", note);
        return { title: "Stok berhasil disesuaikan.", desc: row.nama + ": " + num(before) + " menjadi " + num(row.stok) + " " + row.satuan + "." };
    },
});
const stokFields = (kode) => [
    { k: "kategori", label: "Kategori", type: "select", options: Object.keys(KAT), req: true, ...(kode ? {} : { hint: "Kode barang dibuat otomatis dengan awalan sesuai kategori." }) },
    ...(kode ? [{ k: "kode", label: "Kode Barang", ph: "Kode barang" }] : []),
    { k: "nama", label: "Nama Barang", req: true, ph: "Nama barang" },
    { k: "satuan", label: "Satuan", type: "select", options: SATUAN, req: true },
    ...(kode ? [] : [{ k: "stok", label: "Stok Awal", type: "number", req: true, ph: "0" }]),
    { k: "min", label: "Min. Stok", type: "number", ph: "0", hint: "Peringatan muncul jika stok sama dengan atau di bawah nilai ini." },
    { k: "lokasi", label: "Lokasi", type: "select", options: LOKASI },
    { k: "deskripsi", label: "Deskripsi", type: "textarea", wide: true, ph: "Deskripsi barang (opsional)" },
];

export const stok = {
    crumb: "FPEB / Stok Gudang", title: "Manajemen Stok Gudang", description: "Kelola stok barang gudang FPEB.", unit: "barang", rowLabel: (r) => r.nama,
    rows: stokRows, minWidth: 1020, dense: true,
    headActions: [{ label: "Log Stok", icon: History, page: "stoklog" }],
    stats: (rows) => [
        { label: "Total Item", value: rows.length, unit: "barang", caption: "Data contoh" },
        { label: "Stok Rendah", value: rows.filter((r) => r.stok > 0 && r.stok <= r.min).length, unit: "barang", tone: "wait", caption: "Stok sama dengan atau di bawah minimum" },
        { label: "Stok Habis", value: rows.filter((r) => r.stok === 0).length, unit: "barang", tone: "bad", caption: "Perlu segera diisi" },
    ],
    search: { label: "Cari nama atau kode barang", placeholder: "Cari nama atau kode barang...", text: (r) => r.nama + " " + r.no },
    filters: [{ key: "kat", label: "Kategori", empty: "Semua Kategori", options: opt(Object.keys(KAT)), test: eq("kategori") }],
    emptyTitle: "Belum ada data stok", emptyText: "Tambahkan barang ke stok gudang.",
    cols: [
        { label: "Kode", cell: (r) => r.no, nowrap: true }, { label: "Nama Barang", cell: (r) => r.nama, bold: true, sub: (r) => r.deskripsi },
        { label: "Kategori", cell: (r) => r.kategori }, { label: "Stok", num: true, cell: (r) => num(r.stok) }, { label: "Min. Stok", num: true, cell: (r) => num(r.min) },
        { label: "Satuan", cell: (r) => r.satuan }, { label: "Lokasi", cell: (r) => r.lokasi }, { label: "Status", badge: stokStatus, nowrap: true },
    ],
    // di aplikasi asli tiap baris punya tiga tombol: Sesuaikan Stok (modal), Edit (modal), dan Riwayat (halaman StockLogs)
    rowLinks: (r) => [{ label: "Riwayat", page: "stok/" + r.id }],
    rowActions: (r) => [sesuaikan(r), { label: "Edit", edit: true }],
    detail: {
        page: true, title: (r) => "Riwayat Stok: " + r.nama, meta: (r) => r.no + " / Stok saat ini: " + num(r.stok) + " " + r.satuan, badges: () => [],
        sections: [
            { kind: "table", title: "Riwayat perubahan stok", head: ["Tanggal", "Jenis", "Sebelum", "Perubahan", "Sesudah", "Referensi", "Keterangan", "Oleh"], num: [2, 3, 4], rows: (r) => r.logs.map(logRow), minWidth: 900 },
            { kind: "text", text: () => "Belum ada riwayat perubahan stok.", show: (r) => !r.logs.length },
        ],
        actions: () => [],
    },
    create: {
        button: "Tambah Barang", title: "Tambah Barang Baru", submit: "Simpan", fields: stokFields(false),
        make: (v) => {
            const r = item(stokRows.length + 1, v.nama.trim(), v.kategori, Number(v.stok), Number(v.min || 0), v.satuan, v.lokasi || "Surabaya", v.deskripsi);
            r.logs = Number(v.stok) > 0 ? [{ at: new Date(), type: "in", before: 0, change: Number(v.stok), after: Number(v.stok), ref: "", ket: "Stok awal", by: PETUGAS }] : [];
            return r;
        },
        toast: (r) => ({ title: "Barang berhasil ditambahkan.", desc: r.nama + " (" + r.no + ")." }),
    },
    edit: {
        title: "Edit Barang", desc: "Kolom bertanda bintang wajib diisi.", submit: "Simpan Perubahan", fields: stokFields(true),
        load: (r) => ({ kategori: r.kategori, kode: r.no, nama: r.nama, satuan: r.satuan, min: r.min, lokasi: r.lokasi, deskripsi: r.deskripsi }),
        save: (r, v) => Object.assign(r, { kategori: v.kategori, no: v.kode.trim() || r.no, nama: v.nama.trim(), satuan: v.satuan, min: Number(v.min || 0), lokasi: v.lokasi, deskripsi: v.deskripsi }),
        toast: (r) => ({ title: "Barang berhasil diperbarui.", desc: r.nama }),
    },
};

// halaman "Log Stok" gabungan: semua perubahan stok semua barang, terbaru di atas
const flatLogs = () => stokRows.flatMap((s) => s.logs.map((l, k) => ({ ...l, id: s.id + "-" + k, barang: s.nama, kode: s.no }))).sort((x, y) => y.at - x.at);
export const stokLog = {
    crumb: "FPEB / Stok Gudang / Log Stok", title: "Log Stok", description: "Riwayat semua perubahan stok gudang.", unit: "log", back: "stok", backLabel: "Stok Gudang", rowLabel: (r) => r.barang,
    get rows() { return flatLogs(); }, minWidth: 1020,
    search: { label: "Cari barang atau keterangan", placeholder: "Cari barang atau keterangan...", text: (r) => r.barang + " " + r.kode + " " + r.ket },
    filters: [{ key: "jenis", label: "Jenis", empty: "Semua jenis", options: opt(["Masuk", "Keluar", "Koreksi"]), test: (r, v) => LOGTYPE[r.type].label === v }],
    emptyTitle: "Belum ada riwayat", emptyText: "Belum ada riwayat perubahan stok.",
    cols: [
        { label: "Tanggal", cell: (r) => dt(r.at), nowrap: true }, { label: "Barang", cell: (r) => r.barang, bold: true, sub: (r) => r.kode }, { label: "Jenis", badge: (r) => LOGTYPE[r.type] },
        { label: "Sebelum", num: true, cell: (r) => num(r.before) }, { label: "Perubahan", num: true, cell: (r) => signed(r.change) }, { label: "Sesudah", num: true, cell: (r) => num(r.after) },
        { label: "Referensi", cell: (r) => r.ref || "-" }, { label: "Keterangan", cell: (r) => r.ket || "-" }, { label: "Oleh", cell: (r) => r.by || "-" },
    ],
};

/* ===== FPEB: satu alur untuk FPEB Saya, Approval Finance, Warehouse, dan Procurement ===== */
const FS = { draft: { label: "Draft", tone: "info" }, submitted: { label: "Menunggu Finance", tone: "wait" }, approved_finance: { label: "Menunggu Warehouse", tone: "wait" }, approved_warehouse: { label: "Menunggu Procurement", tone: "wait" }, approved_procurement: { label: "Disetujui", tone: "ok" }, rejected: { label: "Ditolak", tone: "bad" } };
const NEXT = { submitted: "approved_finance", approved_finance: "approved_warehouse", approved_warehouse: "approved_procurement" };
const STAGE_OF = { fin: "submitted", wh: "approved_finance", pr: "approved_warehouse" };
const SNAME = { fin: "Finance", wh: "Warehouse", pr: "Procurement" };
const fi = (nama, qty, satuan, ket = "") => ({ nama, qty, satuan, ket, disetujui: null });
const fp = (i, pemohon, divisi, tujuan, butuh, items, status, note = "", lvl = "Finance") => ({ id: "f" + i, no: "FPEB-2026-" + pad(i), pemohon, divisi, tujuan, butuh: ago(-butuh), items, status, note, lvl, at: ago(i % 5), decided: ["draft", "submitted"].includes(status) ? null : ago(1) });
const fpebRows = R([
    fp(21, "Pemohon contoh A", "HRGA", "Kebutuhan kantor lantai dua", 3, [fi("Kertas A4 80 gram", 10, "rim", "Untuk administrasi"), fi("Bolpoin hitam", 5, "box")], "submitted"),
    fp(20, "Pemohon contoh B", "Produksi", "Perlengkapan keselamatan lini packing", 2, [fi("Sarung tangan anti potong", 20, "pasang"), fi("Masker medis", 8, "box")], "submitted"),
    fp(19, "Pemohon contoh C", "Purchasing", "Arsip tahunan", 5, [fi("Map plastik berkancing", 40, "pcs")], "approved_finance"),
    fp(18, "Pemohon contoh D", "Maintenance", "Penggantian lampu area gudang", 4, [fi("Lampu LED 12 watt", 10, "pcs"), fi("Kabel roll 25 meter", 2, "roll")], "approved_finance"),
    fp(17, "Pemohon contoh E", "QAQC", "Kebersihan laboratorium", 6, [fi("Cairan pembersih lantai", 6, "liter")], "approved_warehouse"),
    fp(16, "Pemohon contoh F", "Marketing", "Kemasan sampel pelanggan", -1, [fi("Kardus pengiriman sedang", 30, "pcs"), fi("Lakban bening", 6, "roll")], "approved_procurement"),
    fp(15, "Pemohon contoh G", "Sales", "Perlengkapan pameran", -2, [fi("Stapler besar", 3, "pcs")], "rejected", "Stok disiapkan untuk divisi produksi.", "Warehouse"),
    fp(14, "Pemohon contoh A", "HRGA", "Perlengkapan rapat", 7, [fi("Spidol papan tulis", 12, "pcs")], "draft"),
]);
fpebRows.forEach((r) => { if (["approved_warehouse", "approved_procurement"].includes(r.status)) r.items.forEach((i) => (i.disetujui = i.qty)); });
const stockOf = (nama) => stokRows.find((s) => s.nama === nama);
/* Susunan mengikuti FPEB/*Approval.vue (modal) dan FPEB/MyRequests.vue, Show.vue (halaman). Tahap persetujuan hanya Finance, Warehouse, Procurement. */
const LV = { Finance: 1, Warehouse: 2, Procurement: 3 };
const ORD = ["draft", "submitted", "approved_finance", "approved_warehouse", "approved_procurement"];
const WHO = { Finance: "Finance contoh A", Warehouse: "Warehouse contoh A", Procurement: "Procurement contoh A" };
const fpebSteps = (r) => {
    const cur = r.status === "rejected" ? LV[r.lvl] : Math.max(1, ORD.indexOf(r.status));
    return ["Finance", "Warehouse", "Procurement"].map((label, i) => ({ label, state: r.status === "rejected" && i + 1 === cur ? "bad" : r.status === "draft" ? "todo" : i + 1 < cur || r.status === "approved_procurement" ? "done" : i + 1 === cur ? "current" : "todo", sub: "" }));
};
const fpebHist = (r) => {
    const n = r.status === "rejected" ? LV[r.lvl] - 1 : Math.max(0, ORD.indexOf(r.status) - 1);
    return ["Finance", "Warehouse", "Procurement"].slice(0, n).map((l, i) => ({ head: l + " - " + WHO[l], body: dt(r.decided) + (i === n - 1 && r.note && r.status !== "rejected" ? " / " + r.note : ""), badge: { label: "Disetujui", tone: "ok" } }));
};
const fpebInfo = (r) => [["Nomor FPEB", r.no], ["Divisi", r.divisi], ["Pemohon", r.pemohon], ["Tanggal dibutuhkan", dayOf(r.butuh)], ["Sumber", "Dari Stok Gudang"], ["Tujuan penggunaan", r.tujuan]];
export const fpebApproval = (k) => {
    const st = STAGE_OF[k];
    const waits = (r) => r.status === st;
    const AFTER = { fin: ["approved_finance", "approved_warehouse", "approved_procurement", "rejected"], wh: ["approved_warehouse", "approved_procurement", "rejected"], pr: ["approved_procurement", "rejected"] }[k];
    const hist = (r) => AFTER.includes(r.status);
    const head = k === "fin" ? ["Nama Barang", "Jumlah", "Satuan", "Keterangan"] : k === "wh" ? ["Nama Barang", "Diminta", "Satuan"] : ["Nama Barang", "Diminta", "Disetujui WH", "Satuan"];
    const row = (i) => (k === "fin" ? [i.nama, num(i.qty), i.satuan, i.ket || "-"] : k === "wh" ? [i.nama, num(i.qty), i.satuan] : [i.nama, num(i.qty), num(i.disetujui ?? i.qty), i.satuan]);
    const COLS_W = [{ label: "Nomor FPEB", cell: (r) => r.no, link: true, nowrap: true }, { label: "Pemohon", cell: (r) => r.pemohon }, { label: "Divisi", cell: (r) => r.divisi }, { label: "Tujuan", cell: (r) => r.tujuan }, { label: "Tgl. Butuh", cell: (r) => dayOf(r.butuh), nowrap: true }, { label: "Item", num: true, cell: (r) => r.items.length + " item" }];
    const COLS_H = [{ label: "Nomor FPEB", cell: (r) => r.no, link: true, nowrap: true }, { label: "Pemohon", cell: (r) => r.pemohon }, { label: "Divisi", cell: (r) => r.divisi }, { label: "Status", badge: (r) => (r.status === "rejected" ? { label: "Ditolak", tone: "bad" } : { label: "Disetujui", tone: "ok" }) }];
    return {
        crumb: "FPEB / Approval " + SNAME[k], title: "Approval FPEB: " + SNAME[k], description: k === "pr" ? "Setujui FPEB yang sudah disetujui Warehouse. Persetujuan mengurangi stok gudang." : "Setujui atau tolak permintaan barang dari karyawan.", unit: "FPEB", rowLabel: (r) => r.no,
        rows: fpebRows,
        stats: (r) => [{ label: "Menunggu " + SNAME[k], value: r.filter(waits).length, unit: "FPEB", tone: "wait" }, { label: "Riwayat approval", value: r.filter(hist).length, unit: "FPEB", tone: "ok" }],
        tabs: [{ value: "w", label: "Menunggu Persetujuan " + SNAME[k], match: waits, cols: COLS_W }, { value: "h", label: "Riwayat Approval", match: hist, cols: COLS_H }], tabsLabel: "Status FPEB",
        search: { label: "Cari nomor FPEB, pemohon, atau tujuan", placeholder: "Contoh: FPEB-2026-0021", text: (r) => r.no + " " + r.pemohon + " " + r.tujuan },
        filters: [{ key: "div", label: "Divisi", empty: "Semua divisi", options: opt([...new Set(fpebRows.map((r) => r.divisi))].sort()), test: eq("divisi") }],
        cols: COLS_W,
        rowPrimary: waits, rowVerb: (r) => (waits(r) ? "Tinjau" : "Lihat"), minWidth: 900,
        detail: {
            title: (r) => r.no, meta: (r) => `${r.divisi} · ${r.pemohon}`, badges: () => [],
            sections: [
                { kind: "dl", items: (r) => [["Tujuan", r.tujuan], ["Tgl. Dibutuhkan", dayOf(r.butuh)]] },
                { kind: "table", title: "Daftar barang", head, num: k === "pr" ? [1, 2] : [1], minWidth: 480, rows: (r) => r.items.map(row) },
            ],
            actions: (r) => !waits(r) ? [] : [
                { key: "tolak", label: "Tolak", variant: "destructive", title: "Tolak FPEB?", desc: r.no, note: "required", noteLabel: "Alasan Penolakan", placeholder: "Jelaskan alasan penolakan...", confirm: "Tolak", kind: "bad", run: (x, n) => { x.status = "rejected"; x.lvl = SNAME[k]; x.note = n; x.decided = new Date(); return { title: x.no + " ditolak", desc: n }; } },
                { key: "setuju", label: k === "pr" ? "Setujui dan kurangi stok" : "Setujui", title: k === "pr" ? "Setujui & Kurangi Stok?" : k === "wh" ? "Setujui FPEB: Warehouse" : "Setujui FPEB?", desc: k === "wh" ? r.no + " · Konfirmasi jumlah barang yang disetujui" : r.no, items: k === "wh" ? (x) => x.items.map((i) => ({ label: i.nama, value: i.qty, unit: i.satuan })) : undefined, note: "optional", noteLabel: "Catatan", placeholder: k === "fin" ? "Catatan approval..." : "Catatan approval " + SNAME[k].toLowerCase() + "...", confirm: "Setujui", run: (x, n, q, pk, pr, iq) => { x.status = NEXT[x.status]; x.decided = new Date(); if (n) x.note = n; if (k === "wh") x.items.forEach((i, j) => (i.disetujui = Number(iq[j]))); if (k === "pr") x.items.forEach((i) => { const s = stockOf(i.nama); if (s) pushLog(s, "out", Math.max(0, s.stok - (i.disetujui ?? i.qty)), x.no, "Pengeluaran stok untuk FPEB"); }); return { title: x.no + " disetujui " + SNAME[k], desc: k === "pr" ? "Stok dikurangi." : "Diteruskan." }; } },
            ],
        },
    };
};
const FTAB = [["all", "Semua", () => true], ["draft", "Draft", (r) => r.status === "draft"], ["pending", "Menunggu Approval", (r) => ["submitted", "approved_finance", "approved_warehouse"].includes(r.status)], ["ok", "Disetujui", (r) => r.status === "approved_procurement"], ["rejected", "Ditolak", (r) => r.status === "rejected"]];
export const fpebSaya = {
    crumb: "FPEB / FPEB Saya", title: "Form Permintaan Barang (FPEB)", description: "Ajukan permintaan barang dari gudang dan pantau persetujuannya.", unit: "FPEB", rowLabel: (r) => r.no,
    rows: fpebRows,
    stats: (r) => [{ label: "Draft", value: r.filter((x) => x.status === "draft").length }, { label: "Dalam proses", value: r.filter((x) => ["submitted", "approved_finance", "approved_warehouse"].includes(x.status)).length, tone: "wait" }, { label: "Disetujui", value: r.filter((x) => x.status === "approved_procurement").length, tone: "ok" }, { label: "Ditolak", value: r.filter((x) => x.status === "rejected").length, tone: "bad" }],
    tabs: FTAB.map(([value, label, match]) => ({ value, label, match })), tabsLabel: "Status FPEB saya",
    search: { label: "Cari nomor FPEB atau tujuan", placeholder: "Cari nomor FPEB atau tujuan...", text: (r) => r.no + " " + r.tujuan },
    cols: [{ label: "Nomor FPEB", cell: (r) => r.no, link: true, nowrap: true, sub: (r) => r.divisi }, { label: "Tujuan Penggunaan", cell: (r) => r.tujuan }, { label: "Tgl. Butuh", cell: (r) => dayOf(r.butuh), nowrap: true }, { label: "Item", num: true, cell: (r) => r.items.length + " item" }, { label: "Status", badge: (r) => FS[r.status] }],
    detail: {
        page: true,
        title: (r) => r.no, meta: (r) => `${r.divisi} · ${r.pemohon}`, badges: (r) => [FS[r.status]],
        sections: [
            { kind: "steps", title: "Status Approval", steps: fpebSteps },
            { kind: "note", tone: "bad", show: (r) => r.status === "rejected", text: (r) => `Ditolak oleh ${WHO[r.lvl]} pada level ${r.lvl}. ${r.note}` },
            { kind: "dl", title: "Informasi FPEB", items: fpebInfo },
            { kind: "table", title: (r) => `Daftar Barang (${r.items.length})`, head: ["Nama Barang", "Kode", "Diminta", "Disetujui", "Satuan", "Keterangan"], num: [2, 3], minWidth: 640, rows: (r) => r.items.map((i) => [i.nama, stockOf(i.nama)?.no || "-", num(i.qty), i.disetujui === null ? "-" : num(i.disetujui), i.satuan, i.ket || "-"]) },
            { kind: "list", title: "Riwayat Approval", show: (r) => fpebHist(r).length > 0, items: fpebHist },
        ],
        actions: (r) => [r.status === "draft" && { key: "kirim", label: "Submit FPEB", title: "Submit " + r.no + "?", desc: "FPEB dikirim ke Finance.", note: "none", confirm: "Ya, submit", run: (x) => { x.status = "submitted"; return { title: x.no + " disubmit", desc: "Menunggu Finance." }; } }, r.status === "draft" && { key: "hapus", label: "Hapus", variant: "destructive", title: "Hapus draft?", desc: "Draft tidak bisa dikembalikan.", note: "none", confirm: "Ya, hapus", kind: "wait", run: (x) => { fpebRows.splice(fpebRows.indexOf(x), 1); return { title: x.no + " dihapus", desc: "" }; } }],
    },
    create: { button: "Buat FPEB baru", page: "fpeb-baru" },
};

/* Halaman Buat FPEB (FPEB/Create.vue di aplikasi asli): informasi permintaan lalu daftar barang yang diminta. */
export const fpebBaru = {
    rows: fpebRows, back: "fpeb", backLabel: "FPEB Saya", title: "Buat FPEB baru", description: "Isi informasi permintaan dan barang yang dibutuhkan dari gudang. FPEB disimpan sebagai draft, submit dari detailnya.",
    infoTitle: "Informasi permintaan",
    fields: [{ k: "tujuan", label: "Tujuan penggunaan", req: true, wide: true, ph: "Contoh: Kebutuhan kantor lantai dua" }, { k: "butuh", label: "Tanggal butuh", type: "date", req: true }],
    items: {
        title: "Daftar barang yang diminta", desc: "Pilih barang dari stok gudang. Satuan mengikuti data stok.", noun: "Barang", addLabel: "Tambah barang", blank: () => ({ barang: "", qty: "", ket: "" }),
        cols: [{ k: "barang", label: "Nama barang", type: "select", options: stokRows.map((s) => s.nama), req: true, wide: true, ph: "Pilih barang" }, { k: "qty", label: "Jumlah", type: "number", req: true }, { k: "ket", label: "Keterangan", ph: "Boleh dikosongkan" }],
        total: (it) => ({ label: "Jumlah jenis barang", value: it.filter((i) => i.barang).length }),
    },
    make: (v, it) => ({ ...fp(Math.max(...fpebRows.map((x) => +x.no.slice(-4))) + 1, "Pemohon contoh A", "HRGA", v.tujuan.trim(), 3, it.map((i) => fi(i.barang, Number(i.qty), stockOf(i.barang)?.satuan || "pcs", i.ket.trim())), "draft"), butuh: new Date(v.butuh + "T09:00:00") }),
    toast: (r) => ({ title: r.no + " disimpan sebagai draft", desc: "Submit dari detail FPEB." }),
};
