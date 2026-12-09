/*
 * Data contoh dan aturan Technical Work Request (TWR, Pages/FacilityDamageReport/Index.vue dan Admin.vue di aplikasi HRGA).
 * Pelapor mengisi laporan kerusakan fasilitas yang ditujukan ke HRGA atau PROTECH. Admin membaca laporan, lalu memprosesnya dengan
 * rencana kerja berurutan (jenis pekerjaan, deadline, catatan) yang dikerjakan sendiri, didelegasikan, atau lewat vendor. Rencana
 * bertanda "Close by user" hanya bisa ditutup oleh pelapor. Semua nama dan isi adalah data contoh yang hidup di memori halaman.
 */
import { reactive } from "vue";

export const DEST = { GA: "HRGA", PROTECH: "PROTECH" };
export const KATEGORI = ["Listrik", "Pendingin ruangan (AC)", "Perpipaan dan air", "Bangunan dan atap", "Mesin dan peralatan", "Perabot dan interior"];
export const PLANT = ["Plant A", "Plant B", "Kantor pusat", "Gudang"];
export const AREA = ["Ruang meeting", "Area produksi", "Kantin", "Toilet", "Lobi dan resepsionis", "Gudang bahan", "Parkiran"];
export const JENIS_KERUSAKAN = ["Rusak ringan", "Rusak sedang", "Rusak berat", "Tidak berfungsi", "Bocor", "Perlu penggantian"];
export const JENIS_PEKERJAAN = ["Perbaikan", "Penggantian komponen", "Pembersihan", "Pengecekan", "Pemesanan material", "Pengecatan"];
export const STATUS = { pending: { label: "Menunggu", tone: "wait" }, processed: { label: "Diproses", tone: "info" }, completed: { label: "Selesai", tone: "ok" } };
export const PLAN_STATUS = { todo: { label: "Belum dikerjakan", tone: "info" }, doing: { label: "Dikerjakan", tone: "wait" }, awaiting: { label: "Menunggu konfirmasi pelapor", tone: "wait" }, done: { label: "Selesai", tone: "ok" } };
export const TINDAKAN = [
    { value: "sendiri", label: "Dikerjakan tim sendiri", hint: "Dikerjakan petugas internal" },
    { value: "delegasi", label: "Didelegasikan", hint: "Diteruskan ke petugas lain" },
    { value: "vendor", label: "Lewat vendor", hint: "Dikerjakan pihak luar" },
];
export const PETUGAS = ["Petugas teknik contoh A", "Petugas teknik contoh B", "Petugas teknik contoh C"];
export const PELAPOR = "Pemohon contoh A";
export const MIN_NOTE = 8;

export const dayOf = (d) => (d ? d.toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" }) : "-");
export const dateTime = (d) => (d ? d.toLocaleString("id-ID", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "-");
export const ymd = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const ago = (d, h = 9) => new Date(2026, 11, 7 - d, h, 10);
let planSeq = 0;
const plan = (jenis, deadline, catatan, status = "todo", closeByUser = false, doneNote = "") => ({ id: "pl" + ++planSeq, jenis, deadline, catatan, status, closeByUser, doneNote });

let seq = 0;
const R = (o) => ({
    id: "TWR-" + String(30 - seq++).padStart(4, "0"), reporter: PELAPOR, division: "HRGA", dest: "GA", read: false, tindakan: "", delegasi: "", vendor: "", adminNote: "", plans: [], keterangan: "", catatan: "", ...o,
});

export const twrStore = reactive({
    list: [
        R({ fasilitas: "AC Ruang Meeting Lt.2", at: ago(0), kategori: "Pendingin ruangan (AC)", plant: "Kantor pusat", area: "Ruang meeting", jenis: "Tidak berfungsi", keterangan: "AC tidak mengeluarkan udara dingin sejak pagi dan terdengar bunyi berdengung.", dest: "GA" }),
        R({ fasilitas: "Lampu area packing", at: ago(1), kategori: "Listrik", plant: "Plant A", area: "Area produksi", jenis: "Perlu penggantian", keterangan: "Tiga lampu TL mati sehingga area packing gelap.", dest: "PROTECH", reporter: "Pemohon contoh B", division: "Produksi" }),
        R({ fasilitas: "Keran wastafel kantin", at: ago(2), kategori: "Perpipaan dan air", plant: "Kantor pusat", area: "Kantin", jenis: "Bocor", keterangan: "Keran bocor terus dan lantai licin.", dest: "GA", read: true }),
        R({ fasilitas: "Atap gudang bahan", at: ago(3), kategori: "Bangunan dan atap", plant: "Gudang", area: "Gudang bahan", jenis: "Bocor", keterangan: "Atap bocor saat hujan, bahan kemasan terkena air.", dest: "PROTECH", reporter: "Pemohon contoh C", division: "Warehouse", read: true,
            tindakan: "vendor", vendor: "Vendor atap contoh", adminNote: "Menunggu survei vendor.", plans: [plan("Pengecekan", "2026-12-09", "Survei lokasi oleh vendor", "doing"), plan("Perbaikan", "2026-12-14", "Penambalan dan pelapisan ulang", "todo", true)] }),
        R({ fasilitas: "Pintu toilet lantai 1", at: ago(4), kategori: "Perabot dan interior", plant: "Kantor pusat", area: "Toilet", jenis: "Rusak sedang", keterangan: "Engsel pintu patah, pintu tidak bisa dikunci.", dest: "GA", read: true,
            tindakan: "sendiri", adminNote: "Dikerjakan tim sendiri.", plans: [plan("Penggantian komponen", "2026-12-08", "Ganti engsel dan gerendel", "awaiting", true, "Engsel dan gerendel sudah diganti, pintu bisa dikunci.")] }),
        R({ fasilitas: "Mesin pengemas sekunder", at: ago(6), kategori: "Mesin dan peralatan", plant: "Plant B", area: "Area produksi", jenis: "Tidak berfungsi", keterangan: "Sensor mesin tidak terbaca sehingga pengemasan berhenti.", dest: "PROTECH", reporter: "Pemohon contoh D", division: "Produksi", read: true,
            tindakan: "delegasi", delegasi: "Petugas teknik contoh B", plans: [plan("Pengecekan", "2026-12-03", "Cek sensor dan kabel", "done", false, "Kabel sensor longgar."), plan("Perbaikan", "2026-12-05", "Pasang ulang kabel", "done", false, "Sudah normal.")] }),
        R({ fasilitas: "Kursi ruang tunggu", at: ago(8), kategori: "Perabot dan interior", plant: "Kantor pusat", area: "Lobi dan resepsionis", jenis: "Rusak ringan", keterangan: "Dua kursi goyang karena baut longgar.", dest: "GA", read: true,
            tindakan: "sendiri", plans: [plan("Perbaikan", "2026-11-30", "Kencangkan baut", "done", true, "Baut sudah dikencangkan.")] }),
        R({ fasilitas: "Lampu parkiran belakang", at: ago(9), kategori: "Listrik", plant: "Kantor pusat", area: "Parkiran", jenis: "Perlu penggantian", keterangan: "Lampu sorot mati, area parkir belakang gelap pada malam hari.", dest: "PROTECH", reporter: "Pemohon contoh E", division: "Security", read: true,
            tindakan: "sendiri", plans: [plan("Penggantian komponen", "2026-11-29", "Ganti lampu sorot", "done", false, "Diganti dengan lampu LED.")] }),
    ],
});

export const planCount = (r) => ({ done: r.plans.filter((p) => p.status === "done").length, total: r.plans.length });
export function statusOf(r) {
    if (!r.plans.length) return "pending";
    return r.plans.every((p) => p.status === "done") ? "completed" : "processed";
}
export function tambah(f, dest) {
    const r = R({ fasilitas: f.fasilitas.trim(), at: new Date(), kategori: f.kategori, plant: f.plant, area: f.area, jenis: f.jenis, keterangan: f.keterangan.trim(), catatan: f.catatan.trim(), dest });
    r.id = "TWR-" + String(Math.max(...twrStore.list.map((x) => +x.id.slice(4))) + 1).padStart(4, "0");
    twrStore.list.unshift(r);
    return r;
}
export const tandaiDibaca = (r) => (r.read = true);
export function proses(r, d) {
    r.tindakan = d.tindakan;
    r.delegasi = d.tindakan === "delegasi" ? d.delegasi : "";
    r.vendor = d.tindakan === "vendor" ? d.vendor.trim() : "";
    r.adminNote = d.catatan.trim();
    r.read = true;
    r.plans = d.plans.map((p, i) => plan(p.jenis, p.deadline, p.catatan.trim(), i === 0 ? "doing" : "todo", p.closeByUser));
}
// Admin menyelesaikan rencana: bila "Close by user", menunggu konfirmasi pelapor, selain itu langsung selesai
export function selesaikanPlan(p, note) {
    p.doneNote = note.trim();
    p.status = p.closeByUser ? "awaiting" : "done";
}
export function mulaiBerikutnya(r) {
    const next = r.plans.find((x) => x.status === "todo");
    if (next && !r.plans.some((x) => x.status === "doing" || x.status === "awaiting")) next.status = "doing";
}
export const konfirmasiPelapor = (r, p) => {
    p.status = "done";
    mulaiBerikutnya(r);
};
export const hitung = () => {
    const l = twrStore.list;
    return { pending: l.filter((r) => statusOf(r) === "pending").length, processed: l.filter((r) => statusOf(r) === "processed").length, completed: l.filter((r) => statusOf(r) === "completed").length, all: l.length, unread: l.filter((r) => !r.read).length };
};
