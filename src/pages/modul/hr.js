/*
 * Grup Human Resource, halaman tambahan (2026-12-07). Bentuk halaman mengikuti halaman asli di aplikasi HRGA: approval dokumen
 * ketenagakerjaan (Leader, SPV QC, SPV, Top Management, HRGA) yang berbagi satu alur, rekap pengunduran diri dan tanda tangan BAT,
 * master komponen dan laporan KPI, LMS (pengguna, kelola materi, semester), nomor dokumen HRGA, Digital Recording Asset, target
 * laporan OB dan MTC, serta manajemen user. Server Analytics ada di halaman tersendiri. Semua data contoh di memori halaman.
 */
import { Download } from "lucide-vue-next";
import { DOC_TYPES } from "../dokumen.js";
import { GRADES, gradeOf } from "../kpi.js";
import { R, ago, dayOf, dt, eq, nextNo, num, opt, pad, rupiah, steps } from "./util.js";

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
const RS = (c) => (c.atasan === "no" || c.hrd === "no" ? { label: "Ditolak", tone: "bad" } : c.atasan === "wait" ? { label: "Menunggu atasan", tone: "wait" } : c.hrd === "wait" ? { label: "Menunggu HRD", tone: "wait" } : !c.bat ? { label: "Menunggu tanda tangan BAT", tone: "info" } : { label: "Selesai", tone: "ok" });
const rc = (i, nama, divisi, atasan, hrd, bat, o = {}) => ({ id: "rs" + i, nama, nik: "LSI-" + pad(2000 + i), divisi, atasan, hrd, bat, at: ago(i * 3), keluar: new Date(2027, 0, 5 + i), alasan: o.alasan || "Melanjutkan pendidikan", serah: [["Laptop dan charger", bat], ["Kartu akses gedung", bat], ["Seragam dan ID card", bat], ["Dokumen kerja dan arsip", bat]] });
const resRows = R([rc(1, "Karyawan contoh A", "Produksi", "ok", "ok", false), rc(2, "Karyawan contoh B", "QAQC", "ok", "ok", false, { alasan: "Pindah domisili" }), rc(3, "Karyawan contoh C", "Marketing", "ok", "wait", false), rc(4, "Karyawan contoh D", "Warehouse", "wait", "wait", false), rc(5, "Karyawan contoh E", "Finance", "ok", "ok", true), rc(6, "Karyawan contoh F", "IT", "no", "wait", false, { alasan: "Tawaran pekerjaan lain" })]);
const RK = [["Menunggu atasan", "wait"], ["Menunggu HRD", "wait"], ["Menunggu tanda tangan BAT", "info"], ["Selesai", "ok"], ["Ditolak", "bad"]];
export const resign = {
    crumb: "Human Resource / Rekap Pengunduran Diri", title: "Rekap Pengunduran Diri", description: "Pantau semua pengajuan pengunduran diri beserta status persetujuan atasan dan HRD.", unit: "pengajuan", rowLabel: (c) => c.nama,
    rows: resRows,
    stats: (r) => [{ label: "Total pengajuan", value: r.length }, { label: "Dalam proses", value: r.filter((c) => ["Menunggu atasan", "Menunggu HRD"].includes(RS(c).label)).length, tone: "wait" }, { label: "Menunggu BAT", value: r.filter((c) => RS(c).label === "Menunggu tanda tangan BAT").length }, { label: "Selesai", value: r.filter((c) => RS(c).label === "Selesai").length, tone: "ok" }],
    search: { label: "Cari nama, NIK, atau divisi", placeholder: "Contoh: Karyawan contoh A", text: (c) => [c.nama, c.nik, c.divisi].join(" ") },
    filters: [{ key: "st", label: "Status", empty: "Semua status", options: opt(RK.map((k) => k[0])), test: (c, v) => RS(c).label === v }],
    cols: [{ label: "Nama", cell: (c) => c.nama, link: true, sub: (c) => c.nik }, { label: "Divisi", cell: (c) => c.divisi }, { label: "Status", badge: RS }, { label: "Atasan", badge: (c) => ({ ok: { label: "Setuju", tone: "ok" }, wait: { label: "Menunggu", tone: "wait" }, no: { label: "Tolak", tone: "bad" } })[c.atasan] }, { label: "HRD", badge: (c) => ({ ok: { label: "Setuju", tone: "ok" }, wait: { label: "Menunggu", tone: "wait" }, no: { label: "Tolak", tone: "bad" } })[c.hrd] }, { label: "Diajukan", cell: (c) => dayOf(c.at), nowrap: true }],
    detail: {
        title: (c) => c.nama, meta: (c) => `${c.nik} / ${c.divisi} / efektif ${dayOf(c.keluar)}`, badges: (c) => [RS(c)],
        sections: [{ kind: "dl", items: (c) => [["Nama", c.nama], ["Divisi", c.divisi], ["Tanggal efektif", dayOf(c.keluar)], ["Alasan", c.alasan]] }, { kind: "steps", title: "Tahapan", steps: (c) => steps(["Pengajuan", "Approval atasan", "Approval HRD", "Serah terima (BAT)", "Selesai"], c.atasan === "no" ? 1 : c.atasan === "wait" ? 1 : c.hrd === "no" ? 2 : c.hrd === "wait" ? 2 : !c.bat ? 3 : 5, [], c.atasan === "no" || c.hrd === "no") }],
    },
};
export const bat = {
    crumb: "Human Resource / Tanda Tangan Serah Terima (BAT)", title: "Tanda Tangan Serah Terima (BAT)", description: "Periksa barang yang diserahterimakan karyawan yang akan keluar, lalu tanda tangani Berita Acara Terima.", unit: "kasus", rowLabel: (c) => c.nama,
    rows: resRows,
    tabs: [{ value: "w", label: "Perlu ditandatangani", match: (c) => c.hrd === "ok" && c.atasan === "ok" && !c.bat }, { value: "d", label: "Sudah ditandatangani", match: (c) => c.bat }], tabsLabel: "Status BAT",
    search: { label: "Cari nama atau divisi", placeholder: "Contoh: Karyawan contoh A", text: (c) => c.nama + " " + c.divisi },
    cols: [{ label: "Nama", cell: (c) => c.nama, link: true, sub: (c) => c.nik }, { label: "Divisi", cell: (c) => c.divisi }, { label: "Tanggal efektif", cell: (c) => dayOf(c.keluar), nowrap: true }, { label: "Barang", num: true, cell: (c) => c.serah.length }, { label: "Status BAT", badge: (c) => (c.bat ? { label: "Sudah ditandatangani", tone: "ok" } : { label: "Menunggu tanda tangan", tone: "wait" }) }],
    rowPrimary: (c) => !c.bat, rowVerb: (c) => (c.bat ? "Lihat" : "Tinjau"),
    detail: {
        title: (c) => "BAT " + c.nama, meta: (c) => `${c.nik} / ${c.divisi}`, badges: (c) => [c.bat ? { label: "Sudah ditandatangani", tone: "ok" } : { label: "Menunggu tanda tangan", tone: "wait" }],
        sections: [{ kind: "table", title: "Barang yang diserahkan", head: ["No", "Barang", "Kondisi"], minWidth: 420, rows: (c) => c.serah.map((s, k) => [k + 1, s[0], c.bat ? "Diterima baik" : "Menunggu pemeriksaan"]) }],
        actions: (c) => c.bat ? [] : [{ key: "ttd", label: "Tanda tangani BAT", title: "Tanda tangani BAT " + c.nama + "?", desc: "Dengan menandatangani, Anda menyatakan semua barang diterima.", note: "optional", noteLabel: "Catatan serah terima", confirm: "Tanda tangani", run: (x) => { x.bat = true; return TOAST("BAT " + x.nama + " ditandatangani", "Pengunduran diri selesai."); } }],
    },
};

/* ===== KPI: master komponen dan laporan ===== */
const mk = (i, nama, deskripsi, bobot, target, satuan, arah, scope, aktif = true) => ({ id: "m" + i, nama, deskripsi, bobot, target, satuan, arah, scope, aktif });
const komp = R([mk(1, "Ketepatan penyelesaian tugas", "Persentase tugas selesai sebelum tenggat", 30, 95, "%", "Makin besar makin baik", "Semua divisi"), mk(2, "Kehadiran dan disiplin", "Kehadiran tepat waktu", 20, 100, "%", "Makin besar makin baik", "Semua divisi"), mk(3, "Kualitas pekerjaan", "Pekerjaan tanpa revisi besar", 25, 90, "%", "Makin besar makin baik", "Semua divisi"), mk(4, "OPEX", "Realisasi biaya terhadap anggaran", 15, 100, "%", "Makin kecil makin baik", "Divisi: Finance"), mk(5, "Turnover", "Persentase karyawan keluar", 10, 3, "%", "Makin kecil makin baik", "Divisi: HRGA"), mk(6, "5R", "Skor audit kerapian area kerja", 10, 90, "skor", "Makin besar makin baik", "Divisi: Produksi, Warehouse", false)]);
export const kpimaster = {
    crumb: "Human Resource / Laporan KPI dan Master Komponen", title: "Master Komponen KPI", description: "Atur komponen penilaian KPI: bobot, target, arah penilaian, dan divisi yang memakainya.", unit: "komponen", rowLabel: (k) => k.nama,
    rows: komp,
    stats: (r) => [{ label: "Komponen", value: r.length }, { label: "Aktif", value: r.filter((k) => k.aktif).length, tone: "ok" }, { label: "Dibatasi divisi", value: r.filter((k) => k.scope !== "Semua divisi").length }],
    search: { label: "Cari nama komponen", placeholder: "Contoh: OPEX", text: (k) => k.nama },
    filters: [{ key: "st", label: "Status", empty: "Semua status", options: [{ value: "1", label: "Aktif" }, { value: "0", label: "Nonaktif" }], test: (k, v) => String(k.aktif ? 1 : 0) === v }],
    cols: [{ label: "Nama Komponen", cell: (k) => k.nama, link: true, bold: true, sub: (k) => k.deskripsi }, { label: "Bobot", num: true, cell: (k) => k.bobot + "%" }, { label: "Target", num: true, cell: (k) => `${k.target} ${k.satuan}` }, { label: "Arah", cell: (k) => k.arah }, { label: "Berlaku untuk", cell: (k) => k.scope }, { label: "Status", badge: (k) => (k.aktif ? { label: "Aktif", tone: "ok" } : { label: "Nonaktif", tone: "info" }) }],
    rowVerb: () => "Kelola",
    detail: {
        title: (k) => k.nama, meta: (k) => k.deskripsi, badges: (k) => [k.aktif ? { label: "Aktif", tone: "ok" } : { label: "Nonaktif", tone: "info" }],
        sections: [{ kind: "dl", items: (k) => [["Bobot", k.bobot + "%"], ["Target default", `${k.target} ${k.satuan}`], ["Arah penilaian", k.arah], ["Berlaku untuk", k.scope]] }],
        actions: (k) => [{ key: "tog", label: k.aktif ? "Nonaktifkan" : "Aktifkan", variant: "outline", title: (k.aktif ? "Nonaktifkan " : "Aktifkan ") + k.nama + "?", desc: k.aktif ? "Komponen tidak muncul di form KPI baru." : "Komponen bisa dipakai di form KPI karyawan.", note: "none", confirm: "Ya", closes: false, run: (x) => { x.aktif = !x.aktif; return TOAST(x.nama + (x.aktif ? " diaktifkan" : " dinonaktifkan")); } }, { key: "del", label: "Hapus", variant: "destructive", title: "Hapus komponen?", desc: "KPI lama yang sudah memakainya tetap tersimpan.", note: "none", confirm: "Ya, hapus", kind: "wait", run: (x) => { komp.splice(komp.indexOf(x), 1); return TOAST(x.nama + " dihapus"); } }],
    },
    create: {
        button: "Tambah komponen", title: "Tambah komponen KPI", submit: "Simpan komponen",
        fields: [{ k: "nama", label: "Nama komponen", req: true, ph: "Contoh: 5R, OPEX" }, { k: "deskripsi", label: "Deskripsi", ph: "Penjelasan singkat komponen" }, { k: "bobot", label: "Bobot (%)", type: "number", req: true }, { k: "target", label: "Target", type: "number", req: true }, { k: "satuan", label: "Satuan target", req: true, ph: "%, kriteria, Rupiah" }, { k: "arah", label: "Arah penilaian", type: "select", options: ["Makin besar makin baik", "Makin kecil makin baik"], req: true }],
        make: (v) => mk(komp.length + 1, v.nama.trim(), v.deskripsi.trim() || "-", Number(v.bobot), Number(v.target), v.satuan.trim(), v.arah, "Semua divisi"),
        toast: (r) => TOAST("Komponen " + r.nama + " ditambahkan"),
    },
};
const BASEK = [["Ketepatan penyelesaian tugas", 30, 95], ["Kehadiran dan disiplin", 20, 100], ["Kualitas pekerjaan", 25, 90], ["Inisiatif dan perbaikan", 15, 4], ["Keluhan internal", 10, 2]];
const lk = (i, nama, divisi, periode, status, f) => { const comps = BASEK.map(([n, b, t], k) => ({ n, b, t, h: Math.round(t * Math.min(1.08, f + ((k * 3) % 5) / 100) * 10) / 10 })); const skor = comps.reduce((s, c) => s + Math.min(c.b, (c.b * c.h) / c.t), 0); return { id: "lk" + i, nama, divisi, periode, status, comps, skor }; };
const lkRows = R([lk(1, "Karyawan contoh A", "HRGA", "November 2026", "approved", 1.0), lk(2, "Karyawan contoh B", "HRGA", "November 2026", "draft", 0.92), lk(3, "Karyawan contoh C", "Produksi", "November 2026", "approved", 0.95), lk(4, "Karyawan contoh D", "Produksi", "November 2026", "approved", 0.84), lk(5, "Karyawan contoh E", "QAQC", "November 2026", "approved", 1.04), lk(6, "Karyawan contoh F", "QAQC", "Oktober 2026", "approved", 0.88), lk(7, "Karyawan contoh G", "Finance", "Oktober 2026", "approved", 0.97), lk(8, "Karyawan contoh H", "Finance", "Oktober 2026", "draft", 0.7), lk(9, "Karyawan contoh I", "Warehouse", "Oktober 2026", "approved", 0.91), lk(10, "Karyawan contoh J", "Marketing", "Oktober 2026", "approved", 0.78)]);
export const kpilap = {
    crumb: "Human Resource / Laporan KPI", title: "Laporan KPI Karyawan", description: "Lihat hasil penilaian KPI semua karyawan per divisi dan periode.", unit: "KPI", rowLabel: (k) => k.nama + " " + k.periode,
    rows: lkRows,
    headActions: [{ label: "Unduh laporan", icon: Download, run: () => TOAST("Unduhan disimulasikan", "Tidak ada berkas yang dibuat.") }],
    stats: (r) => [{ label: "Penilaian tersubmit", value: r.filter((k) => k.status === "approved").length, tone: "ok" }, { label: "Masih draft", value: r.filter((k) => k.status === "draft").length, tone: "wait" }, { label: "Rata-rata skor", value: (r.reduce((s, k) => s + k.skor, 0) / r.length).toFixed(2) }, { label: "Grade A dan B", value: r.filter((k) => k.skor >= 80).length, caption: "Dari seluruh penilaian" }],
    search: { label: "Cari nama karyawan", placeholder: "Ketik nama karyawan", text: (k) => k.nama },
    filters: [{ key: "div", label: "Divisi", empty: "Semua divisi", options: opt([...new Set(lkRows.map((k) => k.divisi))].sort()), test: eq("divisi") }, { key: "per", label: "Periode", empty: "Semua periode", options: opt(["November 2026", "Oktober 2026"]), test: eq("periode") }, { key: "st", label: "Status", empty: "Semua status", options: [{ value: "draft", label: "Draft" }, { value: "approved", label: "Selesai" }], test: eq("status") }],
    cols: [{ label: "Karyawan", cell: (k) => k.nama, link: true, bold: true }, { label: "Divisi", cell: (k) => k.divisi }, { label: "Periode", cell: (k) => k.periode }, { label: "Skor", num: true, cell: (k) => k.skor.toFixed(2) }, { label: "Grade", badge: (k) => ({ label: gradeOf(k.skor).grade + " / " + gradeOf(k.skor).label, tone: gradeOf(k.skor).tone }) }, { label: "Status", badge: (k) => (k.status === "approved" ? { label: "Selesai", tone: "ok" } : { label: "Draft", tone: "info" }) }],
    detail: {
        title: (k) => k.nama, meta: (k) => `${k.divisi} / ${k.periode}`, badges: (k) => [{ label: "Grade " + gradeOf(k.skor).grade, tone: gradeOf(k.skor).tone }],
        sections: [{ kind: "table", title: "Detail penilaian", head: ["Komponen", "Bobot", "Target", "Hasil", "% Capai", "Skor"], num: [1, 2, 3, 4, 5], minWidth: 600, rows: (k) => k.comps.map((c) => [c.n, c.b + "%", c.t, c.h, Math.round((c.h / c.t) * 100) + "%", Math.min(c.b, (c.b * c.h) / c.t).toFixed(2)]), foot: (k) => ["Total", "100%", "", "", "", k.skor.toFixed(2)] }, { kind: "list", title: "Rentang grade", items: () => GRADES.map((g) => ({ head: g.grade + " (" + g.range + ")", body: g.label, badge: { label: g.grade, tone: g.tone } })) }],
        actions: (k) => k.status === "draft" ? [{ key: "fin", label: "Tandai selesai", title: "Tandai penilaian selesai?", desc: "Skor dikunci dan masuk laporan.", note: "none", confirm: "Tandai selesai", run: (x) => { x.status = "approved"; return TOAST("Penilaian " + x.nama + " selesai"); } }] : [],
    },
};

/* ===== LMS ===== */
const crs = (i, nama, mat, selesai, test, nilai = null) => ({ id: "cr" + i, nama, mat, selesai, test, nilai, soal: 10 + i * 2, peserta: 40 + i * 7 });
const crsRows = R([crs(1, "Orientasi karyawan baru", 6, 6, "Lulus", 88), crs(2, "Keselamatan dan kesehatan kerja", 8, 5, "Belum"), crs(3, "Higiene dan sanitasi pangan", 7, 7, "Tidak lulus", 62), crs(4, "Budaya kerja perusahaan", 5, 0, "Belum"), crs(5, "Dasar pengendalian mutu", 9, 9, "Lulus", 91)]);
const CT = { Lulus: { label: "Lulus", tone: "ok" }, Belum: { label: "Belum mengerjakan", tone: "info" }, "Tidak lulus": { label: "Tidak lulus", tone: "bad" } };
export const lms = {
    crumb: "Human Resource / LMS", title: "Learning Management System", description: "Pelajari materi tiap course, lalu kerjakan test. Nilai di atas KKM dinyatakan lulus.", unit: "course", rowLabel: (c) => c.nama,
    rows: crsRows,
    stats: (r) => [{ label: "Semester aktif", value: "2026", caption: "KKM 70" }, { label: "Course selesai", value: r.filter((c) => c.test === "Lulus").length, unit: "dari " + r.length, tone: "ok" }, { label: "Materi dibaca", value: r.reduce((s, c) => s + c.selesai, 0), unit: "dari " + r.reduce((s, c) => s + c.mat, 0) }, { label: "Status akhir", value: r.every((c) => c.test === "Lulus") ? "Lulus" : "Belum lulus", tone: r.every((c) => c.test === "Lulus") ? "ok" : "wait" }],
    search: { label: "Cari course", placeholder: "Contoh: keselamatan", text: (c) => c.nama },
    filters: [{ key: "st", label: "Hasil test", empty: "Semua hasil", options: Object.entries(CT).map(([value, v]) => ({ value, label: v.label })), test: eq("test") }],
    cols: [{ label: "Course", cell: (c) => c.nama, link: true, bold: true }, { label: "Materi", num: true, cell: (c) => `${c.selesai} dari ${c.mat}` }, { label: "Nilai test", num: true, cell: (c) => (c.nilai === null ? "-" : c.nilai) }, { label: "Hasil", badge: (c) => CT[c.test] }],
    rowVerb: (c) => (c.test === "Lulus" ? "Lihat" : "Belajar"), rowPrimary: (c) => c.test !== "Lulus",
    detail: {
        title: (c) => c.nama, meta: (c) => `${c.mat} materi / ${c.soal} soal`, badges: (c) => [CT[c.test]],
        sections: [{ kind: "steps", title: "Tahapan pembelajaran", steps: (c) => steps(["Baca semua materi", "Kerjakan test", "Lulus (nilai minimal 70)"], c.selesai < c.mat ? 0 : c.test === "Lulus" ? 3 : 1, [`${c.selesai} dari ${c.mat} materi`, c.nilai === null ? "Belum dikerjakan" : "Nilai " + c.nilai, ""]) }],
        actions: (c) => [c.selesai < c.mat && { key: "baca", label: "Tandai materi berikutnya selesai", variant: "outline", title: "Tandai materi selesai?", desc: "Materi dihitung sudah dibaca.", note: "none", confirm: "Tandai selesai", closes: false, run: (x) => { x.selesai += 1; return TOAST("Materi " + x.selesai + " dari " + x.mat + " selesai"); } }, c.selesai >= c.mat && c.test !== "Lulus" && { key: "test", label: "Kerjakan test", title: "Kerjakan test?", desc: "Di lab ini nilainya diisi manual untuk mencoba tampilan hasil.", qty: { label: "Nilai test (simulasi)" }, note: "none", confirm: "Kirim jawaban", run: (x, n, q) => { x.nilai = Math.min(100, q); x.test = q >= 70 ? "Lulus" : "Tidak lulus"; return TOAST(q >= 70 ? "Lulus dengan nilai " + q : "Belum lulus, nilai " + q, "KKM 70."); } }],
    },
};
export const lmsadmin = {
    crumb: "Human Resource / Kelola Materi LMS", title: "Kelola Materi LMS", description: "Kelola course, materi, soal test, hasil, dan akses user.", unit: "course", rowLabel: (c) => c.nama,
    rows: crsRows,
    stats: (r) => [{ label: "Course", value: r.length }, { label: "Total materi", value: r.reduce((s, c) => s + c.mat, 0) }, { label: "Total soal", value: r.reduce((s, c) => s + c.soal, 0) }],
    search: { label: "Cari course", placeholder: "Contoh: orientasi", text: (c) => c.nama },
    cols: [{ label: "Course", cell: (c) => c.nama, link: true, bold: true }, { label: "Materi", num: true, cell: (c) => c.mat }, { label: "Soal test", num: true, cell: (c) => c.soal }, { label: "Peserta", num: true, cell: (c) => c.peserta }],
    rowVerb: () => "Kelola",
    detail: {
        title: (c) => c.nama, meta: (c) => `${c.mat} materi / ${c.soal} soal / ${c.peserta} peserta`, badges: () => [],
        sections: [{ kind: "dl", items: (c) => [["Materi", c.mat], ["Soal test", c.soal], ["Peserta terdaftar", c.peserta]] }, { kind: "text", title: "Menu kelola", text: () => "Kelola materi, kelola soal test, lihat hasil test, dan kelola akses user tersedia di aplikasi. Prototipe ini memperlihatkan daftar dan pengelolaan course." }],
        actions: (c) => [{ key: "del", label: "Hapus course", variant: "destructive", title: "Hapus course " + c.nama + "?", desc: "Materi, soal, dan hasil terkait ikut terhapus.", note: "none", confirm: "Ya, hapus", kind: "wait", run: (x) => { crsRows.splice(crsRows.indexOf(x), 1); return TOAST("Course " + x.nama + " dihapus"); } }],
    },
    create: { button: "Tambah course", title: "Tambah course baru", submit: "Simpan course", fields: [{ k: "nama", label: "Nama course", req: true, ph: "Contoh: Orientasi karyawan baru" }, { k: "desc", label: "Deskripsi (boleh dikosongkan)", type: "textarea" }], make: (v) => crs(crsRows.length + 1, v.nama.trim(), 0, 0, "Belum"), toast: (r) => TOAST("Course " + r.nama + " ditambahkan") },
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
        title: (a) => a.nama, meta: (a) => `${a.kode} / ${a.lokasi}`, badges: (a) => [KOND[a.kond], ...(a.qf !== a.qs ? [{ label: "Selisih " + (a.qf - a.qs), tone: "bad" }] : [])],
        sections: [{ kind: "dl", items: (a) => [["Kode aset", a.kode], ["Kategori", a.kat], ["Divisi", a.div], ["Lokasi", a.lokasi], ["Qty set", a.qs], ["Qty found", a.qf], ["Nilai satuan", rupiah(a.nilai)], ["Tgl perolehan", dayOf(a.at)]] }, { kind: "table", title: "Riwayat scan", head: ["Tanggal", "Qty ditemukan", "Oleh", "Keterangan"], num: [1], minWidth: 480, rows: (a) => a.hist.map((h) => [dt(h.at), h.qf, h.by, h.ket]) }],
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

/* ===== Manajemen User ===== */
const ROLE = ["Staff", "SPV", "Kepala Divisi", "Admin HRGA", "Admin QAQC", "Top Management"];
const us = (i, nama, divisi, role, aktif = true) => ({ id: "us" + i, nama, email: nama.toLowerCase().replace(/\W+/g, ".") + "@contoh.id", divisi, role, aktif, at: ago(10 + i * 9) });
const usRows = R([us(1, "Karyawan contoh A", "HRGA", "Admin HRGA"), us(2, "Karyawan contoh B", "HRGA", "Staff"), us(3, "Karyawan contoh C", "Produksi", "Kepala Divisi"), us(4, "Karyawan contoh D", "Produksi", "SPV"), us(5, "Karyawan contoh E", "QAQC", "Admin QAQC"), us(6, "Karyawan contoh F", "QAQC", "Staff"), us(7, "Karyawan contoh G", "Finance", "Kepala Divisi"), us(8, "Karyawan contoh H", "Finance", "Staff"), us(9, "Karyawan contoh I", "Warehouse", "SPV"), us(10, "Karyawan contoh J", "Marketing", "Staff", false), us(11, "Karyawan contoh K", "IT", "Staff"), us(12, "Manajemen contoh A", "Top Management", "Top Management")]);
export const user = {
    crumb: "Human Resource / Manajemen User", title: "Manajemen User", description: "Kelola akun karyawan, divisi, dan role beserta statusnya.", unit: "user", rowLabel: (u) => u.nama,
    rows: usRows, minWidth: 880,
    stats: (r) => [{ label: "Total user", value: r.length }, { label: "Aktif", value: r.filter((u) => u.aktif).length, tone: "ok" }, { label: "Nonaktif", value: r.filter((u) => !u.aktif).length, tone: "wait" }, { label: "Kepala divisi", value: r.filter((u) => u.role === "Kepala Divisi").length }],
    search: { label: "Cari nama, email, atau divisi", placeholder: "Contoh: karyawan contoh a", text: (u) => [u.nama, u.email, u.divisi].join(" ") },
    filters: [{ key: "div", label: "Divisi", empty: "Semua divisi", options: opt([...new Set(usRows.map((u) => u.divisi))].sort()), test: eq("divisi") }, { key: "role", label: "Role", empty: "Semua role", options: opt(ROLE), test: eq("role") }, { key: "st", label: "Status", empty: "Semua status", options: [{ value: "1", label: "Aktif" }, { value: "0", label: "Nonaktif" }], test: (u, v) => String(u.aktif ? 1 : 0) === v }],
    cols: [{ label: "Karyawan", cell: (u) => u.nama, link: true, bold: true, sub: (u) => u.email }, { label: "Divisi", cell: (u) => u.divisi }, { label: "Role", cell: (u) => u.role }, { label: "Status", badge: (u) => (u.aktif ? { label: "Aktif", tone: "ok" } : { label: "Nonaktif", tone: "info" }) }, { label: "Dibuat", nowrap: true, cell: (u) => dayOf(u.at) }],
    rowVerb: () => "Kelola",
    detail: { title: (u) => u.nama, meta: (u) => `${u.email} / ${u.divisi}`, badges: (u) => [u.aktif ? { label: "Aktif", tone: "ok" } : { label: "Nonaktif", tone: "info" }], sections: [{ kind: "dl", items: (u) => [["Nama", u.nama], ["Email", u.email], ["Divisi", u.divisi], ["Role", u.role], ["Dibuat", dayOf(u.at)]] }],
        actions: (u) => [{ key: "pw", label: "Reset kata sandi", variant: "outline", title: "Reset kata sandi " + u.nama + "?", desc: "Tautan atur ulang dikirim ke email karyawan.", note: "none", confirm: "Kirim tautan", closes: false, run: (x) => TOAST("Tautan reset dikirim ke " + x.email) }, { key: "tog", label: u.aktif ? "Nonaktifkan" : "Aktifkan", variant: u.aktif ? "destructive" : "default", title: (u.aktif ? "Nonaktifkan " : "Aktifkan ") + u.nama + "?", desc: u.aktif ? "Karyawan tidak bisa masuk ke aplikasi." : "Karyawan bisa masuk kembali.", note: "none", confirm: "Ya", closes: false, kind: u.aktif ? "wait" : "ok", run: (x) => { x.aktif = !x.aktif; return TOAST(x.nama + (x.aktif ? " diaktifkan" : " dinonaktifkan")); } }] },
    create: { button: "Tambah user baru", title: "Tambah user baru", submit: "Simpan user", fields: [{ k: "nama", label: "Nama lengkap", req: true }, { k: "divisi", label: "Divisi", type: "select", options: [...new Set(usRows.map((u) => u.divisi))].sort(), req: true }, { k: "role", label: "Role", type: "select", options: ROLE, req: true }], make: (v) => us(usRows.length + 1, v.nama.trim(), v.divisi, v.role), toast: (r) => TOAST("User " + r.nama + " ditambahkan", r.email) },
};
