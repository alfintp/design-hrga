/*
 * Grup Sales. Retur (Sales/Retur/Index.vue, Create.vue, Show.vue di aplikasi asli): pengajuan retur barang dari customer, dengan
 * tahapan gudang, QC incoming, proses produksi atau finance (tukar guling atau pengembalian dana), dan QA/QC akhir. Form Complain
 * (Complain/FormComplain.vue, Index.vue, Show.vue): complain customer dengan kategori, prioritas, dan tindak lanjut QA. Data contoh.
 */
import { R, ago, dayOf, dt, eq, nextNo, num, opt, pad, steps } from "./util.js";

/* ===== Retur ===== */
export const RT_STEPS = ["Diajukan Sales", "Diterima Gudang", "QC Incoming", "Proses (Produksi atau Finance)", "QA/QC akhir", "Selesai"];
const RT = [
    { label: "Menunggu gudang", tone: "wait" }, { label: "Menunggu gudang", tone: "wait" }, { label: "Di QC incoming", tone: "wait" }, { label: "Dalam proses", tone: "info" }, { label: "Pengecekan akhir", tone: "wait" }, { label: "Selesai", tone: "ok" },
];
const rt = (i, customer, produk, qty, satuan, jenis, stage, keluhan, o = {}) => ({ id: "t" + i, no: "RTR-2026-" + pad(i), customer, do: "DO-2026-" + pad(1200 + i), produk, qty, satuan, jenis, stage, rejected: !!o.rejected, keluhan, kode: o.kode || "BATCH-" + (4400 + i), exp: o.exp || "2027-03-15", at: ago(i % 25), note: "" });
export const rtRows = R([
    rt(18, "Toko contoh Makmur", "Cookies cokelat 500 gram", 24, "pcs", "Tukar Guling", 0, "Kemasan penyok dan sebagian produk hancur saat diterima."),
    rt(17, "Minimarket contoh Jaya", "Mie kering 200 gram", 60, "pcs", "Retur", 1, "Produk mendekati tanggal kedaluwarsa saat tiba."),
    rt(16, "Distributor contoh Sentosa", "Pasta spaghetti 500 gram", 36, "pcs", "Tukar Guling", 2, "Segel kemasan terbuka dan ada serangga."),
    rt(15, "Toko contoh Berkah", "Tepung mocaf 1 kg", 40, "pcs", "Retur", 3, "Isi tidak sesuai berat pada label."),
    rt(14, "Supermarket contoh Indah", "Cookies keju 250 gram", 18, "pcs", "Tukar Guling", 4, "Aroma tengik pada produk."),
    rt(13, "Distributor contoh Mandiri", "Rice crunch 100 gram", 80, "pcs", "Retur", 5, "Pesanan salah kirim varian."),
    rt(12, "Toko contoh Sinar", "Mie kuah instan", 30, "pcs", "Tukar Guling", 5, "Bumbu tidak ada di dalam kemasan."),
    rt(11, "Minimarket contoh Abadi", "Cookies matcha 250 gram", 12, "pcs", "Retur", 1, "Produk lembek karena kemasan bocor.", { rejected: true }),
    rt(19, "Toko contoh Harapan", "Cookies cokelat 250 gram", 48, "pcs", "Tukar Guling", 3, "Rasa pahit dan tekstur keras pada satu batch."),
]);
export const rtStatus = (r) => (r.rejected ? { label: "Ditolak", tone: "bad" } : RT[r.stage]);
const advance = (label) => (r) => { r.stage = Math.min(5, r.stage + 1); return { title: r.no + ": " + label, desc: "Tahap berikutnya: " + RT_STEPS[Math.min(5, r.stage)] + "." }; };
export const retur = {
    crumb: "Sales / Retur", title: "Retur Saya", description: "Ajukan retur barang dari customer dan pantau tahapannya sampai selesai.", unit: "retur", rowLabel: (r) => r.no,
    rows: rtRows,
    stats: (r) => [{ label: "Total retur", value: r.length, unit: "retur" }, { label: "Dalam proses", value: r.filter((x) => !x.rejected && x.stage < 5).length, unit: "retur", tone: "wait" }, { label: "Selesai", value: r.filter((x) => x.stage === 5).length, unit: "retur", tone: "ok" }, { label: "Ditolak", value: r.filter((x) => x.rejected).length, unit: "retur", tone: "bad" }],
    tabs: [{ value: "aktif", label: "Dalam proses", match: (r) => !r.rejected && r.stage < 5 }, { value: "selesai", label: "Selesai", match: (r) => r.stage === 5 && !r.rejected }, { value: "tolak", label: "Ditolak", match: (r) => r.rejected }, { value: "semua", label: "Semua", match: () => true }], tabsLabel: "Status retur",
    search: { label: "Cari nomor retur, produk, DO, atau customer", placeholder: "Contoh: RTR-2026-0018", text: (r) => [r.no, r.produk, r.do, r.customer].join(" ") },
    filters: [{ key: "jn", label: "Jenis", empty: "Semua jenis", options: opt(["Tukar Guling", "Retur"]), test: eq("jenis") }],
    cols: [
        { label: "Retur", cell: (r) => r.no, link: true, nowrap: true, sub: (r) => r.customer }, { label: "Produk", cell: (r) => r.produk, sub: (r) => r.do }, { label: "Qty", num: true, cell: (r) => `${num(r.qty)} ${r.satuan}` },
        { label: "Jenis", cell: (r) => r.jenis }, { label: "Status", badge: rtStatus },
    ],
    detail: {
        title: (r) => "Detail retur " + r.no, meta: (r) => `${r.customer} / ${r.do} / ${dayOf(r.at)}`, badges: (r) => [rtStatus(r)],
        sections: [
            { kind: "steps", title: "Progress retur", steps: (r) => steps(RT_STEPS, r.stage, [], r.rejected) },
            { kind: "dl", title: "Informasi", items: (r) => [["Customer", r.customer], ["Nomor DO", r.do], ["Produk", r.produk], ["Jumlah", `${num(r.qty)} ${r.satuan}`], ["Kode produksi", r.kode], ["Expired", r.exp], ["Jenis penanganan", r.jenis], ["Tanggal kembali", dayOf(r.at)]] },
            { kind: "text", title: "Keluhan customer", text: (r) => r.keluhan },
            { kind: "note", tone: "wait", text: (r) => "Ditolak: " + (r.note || "Barang tidak memenuhi syarat retur."), show: (r) => r.rejected },
        ],
        actions: (r) => r.rejected || r.stage >= 5 ? [] : [
            { key: "tolak", label: "Tolak retur", variant: "destructive", title: `Tolak ${r.no}?`, desc: "Retur dihentikan dan customer diberi tahu.", note: "required", noteLabel: "Alasan penolakan", confirm: "Tolak retur", kind: "bad", run: (x, n) => { x.rejected = true; x.note = n; return { title: x.no + " ditolak", desc: n }; } },
            { key: "lanjut", label: ["Terima di gudang", "Kirim ke QC incoming", "Lanjut ke proses", "Kirim ke QA/QC akhir", "Selesaikan retur"][r.stage] || "Lanjutkan", title: `Lanjutkan ${r.no}?`, desc: "Tahap berikutnya: " + RT_STEPS[r.stage + 1] + ".", note: "optional", confirm: "Lanjutkan", run: advance("dilanjutkan") },
        ],
    },
    create: {
        button: "Ajukan retur baru", title: "Ajukan retur baru", submit: "Ajukan retur",
        fields: [
            { k: "tgl", label: "Tanggal barang dikembalikan", type: "date", req: true }, { k: "do", label: "Nomor Delivery Order (DO)", req: true, ph: "Contoh: DO-2026-001" }, { k: "customer", label: "Nama customer", req: true, ph: "Nama customer" }, { k: "produk", label: "Nama barang", req: true, ph: "Nama produk yang diretur" },
            { k: "qty", label: "Jumlah", type: "number", req: true }, { k: "satuan", label: "Satuan", type: "select", options: ["pcs", "box", "kg", "karton"], req: true }, { k: "kode", label: "Kode produksi", ph: "Kode batch" }, { k: "exp", label: "Expired date", type: "date" },
            { k: "jenis", label: "Jenis penanganan", type: "select", options: ["Tukar Guling", "Retur"], req: true }, { k: "keluhan", label: "Keluhan customer (isu)", type: "textarea", req: true, ph: "Deskripsikan keluhan yang dilaporkan customer" },
        ],
        make: (v) => ({ ...rt(Math.max(...rtRows.map((x) => +x.no.slice(-4))) + 1, v.customer.trim(), v.produk.trim(), Number(v.qty), v.satuan, v.jenis, 0, v.keluhan.trim(), { kode: v.kode || "-", exp: v.exp || "-" }), do: v.do.trim(), at: new Date() }),
        toast: (r) => ({ title: "Retur " + r.no + " diajukan", desc: "Menunggu penerimaan di gudang." }),
    },
};

/* ===== Form Complain ===== */
const CKAT = ["Kualitas produk", "Kemasan", "Pengiriman", "Label dan informasi", "Benda asing", "Lainnya"];
const CST = { new: { label: "Baru", tone: "wait" }, review: { label: "Ditinjau QA", tone: "info" }, investigate: { label: "Investigasi", tone: "wait" }, done: { label: "Selesai", tone: "ok" } };
const CPRI = { high: { label: "Tinggi", tone: "bad" }, mid: { label: "Sedang", tone: "wait" }, low: { label: "Rendah", tone: "info" } };
const cp = (i, customer, perusahaan, produk, kat, pri, status, desc) => ({ id: "c" + i, no: "CMP-2026-" + pad(i), customer, perusahaan, kontak: "08xx-xxxx-" + pad(i * 7, 4), produk, batch: "BATCH-" + (5100 + i), kat, pri, status, desc, at: ago(i % 20), catatan: "", hasil: "" });
const cRows = R([
    cp(14, "Pelanggan contoh A", "PT Contoh Retail", "Cookies cokelat 500 gram", "Benda asing", "high", "new", "Ditemukan serpihan plastik kecil di dalam kemasan saat dibuka oleh konsumen."),
    cp(13, "Pelanggan contoh B", "Toko Contoh Sentosa", "Mie kering 200 gram", "Kemasan", "mid", "review", "Kemasan sobek pada sisi bawah ketika barang diterima dari distributor."),
    cp(12, "Pelanggan contoh C", "CV Contoh Makmur", "Pasta spaghetti 500 gram", "Kualitas produk", "mid", "investigate", "Tekstur pasta terlalu lembek setelah direbus sesuai petunjuk di kemasan."),
    cp(11, "Pelanggan contoh D", "Distributor Contoh Abadi", "Tepung mocaf 1 kg", "Label dan informasi", "low", "done", "Tanggal kedaluwarsa pada label kurang jelas terbaca karena cetakan pudar."),
    cp(10, "Pelanggan contoh E", "Minimarket Contoh Jaya", "Rice crunch 100 gram", "Pengiriman", "mid", "done", "Pesanan terlambat dua hari dan sebagian kardus penyok."),
    cp(9, "Pelanggan contoh F", "PT Contoh Retail", "Cookies keju 250 gram", "Kualitas produk", "high", "investigate", "Rasa tengik pada beberapa bungkus dari batch yang sama."),
]);
const cNext = { new: ["review", "Tinjau complain", "Complain ditinjau QA"], review: ["investigate", "Mulai investigasi", "Investigasi dimulai"], investigate: ["done", "Tandai selesai", "Complain selesai"] };
export const complain = {
    crumb: "Sales / Form Complain", title: "Manajemen Complain", description: "Catat complain customer dan pantau tindak lanjutnya sampai selesai.", unit: "complain", rowLabel: (r) => r.no,
    rows: cRows,
    stats: (r) => [{ label: "Total complain", value: r.length }, { label: "Baru", value: r.filter((x) => x.status === "new").length, tone: "wait" }, { label: "Dalam penanganan", value: r.filter((x) => ["review", "investigate"].includes(x.status)).length, tone: "wait" }, { label: "Selesai", value: r.filter((x) => x.status === "done").length, tone: "ok" }],
    search: { label: "Cari nomor complain, customer, atau produk", placeholder: "Contoh: CMP-2026-0014", text: (r) => [r.no, r.customer, r.produk, r.perusahaan].join(" ") },
    filters: [
        { key: "st", label: "Status", empty: "Semua status", options: Object.entries(CST).map(([value, v]) => ({ value, label: v.label })), test: eq("status") },
        { key: "pri", label: "Prioritas", empty: "Semua prioritas", options: Object.entries(CPRI).map(([value, v]) => ({ value, label: v.label })), test: eq("pri") },
        { key: "kat", label: "Kategori", empty: "Semua kategori", options: opt(CKAT), test: eq("kat") },
    ],
    cols: [
        { label: "No Complain", cell: (r) => r.no, link: true, nowrap: true }, { label: "Customer", cell: (r) => r.customer, sub: (r) => r.perusahaan }, { label: "Produk", cell: (r) => r.produk }, { label: "Kategori", cell: (r) => r.kat },
        { label: "Status", badge: (r) => CST[r.status] }, { label: "Prioritas", badge: (r) => CPRI[r.pri] }, { label: "Tanggal", nowrap: true, cell: (r) => dayOf(r.at) },
    ],
    detail: {
        title: (r) => "Complain " + r.no, meta: (r) => `${r.customer} (${r.perusahaan}) / ${dayOf(r.at)}`, badges: (r) => [CST[r.status], CPRI[r.pri]],
        sections: [
            { kind: "steps", title: "Tindak lanjut", steps: (r) => steps(["Complain diterima", "Ditinjau QA", "Investigasi", "Selesai"], { new: 0, review: 1, investigate: 2, done: 4 }[r.status]) },
            { kind: "dl", title: "Informasi", items: (r) => [["Customer", r.customer], ["Perusahaan", r.perusahaan], ["Kontak", r.kontak], ["Produk", r.produk], ["Batch number", r.batch], ["Kategori", r.kat]] },
            { kind: "text", title: "Deskripsi complain", text: (r) => r.desc },
            { kind: "note", tone: "info", text: (r) => "Hasil penanganan: " + r.hasil, show: (r) => !!r.hasil },
        ],
        actions: (r) => (cNext[r.status] ? [{ key: "next", label: cNext[r.status][1], title: cNext[r.status][1] + "?", desc: r.status === "investigate" ? "Tuliskan hasil penanganan supaya customer dan sales bisa ditindaklanjuti." : "Status complain berpindah ke tahap berikutnya.", note: r.status === "investigate" ? "required" : "optional", noteLabel: r.status === "investigate" ? "Hasil penanganan" : "Catatan", confirm: cNext[r.status][1], run: (x, n) => { x.status = cNext[x.status][0]; if (n) x.hasil = n; return { title: x.no + ": " + cNext[r.status][2], desc: n }; } }] : []),
    },
    create: {
        button: "Ajukan complain", title: "Form complain", submit: "Ajukan complain",
        fields: [
            { k: "customer", label: "Nama customer", req: true, ph: "Nama customer" }, { k: "perusahaan", label: "Perusahaan", ph: "Nama perusahaan" }, { k: "kontak", label: "Kontak", ph: "No. telp atau email" }, { k: "produk", label: "Nama produk", req: true, ph: "Nama produk" },
            { k: "batch", label: "Batch number", ph: "Batch number" }, { k: "tgl", label: "Tanggal complain", type: "date", req: true }, { k: "kat", label: "Kategori", type: "select", options: CKAT, req: true }, { k: "pri", label: "Prioritas", type: "select", options: [{ value: "high", label: "Tinggi" }, { value: "mid", label: "Sedang" }, { value: "low", label: "Rendah" }], req: true },
            { k: "desc", label: "Deskripsi complain", type: "textarea", req: true, ph: "Jelaskan detail complain, minimal 10 karakter" },
        ],
        make: (v) => ({ ...cp(Math.max(...cRows.map((x) => +x.no.slice(-4))) + 1, v.customer.trim(), v.perusahaan.trim() || "-", v.produk.trim(), v.kat, v.pri, "new", v.desc.trim()), batch: v.batch || "-", kontak: v.kontak || "-", at: new Date() }),
        toast: (r) => ({ title: "Complain " + r.no + " diajukan", desc: "QA akan meninjau complain ini." }),
    },
};
