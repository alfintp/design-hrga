/*
 * Grup Warehouse, halaman tambahan. Retur QC, Retur Produksi, dan Retur Finance (Sales/Retur/WarehouseIndex.vue di aplikasi asli):
 * satu data retur dengan daftar "Perlu Diproses" dan "Riwayat Selesai" per peran. Kolom: Retur, Produk, Qty, Jenis, Status.
 * Retur QC memeriksa barang di QC incoming, Retur Produksi mengerjakan tukar guling, Retur Finance memproses pengembalian dana.
 * Data retur sama dengan halaman Retur di grup Sales. Data contoh.
 */
import { RT_STEPS, rtRows, rtStatus } from "./sales.js";
import { dayOf, eq, num, opt, steps } from "./util.js";

const ROLE = {
    qc: { crumb: "Retur QC", title: "Retur QC", desc: "Periksa barang retur di QC incoming dan tentukan hasilnya.", wait: (r) => !r.rejected && r.stage === 2, hist: (r) => r.rejected || r.stage > 2, acts: [["Lulus QC, lanjut proses", "Barang lulus pemeriksaan dan diteruskan ke tahap proses."], "Tolak retur"] },
    prod: { crumb: "Retur Produksi", title: "Retur Produksi", desc: "Kerjakan tukar guling barang retur dari customer.", wait: (r) => !r.rejected && r.stage === 3 && r.jenis === "Tukar Guling", hist: (r) => r.jenis === "Tukar Guling" && (r.rejected || r.stage > 3), acts: [["Selesai proses produksi", "Barang pengganti selesai dan diteruskan ke QA/QC akhir."]] },
    fin: { crumb: "Retur Finance", title: "Retur Finance", desc: "Proses pengembalian dana untuk retur barang.", wait: (r) => !r.rejected && r.stage === 3 && r.jenis === "Retur", hist: (r) => r.jenis === "Retur" && (r.rejected || r.stage > 3), acts: [["Proses pengembalian dana", "Pengembalian dana dicatat dan retur diteruskan ke pengecekan akhir."]] },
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
        detail: {
            title: (r) => "Retur " + r.no, meta: (r) => `${r.customer} / ${r.do} / ${dayOf(r.at)}`, badges: (r) => [rtStatus(r)],
            sections: [
                { kind: "steps", title: "Progress retur", steps: (r) => steps(RT_STEPS, r.stage, [], r.rejected) },
                { kind: "dl", title: "Informasi retur", items: (r) => [["Customer", r.customer], ["Nomor DO", r.do], ["Produk", r.produk], ["Jumlah", `${num(r.qty)} ${r.satuan}`], ["Kode produksi", r.kode], ["Expired", r.exp], ["Jenis penanganan", r.jenis]] },
                { kind: "text", title: "Keluhan customer", text: (r) => r.keluhan },
            ],
            actions: (r) => !c.wait(r) ? [] : [
                ...(k === "qc" ? [{ key: "tolak", label: "Tolak retur", variant: "destructive", title: "Tolak retur " + r.no + "?", desc: "Barang tidak memenuhi syarat retur.", note: "required", noteLabel: "Hasil pemeriksaan QC", placeholder: "Deskripsi kondisi barang dan temuan QC", confirm: "Tolak retur", kind: "bad", run: (x, n) => { x.rejected = true; x.note = n; return { title: x.no + " ditolak QC", desc: n }; } }] : []),
                { key: "lanjut", label: c.acts[0][0], title: c.acts[0][0] + "?", desc: c.acts[0][1], note: k === "fin" ? "required" : "optional", noteLabel: k === "fin" ? "Nomor referensi transfer dan keterangan" : "Catatan", placeholder: "Keterangan proses", confirm: "Ya, lanjutkan", run: (x) => { x.stage += 1; return { title: x.no + ": " + c.acts[0][0].toLowerCase(), desc: "Tahap berikutnya: " + RT_STEPS[Math.min(5, x.stage)] + "." }; } },
            ],
        },
    };
};
