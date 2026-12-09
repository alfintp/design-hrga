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
const bi = (nama, spec, qty, satuan, harga) => ({ nama, spec, qty, satuan, harga });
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
            { kind: "table", title: "Daftar kebutuhan", head: ["#", "Nama Item", "Spesifikasi", "Qty", "Satuan", "Harga Satuan", "Total"], num: [3, 5, 6], boldSecond: true, minWidth: 700, rows: (r) => r.items.map((i, k) => [k + 1, i.nama, i.spec, num(i.qty), i.satuan, rupiah(i.harga), rupiah(i.qty * i.harga)]), foot: (r) => ["", "", "", "", "", "Total anggaran", rupiah(rabTotal(r))] },
        ],
        actions: (r) => [
            r.status === "draft" && { key: "ajukan", label: "Ajukan untuk approval", title: `Ajukan ${r.no}?`, desc: "Setelah diajukan, RAB tidak bisa diubah dan menunggu approver.", note: "none", confirm: "Ya, ajukan", run: (x) => { x.status = "pending"; return { title: x.no + " diajukan", desc: "Menunggu approver pertama." }; } },
            { key: "unduh", label: "Unduh", variant: "outline", title: "Unduh RAB", desc: "Berkas PDF dibuat dari rincian RAB ini.", note: "none", closes: false, confirm: "Unduh", kind: "info", run: (x) => ({ title: "Unduhan " + x.no + " disimulasikan", desc: "Tidak ada berkas yang dibuat." }) },
        ],
    },
    create: {
        button: "Buat RAB baru", title: "Buat RAB baru", submit: "Simpan sebagai draft", desc: "RAB disimpan sebagai draft, rincian kebutuhan diisi setelahnya.",
        fields: [{ k: "project", label: "Nama project", req: true, ph: "Contoh: Renovasi ruang arsip" }, { k: "kat", label: "Kategori project", type: "select", options: Object.keys(KAT_RAB), req: true }, { k: "item", label: "Kebutuhan utama", req: true, ph: "Contoh: Rak arsip besi" }, { k: "qty", label: "Jumlah", type: "number", req: true }, { k: "satuan", label: "Satuan", req: true, ph: "unit" }, { k: "harga", label: "Harga satuan (Rp)", type: "number", req: true }],
        make: (v) => ({ id: "r" + (rabRows.length + 1), no: nextNo(rabRows, "RAB-2026-"), project: v.project.trim(), div: "HRGA", kat: v.kat, status: "draft", items: [bi(v.item.trim(), "", Number(v.qty), v.satuan, Number(v.harga))], approvers: [ap("Kepala divisi contoh", "Kepala Divisi")], file: "", at: new Date() }),
        toast: (r) => ({ title: r.no + " disimpan sebagai draft", desc: r.project }),
    },
};

/* ===== Form Budgeting Saya ===== */
const BUD_STATUS = { draft: { label: "Draft", tone: "info" }, submitted: { label: "Diajukan", tone: "wait" }, approved: { label: "Disetujui", tone: "ok" }, revision: { label: "Perlu revisi", tone: "bad" } };
const bg = (kat, nama, satuan, harga, jenis, plant, jml, ket = "") => ({ kat, nama, satuan, harga, jenis, plant, jml, ket });
const bt = (b) => b.items.reduce((s, i) => s + i.harga * i.jml, 0);
const budRows = R([
    { id: "b1", no: "BUD-2027-0003", tahun: 2027, plant: "Surabaya", status: "draft", note: "", at: ago(2), items: [bg("Operasional kantor", "Kertas A4", "rim", 54000, "NON CAPEX", "Surabaya", 240), bg("Operasional kantor", "Tinta printer", "botol", 95000, "NON CAPEX", "Surabaya", 36), bg("Aset", "Laptop staf", "unit", 12400000, "CAPEX", "Surabaya", 3, "Penggantian perangkat lama")] },
    { id: "b2", no: "BUD-2027-0002", tahun: 2027, plant: "Pasuruan", status: "submitted", note: "", at: ago(6), items: [bg("Perawatan", "Cat dan perbaikan dinding", "paket", 8500000, "NON CAPEX", "Pasuruan", 2), bg("Aset", "Mesin pel lantai", "unit", 6800000, "CAPEX", "Pasuruan", 1)] },
    { id: "b3", no: "BUD-2026-0007", tahun: 2026, plant: "Surabaya", status: "approved", note: "Disetujui sesuai pengajuan.", at: ago(60), items: [bg("Operasional kantor", "Konsumsi rapat", "porsi", 38000, "NON CAPEX", "Surabaya", 600), bg("Perawatan", "Servis AC", "unit", 350000, "NON CAPEX", "Surabaya", 40)] },
    { id: "b4", no: "BUD-2026-0005", tahun: 2026, plant: "Pasuruan", status: "revision", note: "Rincian pengadaan aset perlu dilengkapi dengan dasar harga.", at: ago(75), items: [bg("Aset", "Genset 100 kVA", "unit", 185000000, "CAPEX", "Pasuruan", 1)] },
]);
const budSteps = ["Draft", "Diajukan", "Review Finance", "Disetujui"];
export const budget = {
    crumb: "Finance / Form Budgeting Saya", title: "Form Budgeting Saya", description: "Susun anggaran tahunan divisi Anda: item per kategori, CAPEX atau NON CAPEX, plant, dan kebutuhan setahun.", unit: "form", rowLabel: (r) => r.no,
    rows: budRows,
    stats: (r) => [{ label: "Total form", value: r.length, unit: "form" }, { label: "Menunggu review", value: r.filter((x) => x.status === "submitted").length, unit: "form", tone: "wait" }, { label: "Perlu revisi", value: r.filter((x) => x.status === "revision").length, unit: "form", tone: "bad" }, { label: "Total anggaran 2027", value: rupiah(r.filter((x) => x.tahun === 2027).reduce((s, x) => s + bt(x), 0)), caption: "Semua form tahun 2027" }],
    search: { label: "Cari nomor form", placeholder: "Contoh: BUD-2027-0003", text: (r) => r.no + " " + r.plant },
    filters: [{ key: "th", label: "Tahun", empty: "Semua tahun", options: opt(["2027", "2026"]), test: (r, v) => String(r.tahun) === v }, { key: "st", label: "Status", empty: "Semua status", options: Object.entries(BUD_STATUS).map(([value, v]) => ({ value, label: v.label })), test: eq("status") }],
    cols: [{ label: "Nomor", cell: (r) => r.no, link: true, nowrap: true }, { label: "Tahun", cell: (r) => r.tahun }, { label: "Plant", cell: (r) => r.plant }, { label: "Item", num: true, cell: (r) => r.items.length }, { label: "Total Anggaran", num: true, nowrap: true, cell: (r) => rupiah(bt(r)) }, { label: "Dibuat", nowrap: true, cell: (r) => dayOf(r.at) }, { label: "Status", badge: (r) => BUD_STATUS[r.status] }],
    detail: {
        title: (r) => r.no, meta: (r) => `Anggaran tahun ${r.tahun} / ${r.plant} / ${rupiah(bt(r))}`, badges: (r) => [BUD_STATUS[r.status]],
        sections: [
            { kind: "note", tone: "wait", text: (r) => "Catatan reviewer: " + r.note, show: (r) => r.status === "revision" },
            { kind: "steps", title: "Tahapan", steps: (r) => steps(budSteps, { draft: 0, submitted: 2, revision: 1, approved: 4 }[r.status], [], r.status === "revision") },
            { kind: "table", title: "Item anggaran", head: ["No", "Kategori", "Nama Item", "Satuan", "Harga Satuan", "Jenis", "Plant", "Kebutuhan 1 tahun", "Total"], num: [4, 7, 8], minWidth: 900, rows: (r) => r.items.map((i, k) => [k + 1, i.kat, i.nama, i.satuan, rupiah(i.harga), i.jenis, i.plant, num(i.jml), rupiah(i.harga * i.jml)]), foot: (r) => ["", "", "", "", "", "", "", "Total", rupiah(bt(r))] },
        ],
        actions: (r) => (r.status === "draft" || r.status === "revision") ? [{ key: "ajukan", label: r.status === "draft" ? "Ajukan" : "Ajukan ulang", title: `Ajukan ${r.no}?`, desc: "Form dikirim ke reviewer Finance dan tidak bisa diubah selama direview.", note: "optional", noteLabel: "Catatan untuk reviewer", confirm: "Ya, ajukan", run: (x) => { x.status = "submitted"; x.note = ""; return { title: x.no + " diajukan", desc: "Menunggu review Finance." }; } }] : [],
    },
    create: {
        button: "Buat form budgeting", title: "Buat form budgeting tahunan", submit: "Simpan sebagai draft",
        fields: [{ k: "tahun", label: "Tahun anggaran", type: "select", options: ["2027", "2028"], req: true }, { k: "plant", label: "Plant", type: "select", options: ["Surabaya", "Pasuruan"], req: true }, { k: "kat", label: "Kategori item", type: "select", options: ["Operasional kantor", "Perawatan", "Aset"], req: true }, { k: "nama", label: "Nama item", req: true, ph: "Nama item yang dianggarkan" }, { k: "satuan", label: "Satuan", req: true, ph: "unit" }, { k: "harga", label: "Harga satuan (Rp)", type: "number", req: true }, { k: "jenis", label: "CAPEX atau NON CAPEX", type: "select", options: ["CAPEX", "NON CAPEX"], req: true }, { k: "jml", label: "Kebutuhan dalam satu tahun", type: "number", req: true }],
        make: (v) => ({ id: "b" + (budRows.length + 1), no: nextNo(budRows, "BUD-" + v.tahun + "-"), tahun: Number(v.tahun), plant: v.plant, status: "draft", note: "", at: new Date(), items: [bg(v.kat, v.nama.trim(), v.satuan, Number(v.harga), v.jenis, v.plant, Number(v.jml))] }),
        toast: (r) => ({ title: r.no + " disimpan sebagai draft", desc: "Item lain bisa ditambahkan sebelum diajukan." }),
    },
};
