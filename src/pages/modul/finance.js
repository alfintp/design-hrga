/*
 * Grup Finance. RAB PROJECT (RAB/Index.vue di aplikasi asli): daftar rencana anggaran biaya dengan kategori project, daftar
 * kebutuhan, lampiran, dan approver berurutan. Form Budgeting Saya (Budget/MyRequests.vue dan Create.vue): form anggaran tahunan
 * dengan item per kategori, CAPEX atau NON CAPEX, plant, dan jumlah kebutuhan setahun. Data contoh.
 */
import { Download } from "lucide-vue-next";
import { R, ago, dayOf, dt, eq, nextNo, num, opt, pad, rupiah, steps } from "./util.js";

/* ===== RAB PROJECT ===== */
const KAT_RAB = { "Renovasi dan bangunan": "Di atas Rp 50 juta: persetujuan GM dan Top Management", "Pengadaan aset": "Persetujuan Kepala Divisi dan GM", "Kegiatan dan acara": "Persetujuan Kepala Divisi", "Perawatan rutin": "Persetujuan Kepala Divisi" };
const RAB_STATUS = { draft: { label: "Draft", tone: "info" }, pending: { label: "Menunggu approval", tone: "wait" }, approved: { label: "Disetujui", tone: "ok" }, rejected: { label: "Ditolak", tone: "bad" } };
const KAT_ITEM = ["Material", "Jasa", "Peralatan", "Lainnya"];
/* Kategori item contoh diturunkan dari nama barangnya. Di aplikasi asli kategori dipilih saat RAB dibuat. */
const katItem = (n) => (/jasa|pengurusan|instruktur|konsumsi|sewa|makan|instalasi/i.test(n) ? "Jasa" : /mobil|kabinet|genset|mesin/i.test(n) ? "Peralatan" : "Material");
const bi = (nama, spec, qty, satuan, harga, kategori = katItem(nama)) => ({ kategori, nama, spec, qty, satuan, harga });
const rab = (i, project, div, kat, status, items, approvers, file = "") => ({ id: "r" + i, no: "RAB-2026-" + pad(i), project, div, kat, status, items, approvers, file, at: ago(i % 20) });
const ap = (name, role, status = "pending") => ({ name, role, status });
const rabTotal = (r) => r.items.reduce((s, i) => s + i.qty * i.harga, 0);
const rabRows = R([
    rab(24, "Renovasi ruang tunggu tamu", "HRGA", "Renovasi dan bangunan", "pending", [bi("Cat dinding", "Cat tembok interior", 20, "kaleng", 350000), bi("Keramik lantai", "60 x 60 cm", 40, "m2", 180000), bi("Jasa tukang", "Borongan 14 hari", 1, "paket", 6500000)], [ap("Kepala divisi contoh", "Kepala Divisi", "approved"), ap("GM contoh", "General Manager"), ap("Manajemen contoh A", "Top Management")], "gambar-ruang-tunggu.pdf"),
    rab(23, "Pengadaan kendaraan operasional", "HRGA", "Pengadaan aset", "pending", [bi("Mobil niaga ringan", "Mesin diesel 2.4", 1, "unit", 215000000), bi("Pengurusan surat", "STNK dan BPKB", 1, "paket", 4500000)], [ap("Kepala divisi contoh", "Kepala Divisi", "approved"), ap("GM contoh", "General Manager"), ap("Manajemen contoh A", "Top Management")], "penawaran-kendaraan.pdf"),
    rab(22, "Kegiatan kebersamaan akhir tahun", "HRGA", "Kegiatan dan acara", "draft", [bi("Makan siang bersama", "Prasmanan", 120, "porsi", 55000), bi("Sewa tempat", "Termasuk perlengkapan", 1, "paket", 9500000)], [ap("Kepala divisi contoh", "Kepala Divisi")]),
    rab(21, "Perawatan taman kantor", "HRGA", "Perawatan rutin", "approved", [bi("Tanaman dan pupuk", "Paket penataan", 1, "paket", 3200000), bi("Jasa perawatan", "Per bulan", 6, "bulan", 1200000)], [ap("Kepala divisi contoh", "Kepala Divisi", "approved"), ap("GM contoh", "General Manager", "approved")]),
    rab(20, "Renovasi dapur kantor", "HRGA", "Renovasi dan bangunan", "rejected", [bi("Kabinet dapur", "Kayu lapis", 1, "set", 28000000), bi("Instalasi air", "Termasuk wastafel", 1, "paket", 7500000)], [ap("Kepala divisi contoh", "Kepala Divisi", "approved"), ap("GM contoh", "General Manager", "rejected")]),
    rab(19, "Pelatihan K3 seluruh karyawan", "HRGA", "Kegiatan dan acara", "approved", [bi("Instruktur dan materi", "Sertifikasi", 1, "paket", 12500000), bi("Konsumsi peserta", "Dua kali makan", 80, "porsi", 40000)], [ap("Kepala divisi contoh", "Kepala Divisi", "approved"), ap("GM contoh", "General Manager", "approved")]),
]);
export const rabCfg = {
    crumb: "Finance / RAB PROJECT", title: "RAB PROJECT (Rencana Anggaran Biaya)", description: "Susun dan pantau rencana anggaran biaya project beserta persetujuannya.", unit: "RAB", rowLabel: (r) => r.no,
    rows: rabRows, minWidth: 920,
    headActions: [{ label: "Unduh daftar", icon: Download, run: () => ({ title: "Unduhan disimulasikan", desc: "Tidak ada berkas yang dibuat." }) }],
    stats: (r) => [{ label: "Total RAB", value: r.length, unit: "RAB", caption: "Data contoh" }, { label: "Menunggu approval", value: r.filter((x) => x.status === "pending").length, unit: "RAB", tone: "wait" }, { label: "Disetujui", value: r.filter((x) => x.status === "approved").length, unit: "RAB", tone: "ok" }, { label: "Total anggaran disetujui", value: rupiah(r.filter((x) => x.status === "approved").reduce((s, x) => s + rabTotal(x), 0)), caption: "Jumlah RAB disetujui" }],
    search: { label: "Cari nomor RAB atau nama project", placeholder: "Contoh: RAB-2026-0024", text: (r) => r.no + " " + r.project },
    filters: [{ key: "st", label: "Status", empty: "Semua status", options: Object.entries(RAB_STATUS).map(([value, v]) => ({ value, label: v.label })), test: eq("status") }, { key: "kat", label: "Kategori project", empty: "Semua kategori", options: opt(Object.keys(KAT_RAB)), test: eq("kat") }],
    cols: [
        { label: "Nomor RAB", cell: (r) => r.no, link: true, nowrap: true }, { label: "Nama Project", cell: (r) => r.project, sub: (r) => r.kat, bold: true }, { label: "Divisi", cell: (r) => r.div },
        { label: "Item", num: true, cell: (r) => r.items.length }, { label: "Total Anggaran", num: true, nowrap: true, cell: (r) => rupiah(rabTotal(r)) }, { label: "Tanggal", nowrap: true, cell: (r) => dayOf(r.at) }, { label: "Status", badge: (r) => RAB_STATUS[r.status] },
    ],
    detail: {
        title: (r) => r.no, meta: (r) => `${r.project} / ${r.div} / ${dayOf(r.at)} / ${rupiah(rabTotal(r))}`, badges: (r) => [RAB_STATUS[r.status]],
        sections: [
            { kind: "dl", title: "Informasi project", items: (r) => [["Nama project", r.project], ["Divisi", r.div], ["Kategori", r.kat], ["Aturan approval", KAT_RAB[r.kat]]] },
            { kind: "text", title: "Lampiran", text: (r) => r.file || "Tidak ada lampiran.", show: () => true },
            { kind: "list", title: "Approver", items: (r) => r.approvers.map((a) => ({ head: a.name, body: a.role, badge: { approved: { label: "Disetujui", tone: "ok" }, rejected: { label: "Ditolak", tone: "bad" }, pending: { label: "Menunggu", tone: "wait" } }[a.status] })) },
            { kind: "table", title: "Daftar kebutuhan", head: ["No", "Kategori", "Nama Item", "Spesifikasi", "Qty", "Satuan", "Harga Satuan", "Total"], num: [4, 6, 7], minWidth: 820, rows: (r) => r.items.map((i, k) => [k + 1, i.kategori || "-", i.nama, i.spec || "-", num(i.qty), i.satuan, rupiah(i.harga), rupiah(i.qty * i.harga)]), foot: (r) => ["", "", "", "", "", "", "Total anggaran", rupiah(rabTotal(r))] },
        ],
        actions: (r) => [
            r.status === "draft" && { key: "edit", label: "Edit RAB", variant: "outline", page: "rab-edit/" + r.id },
            r.status === "draft" && { key: "ajukan", label: "Ajukan untuk approval", title: `Ajukan ${r.no}?`, desc: "Setelah diajukan, RAB tidak bisa diubah dan menunggu approver.", note: "none", confirm: "Ya, ajukan", run: (x) => { x.status = "pending"; return { title: x.no + " diajukan", desc: "Menunggu approver pertama." }; } },
            { key: "unduh", label: "Unduh", variant: "outline", title: "Unduh RAB", desc: "Berkas PDF dibuat dari rincian RAB ini.", note: "none", closes: false, confirm: "Unduh", kind: "info", run: (x) => ({ title: "Unduhan " + x.no + " disimulasikan", desc: "Tidak ada berkas yang dibuat." }) },
        ],
    },
    create: { button: "Buat RAB baru", page: "rab-baru" },
};

/* ===== Form Budgeting Saya ===== */
const BUD_STATUS = { draft: { label: "Menunggu Persetujuan Kepala Divisi", tone: "wait" }, submitted: { label: "Menunggu Approval GM", tone: "wait" }, approved: { label: "Approved", tone: "ok" }, revision: { label: "Revisi", tone: "bad" } };
const bg = (kat, nama, satuan, harga, jenis, plant, jml, ket = "") => ({ kat, nama, satuan, harga, jenis, plant, jml, ket });
export const bt = (b) => b.items.reduce((s, i) => s + i.harga * i.jml, 0);
export const budRows = R([
    { id: "b1", no: "BUD-2027-0003", tahun: 2027, plant: "Surabaya", status: "draft", note: "", at: ago(2), items: [bg("Operasional kantor", "Kertas A4", "rim", 54000, "NON CAPEX", "Surabaya", 240), bg("Operasional kantor", "Tinta printer", "botol", 95000, "NON CAPEX", "Surabaya", 36), bg("Aset", "Laptop staf", "unit", 12400000, "CAPEX", "Surabaya", 3, "Penggantian perangkat lama")] },
    { id: "b2", no: "BUD-2027-0002", tahun: 2027, plant: "Pasuruan", status: "submitted", note: "", at: ago(6), items: [bg("Perawatan", "Cat dan perbaikan dinding", "paket", 8500000, "NON CAPEX", "Pasuruan", 2), bg("Aset", "Mesin pel lantai", "unit", 6800000, "CAPEX", "Pasuruan", 1)] },
    { id: "b3", no: "BUD-2026-0007", tahun: 2026, plant: "Surabaya", status: "approved", note: "Disetujui sesuai pengajuan.", at: ago(60), items: [bg("Operasional kantor", "Konsumsi rapat", "porsi", 38000, "NON CAPEX", "Surabaya", 600), bg("Perawatan", "Servis AC", "unit", 350000, "NON CAPEX", "Surabaya", 40)] },
    { id: "b4", no: "BUD-2026-0005", tahun: 2026, plant: "Pasuruan", status: "revision", note: "Rincian pengadaan aset perlu dilengkapi dengan dasar harga.", at: ago(75), items: [bg("Aset", "Genset 100 kVA", "unit", 185000000, "CAPEX", "Pasuruan", 1)] },
]);
const budSteps = ["Persetujuan Kepala Divisi", "Approval GM", "Approval Top Management", "Approved"];
const BLN = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
/* Kebutuhan setahun dibagi rata per bulan, sisa pembagian jatuh ke bulan-bulan awal. */
const perBulan = (r) => BLN.map((b, m) => { const q = r.items.reduce((s, i) => s + Math.floor(i.jml / 12) + (m < i.jml % 12 ? 1 : 0), 0); const t = r.items.reduce((s, i) => s + i.harga * (Math.floor(i.jml / 12) + (m < i.jml % 12 ? 1 : 0)), 0); return [b, num(q), rupiah(t)]; });
const perKat = (r) => { const m = new Map(); r.items.forEach((i) => m.set(i.kat, (m.get(i.kat) || 0) + i.harga * i.jml)); const tot = bt(r) || 1; return [...m].map(([k, v]) => ({ head: k, body: (v / tot * 100).toFixed(1) + "% dari total budget", badge: { label: rupiah(v), tone: "info" } })); };
export const budget = {
    crumb: "Finance / Form Budgeting Saya", title: "Form Budgeting Saya", description: "Susun anggaran tahunan divisi Anda: item per kategori, CAPEX atau NON CAPEX, plant, dan kebutuhan setahun.", unit: "form", rowLabel: (r) => r.no,
    rows: budRows,
    stats: (r) => [{ label: "Total form", value: r.length, unit: "form" }, { label: "Menunggu review", value: r.filter((x) => x.status === "submitted").length, unit: "form", tone: "wait" }, { label: "Perlu revisi", value: r.filter((x) => x.status === "revision").length, unit: "form", tone: "bad" }, { label: "Total anggaran 2027", value: rupiah(r.filter((x) => x.tahun === 2027).reduce((s, x) => s + bt(x), 0)), caption: "Semua form tahun 2027" }],
    search: { label: "Cari nomor form", placeholder: "Contoh: BUD-2027-0003", text: (r) => r.no + " " + r.plant },
    filters: [{ key: "th", label: "Tahun", empty: "Semua tahun", options: opt(["2027", "2026"]), test: (r, v) => String(r.tahun) === v }, { key: "st", label: "Status", empty: "Semua status", options: Object.entries(BUD_STATUS).map(([value, v]) => ({ value, label: v.label })), test: eq("status") }],
    cols: [{ label: "Nomor", cell: (r) => r.no, link: true, nowrap: true, sub: (r) => "TA " + r.tahun + " · " + dt(r.at) }, { label: "Divisi", cell: (r) => r.div || "HRGA" }, { label: "Item", num: true, cell: (r) => r.items.length }, { label: "Total", num: true, nowrap: true, cell: (r) => rupiah(bt(r)) }, { label: "Status", badge: (r) => BUD_STATUS[r.status] }],
    detail: {
        page: true,
        title: (r) => r.no, meta: (r) => `Anggaran tahun ${r.tahun} / ${r.div || "HRGA"} / ${rupiah(bt(r))}`, badges: (r) => [BUD_STATUS[r.status]],
        sections: [
            { kind: "note", tone: "wait", text: (r) => "Catatan revisi: " + r.note, show: (r) => r.status === "revision" },
            { kind: "dl", title: "Ringkasan", items: (r) => [["Tahun anggaran", r.tahun], ["Divisi", r.div || "HRGA"], ["Pemohon", "Pemohon contoh A"], ["Total budget", rupiah(bt(r))]] },
            { kind: "steps", title: "Tahapan persetujuan", steps: (r) => steps(budSteps, { draft: 0, submitted: 1, revision: 0, approved: 4 }[r.status], [], r.status === "revision") },
            { kind: "list", title: "Komposisi per kategori", items: (r) => perKat(r) },
            { kind: "table", title: "Rencana kebutuhan per bulan", head: ["Bulan", "Qty", "Total"], num: [1, 2], minWidth: 420, rows: (r) => perBulan(r), foot: (r) => ["Total setahun", num(r.items.reduce((s, i) => s + i.jml, 0)), rupiah(bt(r))] },
            { kind: "table", title: "Item anggaran", head: ["No", "Kategori", "Nama Item", "Satuan", "Harga Satuan", "CAPEX/NON CAPEX", "Plant", "Keterangan", "Kebutuhan Setahun", "Total", "Kode Budget"], num: [4, 8, 9], minWidth: 1100, rows: (r) => r.items.map((i, k) => [k + 1, i.kat, i.nama, i.satuan, rupiah(i.harga), i.jenis, i.plant, i.ket || "-", num(i.jml), rupiah(i.harga * i.jml), "BC-" + r.tahun + "-" + pad(k + 1, 3)]), foot: (r) => ["", "", "", "", "", "", "", "", "Total", rupiah(bt(r)), ""] },
        ],
        actions: (r) => ["draft", "revision"].includes(r.status) ? [{ key: "edit", label: "Edit", variant: "outline", page: "budget-edit/" + r.id }, ...(r.status === "revision" ? [{ key: "ajukan", label: "Ajukan ulang", title: `Ajukan ulang ${r.no}?`, desc: "Form kembali ke Kepala Divisi untuk persetujuan.", note: "optional", noteLabel: "Catatan perbaikan", confirm: "Ya, ajukan ulang", run: (x) => { x.status = "draft"; x.note = ""; return { title: x.no + " diajukan ulang", desc: "Menunggu persetujuan Kepala Divisi." }; } }] : [])] : [],
    },
    create: { button: "Buat form budgeting", page: "budget-baru" },
};

/* Halaman Buat RAB (RAB/Create.vue di aplikasi asli): informasi project lalu rincian kebutuhan. */
export const rabBaru = {
    rows: rabRows, back: "rab", backLabel: "RAB PROJECT", title: "Buat RAB baru", description: "Isi project dan rincian kebutuhannya. RAB disimpan sebagai draft, ajukan dari detailnya.",
    infoTitle: "Informasi project",
    fields: [{ k: "project", label: "Nama project", req: true, wide: true, ph: "Contoh: Renovasi ruang arsip" }, { k: "kat", label: "Kategori project", type: "select", options: Object.keys(KAT_RAB), req: true }],
    items: {
        title: "Rincian kebutuhan", desc: "Satu baris untuk tiap kebutuhan. Spesifikasi boleh dikosongkan.", noun: "Kebutuhan", addLabel: "Tambah kebutuhan", blank: () => ({ kategori: "", nama: "", spec: "", qty: "", satuan: "", harga: "" }),
        cols: [{ k: "kategori", label: "Kategori", type: "select", options: KAT_ITEM, req: true }, { k: "nama", label: "Nama kebutuhan", req: true, wide: true, ph: "Contoh: Rak arsip besi" }, { k: "spec", label: "Spesifikasi", ph: "Boleh dikosongkan" }, { k: "qty", label: "Jumlah", type: "number", req: true }, { k: "satuan", label: "Satuan", req: true, ph: "unit" }, { k: "harga", label: "Harga satuan (Rp)", type: "number", req: true }],
        total: (items) => ({ label: "Total anggaran", value: rupiah(items.reduce((s, i) => s + (Number(i.qty) || 0) * (Number(i.harga) || 0), 0)) }),
    },
    make: (v, items) => ({ id: "r" + (rabRows.length + 1), no: nextNo(rabRows, "RAB-2026-"), project: v.project.trim(), div: "HRGA", kat: v.kat, status: "draft", items: items.map((i) => bi(i.nama.trim(), i.spec.trim(), Number(i.qty), i.satuan.trim(), Number(i.harga), i.kategori)), approvers: [ap("Kepala divisi contoh", "Kepala Divisi")], file: "", at: new Date() }),
    toast: (r) => ({ title: r.no + " disimpan sebagai draft", desc: r.project }),
    edit: {
        title: (r) => "Edit " + r.no, desc: "Ubah project dan rincian kebutuhan. RAB yang sudah diajukan tidak bisa diubah.",
        load: (r) => ({ v: { project: r.project, kat: r.kat }, items: r.items.map((i) => ({ kategori: i.kategori || katItem(i.nama), nama: i.nama, spec: i.spec || "", qty: String(i.qty), satuan: i.satuan, harga: String(i.harga) })) }),
        save: (r, v, items) => Object.assign(r, { project: v.project.trim(), kat: v.kat, items: items.map((i) => bi(i.nama.trim(), i.spec.trim(), Number(i.qty), i.satuan.trim(), Number(i.harga), i.kategori)) }),
        toast: (r) => ({ title: r.no + " diperbarui", desc: r.project }),
    },
};

/* Halaman Buat Budgeting (Budget/Create.vue di aplikasi asli): tahun dan plant, lalu item anggaran per kategori. */
export const budgetBaru = {
    rows: budRows, back: "budget", backLabel: "Form Budgeting Saya", title: "Buat form budgeting tahunan", description: "Susun item anggaran divisi Anda untuk satu tahun. Form langsung masuk ke persetujuan Kepala Divisi.",
    infoTitle: "Informasi anggaran",
    fields: [{ k: "tahun", label: "Tahun anggaran", type: "select", options: ["2026", "2027", "2028"], req: true }, { k: "plant", label: "Plant", type: "select", options: ["Surabaya", "Pasuruan"], req: true }],
    items: {
        title: "Item anggaran", desc: "Satu baris untuk tiap item. Total dihitung dari harga satuan dikali kebutuhan setahun.", noun: "Item", addLabel: "Tambah item", blank: () => ({ kat: "", nama: "", satuan: "", harga: "", jenis: "", jml: "", ket: "" }),
        cols: [
            { k: "kat", label: "Kategori", type: "select", options: ["Operasional kantor", "Perawatan", "Aset"], req: true }, { k: "jenis", label: "CAPEX atau NON CAPEX", type: "select", options: ["CAPEX", "NON CAPEX"], req: true },
            { k: "nama", label: "Nama item", req: true, wide: true, ph: "Nama item yang dianggarkan" }, { k: "satuan", label: "Satuan", req: true, ph: "unit" }, { k: "harga", label: "Harga satuan (Rp)", type: "number", req: true }, { k: "jml", label: "Kebutuhan dalam satu tahun", type: "number", req: true }, { k: "ket", label: "Keterangan", wide: true, ph: "Boleh dikosongkan" },
        ],
        total: (items) => ({ label: "Total anggaran", value: rupiah(items.reduce((s, i) => s + (Number(i.harga) || 0) * (Number(i.jml) || 0), 0)) }),
    },
    make: (v, items) => ({ id: "b" + (budRows.length + 1), no: nextNo(budRows, "BUD-" + v.tahun + "-"), tahun: Number(v.tahun), plant: v.plant, status: "draft", div: "HRGA", note: "", at: new Date(), items: items.map((i) => bg(i.kat, i.nama.trim(), i.satuan.trim(), Number(i.harga), i.jenis, v.plant, Number(i.jml), i.ket.trim())) }),
    toast: (r) => ({ title: r.no + " dibuat", desc: r.items.length + " item, total " + rupiah(bt(r)) + ". Menunggu persetujuan Kepala Divisi." }),
    edit: {
        title: (r) => "Edit " + r.no, desc: "Ubah tahun, plant, dan item anggaran. Form kembali ke persetujuan setelah disimpan.", detailPage: true,
        load: (r) => ({ v: { tahun: String(r.tahun), plant: r.plant }, items: r.items.map((i) => ({ kat: i.kat, nama: i.nama, satuan: i.satuan, harga: String(i.harga), jenis: i.jenis, jml: String(i.jml), ket: i.ket || "" })) }),
        save: (r, v, items) => Object.assign(r, { tahun: Number(v.tahun), plant: v.plant, items: items.map((i) => bg(i.kat, i.nama.trim(), i.satuan.trim(), Number(i.harga), i.jenis, v.plant, Number(i.jml), i.ket.trim())) }),
        toast: (r) => ({ title: r.no + " diperbarui", desc: r.items.length + " item, total " + rupiah(bt(r)) + "." }),
    },
};
