/*
 * Produksi SBY dan PSN: Production Approvals (Production/ProductionApprovals.vue di aplikasi asli). Supervisor menyetujui, menolak,
 * atau meminta revisi checksheet yang disubmit operator. Barisnya diambil dari riwayat di produksi-check.js, jadi checksheet yang
 * disubmit lewat halaman isian langsung muncul di sini. Rincian parameter di dialog adalah data contoh.
 */
import { markRaw } from "vue";
import { Check, X } from "lucide-vue-next";
import ProdSummary from "@/pages/ProdSummary.vue";
import { CLEAN_ITEMS, PARAMS, STATUS, history } from "../produksi-check.js";
import { dayOf, dt, eq, opt } from "./util.js";

const LN = (loc) => (loc === "SBY" ? "Produksi SBY" : "Produksi PSN");
const WHO = "Supervisor contoh";
const isMonthly = (c) => /bulanan/i.test(c.form);
// laporan yang melewati batas waktu approval (lebih dari dua hari sejak tanggal laporan) tidak bisa diapprove lagi, aslinya hanya dibuka kunci oleh Admin IT
const expired = (c) => c.status === "submitted" && (Date.now() - c.tgl.getTime()) / 864e5 > 2;

const cols = {
    pending: [{ label: "Tanggal", nowrap: true, cell: (c) => dayOf(c.tgl), sub: (c) => [c.tgl.toLocaleDateString("id-ID", { weekday: "long" }), expired(c) && "Expired Laporan"] }, { label: "Shift", cell: (c) => c.shift }, { label: "Diinput Oleh", cell: (c) => c.by, sub: () => "Staff" }, { label: "Form Type", cell: (c) => c.form, link: true, bold: true }, { label: "Submitted", nowrap: true, cell: (c) => (c.sub ? dayOf(c.sub) : "-"), sub: (c) => (c.sub ? c.sub.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }) : "") }],
    rev: [{ label: "Tanggal", nowrap: true, cell: (c) => dayOf(c.tgl) }, { label: "Operator", cell: (c) => c.by }, { label: "Form", cell: (c) => c.form, link: true, bold: true }, { label: "Catatan Revisi", cell: (c) => c.note }, { label: "Diminta Oleh", cell: (c) => c.minta }],
    oprev: [{ label: "Tanggal", nowrap: true, cell: (c) => dayOf(c.tgl) }, { label: "Shift", cell: (c) => c.shift }, { label: "Operator", cell: (c) => c.by }, { label: "Form", cell: (c) => c.form, link: true, bold: true }, { label: "Catatan Revisi", cell: (c) => c.note || "-" }, { label: "Submitted", nowrap: true, cell: (c) => (c.sub ? dayOf(c.sub) : "-"), sub: (c) => (c.sub ? c.sub.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }) : "") }],
    hist: [{ label: "Tanggal", nowrap: true, cell: (c) => dayOf(c.tgl) }, { label: "Operator", cell: (c) => c.by }, { label: "Form", cell: (c) => c.form, link: true, bold: true }, { label: "Status", badge: (c) => STATUS[c.status] }, { label: "Diproses Oleh", cell: (c) => c.diproses || "-" }, { label: "Tanggal Proses", nowrap: true, cell: (c) => (c.at ? dayOf(c.at) : "-") }],
};

// Satu tabel rincian per bentuk isian, sama dengan bentuk di halaman isian checksheet.
const rincian = (kind, title, head, rows, minWidth = 520) => ({ kind: "table", title, head, minWidth, rows, show: (c) => (c.kind || "data") === kind });
const detailTables = [
    rincian("material", "Data material", ["Kode", "Bahan", "Kode batch internal", "Expired date"], () => [["K-01", "Bahan contoh 1", "IB-001", "31 Mei 2027"], ["K-02", "Bahan contoh 2", "IB-002", "30 Jun 2027"]]),
    rincian("proses", "Parameter proses", ["Parameter", "Hasil", "Keterangan"], () => PARAMS.map((p, i) => [p, ["178", "12", "45", "Baik", "11,5"][i], "-"]), 480),
    rincian("cleaning", "Checklist cleaning", ["Butir", "Hasil"], () => CLEAN_ITEMS.harian.map((t) => [t, "Sesuai"]), 480),
    rincian("data", "Data per jam", ["Jam", "Jumlah (kg)", "Keterangan"], () => [["08:00", "120", "-"], ["09:00", "118", "-"], ["10:00", "122", "-"]], 480),
];

export const prodApproval = (loc) => ({
    crumb: LN(loc) + " / Production Approvals", title: "Production Approvals", description: "Setujui, tolak, atau minta revisi checksheet produksi yang disubmit operator.", unit: "checksheet", rowLabel: (c) => c.form + " " + dayOf(c.tgl),
    rows: history[loc], minWidth: 940,
    stats: (r) => [{ label: "Pending Approval", value: r.filter((c) => c.status === "submitted").length, tone: "wait" }, { label: "Approved (Bulan Ini)", value: r.filter((c) => c.status === "approved").length, tone: "ok" }, { label: "Rejected (Bulan Ini)", value: r.filter((c) => c.status === "rejected").length, tone: "bad" }, { label: "Revisi (Bulan Ini)", value: r.filter((c) => c.status === "revision").length }],
    tabs: [{ value: "p", label: "Pending Approval", match: (c) => c.status === "submitted", cols: cols.pending }, { value: "r", label: "Revisi Report", match: (c) => c.status === "revision", cols: cols.rev }, { value: "o", label: "Revisi Operator", match: (c) => c.status === "oprev", cols: cols.oprev }, { value: "a", label: "Approve", match: (c) => c.status === "approved", cols: cols.hist }, { value: "h", label: "Riwayat Laporan", match: (c) => ["approved", "rejected"].includes(c.status), cols: cols.hist }, { value: "s", label: "Summary Report", view: markRaw(ProdSummary) }], tabsLabel: "Status checksheet",
    search: { label: "Cari nama, tanggal", placeholder: "Cari nama, tanggal...", text: (c) => c.form + " " + c.by + " " + dayOf(c.tgl) },
    filters: [{ key: "form", label: "Form Type", empty: "Semua", chips: true, options: opt([...new Set(history[loc].map((c) => c.form))].sort()), test: eq("form") }],
    cols: cols.pending, rowPrimary: (c) => c.status === "submitted" || c.status === "oprev", rowVerb: (c) => ((c.status === "submitted" && !expired(c)) || c.status === "oprev" ? "Tinjau" : "Lihat"),
    // form bulanan diapprove atau direject per bulan langsung dari baris, sama dengan tombol Approve Bulan dan Reject Bulan di aplikasi asli
    rowActions: (c) => (c.status !== "submitted" || expired(c) || !isMonthly(c) ? [] : [
        { key: "aprbln", label: "Approve Bulan", icon: Check, title: "Approve bulan ini?", desc: c.form + ", " + dayOf(c.tgl) + ". Seluruh isian bulan ini dinyatakan disetujui.", note: "none", confirm: "Ya, approve bulan", run: (x) => { x.status = "approved"; x.appr = new Date(); x.diproses = WHO; x.at = new Date(); return { title: "Bulan disetujui", desc: x.form + " disetujui." }; } },
        { key: "rjkbln", label: "Reject Bulan", icon: X, variant: "destructive", title: "Reject bulan ini?", desc: c.form + ", " + dayOf(c.tgl) + ". Operator perlu tahu alasannya.", note: "required", noteLabel: "Alasan reject", placeholder: "Tulis alasan reject...", confirm: "Reject bulan", kind: "bad", run: (x, n) => { x.status = "rejected"; x.note = n; x.diproses = WHO; x.at = new Date(); return { title: "Bulan ditolak", desc: x.form + " ditolak." }; } },
    ]),
    // aturan batas waktu approval, teksnya sama dengan Production/ProductionSummaryService::getApprovalRules di aplikasi asli
    rules: { tab: "p", title: "Informasi Batas Waktu Approval", items: [
        { k: "Shift 1", v: "Senin - Jumat: Maksimal keesokan harinya pukul 17:00 WIB. Sabtu & Minggu: Maksimal Senin pukul 17:00 WIB." },
        { k: "Shift 2 & 3", v: "Senin - Jumat: Maksimal keesokan harinya pukul 15:00 WIB. Sabtu: Maksimal Selasa pukul 15:00 WIB. Minggu: Maksimal Senin pukul 15:00 WIB." },
        { k: "Laporan Harian / Tanpa Shift", v: "Maksimal keesokan harinya pukul 15:00 WIB (Jam 3 Sore)." },
        { k: "Pengecualian Libur", v: "Jika batas waktu approval jatuh pada hari Libur Nasional atau hari Minggu, maka batas waktu otomatis diperpanjang ke hari kerja berikutnya pada jam yang sama." },
    ] },
    // Approve massal: form bulanan tidak bisa, aslinya harus diapprove per bulan dari dalam form
    bulk: { tab: "p", noun: "checksheet", can: (c) => c.status === "submitted" && !isMonthly(c) && !expired(c), action: { key: "bulkok", label: "Approve", title: "Bulk Approve", desc: "Checksheet yang dipilih dinyatakan disetujui.", confirm: "Ya, Approve Semua", run: (list) => { list.forEach((x) => { x.status = "approved"; x.appr = new Date(); x.diproses = WHO; x.at = new Date(); }); return { title: "Checksheet disetujui", desc: list.length + " checksheet disetujui sekaligus." }; } } },
    detail: {
        page: true,
        title: (c) => c.form, meta: (c) => `${dayOf(c.tgl)} / Shift ${c.shift} / ${c.by}`, badges: (c) => [STATUS[c.status]],
        sections: [{ kind: "dl", items: (c) => [["Form", c.form], ["Diinput oleh", c.by], ["Tanggal", dayOf(c.tgl)], ["Shift", c.shift], ["Submitted", c.sub ? dt(c.sub) : "-"]] }, ...detailTables, { kind: "note", tone: "wait", text: (c) => c.note, show: (c) => !!c.note }, { kind: "note", tone: "bad", text: () => "Laporan ini melewati batas waktu approval (Expired Laporan). Laporan yang sudah kedaluwarsa tidak bisa diapprove dari sini, kuncinya hanya dibuka oleh Admin IT.", show: (c) => expired(c) }],
        actions: (c) => !["submitted", "oprev"].includes(c.status) || expired(c) ? [] : [c.status === "submitted" && { key: "rev", label: "Request revisi", variant: "outline", title: "Minta revisi checksheet?", desc: "Checksheet kembali ke operator.", note: "required", noteLabel: "Catatan revisi", confirm: "Minta revisi", kind: "wait", run: (x, n) => { x.status = "revision"; x.note = n; x.minta = WHO; x.mintaAt = new Date(); return { title: "Revisi diminta", desc: n }; } }, { key: "rej", label: "Reject", variant: "destructive", title: "Reject checksheet?", desc: "Checksheet ditolak.", note: "required", noteLabel: "Alasan reject", confirm: "Reject", kind: "bad", run: (x, n) => { x.status = "rejected"; x.note = n; x.diproses = WHO; x.at = new Date(); return { title: "Checksheet ditolak", desc: n }; } }, { key: "ok", label: "Approve", title: "Approve checksheet?", desc: "Checksheet dinyatakan disetujui.", note: "optional", confirm: "Approve", run: (x) => { x.status = "approved"; x.appr = new Date(); x.diproses = WHO; x.at = new Date(); return { title: "Checksheet disetujui", desc: x.form }; } }],
    },
});
