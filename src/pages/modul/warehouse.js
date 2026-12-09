/*
 * Grup Warehouse. Berita Acara Pemusnahan (DestructionReport/Index.vue, Create.vue, Show.vue di aplikasi asli): daftar barang yang
 * dimusnahkan dengan approval bertingkat (PPIC dan Gudang, QAQC, Finance, HR, General Manager, Direktur). Retur Masuk
 * (Sales/Retur/WarehouseIndex.vue): gudang menerima barang retur, memeriksa jumlahnya, lalu meneruskan ke QC atau membuat berita
 * acara pemusnahan. Data contoh.
 */
import { R, ago, dayOf, dt, eq, nextNo, num, opt, pad, rupiah, steps } from "./util.js";

/* ===== Berita Acara Pemusnahan ===== */
const FLOW = ["Draft", "PPIC dan Gudang", "QAQC", "Finance", "HR", "General Manager", "Direktur", "Selesai"];
const bst = (r) => (r.rejected ? { label: "Ditolak, kembali ke draft", tone: "bad" } : r.stage === 7 ? { label: "Selesai", tone: "ok" } : r.stage === 0 ? { label: "Draft", tone: "info" } : { label: "Menunggu " + FLOW[r.stage], tone: "wait" });
const bi = (nama, qty, unit, nilai, alasan, inv = "") => ({ nama, qty, unit, nilai, alasan, inv });
const tot = (r) => r.items.reduce((s, i) => s + i.nilai, 0);
const ba = (i, perihal, customer, stage, items, o = {}) => ({ id: "ba" + i, no: "BAP-2026-" + pad(i), perihal, customer, stage, items, rejected: !!o.rejected, desc: o.desc || "Menerangkan bahwa pada Gudang Barang Jadi terdapat barang retur dari customer yang tidak layak jual dan perlu dimusnahkan.", by: "Staf gudang contoh", at: ago(i % 25), note: o.note || "" });
const baRows = R([
    ba(9, "Permohonan pemusnahan barang retur Oktober", "Minimarket contoh Jaya", 0, [bi("Cookies cokelat 500 gram", 120, "pcs", 3600000, "Kemasan rusak", "INV.I.00065"), bi("Mie kering 200 gram", 200, "pcs", 2400000, "Expired", "INV.I.00071")]),
    ba(8, "Pemusnahan produk near ED", "Distributor contoh Sentosa", 2, [bi("Pasta spaghetti 500 gram", 300, "pcs", 5400000, "Near ED", "INV.I.00058")]),
    ba(7, "Pemusnahan produk sealing terbuka", "Toko contoh Berkah", 3, [bi("Tepung mocaf 1 kg", 80, "pcs", 1600000, "Sealing terbuka", "INV.I.00049"), bi("Rice crunch 100 gram", 150, "pcs", 1950000, "Sealing terbuka", "INV.I.00052")]),
    ba(6, "Pemusnahan produk retur Agustus", "Supermarket contoh Indah", 5, [bi("Cookies keju 250 gram", 90, "pcs", 2250000, "Expired", "INV.I.00033")]),
    ba(5, "Pemusnahan barang rusak transportasi", "Distributor contoh Mandiri", 7, [bi("Mie kuah instan", 400, "pcs", 4800000, "Rusak saat pengiriman", "INV.I.00021")]),
    ba(4, "Pemusnahan sisa stok promosi", "Toko contoh Sinar", 0, [bi("Cookies matcha 250 gram", 60, "pcs", 1500000, "Expired")], { rejected: true, note: "Lampirkan nomor faktur untuk tiap barang." }),
]);
const baStep = (r) => steps(FLOW, r.stage, [], r.rejected);
export const bapem = {
    crumb: "Warehouse / Berita Acara Pemusnahan", title: "Berita Acara Pemusnahan", description: "Kelola pemusnahan barang retur atau kedaluwarsa beserta approval bertingkatnya.", unit: "berita acara", rowLabel: (r) => r.no,
    rows: baRows, minWidth: 960,
    stats: (r) => [{ label: "Total berita acara", value: r.length }, { label: "Draft", value: r.filter((x) => x.stage === 0 && !x.rejected).length, tone: "" }, { label: "Menunggu approval", value: r.filter((x) => x.stage > 0 && x.stage < 7).length, tone: "wait" }, { label: "Total nilai selesai", value: rupiah(r.filter((x) => x.stage === 7).reduce((s, x) => s + tot(x), 0)), caption: "Barang yang sudah dimusnahkan" }],
    search: { label: "Cari nomor, perihal, atau customer", placeholder: "Contoh: BAP-2026-0009", text: (r) => [r.no, r.perihal, r.customer].join(" ") },
    filters: [{ key: "st", label: "Status", empty: "Semua status", options: [...FLOW.slice(0, 7).map((v, i) => ({ value: String(i), label: i === 0 ? "Draft" : "Menunggu " + v })), { value: "7", label: "Selesai" }], test: (r, v) => String(r.stage) === v }],
    cols: [
        { label: "Nomor dan Perihal", cell: (r) => r.no, link: true, nowrap: true, sub: (r) => r.perihal }, { label: "Customer", cell: (r) => r.customer }, { label: "Tanggal", nowrap: true, cell: (r) => dayOf(r.at) },
        { label: "Status", badge: bst }, { label: "Items", num: true, cell: (r) => r.items.length }, { label: "Total Value", num: true, nowrap: true, cell: (r) => rupiah(tot(r)) }, { label: "Dibuat oleh", cell: (r) => r.by },
    ],
    detail: {
        title: (r) => r.no, meta: (r) => `${r.perihal} / ${r.customer} / ${dayOf(r.at)}`, badges: (r) => [bst(r)],
        sections: [
            { kind: "note", tone: "wait", text: (r) => "Dikembalikan ke draft: " + r.note, show: (r) => r.rejected },
            { kind: "text", title: "Informasi berita acara", text: (r) => r.desc },
            { kind: "steps", title: "Progress approval", steps: baStep },
            { kind: "table", title: (r) => `Daftar barang (${r.items.length})`, head: ["No", "Nama Barang", "Qty", "Nilai", "Alasan", "No. Invoice"], num: [2, 3], minWidth: 640, rows: (r) => r.items.map((i, k) => [k + 1, i.nama, `${num(i.qty)} ${i.unit}`, rupiah(i.nilai), i.alasan, i.inv || "-"]), foot: (r) => ["", "Total", "", rupiah(tot(r)), "", ""] },
        ],
        actions: (r) => r.stage === 7 ? [] : r.stage === 0 ? [{ key: "ajukan", label: "Ajukan", title: `Ajukan ${r.no}?`, desc: "Berita acara dikirim ke PPIC dan Gudang untuk approval pertama.", note: "none", confirm: "Ya, ajukan", run: (x) => { x.stage = 1; x.rejected = false; x.note = ""; return { title: x.no + " diajukan", desc: "Menunggu PPIC dan Gudang." }; } }] : [
            { key: "tolak", label: "Tolak", variant: "destructive", title: `Tolak ${r.no}?`, desc: "Berita acara dikembalikan ke draft.", note: "required", noteLabel: "Alasan penolakan", placeholder: "Jelaskan apa yang perlu diperbaiki", confirm: "Tolak dan kembalikan ke draft", kind: "bad", run: (x, n) => { x.stage = 0; x.rejected = true; x.note = n; return { title: x.no + " dikembalikan ke draft", desc: n }; } },
            { key: "setuju", label: "Setujui", title: `Setujui sebagai ${FLOW[r.stage]}?`, desc: "Berita acara lanjut ke " + FLOW[r.stage + 1] + ".", note: "optional", placeholder: "Catatan approval", confirm: "Ya, setujui", run: (x) => { x.stage += 1; return { title: x.no + " disetujui " + FLOW[x.stage - 1], desc: "Tahap berikutnya: " + FLOW[x.stage] + "." }; } },
        ],
    },
    create: {
        button: "Buat berita acara", title: "Buat berita acara pemusnahan baru", submit: "Simpan sebagai draft",
        fields: [{ k: "perihal", label: "Perihal", req: true, ph: "Permohonan pemusnahan barang" }, { k: "customer", label: "Nama customer", ph: "Contoh: PT Contoh Retail" }, { k: "tgl", label: "Tanggal laporan", type: "date", req: true }, { k: "item", label: "Barang pertama", req: true, ph: "Nama barang" }, { k: "qty", label: "Jumlah (pcs)", type: "number", req: true }, { k: "nilai", label: "Nilai (Rp)", type: "number", req: true }, { k: "alasan", label: "Alasan pemusnahan", req: true, ph: "Expired, near ED, sealing terbuka, dan sebagainya" }, { k: "desc", label: "Deskripsi atau penjelasan", type: "textarea" }],
        make: (v) => {
            const r = ba(Math.max(...baRows.map((x) => +x.no.slice(-4))) + 1, v.perihal.trim(), v.customer.trim() || "-", 0, [bi(v.item.trim(), Number(v.qty), "pcs", Number(v.nilai), v.alasan.trim())]);
            if (v.desc.trim()) r.desc = v.desc.trim();
            r.at = new Date();
            return r;
        },
        toast: (r) => ({ title: r.no + " disimpan sebagai draft", desc: "Tambah barang lain lalu ajukan." }),
    },
};

/* ===== Retur Masuk (gudang) ===== */
const GS = { wait: { label: "Perlu diproses", tone: "wait" }, done: { label: "Diterima", tone: "ok" }, destroy: { label: "Dimusnahkan", tone: "info" } };
const gr = (i, customer, produk, qty, jenis, status, o = {}) => ({ id: "g" + i, no: "RTR-2026-" + pad(i), customer, produk, qty, jenis, status, diterima: o.diterima ?? null, kondisi: o.kondisi || "", at: ago(i % 15), do: "DO-2026-" + pad(1200 + i) });
const grRows = R([
    gr(18, "Toko contoh Makmur", "Cookies cokelat 500 gram", 24, "Tukar Guling", "wait"), gr(17, "Minimarket contoh Jaya", "Mie kering 200 gram", 60, "Retur", "wait"), gr(16, "Distributor contoh Sentosa", "Pasta spaghetti 500 gram", 36, "Tukar Guling", "wait"),
    gr(10, "Toko contoh Sinar", "Mie kuah instan", 30, "Retur", "done", { diterima: 30, kondisi: "Baik, kemasan utuh." }), gr(9, "Supermarket contoh Indah", "Cookies keju 250 gram", 18, "Tukar Guling", "done", { diterima: 16, kondisi: "Dua pcs hancur, selisih dicatat." }), gr(8, "Distributor contoh Mandiri", "Rice crunch 100 gram", 80, "Retur", "destroy", { diterima: 80, kondisi: "Kedaluwarsa, dibuat berita acara pemusnahan." }),
]);
export const retmasuk = {
    crumb: "Warehouse / Retur Masuk", title: "Retur Masuk: Gudang", description: "Terima barang retur dari customer, periksa jumlahnya, lalu teruskan ke QC atau buat berita acara pemusnahan.", unit: "retur", rowLabel: (r) => r.no,
    rows: grRows,
    stats: (r) => [{ label: "Perlu diproses", value: r.filter((x) => x.status === "wait").length, unit: "retur", tone: "wait" }, { label: "Diterima", value: r.filter((x) => x.status === "done").length, unit: "retur", tone: "ok" }, { label: "Dimusnahkan", value: r.filter((x) => x.status === "destroy").length, unit: "retur" }],
    tabs: [{ value: "wait", label: "Perlu diproses", match: (r) => r.status === "wait" }, { value: "hist", label: "Riwayat selesai", match: (r) => r.status !== "wait" }], tabsLabel: "Status retur masuk",
    search: { label: "Cari nama customer, produk, nomor DO", placeholder: "Contoh: DO-2026-1218", text: (r) => [r.no, r.customer, r.produk, r.do].join(" ") },
    filters: [{ key: "jn", label: "Jenis", empty: "Semua jenis", options: opt(["Tukar Guling", "Retur"]), test: eq("jenis") }],
    cols: [{ label: "Retur", cell: (r) => r.no, link: true, nowrap: true, sub: (r) => r.customer }, { label: "Produk", cell: (r) => r.produk, sub: (r) => r.do }, { label: "Qty form", num: true, cell: (r) => num(r.qty) }, { label: "Qty diterima", num: true, cell: (r) => (r.diterima === null ? "-" : num(r.diterima)) }, { label: "Jenis", cell: (r) => r.jenis }, { label: "Status", badge: (r) => GS[r.status] }],
    rowPrimary: (r) => r.status === "wait", rowVerb: (r) => (r.status === "wait" ? "Proses" : "Lihat"),
    detail: {
        title: (r) => "Retur masuk " + r.no, meta: (r) => `${r.customer} / ${r.do} / ${dayOf(r.at)}`, badges: (r) => [GS[r.status]],
        sections: [
            { kind: "dl", title: "Informasi retur", items: (r) => [["Customer", r.customer], ["Produk", r.produk], ["Qty form", num(r.qty)], ["Qty diterima", r.diterima === null ? "Belum diterima" : num(r.diterima)], ["Selisih", r.diterima === null ? "-" : num(r.diterima - r.qty)], ["Jenis penanganan", r.jenis]] },
            { kind: "note", tone: "wait", text: (r) => "Qty diterima tidak sama dengan qty form. Sales akan dimintai konfirmasi.", show: (r) => r.diterima !== null && r.diterima !== r.qty },
            { kind: "text", title: "Kondisi barang saat diterima", text: (r) => r.kondisi, show: (r) => !!r.kondisi },
        ],
        actions: (r) => r.status !== "wait" ? [] : [
            { key: "musnah", label: "Buat berita acara pemusnahan", variant: "outline", title: "Buat berita acara pemusnahan?", desc: "Barang tidak layak jual akan masuk ke berita acara pemusnahan.", note: "required", noteLabel: "Alasan pemusnahan (min. 8 karakter)", confirm: "Buat berita acara", run: (x, n) => { x.status = "destroy"; x.diterima = x.qty; x.kondisi = n; return { title: "Berita acara untuk " + x.no + " dibuat", desc: n }; } },
            { key: "terima", label: "Terima barang", title: "Terima barang di gudang?", desc: "Isi jumlah yang benar-benar diterima. Selisih akan dikonfirmasi ke Sales.", qty: { label: "Qty diterima" }, note: "optional", noteLabel: "Kondisi barang", placeholder: "Kondisi barang, catatan penerimaan", confirm: "Terima barang", run: (x, n, q) => { x.status = "done"; x.diterima = q; x.kondisi = n || "Diterima tanpa catatan."; return { title: x.no + " diterima gudang", desc: `Diterima ${num(q)} dari ${num(x.qty)}${q !== x.qty ? ", selisih dicatat" : ""}.` }; } },
        ],
    },
};
