/*
 * Data contoh dan aturan halaman KPI Saya (Pages/Kpi/Index.vue di aplikasi HRGA). Skor komponen = bobot x pencapaian, dibatasi 0
 * sampai bobot; total skor = jumlah skor komponen; grade A sampai E menurut rentang yang sama dengan aplikasi asli.
 * Tiga tab: KPI Saya (penilaian yang diterima dari atasan dan rekan, hanya bisa dilihat), KPI Rekan (evaluasi yang saya buat untuk
 * rekan), KPI Bawahan (evaluasi untuk bawahan, bisa diedit sebelum disetujui). Semua nama dan angka adalah data contoh.
 */
import { reactive } from "vue";

export const STATUS = {
    draft: { label: "Draft", tone: "info" },
    submit: { label: "Terkirim", tone: "wait" },
    approved: { label: "Selesai", tone: "ok" },
    rejected: { label: "Ditolak", tone: "bad" },
};
export const GRADES = [
    { grade: "A", min: 90, range: "90 - 100", label: "Sangat Baik", tone: "ok" },
    { grade: "B", min: 80, range: "80 - 89", label: "Baik", tone: "ok" },
    { grade: "C", min: 70, range: "70 - 79", label: "Cukup", tone: "wait" },
    { grade: "D", min: 60, range: "60 - 69", label: "Kurang", tone: "wait" },
    { grade: "E", min: 0, range: "0 - 59", label: "Sangat Kurang", tone: "bad" },
];
export const gradeOf = (n) => GRADES.find((g) => Number(n) >= g.min) || GRADES[4];
export const fmt = (n) => (n === null || n === undefined ? "-" : Number(n).toFixed(2));
export const FREKUENSI = ["Bulanan", "Kuartalan", "Tahunan"];
export const PERIODE = ["November 2026", "Oktober 2026", "September 2026", "Agustus 2026", "Juli 2026", "Juni 2026"];
export const RECIPIENTS = { peer: ["Rekan contoh B", "Rekan contoh C", "Rekan contoh D"], leader: ["Bawahan contoh E", "Bawahan contoh F", "Bawahan contoh G"] };

// pencapaian = realisasi / target (komponen yang makin kecil makin baik memakai invert)
export function pencapaian(c, key = "real") {
    const r = c[key];
    if (r === "" || r === null || r === undefined || !Number(c.target)) return null;
    const p = c.invert ? (Number(c.target) / Math.max(Number(r), 0.0001)) * 100 : (Number(r) / Number(c.target)) * 100;
    return Math.max(0, p);
}
export function skor(c, key = "real") {
    const p = pencapaian(c, key);
    if (p === null) return null;
    return Math.min(Math.max(Number(c.bobot) * (p / 100), 0), Number(c.bobot));
}
export const total = (comps, key = "real") => comps.reduce((s, c) => s + (skor(c, key) ?? 0), 0);
export const totalBobot = (comps) => comps.reduce((s, c) => s + (Number(c.bobot) || 0), 0);

const C = (nama, deskripsi, bobot, target, satuan, real, o = {}) => ({ nama, deskripsi, bobot, target, satuan, real, ...o });
const base = () => [
    C("Ketepatan penyelesaian tugas", "Persentase tugas selesai sebelum tenggat", 30, 95, "%", 84),
    C("Kehadiran dan disiplin", "Kehadiran tepat waktu dalam periode", 20, 100, "%", 94),
    C("Kualitas pekerjaan", "Pekerjaan tanpa revisi besar dari atasan", 25, 90, "%", 78),
    C("Inisiatif dan perbaikan", "Jumlah usulan perbaikan yang dijalankan", 15, 4, "usulan", 3),
    C("Keluhan internal", "Jumlah keluhan yang diterima (makin sedikit makin baik)", 10, 2, "keluhan", 3, { invert: true }),
];
const bump = (comps, d) => comps.map((c) => ({ ...c, real: c.invert ? Math.max(0, c.real - Math.round(d / 4)) : Math.min(c.target * 1.1, +(c.real + d).toFixed(1)) }));
let seq = 0;
function K(periode, status, o = {}) {
    const komponen = o.komponen || base();
    const k = {
        id: "kpi" + ++seq, periode, frekuensi: o.frekuensi || "Bulanan", divisi: "HRGA", unit: o.unit || "", jabatan: o.jabatan || "Staff contoh", status, user: o.user || "",
        komponen, leaderComps: o.leaderComps || null, peerComps: o.peerComps || null, catatan: o.catatan || "", hidden: false,
    };
    return k;
}

export const kpiStore = reactive({
    my: [
        K("November 2026", "approved", { leaderComps: bump(base(), 2), peerComps: bump(base(), 1), catatan: "Pertahankan ketepatan waktu. Keluhan internal perlu ditekan bulan depan." }),
        K("Oktober 2026", "approved", { leaderComps: bump(base(), 4), peerComps: bump(base(), 3), catatan: "Hasil baik, inisiatif perbaikan meningkat." }),
        K("September 2026", "approved", { leaderComps: bump(base(), -6), peerComps: null, catatan: "Perlu perhatian pada kualitas pekerjaan." }),
        K("Agustus 2026", "submit", { leaderComps: null, peerComps: bump(base(), 0) }),
        K("Juli 2026", "approved", { leaderComps: bump(base(), 5), peerComps: bump(base(), 2) }),
        K("Juni 2026", "approved", { leaderComps: bump(base(), 1), peerComps: bump(base(), 1) }),
    ],
    peer: [
        K("November 2026", "approved", { user: "Rekan contoh B", peerComps: bump(base(), 3) }),
        K("Oktober 2026", "submit", { user: "Rekan contoh C", peerComps: bump(base(), -2) }),
    ],
    leader: [
        K("November 2026", "draft", { user: "Bawahan contoh E", leaderComps: bump(base(), 1) }),
        K("November 2026", "submit", { user: "Bawahan contoh F", leaderComps: bump(base(), 4) }),
        K("Oktober 2026", "approved", { user: "Bawahan contoh E", leaderComps: bump(base(), 2) }),
        K("Oktober 2026", "approved", { user: "Bawahan contoh G", leaderComps: bump(base(), -9) }),
    ],
});

export const newComponents = () => [C("", "", 0, "", "%", ""), C("", "", 0, "", "%", "")];
export function scoreOf(k, tab) {
    if (tab === "my") return k.status === "approved" ? total(k.leaderComps || k.peerComps || k.komponen) : null;
    return total(k.leaderComps || k.peerComps || k.komponen);
}
export function simpanKpi(tab, f, status) {
    const list = kpiStore[tab];
    const comps = f.komponen.map((c) => ({ ...c }));
    const key = tab === "leader" ? "leaderComps" : "peerComps";
    if (f.id) {
        const k = list.find((x) => x.id === f.id);
        Object.assign(k, { periode: f.periode, frekuensi: f.frekuensi, jabatan: f.jabatan, user: f.user, status, [key]: comps });
        return k;
    }
    const k = K(f.periode, status, { user: f.user, frekuensi: f.frekuensi, jabatan: f.jabatan, komponen: comps, [key]: comps });
    list.unshift(k);
    return k;
}
