/*
 * Data contoh halaman Daily Activity (bukan data asli). Jenis aktivitas, batas karakter (uraian 25, hasil 100), dan batas lampiran
 * mengikuti Pages/DailyActivity/Index.vue di aplikasi HRGA. Aktivitas dibuat relatif terhadap bulan berjalan supaya kalender
 * selalu terisi. Hidup di memori halaman.
 */
import { reactive } from "vue";

export const TYPES = [
    { value: "rapat", label: "Rapat", short: "Rapat" },
    { value: "dinas_luar", label: "Dinas Luar / Visit / Kunjungan", short: "Dinas Luar" },
    { value: "tugas_harian", label: "Tugas Harian", short: "Tugas" },
    { value: "pelatihan", label: "Pelatihan / Sosialisasi", short: "Pelatihan" },
    { value: "lembur", label: "Lembur", short: "Lembur" },
    { value: "loyalitas", label: "Loyalitas", short: "Loyalitas" },
];
export const typeOf = (v) => TYPES.find((t) => t.value === v);
export const MIN_DESC = 25;
export const MIN_RESULT = 100;
export const MAX_FILE = 3 * 1024 * 1024;
export const SHIFT_MINUTES = 8 * 60;
export const DIVISI = "HRGA";

export const ymd = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const fromYmd = (s) => new Date(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10));
export const dayLong = (s) => fromYmd(s).toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
export const dur = (m) => (m >= 60 ? `${Math.floor(m / 60)} jam${m % 60 ? " " + (m % 60) + " menit" : ""}` : `${m} menit`);

const today = new Date();
const dayAgo = (n) => ymd(new Date(today.getFullYear(), today.getMonth(), today.getDate() - n));
const D = "Rincian kegiatan dicatat singkat namun jelas supaya mudah dibaca atasan saat evaluasi harian.";
const R = "Hasil kegiatan sudah dituliskan dengan cukup lengkap: apa yang selesai, kendala yang ditemui, dan tindak lanjut yang disepakati bersama pihak terkait agar tidak terulang.";

// [selisih hari dari hari ini, jenis, menit, uraian, kritik saran]
const SEED = [
    [0, "rapat", 90, "Rapat koordinasi mingguan tim HRGA membahas jadwal kerja dan evaluasi kebersihan area kantor.", ""],
    [0, "tugas_harian", 120, "Memeriksa kelengkapan dokumen karyawan baru dan memperbarui daftar absensi bulan berjalan.", ""],
    [1, "pelatihan", 180, "Mengikuti sosialisasi kebijakan K3 terbaru bersama seluruh divisi di ruang meeting besar.", "Materi bisa dibagikan sebelum sesi."],
    [1, "tugas_harian", 150, "Menyusun laporan pemakaian kendaraan operasional dan merekap permintaan booking minggu ini.", ""],
    [2, "dinas_luar", 300, "Kunjungan ke kantor cabang untuk memeriksa kondisi fasilitas dan mencatat kebutuhan perbaikan.", ""],
    [3, "tugas_harian", 240, "Menindaklanjuti laporan kerusakan fasilitas dan berkoordinasi dengan vendor pendingin ruangan.", ""],
    [3, "rapat", 60, "Rapat singkat dengan divisi purchasing mengenai pengadaan perlengkapan kebersihan.", ""],
    [5, "lembur", 150, "Lembur menyiapkan ruangan dan perlengkapan untuk kunjungan tamu besar keesokan harinya.", ""],
    [6, "tugas_harian", 210, "Mengelola surat masuk dan keluar, serta memperbarui arsip dokumen perusahaan.", ""],
    [8, "pelatihan", 120, "Pelatihan penggunaan sistem pencatatan aset digital untuk staf baru di divisi HRGA.", ""],
    [9, "loyalitas", 90, "Membantu persiapan acara kebersamaan karyawan di luar jam kerja sebagai bentuk loyalitas.", ""],
    [10, "tugas_harian", 180, "Merekap data absensi dan lembur seluruh karyawan untuk keperluan penggajian bulan ini.", ""],
];

export const daily = reactive({
    list: SEED.map(([n, type, minutes, description, feedback], i) => ({
        id: "da" + (i + 1), date: dayAgo(n), type, minutes, description, result: R, feedback, attachment: i === 4 ? "foto-kunjungan-cabang.jpg" : "",
    })),
});

export function tambah(f) {
    const a = { id: "da" + (daily.list.length + 1), date: f.date, type: f.type, minutes: Number(f.minutes), description: f.description.trim(), result: f.result.trim(), feedback: f.feedback.trim(), attachment: f.attachment || "" };
    daily.list.unshift(a);
    return a;
}
export const statistik = () => {
    const t = ymd(today);
    const hariIni = daily.list.filter((a) => a.date === t);
    const used = hariIni.filter((a) => a.type !== "lembur").reduce((s, a) => s + a.minutes, 0);
    const lembur = hariIni.filter((a) => a.type === "lembur").reduce((s, a) => s + a.minutes, 0);
    const sisa = SHIFT_MINUTES - used;
    return { hariIni: hariIni.length, total: daily.list.length, sisa, lembur, minutesToday: used };
};
export const todayStr = () => ymd(today);
