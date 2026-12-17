/*
 * Grup Sales. Retur (Sales/Retur/Index.vue, Create.vue, Show.vue di aplikasi asli): pengajuan retur barang dari customer, dengan
 * tahapan gudang, QC incoming, proses produksi atau finance (tukar guling atau pengembalian dana), dan QA/QC akhir. Form Complain
 * (Complain/FormComplain.vue, Index.vue, Show.vue): complain customer dengan kategori, prioritas, dan tindak lanjut QA. Data contoh.
 */
import { R, ago, dayOf, dt, eq, nextNo, num, opt, pad, steps } from "./util.js";

/* ===== Retur ===== */
export const RT_STEPS = ["Diajukan Sales", "Diterima Gudang", "QC Incoming", "Proses (Produksi atau Finance)", "QA/QC akhir", "Selesai"];
const RT = [
    { label: "Diajukan", tone: "wait" }, { label: "Barang Tiba", tone: "wait" }, { label: "Diproses QC", tone: "wait" }, { label: "Sedang Diproses Produksi", tone: "info" }, { label: "Selesai Produksi", tone: "info" }, { label: "Selesai", tone: "ok" },
];
const rt = (i, customer, produk, qty, satuan, jenis, stage, keluhan, o = {}) => ({ id: "t" + i, no: "RTR-2026-" + pad(i), customer, do: "DO-2026-" + pad(1200 + i), produk, qty, satuan, jenis, stage, rejected: !!o.rejected, sales: "Sales contoh " + "ABC"[i % 3], tipe: ["ecm", "cnc", "mt"][i % 3], ba: false, keluhan, kode: o.kode || "BATCH-" + (4400 + i), exp: o.exp || "2027-03-15", at: ago(i % 25), note: "" });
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
/* Retur masuk jalur produksi bila tukar guling atau QC memilih repack atau recoding. Selain itu jalurnya finance (pengembalian dana). */
export const viaProd = (r) => r.jenis === "Tukar Guling" || ["repack", "recoding"].includes(r.qc?.disp);
export const rtStatus = (r) => {
    if (r.rejected) return { label: "QC Tidak Lulus", tone: "bad" };
    if (r.stage === 0 && r.mm) return { label: "Qty Tidak Sesuai", tone: "bad" };
    if (r.stage === 1 && r.recv) return { label: "Disetujui Gudang", tone: "wait" };
    if (!viaProd(r) && r.stage === 3) return { label: "QC Lulus - Perlu Tindakan Finance", tone: "info" };
    if (!viaProd(r) && r.stage === 4) return { label: "Diproses Finance", tone: "info" };
    return RT[r.stage];
};
const advance = (label) => (r) => { r.stage = Math.min(5, r.stage + 1); return { title: r.no + ": " + label, desc: "Tahap berikutnya: " + RT_STEPS[Math.min(5, r.stage)] + "." }; };
export const retur = {
    crumb: "Sales / Retur", title: "Retur Saya", description: "Ajukan retur barang dari customer dan pantau tahapannya sampai selesai.", unit: "retur", rowLabel: (r) => r.no,
    rows: rtRows,
    stats: (r) => [{ label: "Total", value: r.length, unit: "retur" }, { label: "Diajukan", value: r.filter((x) => rtStatus(x).label === "Diajukan").length, unit: "retur", tone: "wait" }, { label: "Barang Tiba", value: r.filter((x) => rtStatus(x).label === "Barang Tiba").length, unit: "retur", tone: "wait" }, { label: "Selesai", value: r.filter((x) => rtStatus(x).label === "Selesai").length, unit: "retur", tone: "ok" }],
    search: { label: "Cari nomor retur, produk, DO, atau customer", placeholder: "Contoh: RTR-2026-0018", text: (r) => [r.no, r.produk, r.do, r.customer].join(" ") },
    filters: [{ key: "st", label: "Status", empty: "Semua Status", options: opt(["Diajukan", "Barang Tiba", "Qty Tidak Sesuai", "Disetujui Gudang", "Diproses QC", "QC Lulus - Perlu Tindakan Finance", "QC Tidak Lulus", "Menunggu Produksi", "Sedang Diproses Produksi", "Selesai Produksi", "Diproses Finance", "Selesai"]), test: (r, v) => rtStatus(r).label === v }, { key: "jn", label: "Jenis", empty: "Semua jenis", options: opt(["Tukar Guling", "Retur"]), test: eq("jenis") }],
    cols: [
        { label: "Retur", cell: (r) => r.no, link: true, nowrap: true, sub: (r) => r.customer }, { label: "Produk", cell: (r) => r.produk, sub: (r) => r.do }, { label: "Qty", num: true, cell: (r) => (r.items?.length > 1 ? r.items.length + " barang" : `${num(r.qty)} ${r.satuan}`) },
        { label: "Jenis", cell: (r) => r.jenis }, { label: "Status", badge: rtStatus },
    ],
    detail: { page: true, view: "retur" },
    create: { button: "Ajukan retur baru", page: "retur-baru" },
};

/* ===== Form Complain ===== */
export const CKAT = ["Kualitas produk", "Kemasan", "Pengiriman", "Label dan informasi", "Benda asing", "Lainnya"];
export const CST = { sub: { label: "Submitted", tone: "wait" }, wait: { label: "Waiting ACC", tone: "wait" }, appr: { label: "Approved", tone: "ok" }, valid: { label: "Validated", tone: "ok" }, mtg: { label: "Meeting Scheduled", tone: "info" }, mtgdone: { label: "Meeting Completed", tone: "info" }, capa: { label: "CAPA Submitted", tone: "wait" }, capaok: { label: "CAPA Accepted", tone: "ok" }, done: { label: "Completed", tone: "ok" }, rev: { label: "Revisi", tone: "bad" }, over: { label: "Overdue", tone: "bad" } };
export const CPRI = { crit: { label: "Critical", tone: "bad" }, high: { label: "High", tone: "bad" }, mid: { label: "Medium", tone: "wait" }, low: { label: "Low", tone: "info" } };
export const CSTEP = ["Submitted", "ACC", "Validated", "Meeting", "Hasil Meeting", "CAPA", "Completed"];
export const CIDX = { sub: 0, wait: 1, appr: 2, valid: 3, mtg: 4, mtgdone: 5, capa: 5, capaok: 6, done: 7, rev: 0, over: 5 };
const cp = (i, customer, perusahaan, produk, kat, pri, status, desc) => ({ id: "c" + i, no: "CMP-2026-" + pad(i), customer, perusahaan, alamat: "Jl. Contoh No. " + (10 + i) + ", Surabaya", kontak: "08xx-xxxx-" + pad(i * 7, 4), pengaju: "Sales contoh " + "ABC"[i % 3], produk, batch: "BATCH-" + (5100 + i), gramasi: [250, 500, 200, 100][i % 4] + " gram", kode: "PRD-" + (3300 + i), jumlah: 2 + (i % 5) + " pcs", tempat: ["Toko langsung", "Marketplace", "Distributor"][i % 3], kejadian: ago(i % 20 + 3), bisaKirim: i % 2 === 0, kat, pri, status, desc, at: ago(i % 20), catatan: "", hasil: "" });
const EVN = { sub: 1, wait: 2, appr: 3, valid: 4, mtg: 5, mtgdone: 6, capa: 7, capaok: 8, done: 9, rev: 1, over: 7 };
const EVL = ["Complain diajukan", "Diteruskan ke ACC", "Disetujui ACC", "Divalidasi dan nomor dibuat", "Meeting dijadwalkan", "Hasil meeting dicatat", "CAPA dikirim", "CAPA diterima", "Complain selesai"];
const withLog = (r) => Object.assign(r, { log: cHist(r) });
export const cHist = (r) => EVL.slice(0, EVN[r.status]).map((h, k) => ({ head: h, body: (k === 0 ? r.pengaju : k < 3 ? "Sales contoh A" : "QA contoh") + " · " + dayOf(new Date(r.at.getTime() + k * 864e5)) }));
export const cRows = R([
    cp(14, "Pelanggan contoh A", "PT Contoh Retail", "Cookies cokelat 500 gram", "Benda asing", "high", "sub", "Ditemukan serpihan plastik kecil di dalam kemasan saat dibuka oleh konsumen."),
    cp(13, "Pelanggan contoh B", "Toko Contoh Sentosa", "Mie kering 200 gram", "Kemasan", "mid", "wait", "Kemasan sobek pada sisi bawah ketika barang diterima dari distributor."),
    cp(12, "Pelanggan contoh C", "CV Contoh Makmur", "Pasta spaghetti 500 gram", "Kualitas produk", "mid", "mtg", "Tekstur pasta terlalu lembek setelah direbus sesuai petunjuk di kemasan."),
    cp(11, "Pelanggan contoh D", "Distributor Contoh Abadi", "Tepung mocaf 1 kg", "Label dan informasi", "low", "done", "Tanggal kedaluwarsa pada label kurang jelas terbaca karena cetakan pudar."),
    cp(10, "Pelanggan contoh E", "Minimarket Contoh Jaya", "Rice crunch 100 gram", "Pengiriman", "mid", "done", "Pesanan terlambat dua hari dan sebagian kardus penyok."),
    cp(9, "Pelanggan contoh F", "PT Contoh Retail", "Cookies keju 250 gram", "Kualitas produk", "high", "capa", "Rasa tengik pada beberapa bungkus dari batch yang sama."),
]);

/* Data meeting dan CAPA contoh per complain. Daftar user dipakai untuk memilih peserta meeting dan PIC CAPA (di aplikasi asli dari data user). */
export const cUsers = Array.from({ length: 16 }, (_, i) => ({ id: "u" + i, nama: "Karyawan contoh " + String.fromCharCode(65 + i), div: ["QAQC", "Produksi", "Sales", "PPIC", "Warehouse", "Purchase"][i % 6], email: "karyawan" + (i + 1) + "@contoh.test" }));
const capaItem = (r, k, done) => ({ problem: k === 0 ? "Serpihan asing lolos pemeriksaan akhir batch " + r.batch : "Pemeriksaan visual tidak mencakup area kemasan bawah", root: k === 0 ? "Saringan di jalur pengisian aus" : "Standar pemeriksaan belum memuat area tersebut", corrective: k === 0 ? "Ganti saringan dan periksa ulang batch " + r.batch : "Tambahkan area kemasan bawah ke daftar periksa", preventive: k === 0 ? "Jadwalkan penggantian saringan tiap bulan" : "Latih ulang petugas pemeriksa", pic: cUsers[k === 0 ? 0 : 1].nama, done, doneAt: done ? new Date(r.at.getTime() + 10 * 864e5) : null, doneNote: done ? "Sudah dikerjakan dan diverifikasi QA." : "", file: "" });
for (const r of cRows) {
    r.meetings = []; r.capa = null; r.log = cHist(r); r.revisi = "";
    if (["mtg", "mtgdone", "capa", "capaok", "done"].includes(r.status)) r.meetings.push({ id: "m" + r.id, at: new Date(r.at.getTime() + 4 * 864e5), lokasi: "Ruang rapat QA", judul: "Pembahasan " + r.no, agenda: "Tinjau akar masalah dan tindakan perbaikan untuk complain " + r.no + ".", peserta: [cUsers[0].nama, cUsers[1].nama, cUsers[2].nama], by: "QA contoh", hasil: r.status === "mtg" ? "" : "Akar masalah teridentifikasi, tindakan disepakati.", hasilBy: r.status === "mtg" ? "" : "QA contoh", hasilAt: r.status === "mtg" ? null : new Date(r.at.getTime() + 4 * 864e5 + 36e5) });
    if (["capa", "capaok", "done"].includes(r.status)) r.capa = { deadline: new Date(r.at.getTime() + 16 * 864e5), rejected: null, items: [capaItem(r, 0, r.status === "done"), capaItem(r, 1, r.status === "done")] };
    // riwayat per item CAPA: dibuat saat CAPA dikirim, lalu ditandai selesai oleh PIC bila complain sudah selesai
    if (r.capa) r.capa.items.forEach((it, k) => { const d0 = new Date(r.at.getTime() + (8 + k) * 864e5); it.history = [{ action: "Item dibuat", user: "PIC contoh", at: d0, notes: "" }]; if (it.done) it.history.push({ action: "Ditandai selesai", user: it.pic || "PIC contoh", at: it.doneAt || new Date(d0.getTime() + 3 * 864e5), notes: it.doneNote || "" }); });
    if (r.status === "done") r.hasil = "Customer sudah dihubungi dan produk pengganti dikirim.";
}
export const complain = {
    crumb: "Sales / Form Complain", title: "Manajemen Complain", description: "Catat complain customer dan pantau tindak lanjutnya sampai selesai.", unit: "complain", rowLabel: (r) => r.no,
    rows: cRows,
    stats: (r) => [{ label: "Total", value: r.length }, { label: "Waiting ACC", value: r.filter((x) => x.status === "wait").length, tone: "wait" }, { label: "Revisi", value: r.filter((x) => x.status === "rev").length, tone: "bad" }, { label: "Meeting", value: r.filter((x) => ["mtg", "mtgdone"].includes(x.status)).length }, { label: "CAPA Active", value: r.filter((x) => ["capa", "capaok"].includes(x.status)).length, tone: "wait" }, { label: "Overdue", value: r.filter((x) => x.status === "over").length, tone: "bad" }, { label: "Completed", value: r.filter((x) => x.status === "done").length, tone: "ok" }],
    search: { label: "Cari complain", placeholder: "No complain, customer, produk...", text: (r) => [r.no, r.customer, r.produk, r.perusahaan].join(" ") },
    filters: [
        { key: "st", label: "Status", empty: "Semua status", options: Object.entries(CST).map(([value, v]) => ({ value, label: v.label })), test: eq("status") },
        { key: "pri", label: "Prioritas", empty: "Semua prioritas", options: Object.entries(CPRI).map(([value, v]) => ({ value, label: v.label })), test: eq("pri") },
        { key: "kat", label: "Kategori", empty: "Semua kategori", options: opt(CKAT), test: eq("kat") },
    ],
    cols: [
        { label: "No Complain", cell: (r) => r.no, link: true, nowrap: true }, { label: "Customer", cell: (r) => r.customer, sub: (r) => r.perusahaan }, { label: "Produk", cell: (r) => r.produk }, { label: "Kategori", cell: (r) => r.kat },
        { label: "Status", badge: (r) => CST[r.status] }, { label: "Prioritas", badge: (r) => CPRI[r.pri] }, { label: "Tanggal", nowrap: true, cell: (r) => dayOf(r.at) },
    ],
    detail: { page: true, view: "complain" },
    edit: {
        title: "Edit form complain", desc: (r) => r.no, submit: "Simpan perubahan",
        fields: [{ k: "customer", label: "Nama customer", req: true }, { k: "perusahaan", label: "Perusahaan" }, { k: "kontak", label: "Kontak" }, { k: "produk", label: "Nama produk", req: true }, { k: "batch", label: "Batch number" }, { k: "kat", label: "Kategori complain", type: "select", options: CKAT, req: true }, { k: "pri", label: "Prioritas", type: "select", options: [{ value: "low", label: "Low" }, { value: "mid", label: "Medium" }, { value: "high", label: "High" }, { value: "crit", label: "Critical" }], req: true }, { k: "desc", label: "Deskripsi complain", type: "textarea", req: true, min: 10 }, { k: "catatan", label: "Catatan sales", type: "textarea" }],
        load: (r) => ({ customer: r.customer, perusahaan: r.perusahaan, kontak: r.kontak, produk: r.produk, batch: r.batch, kat: r.kat, pri: r.pri, desc: r.desc, catatan: r.catatan || "" }),
        save: (r, v) => Object.assign(r, { customer: v.customer.trim(), perusahaan: v.perusahaan.trim() || "-", kontak: v.kontak.trim() || "-", produk: v.produk.trim(), batch: v.batch.trim() || "-", kat: v.kat, pri: v.pri, desc: v.desc.trim(), catatan: v.catatan.trim() }),
        toast: (r) => ({ title: "Perubahan " + r.no + " disimpan", desc: "" }),
    },
    create: { button: "Ajukan complain", page: "complain-baru" },
};

/* ===== Halaman penuh Ajukan retur dan Form complain (pages/FormBaru.vue) ===== */
const SATUAN = ["pcs", "box", "kg", "karton"];
export const returBaru = {
    rows: rtRows, back: "retur", backLabel: "Retur Saya", title: "Ajukan retur baru", description: "Isi data pengiriman dan barang yang dikembalikan. Satu pengajuan bisa memuat beberapa barang dari DO yang sama.", submit: "Ajukan retur",
    sections: [
        { title: "Data pengembalian", desc: "Kolom bertanda bintang wajib diisi.", fields: [{ k: "tgl", label: "Tanggal barang dikembalikan", type: "date", req: true }, { k: "do", label: "Nomor Delivery Order (DO)", req: true, ph: "Contoh: DO-2026-001" }, { k: "customer", label: "Nama customer", req: true, ph: "Nama customer" }] },
        { items: true },
        { title: "Penanganan", fields: [
            { k: "keluhan", label: "Keluhan customer (isu)", type: "textarea", req: true, min: 10, ph: "Jelaskan keluhan yang dilaporkan customer" },
            { k: "jenis", label: "Jenis penanganan", type: "choice", req: true, options: [{ value: "Tukar Guling", label: "Tukar Guling", desc: "Barang rusak atau cacat ditukar dengan barang baru." }, { value: "Retur", label: "Retur", desc: "Barang dikembalikan dan uangnya dikembalikan ke customer." }] },
            { k: "catatan", label: "Catatan tambahan", type: "textarea", ph: "Boleh dikosongkan" },
        ] },
    ],
    items: {
        title: "Barang yang dikembalikan", desc: "Satu kotak untuk tiap produk.", noun: "Barang", addLabel: "Tambah barang", blank: () => ({ produk: "", qty: "", satuan: "", kode: "", exp: "" }),
        cols: [{ k: "produk", label: "Nama barang", req: true, wide: true, ph: "Nama produk yang diretur" }, { k: "qty", label: "Jumlah", type: "number", req: true }, { k: "satuan", label: "Satuan", type: "select", options: SATUAN, req: true }, { k: "kode", label: "Kode produksi", ph: "Kode batch" }, { k: "exp", label: "Expired date", type: "date" }],
    },
    make: (v, items) => {
        const no = Math.max(...rtRows.map((x) => +x.no.slice(-4))) + 1;
        const first = items[0];
        return { ...rt(no, v.customer.trim(), items.length > 1 ? first.produk.trim() + " dan " + (items.length - 1) + " barang lain" : first.produk.trim(), Number(first.qty), first.satuan, v.jenis, 0, v.keluhan.trim(), { kode: first.kode.trim() || "-", exp: first.exp.trim() || "-" }), do: v.do.trim(), at: new Date(v.tgl + "T09:00:00"), catatan: v.catatan.trim(), items: items.map((x) => ({ produk: x.produk.trim(), qty: Number(x.qty), satuan: x.satuan, kode: x.kode.trim() || "-", exp: x.exp.trim() || "-" })) };
    },
    toast: (r) => ({ title: "Retur " + r.no + " diajukan", desc: "Menunggu penerimaan di gudang." }),
};

export const complainBaru = {
    rows: cRows, back: "complain", backLabel: "Manajemen Complain", title: "Form complain customer", description: "Catat complain dari customer. QA menerima dan meninjaunya setelah Anda mengirim.", submit: "Ajukan complain",
    sections: [
        { title: "Informasi customer", desc: "Kolom bertanda bintang wajib diisi.", fields: [{ k: "customer", label: "Nama customer", req: true, ph: "Nama customer" }, { k: "perusahaan", label: "Perusahaan", ph: "Nama perusahaan" }, { k: "kontak", label: "Kontak", ph: "Nomor telepon atau email" }] },
        { title: "Informasi produk", fields: [{ k: "produk", label: "Nama produk", req: true, ph: "Nama produk" }, { k: "batch", label: "Batch number", ph: "Batch number" }, { k: "kode", label: "Kode produksi", ph: "Kode produksi" }, { k: "prod", label: "Tanggal produksi", type: "date" }, { k: "exp", label: "Tanggal kedaluwarsa", type: "date" }, { k: "qty", label: "Jumlah", type: "number" }, { k: "satuan", label: "Satuan", type: "select", options: SATUAN }] },
        { title: "Detail complain", fields: [
            { k: "tgl", label: "Tanggal complain", type: "date", req: true }, { k: "kat", label: "Kategori complain", type: "select", options: CKAT, req: true },
            { k: "pri", label: "Prioritas", type: "choice", req: true, options: [{ value: "low", label: "Rendah" }, { value: "mid", label: "Sedang" }, { value: "high", label: "Tinggi" }, { value: "crit", label: "Kritis" }] },
            { k: "desc", label: "Deskripsi complain", type: "textarea", req: true, min: 10, ph: "Jelaskan detail complain, minimal 10 karakter" }, { k: "catatan", label: "Catatan sales", type: "textarea", ph: "Boleh dikosongkan" },
        ] },
        { title: "Lampiran", desc: "Foto produk atau dokumen pendukung. Boleh dikosongkan.", fields: [{ k: "file", label: "Berkas lampiran", type: "file" }] },
    ],
    make: (v) => withLog({ meetings: [], capa: null, revisi: "", ...cp(Math.max(...cRows.map((x) => +x.no.slice(-4))) + 1, v.customer.trim(), v.perusahaan.trim() || "-", v.produk.trim(), v.kat, v.pri, "sub", v.desc.trim()), batch: v.batch.trim() || "-", kontak: v.kontak.trim() || "-", at: new Date(v.tgl + "T09:00:00"), catatan: v.catatan.trim() }),
    toast: (r) => ({ title: "Complain " + r.no + " diajukan", desc: "QA akan meninjau complain ini." }),
};
