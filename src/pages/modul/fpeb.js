/*
 * Grup FPEB. Stok Gudang (FPEB/StockManagement.vue di aplikasi asli): daftar barang dengan status stok, penyesuaian stok
 * (tambah, kurangi, koreksi), log stok, dan tambah barang. Approval Warehouse (FPEB/WarehouseApproval.vue) dan alur FPEB
 * (FPEB Saya, Approval Finance, Warehouse, Procurement) berbagi satu data. Kolom mengikuti halaman asli. Data contoh.
 */
import { Download } from "lucide-vue-next";
import { R, ago, dayOf, dt, eq, nextNo, num, opt, pad } from "./util.js";

const KAT = { "Alat Tulis": "ATK", Kebersihan: "KBR", "Safety (K3)": "SFT", Elektrikal: "ELK", Kemasan: "KMS" };
const SATUAN = ["pcs", "box", "rim", "liter", "roll", "pasang", "kg"];
const LOKASI = ["Surabaya", "Pasuruan"];
const item = (i, nama, kategori, stok, min, satuan, lokasi, deskripsi = "") => ({ id: "s" + i, no: KAT[kategori] + "-" + pad(i % 9 + 1, 3), nama, kategori, stok, min, satuan, lokasi, deskripsi, aktif: true, logs: [{ at: ago(10 + i), jenis: "Stok awal", qty: stok + 5, ket: "Stok awal saat pendataan" }, { at: ago(3 + (i % 4)), jenis: "Keluar", qty: 5, ket: "Pemakaian bulanan" }] });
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
const stokStatus = (r) => (r.stok <= 0 ? { label: "Habis", tone: "bad" } : r.stok <= r.min ? { label: "Menipis", tone: "wait" } : { label: "Aman", tone: "ok" });
const adj = (jenis, label, desc) => ({
    key: jenis, label, title: label, confirm: "Simpan", qty: { label: jenis === "set" ? "Stok baru" : "Jumlah" }, note: "required", noteLabel: "Keterangan", placeholder: "Alasan penyesuaian stok", closes: false, desc,
    variant: jenis === "out" ? "outline" : "default",
    run: (r, note, q) => {
        const before = r.stok;
        r.stok = jenis === "in" ? r.stok + q : jenis === "out" ? Math.max(0, r.stok - q) : q;
        r.logs.unshift({ at: new Date(), jenis: { in: "Masuk", out: "Keluar", set: "Koreksi" }[jenis], qty: q, ket: note });
        return { title: `Stok ${r.nama} disesuaikan`, desc: `${num(before)} menjadi ${num(r.stok)} ${r.satuan}.` };
    },
});

export const stok = {
    crumb: "FPEB / Stok Gudang", title: "Manajemen Stok Gudang", description: "Pantau stok barang gudang, sesuaikan stok, dan lihat log perubahannya.", unit: "barang", rowLabel: (r) => r.nama,
    rows: stokRows, minWidth: 940,
    headActions: [{ label: "Log stok", icon: Download, run: () => ({ title: "Log stok", desc: "Di aplikasi asli ini membuka halaman log stok. Detail tiap barang sudah memuat riwayat stoknya." }) }],
    stats: (rows) => [
        { label: "Total barang", value: rows.length, unit: "barang", caption: "Data contoh" },
        { label: "Stok menipis", value: rows.filter((r) => stokStatus(r).label === "Menipis").length, unit: "barang", tone: "wait", caption: "Di bawah atau sama dengan minimum" },
        { label: "Stok habis", value: rows.filter((r) => r.stok <= 0).length, unit: "barang", tone: "bad", caption: "Perlu segera diisi" },
        { label: "Kategori", value: new Set(rows.map((r) => r.kategori)).size, caption: "Jenis barang" },
    ],
    search: { label: "Cari nama atau kode barang", placeholder: "Contoh: kertas atau ATK-001", text: (r) => r.nama + " " + r.no },
    filters: [
        { key: "kat", label: "Kategori", empty: "Semua kategori", options: opt(Object.keys(KAT)), test: eq("kategori") },
        { key: "lok", label: "Lokasi", empty: "Semua lokasi", options: opt(LOKASI), test: eq("lokasi") },
        { key: "st", label: "Status stok", empty: "Semua status", options: opt(["Aman", "Menipis", "Habis"]), test: (r, v) => stokStatus(r).label === v },
    ],
    cols: [
        { label: "Kode", cell: (r) => r.no, link: true, nowrap: true }, { label: "Nama Barang", cell: (r) => r.nama, bold: true }, { label: "Kategori", cell: (r) => r.kategori },
        { label: "Stok", num: true, cell: (r) => num(r.stok) }, { label: "Min. Stok", num: true, cell: (r) => num(r.min) }, { label: "Satuan", cell: (r) => r.satuan },
        { label: "Lokasi", cell: (r) => r.lokasi }, { label: "Status", badge: stokStatus },
    ],
    detail: {
        title: (r) => r.nama, meta: (r) => `${r.no} / ${r.kategori} / ${r.lokasi}`, badges: (r) => [stokStatus(r)],
        sections: [
            { kind: "dl", items: (r) => [["Stok saat ini", `${num(r.stok)} ${r.satuan}`], ["Minimum stok", `${num(r.min)} ${r.satuan}`], ["Lokasi", r.lokasi], ["Aktif", r.aktif ? "Ya" : "Tidak"]] },
            { kind: "text", title: "Deskripsi", text: (r) => r.deskripsi || "Tidak ada deskripsi.", show: (r) => true },
            { kind: "table", title: "Log stok", head: ["Tanggal", "Jenis", "Jumlah", "Keterangan"], num: [2], rows: (r) => r.logs.map((l) => [dt(l.at), l.jenis, num(l.qty), l.ket]), minWidth: 520 },
        ],
        actions: () => [adj("in", "Tambah stok", "Barang masuk menambah stok saat ini."), adj("out", "Kurangi stok", "Barang keluar mengurangi stok saat ini."), adj("set", "Koreksi stok", "Atur stok ke nilai yang benar hasil penghitungan fisik.")],
    },
    create: {
        button: "Tambah barang", title: "Tambah barang baru", submit: "Simpan barang",
        fields: [
            { k: "kategori", label: "Kategori", type: "select", options: Object.keys(KAT), req: true }, { k: "nama", label: "Nama barang", req: true, ph: "Nama barang" },
            { k: "satuan", label: "Satuan", type: "select", options: SATUAN, req: true }, { k: "stok", label: "Stok awal", type: "number", req: true, ph: "0" },
            { k: "min", label: "Minimum stok", type: "number", ph: "0" }, { k: "lokasi", label: "Lokasi", type: "select", options: LOKASI, req: true },
            { k: "deskripsi", label: "Deskripsi (boleh dikosongkan)", type: "textarea", wide: true },
        ],
        make: (v) => item(stokRows.length + 1, v.nama, v.kategori, Number(v.stok), Number(v.min || 0), v.satuan, v.lokasi, v.deskripsi),
        toast: (r) => ({ title: "Barang " + r.nama + " ditambahkan", desc: "Kode " + r.no + " dibuat otomatis dari kategori." }),
    },
};

/* ===== FPEB: satu alur untuk FPEB Saya, Approval Finance, Warehouse, dan Procurement ===== */
const FS = { draft: { label: "Draft", tone: "info" }, submitted: { label: "Menunggu Finance", tone: "wait" }, approved_finance: { label: "Menunggu Warehouse", tone: "wait" }, approved_warehouse: { label: "Menunggu Procurement", tone: "wait" }, approved_procurement: { label: "Disetujui", tone: "ok" }, rejected: { label: "Ditolak", tone: "bad" } };
const NEXT = { submitted: "approved_finance", approved_finance: "approved_warehouse", approved_warehouse: "approved_procurement" };
const STAGE_OF = { fin: "submitted", wh: "approved_finance", pr: "approved_warehouse" };
const SNAME = { fin: "Finance", wh: "Warehouse", pr: "Procurement" };
const fi = (nama, qty, satuan, ket = "") => ({ nama, qty, satuan, ket });
const fp = (i, pemohon, divisi, tujuan, butuh, items, status, note = "") => ({ id: "f" + i, no: "FPEB-2026-" + pad(i), pemohon, divisi, tujuan, butuh: ago(-butuh), items, status, note, at: ago(i % 5), decided: ["draft", "submitted"].includes(status) ? null : ago(1) });
const fpebRows = R([
    fp(21, "Pemohon contoh A", "HRGA", "Kebutuhan kantor lantai dua", 3, [fi("Kertas A4 80 gram", 10, "rim", "Untuk administrasi"), fi("Bolpoin hitam", 5, "box")], "submitted"),
    fp(20, "Pemohon contoh B", "Produksi", "Perlengkapan keselamatan lini packing", 2, [fi("Sarung tangan anti potong", 20, "pasang"), fi("Masker medis", 8, "box")], "submitted"),
    fp(19, "Pemohon contoh C", "Purchasing", "Arsip tahunan", 5, [fi("Map plastik berkancing", 40, "pcs")], "approved_finance"),
    fp(18, "Pemohon contoh D", "Maintenance", "Penggantian lampu area gudang", 4, [fi("Lampu LED 12 watt", 10, "pcs"), fi("Kabel roll 25 meter", 2, "roll")], "approved_finance"),
    fp(17, "Pemohon contoh E", "QAQC", "Kebersihan laboratorium", 6, [fi("Cairan pembersih lantai", 6, "liter")], "approved_warehouse"),
    fp(16, "Pemohon contoh F", "Marketing", "Kemasan sampel pelanggan", -1, [fi("Kardus pengiriman sedang", 30, "pcs"), fi("Lakban bening", 6, "roll")], "approved_procurement"),
    fp(15, "Pemohon contoh G", "Sales", "Perlengkapan pameran", -2, [fi("Stapler besar", 3, "pcs")], "rejected", "Stok disiapkan untuk divisi produksi."),
    fp(14, "Pemohon contoh A", "HRGA", "Perlengkapan rapat", 7, [fi("Spidol papan tulis", 12, "pcs")], "draft"),
]);
const stockOf = (nama) => stokRows.find((s) => s.nama === nama);
export const fpebApproval = (k) => {
    const st = STAGE_OF[k];
    const waits = (r) => r.status === st;
    const AFTER = { fin: ["approved_finance", "approved_warehouse", "approved_procurement", "rejected"], wh: ["approved_warehouse", "approved_procurement", "rejected"], pr: ["approved_procurement", "rejected"] }[k];
    const hist = (r) => AFTER.includes(r.status);
    const head = k === "fin" ? ["Nama Barang", "Jumlah", "Satuan", "Keterangan"] : k === "wh" ? ["Nama Barang", "Diminta", "Satuan"] : ["Nama Barang", "Diminta", "Disetujui WH", "Satuan"];
    const row = (i) => (k === "fin" ? [i.nama, num(i.qty), i.satuan, i.ket || "-"] : k === "wh" ? [i.nama, num(i.qty), i.satuan] : [i.nama, num(i.qty), num(i.qty), i.satuan]);
    return {
        crumb: "FPEB / Approval " + SNAME[k], title: "Approval FPEB: " + SNAME[k], description: k === "pr" ? "Setujui FPEB yang sudah disetujui Warehouse. Persetujuan mengurangi stok gudang." : "Setujui atau tolak permintaan barang dari karyawan.", unit: "FPEB", rowLabel: (r) => r.no,
        rows: fpebRows,
        stats: (r) => [{ label: "Menunggu " + SNAME[k], value: r.filter(waits).length, unit: "FPEB", tone: "wait" }, { label: "Riwayat approval", value: r.filter(hist).length, unit: "FPEB", tone: "ok" }],
        tabs: [{ value: "w", label: "Menunggu persetujuan " + SNAME[k], match: waits }, { value: "h", label: "Riwayat approval", match: hist }], tabsLabel: "Status FPEB",
        search: { label: "Cari nomor FPEB, pemohon, atau tujuan", placeholder: "Contoh: FPEB-2026-0021", text: (r) => r.no + " " + r.pemohon + " " + r.tujuan },
        filters: [{ key: "div", label: "Divisi", empty: "Semua divisi", options: opt([...new Set(fpebRows.map((r) => r.divisi))].sort()), test: eq("divisi") }],
        cols: [{ label: "Nomor FPEB", cell: (r) => r.no, link: true, nowrap: true }, { label: "Pemohon", cell: (r) => r.pemohon }, { label: "Divisi", cell: (r) => r.divisi }, { label: "Tujuan", cell: (r) => r.tujuan }, { label: "Tgl. Butuh", cell: (r) => dayOf(r.butuh), nowrap: true }, { label: "Item", num: true, cell: (r) => r.items.length }, { label: "Status", badge: (r) => FS[r.status] }],
        rowPrimary: waits, rowVerb: (r) => (waits(r) ? "Tinjau" : "Lihat"), minWidth: 900,
        detail: {
            title: (r) => r.no, meta: (r) => `${r.pemohon} (${r.divisi}) / dibutuhkan ${dayOf(r.butuh)}`, badges: (r) => [FS[r.status]],
            sections: [
                { kind: "dl", items: (r) => [["Pemohon", r.pemohon], ["Divisi", r.divisi], ["Tujuan penggunaan", r.tujuan], ["Tanggal butuh", dayOf(r.butuh)]] },
                { kind: "table", title: "Item yang diminta", head, num: k === "pr" ? [1, 2] : [1], minWidth: 480, rows: (r) => r.items.map(row) },
                { kind: "steps", title: "Alur approval", steps: (r) => steps(["Diajukan", "Finance", "Warehouse", "Procurement"], { draft: 0, submitted: 1, approved_finance: 2, approved_warehouse: 3, approved_procurement: 4, rejected: 1 }[r.status], [], r.status === "rejected") },
                { kind: "note", tone: "info", text: (r) => `${FS[r.status].label} / ${dt(r.decided)}${r.note ? " / " + r.note : ""}`, show: (r) => !!r.decided },
            ],
            actions: (r) => !waits(r) ? [] : [
                { key: "tolak", label: "Tolak", variant: "destructive", title: "Tolak FPEB?", desc: "Pemohon perlu tahu alasannya.", note: "required", noteLabel: "Alasan penolakan", placeholder: "Jelaskan alasan penolakan", confirm: "Ya, tolak", kind: "bad", run: (x, n) => { x.status = "rejected"; x.note = n; x.decided = new Date(); return { title: x.no + " ditolak", desc: n }; } },
                { key: "setuju", label: k === "pr" ? "Setujui dan kurangi stok" : "Setujui", title: k === "pr" ? "Setujui dan kurangi stok?" : "Setujui FPEB " + SNAME[k] + "?", desc: k === "pr" ? "Stok gudang dikurangi sesuai jumlah yang disetujui." : "FPEB diteruskan ke tahap berikutnya.", note: "optional", placeholder: "Catatan approval " + SNAME[k].toLowerCase(), confirm: "Ya, setujui", run: (x, n) => { x.status = NEXT[x.status]; x.decided = new Date(); if (n) x.note = n; if (k === "pr") x.items.forEach((i) => { const s = stockOf(i.nama); if (s) s.stok = Math.max(0, s.stok - i.qty); }); return { title: x.no + " disetujui " + SNAME[k], desc: k === "pr" ? "Stok dikurangi." : "Diteruskan." }; } },
            ],
        },
    };
};
export const fpebSaya = {
    crumb: "FPEB / FPEB Saya", title: "Form Permintaan Barang (FPEB)", description: "Ajukan permintaan barang dari gudang dan pantau persetujuannya.", unit: "FPEB", rowLabel: (r) => r.no,
    rows: fpebRows,
    stats: (r) => [{ label: "Draft", value: r.filter((x) => x.status === "draft").length }, { label: "Dalam proses", value: r.filter((x) => ["submitted", "approved_finance", "approved_warehouse"].includes(x.status)).length, tone: "wait" }, { label: "Disetujui", value: r.filter((x) => x.status === "approved_procurement").length, tone: "ok" }, { label: "Ditolak", value: r.filter((x) => x.status === "rejected").length, tone: "bad" }],
    search: { label: "Cari nomor FPEB atau tujuan", placeholder: "Contoh: FPEB-2026-0014", text: (r) => r.no + " " + r.tujuan },
    filters: [{ key: "st", label: "Status", empty: "Semua status", options: Object.entries(FS).map(([value, v]) => ({ value, label: v.label })), test: eq("status") }],
    cols: [{ label: "Nomor FPEB", cell: (r) => r.no, link: true, nowrap: true }, { label: "Tujuan Penggunaan", cell: (r) => r.tujuan }, { label: "Tgl. Butuh", cell: (r) => dayOf(r.butuh), nowrap: true }, { label: "Item", num: true, cell: (r) => r.items.length }, { label: "Status", badge: (r) => FS[r.status] }],
    detail: {
        title: (r) => r.no, meta: (r) => `${r.tujuan} / dibutuhkan ${dayOf(r.butuh)}`, badges: (r) => [FS[r.status]],
        sections: [{ kind: "table", title: "Item yang diminta", head: ["Nama Barang", "Jumlah", "Satuan", "Keterangan"], num: [1], minWidth: 480, rows: (r) => r.items.map((i) => [i.nama, num(i.qty), i.satuan, i.ket || "-"]) }, { kind: "steps", title: "Alur approval", steps: (r) => steps(["Diajukan", "Finance", "Warehouse", "Procurement"], { draft: 0, submitted: 1, approved_finance: 2, approved_warehouse: 3, approved_procurement: 4, rejected: 1 }[r.status], [], r.status === "rejected") }, { kind: "note", tone: "wait", text: (r) => "Ditolak: " + r.note, show: (r) => r.status === "rejected" }],
        actions: (r) => [r.status === "draft" && { key: "kirim", label: "Submit FPEB", title: "Submit " + r.no + "?", desc: "FPEB dikirim ke Finance.", note: "none", confirm: "Ya, submit", run: (x) => { x.status = "submitted"; return { title: x.no + " disubmit", desc: "Menunggu Finance." }; } }, r.status === "draft" && { key: "hapus", label: "Hapus", variant: "destructive", title: "Hapus draft?", desc: "Draft tidak bisa dikembalikan.", note: "none", confirm: "Ya, hapus", kind: "wait", run: (x) => { fpebRows.splice(fpebRows.indexOf(x), 1); return { title: x.no + " dihapus", desc: "" }; } }],
    },
    create: { button: "Buat FPEB baru", title: "Buat FPEB baru", submit: "Simpan sebagai draft", fields: [{ k: "tujuan", label: "Tujuan penggunaan", req: true, ph: "Contoh: Kebutuhan kantor lantai dua" }, { k: "butuh", label: "Tanggal butuh", type: "date", req: true }, { k: "barang", label: "Nama barang", type: "select", options: stokRows.map((s) => s.nama), req: true }, { k: "qty", label: "Jumlah", type: "number", req: true }, { k: "ket", label: "Keterangan", type: "textarea" }], make: (v) => ({ ...fp(Math.max(...fpebRows.map((x) => +x.no.slice(-4))) + 1, "Pemohon contoh A", "HRGA", v.tujuan.trim(), 3, [fi(v.barang, Number(v.qty), stockOf(v.barang)?.satuan || "pcs", v.ket.trim())], "draft"), butuh: new Date(v.butuh + "T09:00:00") }), toast: (r) => ({ title: r.no + " disimpan sebagai draft", desc: "Submit dari detail FPEB." }) },
};
