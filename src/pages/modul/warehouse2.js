/*
 * Grup Warehouse, halaman tambahan. Retur QC, Retur Produksi, dan Retur Finance (Sales/Retur/WarehouseIndex.vue di aplikasi asli):
 * satu data retur dengan daftar "Perlu Diproses" dan "Riwayat Selesai" per peran. Kolom: Retur, Produk, Qty, Jenis, Status.
 * Retur QC memeriksa barang di QC incoming, Retur Produksi mengerjakan tukar guling, Retur Finance memproses pengembalian dana.
 * Data retur sama dengan halaman Retur di grup Sales. Data contoh.
 */
import { RT_STEPS, rtRows, rtStatus } from "./sales.js";
import { dayOf, eq, num, opt, steps } from "./util.js";

const ROLE = {
    qc: { crumb: "Retur QC", title: "Retur QC", desc: "Periksa barang retur di QC incoming dan tentukan hasilnya.", wait: (r) => !r.rejected && r.stage === 2, hist: (r) => r.rejected || r.stage > 2 },
    prod: { crumb: "Retur Produksi", title: "Retur Produksi", desc: "Kerjakan tukar guling barang retur dari customer.", wait: (r) => !r.rejected && r.stage === 3 && r.jenis === "Tukar Guling", hist: (r) => r.jenis === "Tukar Guling" && (r.rejected || r.stage > 3) },
    fin: { crumb: "Retur Finance", title: "Retur Finance", desc: "Proses pengembalian dana untuk retur barang.", wait: (r) => !r.rejected && r.stage === 3 && r.jenis === "Retur", hist: (r) => r.jenis === "Retur" && (r.rejected || r.stage > 3) },
};
export const returStage = (k) => {
    const c = ROLE[k];
    return {
        crumb: "Warehouse / " + c.crumb, title: c.title + " (Gudang)", description: c.desc, unit: "retur", rowLabel: (r) => r.no,
        rows: rtRows,
        stats: (r) => [{ label: "Perlu diproses", value: r.filter(c.wait).length, unit: "retur", tone: "wait" }, { label: "Riwayat selesai", value: r.filter(c.hist).length, unit: "retur", tone: "ok" }],
        tabs: [{ value: "w", label: "Perlu Diproses", match: c.wait }, { value: "h", label: "Riwayat Selesai", match: c.hist }], tabsLabel: "Status retur",
        search: { label: "Cari nama sales, produk, nomor DO, atau customer", placeholder: "Contoh: RTR-2026-0019", text: (r) => [r.no, r.produk, r.do, r.customer].join(" ") },
        filters: [{ key: "jn", label: "Jenis", empty: "Semua jenis", options: opt(["Tukar Guling", "Retur"]), test: eq("jenis") }],
        cols: [{ label: "Retur", cell: (r) => r.no, link: true, nowrap: true, sub: (r) => r.customer }, { label: "Produk", cell: (r) => r.produk, sub: (r) => r.do }, { label: "Qty", num: true, cell: (r) => `${num(r.qty)} ${r.satuan}` }, { label: "Jenis", cell: (r) => r.jenis }, { label: "Status", badge: rtStatus }],
        rowPrimary: c.wait, rowVerb: (r) => (c.wait(r) ? "Proses" : "Lihat"),
        detail: { page: true, view: "retur" },
    };
};
