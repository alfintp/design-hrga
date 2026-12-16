/*
 * Grup Warehouse. Berita Acara Pemusnahan (DestructionReport/Index.vue, Create.vue, Show.vue di aplikasi asli): daftar barang yang
 * dimusnahkan dengan approval bertingkat (PPIC dan Gudang, QAQC, Finance, HR, General Manager, Direktur). Retur Masuk
 * (Sales/Retur/WarehouseIndex.vue): gudang menerima barang retur, memeriksa jumlahnya, lalu meneruskan ke QC atau membuat berita
 * acara pemusnahan. Data contoh.
 */
import { R, ago, dayOf, dt, eq, nextNo, num, opt, pad, rupiah, steps } from "./util.js";
import { rtRows, rtStatus } from "./sales.js";

/* ===== Berita Acara Pemusnahan ===== */
const FLOW = ["Draft", "PPIC & Gudang", "Head/Leader QAQC", "Head/Leader Finance", "Head/Leader HR", "General Manager", "Direktur", "Selesai"];
const FLOW_FILTER = ["Draft", "Menunggu PPIC & Gudang", "Menunggu QAQC", "Menunggu Finance", "Menunggu HR", "Menunggu General Manager", "Menunggu Direktur", "Selesai"];
const bst = (r) => (r.rejected ? { label: "Draft (Ditolak)", tone: "bad" } : r.stage === 7 ? { label: "Selesai", tone: "ok" } : r.stage === 0 ? { label: "Draft", tone: "info" } : { label: "Menunggu Approval " + FLOW[r.stage], tone: "wait" });
const kodeOf = (i) => "KP-" + (4100 + i);
const bi = (nama, qty, unit, nilai, alasan, inv = "") => ({ nama, qty, unit, nilai, alasan, inv });
const tot = (r) => r.items.reduce((s, i) => s + i.nilai, 0);
const ba = (i, perihal, customer, stage, items, o = {}) => ({ id: "ba" + i, no: pad(i, 3) + "/BA/PT LSI/WHS/XII/2026", perihal, customer, stage, items, rejected: !!o.rejected, desc: o.desc || "Menerangkan bahwa pada Gudang Barang Jadi terdapat barang retur dari customer yang tidak layak jual dan perlu dimusnahkan.", by: "Staf gudang contoh", at: ago(i % 25), note: o.note || "" });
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
    stats: (r) => [{ label: "Total Laporan", value: r.length }, { label: "Draft", value: r.filter((x) => x.stage === 0).length }, { label: "Pending Approval", value: r.filter((x) => x.stage > 0 && x.stage < 7).length, tone: "wait" }, { label: "Selesai", value: r.filter((x) => x.stage === 7).length, tone: "ok" }],
    search: { label: "Cari nomor, perihal, atau customer", placeholder: "Nomor, perihal, atau customer...", text: (r) => [r.no, r.perihal, r.customer].join(" ") },
    filters: [{ key: "st", label: "Status", empty: "Semua status", options: FLOW_FILTER.map((label, i) => ({ value: String(i), label })), test: (r, v) => String(r.stage) === v }],
    cols: [
        { label: "Nomor dan Perihal", cell: (r) => r.no, link: true, nowrap: true, sub: (r) => r.perihal }, { label: "Customer", cell: (r) => r.customer }, { label: "Tanggal", nowrap: true, cell: (r) => dayOf(r.at) },
        { label: "Status", badge: bst }, { label: "Items", num: true, cell: (r) => r.items.length }, { label: "Total Value", num: true, nowrap: true, cell: (r) => rupiah(tot(r)) }, { label: "Dibuat oleh", cell: (r) => r.by },
    ],
    detail: {
        page: true,
        title: (r) => r.no, meta: (r) => r.perihal, badges: (r) => [bst(r)],
        sections: [
            { kind: "note", tone: "bad", text: (r) => "Ditolak. " + r.note + " Seluruh approval sebelumnya dibatalkan.", show: (r) => r.rejected },
            { kind: "dl", title: "Informasi Berita Acara", items: (r) => [["Tanggal Laporan", dayOf(r.at)], ["Dibuat Oleh", r.by], ["Customer", r.customer], ["Deskripsi", r.desc], ["Status", bst(r).label], ["Total Item", r.items.length], ["Total Value", rupiah(tot(r))]] },
            { kind: "steps", title: "Progress Approval", steps: baStep },
            { kind: "table", title: (r) => `Daftar Barang (${r.items.length})`, head: ["No", "Nama Produk", "Kode Produk", "Qty", "Customer", "Value (satuan)", "Total Value", "Keterangan"], num: [3, 5, 6], minWidth: 900, rows: (r) => r.items.map((i, k) => [k + 1, i.nama, kodeOf(k + 1), `${num(i.qty)} ${i.unit}`, r.customer, rupiah(Math.round(i.nilai / i.qty)), rupiah(i.nilai), i.alasan + (i.inv ? " / " + i.inv : "")]), foot: (r) => ["", "Total Value", "", "", "", "", rupiah(tot(r)), ""] },
        ],
        actions: (r) => [{ key: "pdf", label: "Download PDF", variant: "outline", title: "Download PDF", desc: "Berita acara dibuat sebagai berkas PDF.", note: "none", closes: false, confirm: "Download", kind: "info", run: (x) => ({ title: "Unduhan " + x.no + " disimulasikan", desc: "Tidak ada berkas yang dibuat." }) }, ...(r.stage === 7 ? [] : r.stage === 0 ? [{ key: "ajukan", label: "Ajukan", title: `Ajukan ${r.no}?`, desc: "Berita acara dikirim ke PPIC dan Gudang untuk approval pertama.", note: "none", confirm: "Ya, ajukan", run: (x) => { x.stage = 1; x.rejected = false; x.note = ""; return { title: x.no + " diajukan", desc: "Menunggu PPIC dan Gudang." }; } }] : [
            { key: "tolak", label: "Tolak", variant: "destructive", title: `Tolak ${r.no}?`, desc: "Berita acara dikembalikan ke draft.", note: "required", noteLabel: "Alasan penolakan", placeholder: "Jelaskan apa yang perlu diperbaiki", confirm: "Tolak dan kembalikan ke draft", kind: "bad", run: (x, n) => { x.stage = 0; x.rejected = true; x.note = n; return { title: x.no + " dikembalikan ke draft", desc: n }; } },
            { key: "setuju", label: "Setujui", title: `Setujui sebagai ${FLOW[r.stage]}?`, desc: "Berita acara lanjut ke " + FLOW[r.stage + 1] + ".", note: "optional", placeholder: "Catatan approval", confirm: "Ya, setujui", run: (x) => { x.stage += 1; return { title: x.no + " disetujui " + FLOW[x.stage - 1], desc: "Tahap berikutnya: " + FLOW[x.stage] + "." }; } },
        ])],
    },
    create: { button: "Buat berita acara", page: "bapem-baru" },
};

/* ===== Retur Masuk (gudang) ===== */
/* Retur Masuk (Sales/Retur/WarehouseIndex.vue): semua retur yang belum selesai, memakai data yang sama dengan halaman Retur di grup Sales. */
const TIPE = { ecm: "Sales ECM", cnc: "Sales CNC", mt: "Sales MT" };
const gsStatus = (r) => (r.rejected ? { label: "QC Ditolak - Buat Berita Acara", tone: "bad" } : rtStatus(r));
const isDone = (r) => !r.rejected && r.stage >= 5;
export const retmasuk = {
    crumb: "Warehouse / Retur Masuk", title: "Retur Masuk: Gudang", description: "Pantau retur dari customer yang masuk ke gudang. Retur yang tidak layak bisa dipilih beberapa sekaligus untuk dibuatkan satu berita acara pemusnahan.", unit: "retur", rowLabel: (r) => r.no,
    rows: rtRows,
    stats: (r) => [
        { label: "Total", value: r.length }, { label: "Diajukan", value: r.filter((x) => !x.rejected && x.stage === 0).length, tone: "wait" }, { label: "Diterima", value: r.filter((x) => !x.rejected && x.stage === 1).length, tone: "info" },
        { label: "Diproses", value: r.filter((x) => x.rejected || (x.stage >= 2 && x.stage < 5)).length, tone: "info" }, { label: "Selesai", value: r.filter(isDone).length, tone: "ok" },
    ],
    tabs: [{ value: "wait", label: "Perlu Diproses", match: (r) => !isDone(r) }, { value: "hist", label: "Riwayat Selesai", match: isDone }], tabsLabel: "Status retur masuk",
    search: { label: "Cari nama sales, produk, nomor DO, customer", placeholder: "Cari nama sales, produk, nomor DO, customer...", text: (r) => [r.no, r.sales, r.customer, r.produk, r.do].join(" ") },
    filters: [{ key: "tp", label: "Sales", empty: "Semua Sales", options: Object.entries(TIPE).map(([value, label]) => ({ value, label })), test: (r, v) => r.tipe === v }],
    emptyTitle: "Tidak ada retur", emptyText: "Retur yang masuk ke gudang akan muncul di sini.",
    cols: [
        { label: "Retur", cell: (r) => r.no, bold: true, nowrap: true, sub: (r) => (r.sales || "-") + " · " + (TIPE[r.tipe] || "Sales ECM") },
        { label: "Produk", cell: (r) => r.produk, sub: (r) => ["DO: " + r.do, "Customer: " + r.customer] },
        { label: "Qty", nowrap: true, cell: (r) => (r.items?.length > 1 ? r.items.length + " barang" : `${num(r.qty)} ${r.satuan}`) },
        { label: "Jenis", badge: (r) => ({ label: r.jenis === "Tukar Guling" ? "Tukar Guling" : "Retur", tone: r.jenis === "Tukar Guling" ? "wait" : "bad" }) }, { label: "Status", badge: gsStatus },
    ],
    rowLinks: (r) => [{ page: "retur/" + r.id, label: "Lihat" }],
    bulk: {
        tab: "wait", noun: "retur", done: "di BA", can: (r) => !r.ba && !isDone(r),
        action: {
            key: "ba", label: "Buat Berita Acara", title: "Buat Berita Acara Pemusnahan", desc: "Retur yang dipilih digabung menjadi satu berita acara draft. Selanjutnya ajukan approval dari halaman Berita Acara Pemusnahan.", note: "required", noteMin: 10, noteLabel: "Catatan / Keterangan", placeholder: "Alasan pemusnahan (min. 10 karakter)", confirm: "Buat Berita Acara",
            run: (list, n) => {
                const no = Math.max(...baRows.map((x) => +x.id.slice(2))) + 1;
                list.forEach((x) => (x.ba = true));
                baRows.unshift({ ...ba(no, "Pemusnahan barang retur " + list.map((x) => x.no).join(", "), list[0].customer, 0, list.map((x) => bi(x.produk, x.qty, x.satuan, x.qty * 15000, "Barang retur tidak layak", x.do)), { desc: n }), by: "Admin gudang contoh", at: new Date() });
                return { title: "Berita acara draft dibuat", desc: list.length + " retur digabung dalam satu berita acara." };
            },
        },
    },
};

/* Halaman Buat Berita Acara (DestructionReport/Create.vue di aplikasi asli). Disimpan sebagai draft, lalu diajukan dari detail. */
export const bapemBaru = {
    rows: baRows, back: "bapem", backLabel: "Berita Acara Pemusnahan", title: "Buat berita acara pemusnahan", description: "Isi informasi berita acara dan daftar barang yang dimusnahkan. Berita acara disimpan sebagai draft, ajukan dari detailnya.",
    fields: [{ k: "perihal", label: "Perihal", req: true, ph: "Permohonan pemusnahan barang" }, { k: "customer", label: "Nama customer", ph: "Contoh: PT Contoh Retail" }, { k: "tgl", label: "Tanggal laporan", type: "date", req: true, def: "2026-12-07" }, { k: "desc", label: "Keterangan", type: "textarea", ph: "Menerangkan bahwa pada Gudang Barang Jadi terdapat barang yang perlu dimusnahkan" }],
    items: {
        title: "Daftar barang yang dimusnahkan", desc: "Satu baris untuk tiap jenis barang. Nomor invoice boleh dikosongkan.", noun: "Barang", addLabel: "Tambah barang", blank: () => ({ nama: "", qty: "", unit: "pcs", nilai: "", alasan: "", inv: "" }),
        cols: [{ k: "nama", label: "Nama barang", req: true, wide: true, ph: "Nama barang" }, { k: "qty", label: "Qty", type: "number", req: true }, { k: "unit", label: "Satuan", req: true }, { k: "nilai", label: "Nilai (Rp)", type: "number", req: true }, { k: "alasan", label: "Alasan", req: true, ph: "Contoh: Expired" }, { k: "inv", label: "No. invoice", ph: "INV.I.00065" }],
        total: (it) => ({ label: "Total nilai", value: rupiah(it.reduce((s, i) => s + (Number(i.nilai) || 0), 0)) }),
    },
    make: (v, it) => {
        const r = ba(Math.max(...baRows.map((x) => parseInt(x.no))) + 1, v.perihal.trim(), v.customer.trim() || "-", 0, it.map((i) => bi(i.nama.trim(), Number(i.qty), i.unit.trim(), Number(i.nilai), i.alasan.trim(), i.inv.trim())));
        if (v.desc.trim()) r.desc = v.desc.trim();
        r.at = new Date(v.tgl + "T09:00:00");
        return r;
    },
    toast: (r) => ({ title: r.no + " disimpan sebagai draft", desc: "Ajukan dari detail setelah barang lengkap." }),
};
