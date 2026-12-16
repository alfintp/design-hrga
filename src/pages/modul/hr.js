/*
 * Grup Human Resource, halaman tambahan (2026-12-07). Bentuk halaman mengikuti halaman asli di aplikasi HRGA: approval dokumen
 * ketenagakerjaan (Leader, SPV QC, SPV, Top Management, HRGA) yang berbagi satu alur, rekap pengunduran diri dan tanda tangan BAT,
 * master komponen dan laporan KPI, LMS (pengguna, kelola materi, semester), nomor dokumen HRGA, Digital Recording Asset, target
 * laporan OB dan MTC, serta manajemen user. Server Analytics ada di halaman tersendiri. Semua data contoh di memori halaman.
 */
import { Download } from "lucide-vue-next";
import { DOC_TYPES } from "../dokumen.js";
import { GRADES, gradeOf } from "../kpi.js";
import { R, ago, dayOf, dt, eq, nextNo, num, opt, pad, rupiah, steps, ymd } from "./util.js";

const TIPE = DOC_TYPES.filter((t) => !t.modul).map((t) => t.label);
const TOAST = (title, desc = "") => ({ title, desc });

/* ===== Approval dokumen ketenagakerjaan (satu alur, lima halaman) ===== */
const SL = { leader: "Leader", spvqc: "SPV QC", spv: "SPV", top: "Top Management", hrga: "HRGA" };
const ed = (i, tipe, pemohon, divisi, path, idx, status = "proses", o = {}) => ({ id: "ed" + i, no: "EMP-2026-" + pad(i), tipe, pemohon, divisi, path, idx, status, at: ago(i % 12), by: o.by || "", note: o.note || "" });
const docs = R([
    ed(15, TIPE[0], "Pemohon contoh A", "Produksi", ["leader", "hrga"], 0), ed(14, TIPE[2], "Pemohon contoh B", "QAQC", ["spvqc", "hrga"], 0), ed(13, TIPE[1], "Pemohon contoh C", "Marketing", ["spv", "hrga"], 0), ed(12, TIPE[3], "Pemohon contoh D", "Warehouse", ["leader", "hrga"], 0),
    ed(11, TIPE[4], "Pemohon contoh E", "QAQC", ["spvqc", "hrga"], 0), ed(10, TIPE[0], "Pemohon contoh F", "Purchasing", ["spv", "hrga"], 0), ed(9, TIPE[5], "Pemohon contoh G", "Produksi", ["leader", "top", "hrga"], 1), ed(8, TIPE[1], "Pemohon contoh H", "Sales", ["leader", "top", "hrga"], 1),
    ed(7, TIPE[0], "Pemohon contoh I", "HRGA", ["leader", "hrga"], 1), ed(6, TIPE[2], "Pemohon contoh J", "Produksi", ["leader", "hrga"], 1), ed(5, TIPE[6], "Pemohon contoh K", "IT", ["spv", "hrga"], 1), ed(4, TIPE[0], "Pemohon contoh L", "Finance", ["leader", "hrga"], 2, "selesai"),
    ed(3, TIPE[2], "Pemohon contoh B", "QAQC", ["spvqc", "hrga"], 0, "ditolak", { by: "spvqc", note: "Jam lembur tidak sesuai jadwal produksi." }), ed(2, TIPE[1], "Pemohon contoh C", "Marketing", ["leader", "top", "hrga"], 3, "selesai"), ed(1, TIPE[3], "Pemohon contoh D", "Warehouse", ["leader", "hrga"], 1, "ditolak", { by: "hrga", note: "Lampirkan surat keterangan dokter." }),
]);
const mine = (stage) => (d) => d.path.indexOf(stage) >= 0 && (d.idx > d.path.indexOf(stage) || (d.idx === d.path.indexOf(stage) && d.status !== "proses"));
const wait = (stage) => (d) => d.status === "proses" && d.path[d.idx] === stage;
const DS = (d) => (d.status === "selesai" ? { label: "Disetujui", tone: "ok" } : d.status === "ditolak" ? { label: "Ditolak oleh " + SL[d.by], tone: "bad" } : { label: "Menunggu " + SL[d.path[d.idx]], tone: "wait" });
export const docApproval = (stage) => ({
    crumb: "Human Resource / Approval " + SL[stage], title: "Approval Dokumen Ketenagakerjaan: " + SL[stage], description: "Tinjau dokumen yang diajukan karyawan dan putuskan. Alur yang sama dipakai semua tahap, jadi dokumen yang Anda setujui langsung muncul di tahap berikutnya.", unit: "dokumen", rowLabel: (d) => d.no,
    rows: docs,
    headActions: stage === "hrga" ? [{ label: "Export Excel", icon: Download, run: () => TOAST("Export disimulasikan", "Tidak ada berkas yang dibuat.") }] : [],
    stats: (r) => [{ label: "Menunggu Anda", value: r.filter(wait(stage)).length, unit: "dokumen", tone: "wait" }, { label: "Sudah diproses", value: r.filter(mine(stage)).length, unit: "dokumen", tone: "ok" }, { label: "Semua dokumen", value: r.filter((d) => d.path.includes(stage)).length }],
    tabs: [{ value: "w", label: "Menunggu", match: wait(stage) }, { value: "p", label: "Sudah diproses", match: mine(stage) }], tabsLabel: "Status dokumen",
    search: { label: "Cari pemohon atau nomor dokumen", placeholder: "Contoh: EMP-2026-0015", text: (d) => d.no + " " + d.pemohon + " " + d.tipe },
    filters: [{ key: "tipe", label: "Jenis dokumen", empty: "Semua jenis", options: opt(TIPE), test: eq("tipe") }, { key: "div", label: "Divisi", empty: "Semua divisi", options: opt([...new Set(docs.map((d) => d.divisi))].sort()), test: eq("divisi") }],
    cols: [{ label: "No. Dokumen", cell: (d) => d.no, link: true, nowrap: true, sub: (d) => d.tipe }, { label: "Pemohon", cell: (d) => d.pemohon }, { label: "Divisi", cell: (d) => d.divisi }, { label: "Diajukan", cell: (d) => dayOf(d.at), nowrap: true }, { label: "Status", badge: DS }],
    rowPrimary: wait(stage) , rowVerb: (d) => (wait(stage)(d) ? "Tinjau" : "Lihat"),
    detail: {
        title: (d) => d.tipe, meta: (d) => `${d.no} / ${d.pemohon} (${d.divisi}) / diajukan ${dayOf(d.at)}`, badges: (d) => [DS(d)],
        sections: [
            { kind: "dl", title: "Informasi pemohon", items: (d) => [["Pemohon", d.pemohon], ["Divisi", d.divisi], ["Jenis dokumen", d.tipe], ["Tanggal pengajuan", dayOf(d.at)]] },
            { kind: "text", title: "Isi dokumen", text: (d) => `Pengajuan ${d.tipe.toLowerCase()} atas nama ${d.pemohon}. Rincian tanggal, alasan, dan pelimpahan tugas dapat dilihat pada formulir lengkap di aplikasi (data contoh).` },
            { kind: "steps", title: "Alur approval", steps: (d) => steps(["Pemohon", ...d.path.map((s) => "Approval " + SL[s])], d.status === "selesai" ? 99 : d.idx + 1, [], d.status === "ditolak") },
            { kind: "note", tone: "wait", text: (d) => `Ditolak oleh ${SL[d.by]}: ${d.note}`, show: (d) => d.status === "ditolak" },
        ],
        actions: (d) => !wait(stage)(d) ? [] : [
            { key: "tolak", label: "Tolak", variant: "destructive", title: `Tolak ${d.no}?`, desc: "Pemohon perlu tahu alasannya.", note: "required", noteLabel: "Alasan penolakan", placeholder: "Jelaskan alasan penolakan", confirm: "Tolak dokumen", kind: "bad", run: (x, n) => { x.status = "ditolak"; x.by = stage; x.note = n; return TOAST(x.no + " ditolak", n); } },
            { key: "setuju", label: "Setujui", title: `Setujui ${d.no}?`, desc: d.idx + 1 < d.path.length ? "Dokumen diteruskan ke " + SL[d.path[d.idx + 1]] + "." : "Dokumen dinyatakan disetujui penuh.", note: "none", confirm: "Ya, setujui", run: (x) => { x.idx += 1; if (x.idx >= x.path.length) x.status = "selesai"; return TOAST(x.no + " disetujui", x.status === "selesai" ? "Disetujui penuh." : "Diteruskan ke " + SL[x.path[x.idx]] + "."); } },
        ],
    },
});

/* ===== Pengunduran diri: rekap dan BAT ===== */
/* Status dan tahap mengikuti Resignation/Show.vue dan model ResignationCase di aplikasi asli. */
const RST = { intent: ["Menunggu Persetujuan Atasan", "wait"], leader: ["Menunggu TTD Atasan Langsung", "wait"], monitoring: ["Menunggu Approval Monitoring", "wait"], hrd: ["Menunggu TTD HRD", "info"], done: ["Selesai", "ok"], rejected: ["Ditolak", "bad"] };
const RS = (c) => ({ label: RST[c.st][0], tone: RST[c.st][1] });
const RK = Object.values(RST).map((v) => v[0]);
const RSTEP = ["Persetujuan pengajuan oleh atasan", "TTD Atasan Langsung", "Approval Monitoring", "TTD HRD"];
const RORD = { intent: 0, leader: 1, monitoring: 2, hrd: 3, done: 4 };
const RWHO = (c) => [[c.atasan, "Atasan langsung"], [c.atasan, "Atasan langsung"], ["Monitoring contoh A", "Manager HRGA"], ["HRD contoh A", "HRD"]];
const rc = (i, nama, divisi, jabatan, st, bat, o = {}) => ({
    id: "rs" + i, nama, nik: "LSI-" + pad(2000 + i), divisi, jabatan, st, bat, atasan: "Atasan contoh " + "ABCDEF"[i % 6], hrdNama: "HRD contoh A", at: ago(i * 3), keluar: new Date(2027, 0, 5 + i), alasan: o.alasan || "Melanjutkan pendidikan",
    tolak: o.tolak || "", tolakDi: o.tolakDi ?? 0, no: "RSG-2026-" + pad(i, 3), diminta: ago(i * 2),
    serah: [["Laptop dan charger", "Aset IT"], ["Kartu akses gedung", "Akses"], ["Seragam dan ID card", "Perlengkapan"], ["Dokumen kerja dan arsip", "Dokumen"]].map(([jenis]) => ({ jenis, kepada: "Anda", signed: bat })),
});
const resRows = R([rc(1, "Karyawan contoh A", "Produksi", "Operator produksi", "done", false), rc(2, "Karyawan contoh B", "QAQC", "Staff QC", "done", false, { alasan: "Pindah domisili" }), rc(3, "Karyawan contoh C", "Marketing", "Staff marketing", "hrd", false), rc(4, "Karyawan contoh D", "Warehouse", "Admin gudang", "monitoring", false), rc(5, "Karyawan contoh E", "Finance", "Staff finance", "done", true), rc(6, "Karyawan contoh F", "IT", "Staff IT", "rejected", false, { alasan: "Tawaran pekerjaan lain", tolak: "Belum ada pengganti untuk posisi ini, mohon ajukan ulang bulan depan.", tolakDi: 0 }), rc(7, "Karyawan contoh G", "Sales", "Staff sales", "intent", false), rc(8, "Karyawan contoh H", "Produksi", "Leader produksi", "leader", false)]);
const resSteps = (c) => {
    const cur = c.st === "rejected" ? c.tolakDi : RORD[c.st];
    return RSTEP.map((label, i) => ({ label, state: c.st === "rejected" && i === cur ? "bad" : i < cur ? "done" : i === cur ? "current" : "todo", sub: (i < cur ? "Diproses oleh " : "Approver: ") + RWHO(c)[i][0] + " - " + RWHO(c)[i][1] }));
};
const resDocs = (c) => {
    const sig = (...r) => r.filter(Boolean).join(", ") || "belum ada";
    const o = RORD[c.st] ?? 0;
    const ttd = (kind) => sig(c.st !== "intent" && "Karyawan", o >= 2 && "Atasan", o >= 4 && "HRD");
    return [["NDA", "nda"], ["Surat Pernyataan", "sp"], ["Exit Interview", "ei"], ["BAT (Berita Acara Terima)", "bat"]].map(([label, k]) => ({ head: label, body: `Nomor ${c.no}-${k.toUpperCase()}. Tanda tangan: ${ttd(k)}.`, badge: o >= 4 ? { label: "Lengkap", tone: "ok" } : { label: "Menunggu tanda tangan", tone: "wait" }, action: { label: "Unduh PDF", run: () => TOAST("Unduh PDF " + label + " disimulasikan", "Tidak ada berkas yang dibuat.") } }));
};
export const resign = {
    crumb: "Human Resource / Rekap Pengunduran Diri", title: "Rekap Pengunduran Diri", description: "Pantau semua pengajuan pengunduran diri beserta status persetujuan atasan dan HRD.", unit: "pengajuan", rowLabel: (c) => c.nama,
    rows: resRows,
    headActions: [{ label: "Export Excel", icon: Download, run: () => TOAST("Unduhan disimulasikan", "Tidak ada berkas yang dibuat.") }],
    stats: (r) => [{ label: "Total pengajuan", value: r.length }, { label: "Dalam proses", value: r.filter((c) => !["done", "rejected"].includes(c.st)).length, tone: "wait" }, { label: "Selesai", value: r.filter((c) => c.st === "done").length, tone: "ok" }, { label: "Ditolak", value: r.filter((c) => c.st === "rejected").length, tone: "bad" }],
    search: { label: "Cari nama, NIK, atau divisi", placeholder: "Contoh: Karyawan contoh A", text: (c) => [c.nama, c.nik, c.divisi].join(" ") },
    filters: [{ key: "st", label: "Status", empty: "Semua status", options: opt(RK), test: (c, v) => RS(c).label === v }],
    cols: [{ label: "Nama", cell: (c) => c.nama, link: true, sub: (c) => `${c.nik} · ${c.jabatan}` }, { label: "Divisi", cell: (c) => c.divisi }, { label: "Status", badge: RS }, { label: "Atasan", cell: (c) => c.atasan }, { label: "HRD", cell: (c) => c.hrdNama }, { label: "Diajukan", cell: (c) => dt(c.at), nowrap: true }],
    detail: {
        page: true,
        title: (c) => "Pengunduran Diri #" + c.id.slice(2), meta: (c) => `${c.nama} / ${c.divisi}`, badges: (c) => [RS(c)],
        sections: [
            { kind: "dl", title: "Data Pengajuan", items: (c) => [["Nama", c.nama], ["Divisi", c.divisi], ["Jabatan", c.jabatan], ["Tanggal", dayOf(c.at)], ["Alasan", c.alasan]] },
            { kind: "note", tone: "bad", show: (c) => c.st === "rejected", text: (c) => `Ditolak (${RSTEP[c.tolakDi]}): ${c.tolak}` },
            { kind: "steps", title: "Status", steps: resSteps },
            { kind: "text", text: (c) => "Diajukan " + dt(c.at) },
            { kind: "list", title: "Dokumen", show: (c) => c.st !== "intent", items: resDocs },
        ],
    },
};
const BATD = (c) => c.serah.filter((s) => !s.signed).length;
export const bat = {
    crumb: "Human Resource / Tanda Tangan Serah Terima (BAT)", title: "Tanda Tangan Serah Terima (BAT)", description: "Periksa barang yang diserahterimakan karyawan yang akan keluar, lalu tanda tangani Berita Acara Terima.", unit: "kasus", rowLabel: (c) => c.nama,
    rows: resRows.filter((c) => c.st === "done"),
    tabs: [{ value: "w", label: "Perlu ditandatangani", match: (c) => BATD(c) > 0 }, { value: "d", label: "Sudah ditandatangani", match: (c) => BATD(c) === 0 }], tabsLabel: "Status BAT",
    search: { label: "Cari nama atau divisi", placeholder: "Contoh: Karyawan contoh A", text: (c) => c.nama + " " + c.divisi },
    cols: [{ label: "Nama", cell: (c) => c.nama, link: true, bold: true, sub: (c) => `${c.divisi} · ${c.jabatan}` }, { label: "Nomor dokumen", cell: (c) => c.no + "-BAT" }, { label: "Diminta", cell: (c) => dayOf(c.diminta), nowrap: true }, { label: "Baris untuk Anda", num: true, cell: (c) => c.serah.length + " baris" }, { label: "Status", badge: (c) => (BATD(c) ? { label: BATD(c) + " baris menunggu", tone: "wait" } : { label: "Selesai", tone: "ok" }) }],
    rowPrimary: (c) => BATD(c) > 0, rowVerb: (c) => (BATD(c) ? "Tanda tangani" : "Lihat"),
    detail: {
        page: true,
        title: (c) => "Serah terima " + c.nama, meta: (c) => `${c.divisi} · ${c.jabatan} · ${c.no}-BAT`, badges: (c) => [BATD(c) ? { label: BATD(c) + " baris menunggu", tone: "wait" } : { label: "Selesai", tone: "ok" }],
        sections: [
            { kind: "note", tone: "info", show: (c) => BATD(c) > 0, text: (c) => `Anda diminta menandatangani serah terima berikut. ${c.nama} melakukan serah terima pekerjaan atau dokumen di bawah ini kepada Anda. Mohon tandatangani tiap baris sebagai bukti penerimaan.` },
            { kind: "dl", title: "Berita Acara Terima", items: (c) => [["Nomor dokumen", c.no + "-BAT"], ["Karyawan", c.nama], ["Divisi", c.divisi], ["Jabatan", c.jabatan], ["Tanggal efektif", dayOf(c.keluar)]] },
            { kind: "table", title: "Baris serah terima", head: ["Baris", "Jenis", "Diserahkan kepada", "Tanda tangan"], minWidth: 520, selectable: true, rows: (c) => c.serah.map((s, k) => [k + 1, s.jenis, s.kepada, s.signed ? "Sudah ditandatangani" : "Belum"]) },
        ],
        actions: (c, picked) => BATD(c) ? [{ key: "ttd", label: "Simpan tanda tangan", needPick: true, title: "Simpan tanda tangan untuk " + picked.length + " baris?", desc: "Di aplikasi asli tiap baris ditandatangani di kotak tanda tangan. Di lab ini tanda tangan disimulasikan.", note: "none", confirm: "Simpan tanda tangan", closes: false, run: (x, n, q, pk) => { pk.forEach((i) => (x.serah[i].signed = true)); return TOAST(pk.length + " baris ditandatangani", x.serah.every((s) => s.signed) ? "Semua baris selesai." : ""); } }] : [],
    },
};

/* ===== KPI: master komponen dan laporan ===== */
const TIPE_KPI = { actual_per_target: "Makin Besar Makin Baik (Hasil/Target)", target_per_actual: "Makin Kecil Makin Baik (Target/Hasil)" };
export const PENILAI_KPI = { rekan: "Rekan", bawahan: "Bawahan" };
const DIV_KPI = ["Finance", "HRGA", "Marketing", "Produksi", "QAQC", "Warehouse"];
const mk = (i, nama, deskripsi, bobot, target, satuan, tipe, penilai, divisi, aktif = true) => ({ id: "m" + i, nama, deskripsi, bobot, target, satuan, tipe, penilai, divisi, aktif });
export const komp = R([
    mk(1, "Ketepatan penyelesaian tugas", "Persentase tugas selesai sebelum tenggat", 30, 95, "%", "actual_per_target", ["bawahan"], []), mk(2, "Kehadiran dan disiplin", "Kehadiran tepat waktu", 20, 100, "%", "actual_per_target", ["rekan", "bawahan"], []),
    mk(3, "Kualitas pekerjaan", "Pekerjaan tanpa revisi besar", 25, 90, "%", "actual_per_target", ["rekan"], []), mk(4, "OPEX", "Realisasi biaya terhadap anggaran", 15, 100, "%", "target_per_actual", ["bawahan"], ["Finance"]),
    mk(5, "Turnover", "Persentase karyawan keluar", 10, 3, "%", "target_per_actual", ["bawahan"], ["HRGA"]), mk(6, "5R", "Skor audit kerapian area kerja", 10, 90, "skor", "actual_per_target", ["rekan"], ["Produksi", "Warehouse"], false),
]);
const kpiVals = (v) => ({ nama: v.nama.trim(), deskripsi: v.deskripsi.trim(), bobot: Number(v.bobot), target: Number(v.target), satuan: v.satuan.trim(), tipe: v.tipe, penilai: [...v.penilai], divisi: v.batas && v.scope === "specific" ? [...v.divisi] : [], aktif: !!v.aktif });
const kpiForm = (v) => ({ v: { nama: v.nama, deskripsi: v.deskripsi, bobot: String(v.bobot), target: String(v.target), satuan: v.satuan, tipe: v.tipe, penilai: [...v.penilai], batas: v.divisi.length > 0, scope: v.divisi.length ? "specific" : "all", divisi: [...v.divisi], aktif: v.aktif } });
export const kpimasterBaru = {
    rows: komp, back: "kpimaster", backLabel: "Master Komponen KPI", title: "Tambah Komponen", description: "Atur nama, bobot, target, rumus, dan siapa yang menilai komponen ini.",
    infoTitle: "Form Komponen", submit: "Tambahkan",
    fields: [
        { k: "nama", label: "Nama Komponen", req: true, ph: "Contoh: 5R, OPEX" }, { k: "deskripsi", label: "Deskripsi", type: "textarea", ph: "Penjelasan singkat komponen..." },
        { k: "bobot", label: "Bobot (%)", type: "number", req: true }, { k: "target", label: "Target", type: "number", req: true },
        { k: "satuan", label: "Satuan Target", ph: "Contoh: %, kriteria, Rupiah" }, { k: "tipe", label: "Tipe Kalkulasi", type: "select", req: true, options: Object.entries(TIPE_KPI).map(([value, label]) => ({ value, label })), def: "actual_per_target" },
        { k: "penilai", label: "Dinilai Oleh", type: "multi", req: true, desc: "Bisa dipilih lebih dari satu. Komponen muncul di tiap jenis penilaian yang dicentang.", options: [{ value: "rekan", label: "Rekan (Penilaian Rekan)" }, { value: "bawahan", label: "Bawahan (Penilaian Bawahan)" }] },
        { k: "batas", label: "Batasi Target Divisi", type: "check", desc: "Nonaktif = komponen berlaku untuk semua divisi. Aktifkan untuk membatasi ke divisi tertentu." },
        { k: "scope", label: "Berlaku untuk", type: "choice", def: "all", show: (v) => v.batas, options: [{ value: "all", label: "Semua Divisi" }, { value: "specific", label: "Divisi Tertentu" }] },
        { k: "divisi", label: "Divisi", type: "multi", req: true, show: (v) => v.batas && v.scope === "specific", options: DIV_KPI },
        { k: "aktif", label: "Aktif (Gunakan di Form KPI Karyawan)", type: "check", def: true },
    ],
    make: (v) => ({ id: "m" + (komp.length + 1 + Math.floor(Math.random() * 1e4)), ...kpiVals(v) }),
    toast: (r) => TOAST("Komponen KPI berhasil ditambahkan.", r.nama),
    edit: {
        title: () => "Edit Komponen", desc: "Ubah nama, bobot, target, rumus, dan siapa yang menilai komponen ini.",
        load: (r) => kpiForm(r),
        save: (r, v) => Object.assign(r, kpiVals(v)),
        toast: (r) => TOAST("Komponen KPI berhasil diperbarui.", r.nama),
    },
};
const BASEK = [["Ketepatan penyelesaian tugas", 30, 95], ["Kehadiran dan disiplin", 20, 100], ["Kualitas pekerjaan", 25, 90], ["Inisiatif dan perbaikan", 15, 4], ["Keluhan internal", 10, 2]];
const lk = (i, nama, divisi, periode, status, f) => { const comps = BASEK.map(([n, b, t], k) => ({ n, b, t, h: Math.round(t * Math.min(1.08, f + ((k * 3) % 5) / 100) * 10) / 10 })); const skor = comps.reduce((s, c) => s + Math.min(c.b, (c.b * c.h) / c.t), 0); return { id: "lk" + i, nama, divisi, periode, status, comps, skor }; };
export const lkRows = R([lk(1, "Karyawan contoh A", "HRGA", "November 2026", "approved", 1.0), lk(2, "Karyawan contoh B", "HRGA", "November 2026", "draft", 0.92), lk(3, "Karyawan contoh C", "Produksi", "November 2026", "approved", 0.95), lk(4, "Karyawan contoh D", "Produksi", "November 2026", "approved", 0.84), lk(5, "Karyawan contoh E", "QAQC", "November 2026", "approved", 1.04), lk(6, "Karyawan contoh F", "QAQC", "Oktober 2026", "approved", 0.88), lk(7, "Karyawan contoh G", "Finance", "Oktober 2026", "approved", 0.97), lk(8, "Karyawan contoh H", "Finance", "Oktober 2026", "draft", 0.7), lk(9, "Karyawan contoh I", "Warehouse", "Oktober 2026", "approved", 0.91), lk(10, "Karyawan contoh J", "Marketing", "Oktober 2026", "approved", 0.78)]);
export const kpilap = {
    crumb: "Human Resource / Laporan KPI", title: "Laporan KPI Karyawan", description: "Lihat hasil penilaian KPI semua karyawan per divisi dan periode.", unit: "KPI", rowLabel: (k) => k.nama + " " + k.periode,
    rows: lkRows,
    headActions: [{ label: "Unduh laporan", icon: Download, run: () => TOAST("Unduhan disimulasikan", "Tidak ada berkas yang dibuat.") }],
    stats: (r) => [{ label: "Penilaian tersubmit", value: r.filter((k) => k.status === "approved").length, tone: "ok" }, { label: "Masih draft", value: r.filter((k) => k.status === "draft").length, tone: "wait" }, { label: "Rata-rata skor", value: (r.reduce((s, k) => s + k.skor, 0) / r.length).toFixed(2) }, { label: "Grade A dan B", value: r.filter((k) => k.skor >= 80).length, caption: "Dari seluruh penilaian" }],
    search: { label: "Cari nama karyawan", placeholder: "Ketik nama karyawan", text: (k) => k.nama },
    filters: [{ key: "div", label: "Divisi", empty: "Semua divisi", options: opt([...new Set(lkRows.map((k) => k.divisi))].sort()), test: eq("divisi") }, { key: "per", label: "Periode", empty: "Semua periode", options: opt(["November 2026", "Oktober 2026"]), test: eq("periode") }, { key: "st", label: "Status", empty: "Semua status", options: [{ value: "draft", label: "Draft" }, { value: "approved", label: "Selesai" }], test: eq("status") }],
    cols: [{ label: "Karyawan", cell: (k) => k.nama, link: true, bold: true }, { label: "Divisi", cell: (k) => k.divisi }, { label: "Periode", cell: (k) => k.periode }, { label: "Skor", num: true, cell: (k) => k.skor.toFixed(2) }, { label: "Grade", badge: (k) => ({ label: gradeOf(k.skor).grade + " / " + gradeOf(k.skor).label, tone: gradeOf(k.skor).tone }) }, { label: "Status", badge: (k) => (k.status === "approved" ? { label: "Selesai", tone: "ok" } : { label: "Draft", tone: "info" }) }],
    detail: {
        page: true,
        title: (k) => k.nama, meta: (k) => `${k.divisi} / ${k.periode}`, badges: (k) => [{ label: "Grade " + gradeOf(k.skor).grade, tone: gradeOf(k.skor).tone }],
        sections: [{ kind: "table", title: "Detail penilaian", head: ["Komponen", "Bobot", "Target", "Hasil", "% Capai", "Skor"], num: [1, 2, 3, 4, 5], minWidth: 600, rows: (k) => k.comps.map((c) => [c.n, c.b + "%", c.t, c.h, Math.round((c.h / c.t) * 100) + "%", Math.min(c.b, (c.b * c.h) / c.t).toFixed(2)]), foot: (k) => ["Total", "100%", "", "", "", k.skor.toFixed(2)] }, { kind: "list", title: "Rentang grade", items: () => GRADES.map((g) => ({ head: g.grade + " (" + g.range + ")", body: g.label, badge: { label: g.grade, tone: g.tone } })) }],
        actions: (k) => k.status === "draft" ? [{ key: "fin", label: "Tandai selesai", title: "Tandai penilaian selesai?", desc: "Skor dikunci dan masuk laporan.", note: "none", confirm: "Tandai selesai", run: (x) => { x.status = "approved"; return TOAST("Penilaian " + x.nama + " selesai"); } }] : [],
    },
};

/* ===== LMS ===== */
export const crs = (i, nama, mat, selesai, test, nilai = null) => ({ id: "cr" + i, nama, desc: "Course " + i + " pada semester berjalan.", urutan: i, mat, selesai, test, nilai, soal: 10 + i * 2, peserta: 40 + i * 7 });
export const crsRows = R([crs(1, "Orientasi karyawan baru", 6, 6, "Lulus", 88), crs(2, "Keselamatan dan kesehatan kerja", 8, 5, "Belum"), crs(3, "Higiene dan sanitasi pangan", 7, 7, "Tidak lulus", 62), crs(4, "Budaya kerja perusahaan", 5, 0, "Belum"), crs(5, "Dasar pengendalian mutu", 9, 9, "Lulus", 91)]);
const CT = { Lulus: { label: "Lulus", tone: "ok" }, Belum: { label: "Belum mengerjakan", tone: "info" }, "Tidak lulus": { label: "Tidak lulus", tone: "bad" } };
/* LMS pengguna: daftar course lalu halaman course dengan tab Materi Pembelajaran dan Test / Ujian (Lms/Index.vue dan Lms/CourseDetail.vue). */
const KKM = 70;
const lmsLocked = (c) => { const i = crsRows.indexOf(c); return c.test !== "Lulus" && i > 0 && crsRows[i - 1].test !== "Lulus"; };
const lmsMateri = (c) => Array.from({ length: c.mat }, (_, k) => ({ head: `Materi ${k + 1}`, body: `Berkas materi-${k + 1}.pdf`, action: { label: "Unduh materi-" + (k + 1) + ".pdf", run: () => TOAST("Unduhan disimulasikan", "Tidak ada berkas yang dibuat.") } }));
const LHASIL = (c) => (lmsLocked(c) ? { label: "Terkunci", tone: "info" } : CT[c.test]);
export const lms = {
    crumb: "Human Resource / LMS", title: "Learning Management System", description: "Pelajari materi tiap course, lalu kerjakan test. Nilai di atas KKM dinyatakan lulus.", unit: "course", rowLabel: (c) => c.nama,
    rows: crsRows,
    stats: (r) => [{ label: "Semester aktif", value: "2026", caption: "KKM " + KKM }, { label: "Course selesai", value: r.filter((c) => c.test === "Lulus").length, unit: "dari " + r.length, tone: "ok" }, { label: "Status akhir", value: r.every((c) => c.test === "Lulus") ? "Lulus" : "Belum lulus", tone: r.every((c) => c.test === "Lulus") ? "ok" : "wait" }],
    search: { label: "Cari course", placeholder: "Contoh: keselamatan", text: (c) => c.nama },
    filters: [{ key: "st", label: "Hasil test", empty: "Semua hasil", options: [...Object.entries(CT).map(([value, v]) => ({ value, label: v.label })), { value: "kunci", label: "Terkunci" }], test: (c, v) => (v === "kunci" ? lmsLocked(c) : c.test === v) }],
    cols: [{ label: "Course", cell: (c) => c.nama, link: true, bold: true, sub: (c) => lmsLocked(c) ? "Selesaikan course sebelumnya terlebih dahulu." : c.desc }, { label: "Materi", num: true, cell: (c) => c.mat + " Materi" }, { label: "Soal", num: true, cell: (c) => c.soal + " Soal" }, { label: "Nilai test", num: true, cell: (c) => (c.nilai === null ? "-" : c.nilai) }, { label: "Hasil", badge: LHASIL }],
    rowVerb: (c) => (c.test === "Lulus" ? "Lihat Kembali" : "Mulai Belajar"), rowPrimary: (c) => c.test !== "Lulus" && !lmsLocked(c),
    detail: {
        page: true,
        title: (c) => c.nama, meta: (c) => c.desc + ` ${c.mat} materi, ${c.soal} soal.`, badges: (c) => [LHASIL(c)],
        tabs: [{ key: "materi", label: "Materi Pembelajaran" }, { key: "test", label: "Test / Ujian" }],
        sections: [
            { tab: "materi", kind: "note", tone: "wait", show: lmsLocked, text: () => "Course ini masih terkunci. Selesaikan course sebelumnya terlebih dahulu." },
            { tab: "materi", kind: "list", title: "Materi Pembelajaran", show: (c) => !lmsLocked(c), items: lmsMateri },
            { tab: "materi", kind: "note", tone: "ok", show: (c) => !lmsLocked(c) && c.selesai >= c.mat && c.mat > 0, text: () => "Sudah Dibaca. Anda bisa melanjutkan ke tab Test / Ujian." },
            { tab: "materi", kind: "note", tone: "info", show: (c) => !lmsLocked(c) && c.selesai < c.mat, text: () => "Sudah selesai membaca? Tandai materi ini sebagai sudah dibaca untuk melanjutkan ke test." },
            { tab: "test", kind: "note", tone: "ok", show: (c) => c.test === "Lulus", text: (c) => `Anda telah lulus. Nilai Anda: ${c.nilai}. Selamat, Anda dapat melanjutkan ke course berikutnya.` },
            { tab: "test", kind: "note", tone: "bad", show: (c) => c.test === "Tidak lulus", text: (c) => `Nilai: ${c.nilai} (KKM ${KKM}). Anda belum lulus, silakan ulangi test.` },
            { tab: "test", kind: "note", tone: "wait", show: (c) => c.test !== "Lulus" && !lmsLocked(c) && c.selesai < c.mat, text: () => "Baca materi terlebih dahulu. Anda harus membaca dan menandai materi sebagai sudah dibaca sebelum dapat mengikuti test." },
            { tab: "test", kind: "dl", title: "Informasi test", items: (c) => [["Jumlah soal", c.soal + " soal"], ["KKM semester", KKM], ["Pencatatan", "Setiap hasil test tercatat dengan nama Anda"]] },
        ],
        actions: (c) => [c.selesai < c.mat && !lmsLocked(c) && { key: "baca", label: "Tandai Sudah Dibaca", variant: "outline", title: "Tandai materi sudah dibaca?", desc: "Semua materi course ini dihitung sudah dibaca.", note: "none", confirm: "Tandai sudah dibaca", closes: false, run: (x) => { x.selesai = x.mat; return TOAST("Materi ditandai sudah dibaca", "Test sekarang bisa dikerjakan."); } }, c.selesai >= c.mat && c.test !== "Lulus" && !lmsLocked(c) && { key: "test", label: c.test === "Tidak lulus" ? "Ulangi Test" : "Mulai Test Sekarang", page: "lmstest/" + c.id }],
    },
};
/* Kelola Materi LMS: daftar course lalu halaman Materi, Soal, Hasil Test, dan Akses User per course (Admin/Lms/*.vue). Sub-halamannya ada di lmsadmin.js. */
export const lmsadmin = {
    crumb: "Human Resource / Kelola Materi LMS", title: "Kelola Materi LMS", description: "Kelola course pembelajaran, materi, soal test, hasil test, dan akses user.", unit: "course", rowLabel: (c) => c.nama,
    rows: crsRows, minWidth: 980,
    stats: (r) => [{ label: "Course", value: r.length }, { label: "Total materi", value: r.reduce((s, c) => s + c.mat, 0) }, { label: "Total soal", value: r.reduce((s, c) => s + c.soal, 0) }],
    search: { label: "Cari course", placeholder: "Contoh: orientasi", text: (c) => c.nama + " " + c.desc },
    cols: [{ label: "Urutan", num: true, cell: (c) => c.urutan }, { label: "Course", cell: (c) => c.nama, bold: true, sub: (c) => c.desc }, { label: "Materi", num: true, cell: (c) => c.mat + " materi" }],
    rowLinks: (c) => [{ label: "Kelola materi", page: "lmsmateri/" + c.id }, { label: "Kelola soal", page: "lmssoal/" + c.id }, { label: "Hasil test", page: "lmshasil/" + c.id }, { label: "Kelola akses", page: "lmsakses/" + c.id }],
    rowVerb: () => "Edit atau hapus",
    detail: {
        title: (c) => c.nama, meta: (c) => "Urutan " + c.urutan + " / " + c.mat + " materi", badges: () => [],
        sections: [{ kind: "dl", items: (c) => [["Nama course", c.nama], ["Deskripsi", c.desc], ["Urutan", c.urutan], ["Materi", c.mat], ["Soal test", c.soal]] }],
        actions: (c) => [
            { key: "edit", label: "Edit course", variant: "outline", edit: true },
            { key: "del", label: "Hapus course", variant: "destructive", title: "Hapus course " + c.nama + "?", desc: "Materi, soal, dan hasil terkait ikut terhapus.", note: "none", confirm: "Ya, hapus", kind: "wait", run: (x) => { crsRows.splice(crsRows.indexOf(x), 1); return TOAST("Course " + x.nama + " dihapus"); } },
        ],
    },
    edit: {
        title: "Edit course", desc: (c) => c.nama, submit: "Simpan perubahan",
        load: (c) => ({ nama: c.nama, desc: c.desc, urutan: String(c.urutan) }),
        save: (c, v) => Object.assign(c, { nama: v.nama.trim(), desc: v.desc.trim(), urutan: Number(v.urutan) }),
        toast: (c) => TOAST("Perubahan course " + c.nama + " disimpan"),
    },
    create: {
        button: "Tambah course", title: "Tambah course baru", submit: "Simpan course",
        fields: [{ k: "nama", label: "Nama course", req: true, ph: "Contoh: Orientasi karyawan baru" }, { k: "desc", label: "Deskripsi", type: "textarea", ph: "Ringkasan isi course" }, { k: "urutan", label: "Urutan tampil", type: "number", req: true, hint: "Course dengan angka lebih kecil tampil lebih dulu." }],
        make: (v) => { const c = crs(crsRows.length + 1, v.nama.trim(), 0, 0, "Belum"); c.id = "cr" + (Math.max(0, ...crsRows.map((x) => +x.id.slice(2))) + 1); c.desc = v.desc.trim() || "Tanpa deskripsi."; c.urutan = Number(v.urutan); c.soal = 0; c.peserta = 0; return c; },
        toast: (r) => TOAST("Course " + r.nama + " ditambahkan"),
    },
};
const sem = (i, nama, email, aktif, status, nilai) => ({ id: "sm" + i, nama, email, aktif, status, nilai, tahun: "2026" });
const semRows = R([sem(1, "Karyawan contoh A", "a@contoh.id", true, "Lulus", [88, 91, 85]), sem(2, "Karyawan contoh B", "b@contoh.id", true, "Belum mengerjakan", []), sem(3, "Karyawan contoh C", "c@contoh.id", true, "Tidak lulus", [62, 58, 65]), sem(4, "Karyawan contoh D", "d@contoh.id", false, "Belum mengerjakan", []), sem(5, "Karyawan contoh E", "e@contoh.id", true, "Lulus", [92, 89, 95]), sem(6, "Karyawan contoh F", "f@contoh.id", true, "Belum mengerjakan", [])]);
export const semester = {
    crumb: "Human Resource / Semester", title: "Semester LMS", description: "Atur user yang ikut semester LMS tahun berjalan dan lihat status akhir tiap user.", unit: "user", rowLabel: (u) => u.nama,
    rows: semRows,
    stats: (r) => [{ label: "Tahun semester", value: "2026", caption: "KKM 70" }, { label: "User aktif", value: r.filter((u) => u.aktif).length, tone: "ok", unit: "dari " + r.length }, { label: "Lulus", value: r.filter((u) => u.status === "Lulus").length, tone: "ok" }, { label: "Tidak lulus", value: r.filter((u) => u.status === "Tidak lulus").length, tone: "bad" }],
    search: { label: "Cari nama atau email", placeholder: "Cari nama, email, atau divisi", text: (u) => u.nama + " " + u.email },
    filters: [{ key: "ak", label: "Aktivasi", empty: "Semua", options: [{ value: "1", label: "Aktif" }, { value: "0", label: "Nonaktif" }], test: (u, v) => String(u.aktif ? 1 : 0) === v }],
    cols: [{ label: "User", cell: (u) => u.nama, link: true, sub: (u) => u.email }, { label: "Aktivasi", badge: (u) => (u.aktif ? { label: "Aktif", tone: "ok" } : { label: "Nonaktif", tone: "info" }) }, { label: "Status akhir", badge: (u) => ({ label: u.status, tone: u.status === "Lulus" ? "ok" : u.status === "Tidak lulus" ? "bad" : "info" }) }, { label: "3 nilai terbaru", cell: (u) => (u.nilai.length ? u.nilai.join(", ") : "-") }],
    rowVerb: () => "Atur",
    detail: {
        title: (u) => u.nama, meta: (u) => `${u.email} / semester ${u.tahun}`, badges: (u) => [u.aktif ? { label: "Aktif", tone: "ok" } : { label: "Nonaktif", tone: "info" }],
        sections: [{ kind: "table", title: "Riwayat nilai", head: ["Pengerjaan", "Nilai", "Hasil"], num: [1], minWidth: 380, rows: (u) => u.nilai.map((n, k) => ["Pengerjaan " + (k + 1), n, n >= 70 ? "Lulus" : "Belum lulus"]), show: (u) => u.nilai.length }, { kind: "text", text: () => "Belum ada pengerjaan test pada semester ini.", show: (u) => !u.nilai.length }],
        actions: (u) => [{ key: "tog", label: u.aktif ? "Nonaktifkan dari semester" : "Aktifkan di semester", variant: u.aktif ? "outline" : "default", title: (u.aktif ? "Nonaktifkan " : "Aktifkan ") + u.nama + "?", desc: "Pengaturan hanya berlaku pada semester " + u.tahun + ".", note: "none", confirm: "Ya", closes: false, run: (x) => { x.aktif = !x.aktif; return TOAST(x.nama + (x.aktif ? " diaktifkan" : " dinonaktifkan")); } }],
    },
};

/* ===== Nomor Dokumen HRGA ===== */
const FORM = ["Form cuti", "Form lembur", "Form perjalanan dinas", "Form ijin keluar kantor", "Form penilaian kinerja"];
const nd = (i, no, form, rev, hal, tertaut, aktif = true) => ({ id: "nd" + i, no, form, rev, hal, tertaut, aktif, at: ago(40 + i * 11) });
const ndRows = R([nd(1, "LSI/01/FORM/HRGA/015.1", FORM[0], 2, "1 dari 1", "Surat Keterangan Cuti"), nd(2, "LSI/01/FORM/HRGA/015.2", FORM[1], 1, "1 dari 1", "Surat Perintah Lembur"), nd(3, "LSI/01/FORM/HRGA/015.3", FORM[2], 3, "1 dari 2", "Surat Ijin Perjalanan Dinas"), nd(4, "LSI/01/FORM/HRGA/015.4", FORM[3], 0, "1 dari 1", "Form Ijin Keluar Kantor"), nd(5, "LSI/01/FORM/HRGA/015.5", FORM[4], 1, "1 dari 3", "Penilaian Kinerja Karyawan"), nd(6, "LSI/01/FORM/HRGA/015.0", FORM[0], 1, "1 dari 1", "Surat Keterangan Cuti", false)]);
export const nodochrga = {
    crumb: "Human Resource / Nomor Dokumen HRGA", title: "Manajemen Nomor Dokumen HRGA", description: "Kelola nomor dokumen formulir HRGA beserta revisi, jumlah halaman, dan formulir yang tertaut.", unit: "nomor dokumen", rowLabel: (n) => n.no,
    rows: ndRows, minWidth: 900,
    search: { label: "Cari nomor dokumen atau jenis form", placeholder: "Contoh: LSI/01/FORM/HRGA/015", text: (n) => n.no + " " + n.form },
    filters: [{ key: "f", label: "Form", empty: "Semua form", options: opt(FORM), test: eq("form") }, { key: "st", label: "Status", empty: "Semua status", options: [{ value: "1", label: "Aktif" }, { value: "0", label: "Tidak aktif" }], test: (n, v) => String(n.aktif ? 1 : 0) === v }],
    cols: [{ label: "No. Dokumen", cell: (n) => n.no, link: true, nowrap: true, bold: true }, { label: "Tgl Berlaku", cell: (n) => dayOf(n.at), nowrap: true }, { label: "Status Revisi", cell: (n) => "Revisi " + n.rev }, { label: "Halaman", cell: (n) => n.hal }, { label: "Tertaut pada", cell: (n) => n.tertaut }, { label: "Status", badge: (n) => (n.aktif ? { label: "Aktif", tone: "ok" } : { label: "Tidak aktif", tone: "info" }) }],
    rowVerb: () => "Kelola",
    detail: { title: (n) => n.no, meta: (n) => n.form, badges: (n) => [n.aktif ? { label: "Aktif", tone: "ok" } : { label: "Tidak aktif", tone: "info" }], sections: [{ kind: "dl", items: (n) => [["Nomor", n.no], ["Jenis form", n.form], ["Revisi", n.rev], ["Halaman", n.hal], ["Tertaut pada", n.tertaut], ["Tanggal berlaku", dayOf(n.at)]] }], actions: (n) => [{ key: "tog", label: n.aktif ? "Nonaktifkan" : "Aktifkan", variant: "outline", title: (n.aktif ? "Nonaktifkan " : "Aktifkan ") + n.no + "?", desc: n.aktif ? "Nomor tidak dipakai di form baru." : "Nomor dipakai di form baru.", note: "none", confirm: "Ya", closes: false, run: (x) => { x.aktif = !x.aktif; return TOAST(x.no + (x.aktif ? " diaktifkan" : " dinonaktifkan")); } }] },
    create: { button: "Tambah nomor dokumen", title: "Tambah nomor dokumen", submit: "Simpan", fields: [{ k: "form", label: "Jenis form", type: "select", options: FORM, req: true }, { k: "no", label: "Nomor dokumen", req: true, ph: "LSI/01/FORM/HRGA/015.9" }, { k: "rev", label: "Status revisi", type: "number", req: true, ph: "0" }, { k: "hal", label: "Halaman", req: true, ph: "1 dari 1" }], make: (v) => nd(ndRows.length + 1, v.no.trim(), v.form, Number(v.rev), v.hal.trim(), v.form), toast: (r) => TOAST("Nomor " + r.no + " ditambahkan") },
};

/* ===== Digital Recording Asset ===== */
const KOND = { Baik: { label: "Baik", tone: "ok" }, "Rusak ringan": { label: "Rusak ringan", tone: "wait" }, "Rusak berat": { label: "Rusak berat", tone: "bad" }, Hilang: { label: "Hilang", tone: "bad" } };
const as = (i, nama, kat, div, lokasi, qs, qf, kond, nilai) => ({ id: "as" + i, kode: `LSI/${div}/${kat}/1207/${pad(i, 3)}`, nama, kat, div, lokasi, qs, qf, kond, nilai, pic: "PIC contoh " + "ABC"[i % 3], scan: ago(i % 9), at: ago(120 + i * 20), hist: [{ at: ago(i % 9), qf, by: "PIC contoh " + "ABC"[i % 3], ket: "Scan rutin" }] });
const asRows = R([as(1, "Laptop kerja staf", "ELK", "HRGA", "Kantor pusat / Lantai 2", 5, 5, "Baik", 12400000), as(2, "AC split 1 PK", "ELK", "HRGA", "Kantor pusat / Ruang meeting", 4, 4, "Baik", 5200000), as(3, "Meja kerja kayu", "FRN", "HRGA", "Kantor pusat / Lantai 1", 20, 18, "Baik", 1450000), as(4, "Kursi kerja ergonomis", "FRN", "HRGA", "Kantor pusat / Lantai 1", 25, 25, "Rusak ringan", 980000), as(5, "Printer multifungsi", "ELK", "HRGA", "Kantor pusat / Lantai 2", 3, 3, "Baik", 4300000), as(6, "Mesin pel lantai", "KBR", "HRGA", "Gudang / Ruang alat", 2, 1, "Rusak berat", 6800000), as(7, "Proyektor", "ELK", "HRGA", "Kantor pusat / Ruang meeting", 2, 2, "Baik", 8200000), as(8, "Rak arsip besi", "FRN", "HRGA", "Kantor pusat / Ruang arsip", 8, 8, "Baik", 1850000), as(9, "Dispenser air", "ELK", "HRGA", "Plant A / Kantin", 3, 2, "Hilang", 1750000), as(10, "Genset 100 kVA", "ELK", "HRGA", "Plant A / Ruang genset", 1, 1, "Baik", 185000000)]);
export const asset = {
    crumb: "Human Resource / Digital Recording Asset", title: "Digital Recording Asset", description: "Catat aset perusahaan, lakukan scan dan hitung fisik, lalu pantau selisih dan kondisinya.", unit: "aset", rowLabel: (a) => a.nama,
    rows: asRows, minWidth: 1020,
    headActions: [{ label: "Unduh daftar aset", icon: Download, run: () => TOAST("Unduhan disimulasikan", "Tidak ada berkas yang dibuat.") }],
    stats: (r) => [{ label: "Total aset", value: r.reduce((s, a) => s + a.qs, 0), unit: "unit", caption: r.length + " jenis aset" }, { label: "Total nilai", value: rupiah(r.reduce((s, a) => s + a.qs * a.nilai, 0)) }, { label: "Selisih scan", value: r.reduce((s, a) => s + (a.qf - a.qs), 0), unit: "unit", tone: r.some((a) => a.qf !== a.qs) ? "bad" : "ok", caption: "Ditemukan dikurangi tercatat" }, { label: "Kondisi bermasalah", value: r.filter((a) => a.kond !== "Baik").length, unit: "jenis", tone: "wait" }],
    tabs: [{ value: "all", label: "Semua aset", match: () => true }, { value: "sel", label: "Ada selisih", match: (a) => a.qf !== a.qs }, { value: "bad", label: "Kondisi bermasalah", match: (a) => a.kond !== "Baik" }], tabsLabel: "Tampilan aset",
    search: { label: "Cari kode, nama, atau lokasi aset", placeholder: "Contoh: laptop", text: (a) => [a.kode, a.nama, a.lokasi].join(" ") },
    filters: [{ key: "kat", label: "Kategori", empty: "Semua kategori", options: opt([...new Set(asRows.map((a) => a.kat))]), test: eq("kat") }, { key: "kond", label: "Kondisi", empty: "Semua kondisi", options: opt(Object.keys(KOND)), test: eq("kond") }],
    cols: [{ label: "Kode Aset", cell: (a) => a.kode, link: true, nowrap: true }, { label: "Nama Aset", cell: (a) => a.nama, bold: true }, { label: "Lokasi", cell: (a) => a.lokasi }, { label: "Qty Set", num: true, cell: (a) => a.qs }, { label: "Qty Found", num: true, cell: (a) => a.qf }, { label: "Kondisi", badge: (a) => KOND[a.kond] }, { label: "Status", badge: (a) => (a.qf === a.qs ? { label: "Sesuai", tone: "ok" } : { label: "Selisih", tone: "bad" }) }, { label: "PIC", cell: (a) => a.pic }, { label: "Last Scan", nowrap: true, cell: (a) => dayOf(a.scan) }, { label: "Tgl Perolehan", nowrap: true, cell: (a) => dayOf(a.at) }, { label: "Nilai", num: true, nowrap: true, cell: (a) => rupiah(a.nilai) }],
    detail: {
        page: true,
        title: (a) => a.nama, meta: (a) => a.kode, badges: (a) => [KOND[a.kond], ...(a.qf !== a.qs ? [{ label: "Selisih " + (a.qf - a.qs), tone: "bad" }] : [])],
        sections: [{ kind: "dl", title: "Informasi", items: (a) => [["Kategori", a.kat], ["Lokasi", a.lokasi], ["Divisi", a.div], ["Pemegang", a.pic], ["Kondisi", KOND[a.kond].label], ["Jumlah", a.qs], ["Qty ditemukan saat scan", a.qf], ["Tanggal perolehan", dayOf(a.at)], ["Nilai perolehan", rupiah(a.nilai)], ["Verifikasi", a.qf === a.qs ? "Sudah verifikasi" : "Belum verifikasi"]] }, { kind: "dl", title: "Perangkat", show: (a) => a.kat === "ELK", items: () => [["Nomor seri", "-"], ["Merek", "-"], ["Model", "-"]] }, { kind: "table", title: "Riwayat scan", head: ["Tanggal", "Qty ditemukan", "Oleh", "Keterangan"], num: [1], minWidth: 480, rows: (a) => a.hist.map((h) => [dt(h.at), h.qf, h.by, h.ket]) }],
        actions: (a) => [{ key: "scan", label: "Scan dan hitung", title: "Scan dan hitung " + a.nama, desc: "Isi jumlah yang ditemukan secara fisik. Selisih terhadap qty set dicatat.", qty: { label: "Qty ditemukan" }, note: "optional", noteLabel: "Catatan", confirm: "Simpan hasil scan", closes: false, run: (x, n, q) => { x.qf = q; x.scan = new Date(); x.hist.unshift({ at: new Date(), qf: q, by: "Pemohon contoh A", ket: n || "Scan manual" }); return TOAST(x.nama + ": ditemukan " + q + " dari " + x.qs, q === x.qs ? "Sesuai catatan." : "Selisih " + (q - x.qs) + "."); } }],
    },
    create: { button: "Buat aset baru", title: "Buat aset baru", desc: "Kode aset dibuat otomatis: LSI/DIVISI/KATEGORI/TANGGAL/NO URUT.", submit: "Simpan aset", fields: [{ k: "nama", label: "Nama aset", req: true }, { k: "kat", label: "Kategori", type: "select", options: ["ELK", "FRN", "KBR"], req: true }, { k: "div", label: "Divisi", type: "select", options: ["HRGA", "Produksi", "QAQC", "Finance"], req: true }, { k: "lokasi", label: "Lokasi", req: true, ph: "Plant / ruang" }, { k: "qs", label: "Qty set", type: "number", req: true }, { k: "kond", label: "Kondisi aset", type: "select", options: Object.keys(KOND), req: true }, { k: "nilai", label: "Nilai satuan (Rp)", type: "number", req: true }, { k: "cat", label: "Catatan", type: "textarea" }], make: (v) => ({ ...as(asRows.length + 1, v.nama.trim(), v.kat, v.div, v.lokasi.trim(), Number(v.qs), Number(v.qs), v.kond, Number(v.nilai)), at: new Date() }), toast: (r) => TOAST("Aset " + r.nama + " dicatat", "Kode " + r.kode) },
};

/* ===== Target Laporan OB dan MTC ===== */
const ob = (i, nama, lok, target, hari, rata) => ({ id: "ob" + i, nama, lok, target, hari, rata });
const obRows = R([ob(1, "Petugas OB contoh A", "OB Surabaya", 12, 12, 11.4), ob(2, "Petugas OB contoh B", "OB Surabaya", 12, 9, 10.8), ob(3, "Petugas OB contoh C", "OB Surabaya", 12, 4, 9.2), ob(4, "Petugas OB contoh D", "OB Pasuruan", 10, 10, 9.7), ob(5, "Petugas OB contoh E", "OB Pasuruan", 10, 6, 8.5)]);
const mtcRows = R([ob(6, "Teknisi MTC contoh A", "MTC", 8, 8, 7.6), ob(7, "Teknisi MTC contoh B", "MTC", 8, 5, 7.1), ob(8, "Teknisi MTC contoh C", "MTC", 8, 8, 7.9)]);
export const obTarget = (kind) => ({
    crumb: "Human Resource / Target Laporan " + (kind === "OB" ? "OB" : "MTC"), title: "Target Laporan Harian " + (kind === "OB" ? "OB" : "MTC"), description: "Atur target laporan checklist per hari untuk tiap petugas dan pantau capaian hari ini.", unit: "petugas", rowLabel: (u) => u.nama,
    rows: kind === "OB" ? obRows : mtcRows,
    stats: (r) => [{ label: "Target per hari (total)", value: r.reduce((s, u) => s + u.target, 0), unit: "laporan" }, { label: "Terkirim hari ini", value: r.reduce((s, u) => s + u.hari, 0), unit: "laporan", tone: "ok" }, { label: "Belum mencapai target", value: r.filter((u) => u.hari < u.target).length, unit: "petugas", tone: "wait" }],
    filters: kind === "OB" ? [{ key: "lok", label: "Lokasi", empty: "Semua OB", options: opt(["OB Surabaya", "OB Pasuruan"]), test: eq("lok") }] : [],
    search: { label: "Cari nama petugas", placeholder: "Ketik nama petugas", text: (u) => u.nama },
    cols: [{ label: "Petugas", cell: (u) => u.nama, link: true, bold: true }, { label: "Lokasi", cell: (u) => u.lok }, { label: "Target / hari", num: true, cell: (u) => u.target }, { label: "Hari ini", num: true, cell: (u) => u.hari }, { label: "Rata-rata 7 hari", num: true, cell: (u) => u.rata.toFixed(1) }, { label: "Capaian", badge: (u) => ({ label: Math.round((u.hari / u.target) * 100) + "%", tone: u.hari >= u.target ? "ok" : u.hari / u.target >= 0.6 ? "wait" : "bad" }) }],
    rowVerb: () => "Atur",
    detail: { title: (u) => u.nama, meta: (u) => `${u.lok} / target ${u.target} laporan per hari`, badges: () => [], sections: [{ kind: "dl", items: (u) => [["Lokasi", u.lok], ["Target per hari", u.target], ["Terkirim hari ini", u.hari], ["Rata-rata 7 hari", u.rata.toFixed(1)]] }], actions: (u) => [{ key: "tgt", label: "Ubah target harian", title: "Ubah target " + u.nama, desc: "Target baru berlaku mulai hari ini.", qty: { label: "Target per hari" }, note: "none", confirm: "Simpan target", closes: false, run: (x, n, q) => { x.target = q; return TOAST("Target " + x.nama + " menjadi " + q + " laporan per hari"); } }] },
});

/* ===== Manajemen User ===== (HRGA/UserManagement/Index.vue: daftar, modal Tambah, Edit, dan Detail bertab) */
const ROLE = ["Staff", "SPV", "Kepala Divisi", "Admin HRGA", "Admin QAQC", "Top Management"];
/* Katalog role contoh untuk tab Role dan Akses. Di aplikasi asli katalog dan grupnya datang dari server (roleCatalog). */
const ROLE_GRUP = [
    { label: "Karyawan", desc: "Akses dasar untuk semua karyawan.", options: ["Staff"] },
    { label: "Approver", desc: "Menyetujui dokumen sesuai jenjang.", options: ["SPV", "Kepala Divisi", "Top Management"] },
    { label: "Admin modul", desc: "Mengelola data dan antrean satu modul.", options: ["Admin HRGA", "Admin QAQC"] },
    { label: "KPI Manager (per divisi)", desc: "Akses monitoring KPI per divisi.", options: ["HRGA", "Produksi", "QAQC", "Finance"].map((d) => ({ value: "KPI Manager " + d, label: "KPI Manager, " + d })) },
];
const DIVISI = ["HRGA", "Produksi", "QAQC", "Finance", "Warehouse", "Marketing", "IT", "Purchase", "Sales", "PPIC", "Document Control", "Top Management"];
/* Isian data karyawan, kuncinya sama dengan form asli. Nama, email, divisi, role, dan akses ditangani terpisah. */
const EMP_KEYS = ["employee_id", "job_position", "job_level", "branch_name", "employee_status", "join_date", "sign_date", "end_date", "resign_date", "nik", "birth_place", "birth_date", "gender", "religion", "marital_status", "blood_type", "nationality", "mobile_phone", "phone", "citizen_id_address", "residential_address", "npwp", "ptkp_status", "employee_tax_status", "tax_config", "bpjs_ketenagakerjaan", "bpjs_kesehatan", "bank_name", "bank_account", "bank_account_holder", "father_name", "mother_name", "spouse_name", "children_names"];
const BLANK = Object.fromEntries(EMP_KEYS.map((k) => [k, ""]));
const held = (...idx) => idx.map((i) => ({ name: asRows[i].nama, kode: asRows[i].kode, qty: 1, since: ago(30 + i * 7) }));
const us = (i, nama, divisi, role, aktif = true, aset = []) => ({
    ...BLANK, id: "us" + i, nama, email: nama.toLowerCase().replace(/\W+/g, ".") + "@contoh.id", divisi, roles: [role], managed: [], admin: false, aktif, at: ago(10 + i * 9), aset,
    employee_id: "EMP-" + pad(i, 4), job_position: role === "Staff" ? "Staf " + divisi : role, branch_name: ["Produksi", "Warehouse"].includes(divisi) ? "Pasuruan" : "Surabaya", employee_status: aktif ? "Tetap" : "Resign", join_date: ymd(ago(200 + i * 30)),
});
const usRows = R([us(1, "Karyawan contoh A", "HRGA", "Admin HRGA", true, held(0, 4)), us(2, "Karyawan contoh B", "HRGA", "Staff", true, held(1)), us(3, "Karyawan contoh C", "Produksi", "Kepala Divisi"), us(4, "Karyawan contoh D", "Produksi", "SPV"), us(5, "Karyawan contoh E", "QAQC", "Admin QAQC"), us(6, "Karyawan contoh F", "QAQC", "Staff"), us(7, "Karyawan contoh G", "Finance", "Kepala Divisi"), us(8, "Karyawan contoh H", "Finance", "Staff"), us(9, "Karyawan contoh I", "Warehouse", "SPV"), us(10, "Karyawan contoh J", "Marketing", "Staff", false), us(11, "Karyawan contoh K", "IT", "Staff", true, held(6)), us(12, "Manajemen contoh A", "Top Management", "Top Management")]);
const F = (k, label, o = {}) => ({ k, label, ...o });
const dasar = (k, label, options) => F(k, label, { type: "select", options, ph: "Pilih" });
/* Tab form Tambah dan Edit sama, bedanya password: wajib saat tambah, boleh dikosongkan saat edit. */
const userTabs = (edit) => [
    { key: "utama", label: "Data utama", sections: [
        { title: "Informasi akun", fields: [F("name", "Nama", { req: true, ph: "Nama lengkap" }), F("email", "Email", { req: true, type: "email", ph: "email@example.com" }), F("password", edit ? "Password baru (kosongkan jika tidak diganti)" : "Password", { req: !edit, type: "password", min: 6, ph: "Minimal 6 karakter" })] },
        { title: "Posisi dan organisasi", fields: [F("employee_id", "ID karyawan"), dasar("division", "Divisi", DIVISI), F("job_position", "Jabatan"), F("job_level", "Level jabatan"), F("branch_name", "Nama cabang"), dasar("employee_status", "Status karyawan", ["Tetap", "Kontrak", "Probation", "Resign"])] },
        { title: "Tanggal penting", fields: [F("join_date", "Tanggal bergabung", { type: "date" }), F("sign_date", "Tanggal tanda tangan", { type: "date" }), F("end_date", "Tanggal berakhir kontrak", { type: "date" }), F("resign_date", "Tanggal resign", { type: "date" })] },
    ] },
    { key: "pribadi", label: "Data pribadi", sections: [
        { title: "Identitas", fields: [F("nik", "NIK"), F("birth_place", "Tempat lahir"), F("birth_date", "Tanggal lahir", { type: "date" }), dasar("gender", "Jenis kelamin", ["Laki-laki", "Perempuan"]), dasar("religion", "Agama", ["Islam", "Kristen", "Katolik", "Hindu", "Buddha", "Konghucu"]), dasar("marital_status", "Status pernikahan", ["Belum Menikah", "Menikah", "Cerai"]), dasar("blood_type", "Golongan darah", ["A", "B", "AB", "O"]), F("nationality", "Kewarganegaraan", { ph: "Contoh: Indonesia" })] },
        { title: "Kontak dan alamat", fields: [F("mobile_phone", "No. HP"), F("phone", "Telepon"), F("citizen_id_address", "Alamat KTP", { type: "textarea" }), F("residential_address", "Alamat domisili", { type: "textarea" })] },
    ] },
    { key: "pajak", label: "Pajak, BPJS dan bank", sections: [
        { title: "Perpajakan", fields: [F("npwp", "NPWP"), F("ptkp_status", "Status PTKP", { ph: "Contoh: TK/0, K/1" }), F("employee_tax_status", "Status pajak karyawan"), F("tax_config", "Konfigurasi pajak")] },
        { title: "BPJS", fields: [F("bpjs_ketenagakerjaan", "BPJS Ketenagakerjaan"), F("bpjs_kesehatan", "BPJS Kesehatan")] },
        { title: "Perbankan", fields: [F("bank_name", "Nama bank"), F("bank_account", "Nomor rekening"), F("bank_account_holder", "Nama pemilik rekening")] },
    ] },
    { key: "keluarga", label: "Keluarga", sections: [
        { title: "Data keluarga", fields: [F("father_name", "Nama ayah"), F("mother_name", "Nama ibu"), F("spouse_name", "Nama istri atau suami"), F("children_names", "Nama anak", { type: "textarea", ph: "Pisahkan dengan koma atau baris baru" })] },
    ] },
    { key: "akses", label: "Role dan akses", sections: [
        { title: "Role", desc: "Pilih satu atau beberapa role. Daftar role di lab ini contoh.", fields: [F("roles", "Role", { type: "multi", groups: ROLE_GRUP })] },
        { title: "Cakupan divisi yang dikelola", desc: "Membatasi kewenangan approver per divisi atau lokasi. Pilih sesuai struktur organisasi resmi.", fields: [F("managed", "Divisi yang dikelola", { type: "multi", chips: true, options: DIVISI })] },
        { title: "Admin HRGA", fields: [F("is_hrga_admin", "Jadikan Admin HRGA", { type: "check", desc: "Memberi akses admin pada modul HRGA." })] },
    ] },
];
const fromForm = (v) => ({ ...Object.fromEntries(EMP_KEYS.map((k) => [k, String(v[k] ?? "").trim()])), nama: v.name.trim(), email: v.email.trim(), divisi: v.division || "-", roles: v.roles.length ? [...v.roles] : ["Staff"], managed: [...v.managed], admin: !!v.is_hrga_admin });
/* Bagian detail sama dengan detailSections di aplikasi asli. */
const USEC = [
    ["Data utama", [["employee_id", "ID karyawan"], ["name", "Nama lengkap"], ["email", "Email"], ["division", "Divisi"], ["job_position", "Jabatan"], ["job_level", "Level jabatan"], ["branch_name", "Nama cabang"], ["employee_status", "Status karyawan"], ["join_date", "Tanggal bergabung"], ["resign_date", "Tanggal resign"], ["end_date", "Tanggal berakhir kontrak"], ["sign_date", "Tanggal tanda tangan"]]],
    ["Data pribadi", [["nik", "NIK"], ["birth_place", "Tempat lahir"], ["birth_date", "Tanggal lahir"], ["gender", "Jenis kelamin"], ["religion", "Agama"], ["marital_status", "Status pernikahan"], ["blood_type", "Golongan darah"], ["nationality", "Kewarganegaraan"], ["mobile_phone", "No. HP"], ["phone", "Telepon"], ["citizen_id_address", "Alamat KTP"], ["residential_address", "Alamat domisili"]]],
    ["Pajak, BPJS dan bank", [["npwp", "NPWP"], ["ptkp_status", "Status PTKP"], ["employee_tax_status", "Status pajak"], ["tax_config", "Konfigurasi pajak"], ["bpjs_ketenagakerjaan", "BPJS Ketenagakerjaan"], ["bpjs_kesehatan", "BPJS Kesehatan"], ["bank_name", "Nama bank"], ["bank_account", "Nomor rekening"], ["bank_account_holder", "Nama pemilik rekening"]]],
    ["Data keluarga", [["father_name", "Nama ayah"], ["mother_name", "Nama ibu"], ["spouse_name", "Nama istri atau suami"], ["children_names", "Nama anak"]]],
];
const TGL = new Set(["join_date", "resign_date", "end_date", "sign_date", "birth_date"]);
const uval = (u, k) => (TGL.has(k) ? (u[k] ? dayOf(new Date(u[k] + "T00:00:00")) : "-") : ({ name: u.nama, division: u.divisi }[k] ?? u[k]) || "-");
const roleCell = (u) => u.roles.slice(0, 3).join(", ") + (u.roles.length > 3 ? " +" + (u.roles.length - 3) : "");
export const user = {
    crumb: "Human Resource / Manajemen User", title: "Manajemen User", description: "Kelola akun karyawan, divisi, dan role beserta statusnya.", unit: "user", rowLabel: (u) => u.nama,
    rows: usRows, minWidth: 880,
    stats: (r) => [{ label: "Total user", value: r.length }, { label: "Aktif", value: r.filter((u) => u.aktif).length, tone: "ok" }, { label: "Nonaktif", value: r.filter((u) => !u.aktif).length, tone: "wait" }, { label: "Kepala divisi", value: r.filter((u) => u.roles.includes("Kepala Divisi")).length }],
    search: { label: "Cari nama, email, atau divisi", placeholder: "Contoh: karyawan contoh a", text: (u) => [u.nama, u.email, u.divisi, u.employee_id, u.job_position].join(" ") },
    filters: [{ key: "div", label: "Divisi", empty: "Semua divisi", options: opt([...new Set(usRows.map((u) => u.divisi))].sort()), test: eq("divisi") }, { key: "role", label: "Role", empty: "Semua role", options: opt(ROLE), test: (u, v) => u.roles.includes(v) }, { key: "st", label: "Status", empty: "Semua status", options: [{ value: "1", label: "Aktif" }, { value: "0", label: "Nonaktif" }], test: (u, v) => String(u.aktif ? 1 : 0) === v }],
    cols: [{ label: "Karyawan", cell: (u) => u.nama, link: true, bold: true, sub: (u) => u.email }, { label: "Divisi", cell: (u) => u.divisi }, { label: "Role", cell: roleCell }, { label: "Status", badge: (u) => (u.aktif ? { label: "Aktif", tone: "ok" } : { label: "Nonaktif", tone: "info" }) }, { label: "Dibuat", nowrap: true, cell: (u) => dayOf(u.at) }],
    rowVerb: () => "Kelola",
    detail: {
        title: (u) => u.nama, meta: (u) => u.email,
        badges: (u) => [...(u.employee_id ? [{ label: "ID " + u.employee_id, tone: "info" }] : []), ...(u.divisi !== "-" ? [{ label: u.divisi, tone: "info" }] : []), ...(u.job_position ? [{ label: u.job_position, tone: "info" }] : []), ...(u.aktif ? [] : [{ label: "Nonaktif", tone: "bad" }])],
        tabs: [{ key: "data", label: "Data user" }, { key: "aset", label: "Aset dibawa" }],
        sections: [
            { tab: "data", kind: "chips", title: "Role dan akses", show: (u) => u.roles.length || u.admin, items: (u) => [...u.roles.map((r) => ({ label: r, tone: "info" })), ...(u.admin ? [{ label: "Admin HRGA", tone: "ok" }] : [])] },
            ...USEC.map(([title, fields]) => ({ tab: "data", kind: "dl", title, items: (u) => fields.map(([k, l]) => [l, uval(u, k)]) })),
            { tab: "aset", kind: "table", title: "Aset yang sedang dipegang", head: ["Aset", "Kode aset", "Jumlah", "Dipegang sejak"], num: [2], minWidth: 520, show: (u) => u.aset.length > 0, rows: (u) => u.aset.map((a) => [a.name, a.kode, a.qty + " unit", dayOf(a.since)]) },
            { tab: "aset", kind: "note", tone: "info", text: () => "User ini tidak sedang memegang aset.", show: (u) => u.aset.length === 0 },
        ],
        actions: (u) => [
            { key: "hapus", label: "Hapus", variant: "destructive", title: "Hapus akun?", desc: "Hapus user ini? Tindakan ini tidak dapat dibatalkan.", note: "none", confirm: "Ya, lanjutkan", kind: "wait", run: (x) => { usRows.splice(usRows.indexOf(x), 1); return TOAST(x.nama + " dihapus"); } },
            { key: "tog", label: u.aktif ? "Nonaktifkan" : "Aktifkan", variant: "outline", title: u.aktif ? "Nonaktifkan akun?" : "Aktifkan akun?", desc: u.aktif ? "User tidak akan bisa login ke aplikasi." : "User akan bisa login kembali ke aplikasi.", note: "none", confirm: "Ya, lanjutkan", closes: false, kind: u.aktif ? "wait" : "ok", run: (x) => { x.aktif = !x.aktif; return TOAST(x.nama + (x.aktif ? " diaktifkan" : " dinonaktifkan")); } },
            { key: "edit", label: "Edit user", edit: true },
        ],
    },
    edit: {
        title: "Edit user", desc: (u) => u.nama + ", " + u.email, submit: "Simpan perubahan", tabs: userTabs(true),
        load: (u) => ({ ...Object.fromEntries(EMP_KEYS.map((k) => [k, u[k] || ""])), name: u.nama, email: u.email, password: "", division: u.divisi === "-" ? "" : u.divisi, roles: [...u.roles], managed: [...u.managed], is_hrga_admin: u.admin }),
        save: (u, v) => Object.assign(u, fromForm(v)),
        toast: (u) => TOAST("Perubahan " + u.nama + " disimpan", u.email),
    },
    create: {
        button: "Tambah user baru", title: "Tambah user baru", desc: "Lengkapi data karyawan pada setiap tab. Kolom bertanda bintang wajib diisi.", submit: "Simpan", tabs: userTabs(false),
        make: (v) => ({ ...us(usRows.length + 1, v.name.trim(), "-", "Staff"), ...fromForm(v), at: new Date() }),
        toast: (r) => TOAST("User " + r.nama + " ditambahkan", r.email),
    },
};

/* ===== Penugasan Penilaian Rekan (Kpi/PeerAssignments.vue di aplikasi asli) ===== */
const PEER_USERS = ["Karyawan contoh A", "Karyawan contoh B", "Karyawan contoh C", "Karyawan contoh D", "Karyawan contoh E", "Karyawan contoh F", "Karyawan contoh G", "Karyawan contoh H"];
const PEER_DIV = ["HRGA", "Produksi", "QAQC", "Finance", "Warehouse", "Produksi", "Marketing", "HRGA"];
const peerKomp = () => komp.filter((k) => k.penilai.includes("rekan"));
const PEER_STATUS = { not_started: { label: "Belum dinilai", tone: "info" }, draft: { label: "Draft", tone: "wait" }, submit: { label: "Sudah submit", tone: "ok" }, rejected: { label: "Ditolak", tone: "bad" } };
const peerMk = (i, ev, ee, k, periode, status, aktif = true) => ({ id: "pa" + i, evaluator: PEER_USERS[ev], evaluatee: PEER_USERS[ee], komp: k, periode, status, aktif });
export const peerRows = R([
    peerMk(1, 0, 1, 0, "November 2026", "submit"), peerMk(2, 0, 2, 0, "November 2026", "draft"), peerMk(3, 1, 0, 1, "November 2026", "not_started"), peerMk(4, 2, 3, 1, "November 2026", "submit"),
    peerMk(5, 3, 2, 0, "Oktober 2026", "rejected"), peerMk(6, 4, 5, 1, "Q4 2026", "not_started"), peerMk(7, 5, 4, 0, "Oktober 2026", "submit", false), peerMk(8, 6, 7, 1, "Q4 2026", "draft"),
]);
const kompNama = (r) => komp[r.komp % komp.length]?.nama || "-";
const peerPeriode = [...["2026", "2027"].flatMap((t) => ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"].map((b) => b + " " + t)), ...["2026", "2027"].flatMap((t) => ["Q1", "Q2", "Q3", "Q4"].map((q) => q + " " + t))];
export const peer = {
    crumb: "Human Resource / Master Komponen KPI", title: "Penugasan Penilaian Rekan", description: "Tetapkan siapa menilai siapa untuk tiap komponen dan periode. Semua data di halaman ini adalah data contoh.", unit: "penugasan", rowLabel: (r) => r.evaluator + " ke " + r.evaluatee,
    back: "kpimaster", backLabel: "Kembali ke Master Komponen KPI",
    rows: peerRows,
    search: { label: "Cari penilai atau yang dinilai", placeholder: "Ketik nama...", text: (r) => r.evaluator + " " + r.evaluatee },
    filters: [
        { key: "per", label: "Periode", empty: "Semua", options: opt(["Oktober 2026", "November 2026", "Q4 2026"]), test: eq("periode") },
        { key: "kmp", label: "Komponen", empty: "Semua", options: peerKomp().map((k) => ({ value: String(komp.indexOf(k)), label: k.nama })), test: (r, v) => String(r.komp) === v },
        { key: "ev", label: "Penilai", empty: "Semua", options: opt(PEER_USERS), test: eq("evaluator") },
        { key: "ee", label: "Dinilai", empty: "Semua", options: opt(PEER_USERS), test: eq("evaluatee") },
    ],
    cols: [
        { label: "Penilai", cell: (r) => r.evaluator, bold: true }, { label: "Dinilai", cell: (r) => r.evaluatee }, { label: "Komponen", cell: kompNama }, { label: "Periode", cell: (r) => r.periode, nowrap: true },
        { label: "Status Penilaian", badge: (r) => PEER_STATUS[r.status] }, { label: "Aktif", badge: (r) => (r.aktif ? { label: "Aktif", tone: "ok" } : { label: "Nonaktif", tone: "info" }) },
    ],
    emptyTitle: "Belum ada penugasan", emptyText: "Belum ada penugasan. Tekan Tambah Penugasan untuk membuat yang pertama.",
    rowActions: (r) => [
        { key: "toggle", label: r.aktif ? "Nonaktifkan" : "Aktifkan", title: r.aktif ? "Nonaktifkan penugasan?" : "Aktifkan penugasan?", desc: r.evaluator + " menilai " + r.evaluatee + ".", note: "none", confirm: r.aktif ? "Ya, nonaktifkan" : "Ya, aktifkan", run: (x) => { x.aktif = !x.aktif; return TOAST("Penugasan " + (x.aktif ? "diaktifkan" : "dinonaktifkan"), x.evaluator + " ke " + x.evaluatee); } },
        { key: "hapus", label: "Hapus", variant: "destructive", title: "Hapus penugasan?", desc: "Hapus penugasan " + r.evaluator + " menilai " + r.evaluatee + "?", note: "none", confirm: "Ya, hapus", kind: "wait", run: (x) => { peerRows.splice(peerRows.indexOf(x), 1); return TOAST("Penugasan dihapus", x.evaluator + " ke " + x.evaluatee); } },
    ],
    create: { button: "Tambah Penugasan", page: "peer-baru" },
};
let peerAdded = 0;
export const peerBaru = {
    rows: peerRows, back: "peer", backLabel: "Penugasan Penilaian Rekan", title: "Tambah Penugasan (Bulk)", description: "Pilih komponen dan periode, lalu centang penilai dan yang dinilai. Setiap pasangan menjadi satu penugasan.",
    infoTitle: "Form Penugasan", submit: "Simpan",
    fields: [
        { k: "komp", label: "Komponen", type: "select", req: true, ph: "Pilih komponen (scope Rekan)", options: peerKomp().map((k) => ({ value: String(komp.indexOf(k)), label: k.nama })) },
        { k: "periode", label: "Periode", type: "select", req: true, ph: "Pilih periode", options: opt(peerPeriode) },
        { k: "evaluators", label: "Penilai", type: "multi", req: true, desc: "Pilih satu atau lebih penilai.", options: PEER_USERS.map((n, i) => ({ value: n, label: n + " (" + PEER_DIV[i] + ")" })) },
        { k: "evaluatees", label: "Dinilai", type: "multi", req: true, desc: "Pilih satu atau lebih orang yang dinilai.", options: PEER_USERS.map((n, i) => ({ value: n, label: n + " (" + PEER_DIV[i] + ")" })) },
    ],
    make: (v) => {
        let n = 0;
        for (const ev of v.evaluators) for (const ee of v.evaluatees) {
            if (ev === ee || peerRows.some((r) => r.evaluator === ev && r.evaluatee === ee && String(r.komp) === v.komp && r.periode === v.periode)) continue;
            peerRows.unshift({ id: "pa" + (peerRows.length + 1 + Math.floor(Math.random() * 1e4)), evaluator: ev, evaluatee: ee, komp: Number(v.komp), periode: v.periode, status: "not_started", aktif: true });
            n++;
        }
        peerAdded = n;
        return [];
    },
    toast: () => TOAST("Penugasan ditambahkan", peerAdded + " penugasan baru."),
};
