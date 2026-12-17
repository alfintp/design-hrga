/*
 * Data contoh dan aturan Technical Work Request (TWR, Pages/FacilityDamageReport/Index.vue dan Admin.vue di aplikasi HRGA).
 * Pelapor mengisi laporan kerusakan fasilitas yang ditujukan ke HRGA atau PROTECH. Admin membaca laporan, lalu memprosesnya dengan
 * rencana kerja berurutan (jenis pekerjaan, deadline, catatan) yang dikerjakan sendiri, didelegasikan, atau lewat vendor. Rencana
 * bertanda "Close by user" hanya bisa ditutup oleh pelapor. Semua nama dan isi adalah data contoh yang hidup di memori halaman.
 */
import { reactive } from "vue";

export const DEST = { GA: "HRGA", PROTECH: "PROTECH" };
export const KATEGORI_BY = { GA: ["Building", "Fasilitas"], PROTECH: ["Mesin / Alat"] };
export const KATEGORI = ["Building", "Fasilitas", "Mesin / Alat"];
export const PLANT = ["Surabaya SIER", "Surabaya KTT", "Pasuruan", "Jakarta", "Bali"];
export const AREA_BY = {
    "Surabaya SIER": ["Meeting", "Tamu", "Marketing/ Host Live", "Sales/ Marketing (Lt.2)", "FAT", "HRGA", "Direktur", "Mushollah (Lt.2)", "Dapur (Lt.2)", "R. Purchase & Warehouse", "R.Istirahat (Depan)", "Mushollah (Lt.1)", "Lorong Produksi", "Loker 1", "Loker 2", "G. Spearpat (Protecd)", "Bumbu", "Quality Control", "Packing Sekunder", "Antara", "Packing Primer 1", "Packing Primer 2", "Pendingin Cookies", "Oven", "Cetak Cookies", "Formulasi", "G. Pendingin 1", "G. Pendingin 2", "G. Bahan Kemas", "G. Bahan Baku", "Sanitasi", "Produksi Mie/ Pasta", "Rice Crunch", "Pendingin Mie", "formulasi mie", "mixing & cetak mie", "pengering mie", "packing primer cookies", "Packing Mie", "G. Finish Good", "Workshop", "Halaman & Parkir", "Office Produksi"],
    "Surabaya KTT": ["Gudang e-comerce", "Office E-comerce", "Office RND", "Ruang grendland", "Ruang direktur", "Dapur (Lt.1)", "Dapur (Lt.2)", "Wastafel"],
    Pasuruan: ["Halaman Depan", "parkir", "dapur", "area istirahat", "Conveyor 27", "Area Loading", "Area Depan Ruang meeting", "Staff", "Workshop", "Pengupasan", "Penepungan", "Perendaman", "Silo", "Premix Sweet", "Premix Asin", "Formulasi", "Cetak Pasta", "Tepung", "G. Barang Jadi", "G. Bahan Baku", "G. Bahan Kemas", "G. Waste", "Area Cooding", "Loker", "G. Bahan Baku (Dingin)", "G. Barang Jadi Tepung", "Ruang QC", "Area Admin"],
    Bali: ["Parkir & Halaman", "Staff", "G Besar", "G ECM", "Dapur"],
    Jakarta: ["Parkir & Halaman", "Staff", "G. Packing", "G Besar", "Dapur", "R. Bahan Kemas"],
};
export const JENIS_KERUSAKAN = ["Kerusakan Ringan", "Kerusakan Sedang", "Kerusakan Berat", "Tidak Berfungsi", "Aus / Usang"];
export const JENIS_PEKERJAAN = ["Perbaikan", "Penggantian komponen", "Pembersihan", "Pengecekan", "Pemesanan material", "Pengecatan"];
export const STATUS = { pending: { label: "Menunggu", tone: "wait" }, processed: { label: "Sedang Diproses", tone: "info" }, vendor_not_completed: { label: "Belum Selesai (Vendor)", tone: "info" }, completed: { label: "Selesai", tone: "ok" } };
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
        R({ fasilitas: "Pintu gudang belakang", at: ago(6), kategori: "Building", plant: "Surabaya SIER", area: "R. Purchase & Warehouse", jenis: "Kerusakan Sedang", keterangan: "Engsel pintu longgar, pintu sulit ditutup rapat.", dest: "GA", read: true }),
        R({ fasilitas: "Exhaust fan toilet lantai 1", at: ago(9), kategori: "Fasilitas", plant: "Surabaya SIER", area: "Tamu", jenis: "Tidak Berfungsi", keterangan: "Kipas tidak berputar, ruangan pengap.", dest: "GA" }),
        R({ fasilitas: "Kompresor angin line 3", at: ago(7), kategori: "Mesin / Alat", plant: "Pasuruan", area: "Workshop", jenis: "Aus / Usang", keterangan: "Tekanan tidak naik sampai batas, mesin berbunyi kasar.", dest: "PROTECH", reporter: "Pemohon contoh C", division: "Produksi", read: true }),
        R({ fasilitas: "AC Ruang Meeting Lt.2", at: ago(0), kategori: "Fasilitas", plant: "Surabaya SIER", area: "Meeting", jenis: "Tidak Berfungsi", keterangan: "AC tidak mengeluarkan udara dingin sejak pagi dan terdengar bunyi berdengung.", dest: "GA" }),
        R({ fasilitas: "Lampu area packing", at: ago(1), kategori: "Mesin / Alat", plant: "Surabaya SIER", area: "Packing Primer 1", jenis: "Aus / Usang", keterangan: "Tiga lampu TL mati sehingga area packing gelap.", dest: "PROTECH", reporter: "Pemohon contoh B", division: "Produksi" }),
        R({ fasilitas: "Keran wastafel kantin", at: ago(2), kategori: "Building", plant: "Surabaya SIER", area: "Dapur (Lt.2)", jenis: "Kerusakan Sedang", keterangan: "Keran bocor terus dan lantai licin.", dest: "GA", read: true }),
        R({ fasilitas: "Conveyor gudang bahan baku", at: ago(3), kategori: "Mesin / Alat", plant: "Pasuruan", area: "Conveyor 27", jenis: "Kerusakan Berat", keterangan: "Rantai conveyor putus, bahan baku tidak bisa naik ke lantai atas.", dest: "PROTECH", reporter: "Pemohon contoh C", division: "Warehouse", read: true,
            tindakan: "vendor", vendor: "Vendor conveyor contoh", adminNote: "Menunggu survei vendor.", plans: [plan("Pengecekan", "2026-12-09", "Survei lokasi oleh vendor", "doing"), plan("Perbaikan", "2026-12-14", "Penggantian rantai dan setel ulang", "todo", true)] }),
        R({ fasilitas: "Pintu ruang HRGA", at: ago(4), kategori: "Building", plant: "Surabaya SIER", area: "HRGA", jenis: "Kerusakan Sedang", keterangan: "Engsel pintu patah, pintu tidak bisa dikunci.", dest: "GA", read: true,
            tindakan: "sendiri", adminNote: "Dikerjakan tim sendiri.", plans: [plan("Penggantian komponen", "2026-12-08", "Ganti engsel dan gerendel", "awaiting", true, "Engsel dan gerendel sudah diganti, pintu bisa dikunci.")] }),
        R({ fasilitas: "Mesin pengemas sekunder", at: ago(6), kategori: "Mesin / Alat", plant: "Surabaya SIER", area: "Packing Sekunder", jenis: "Tidak Berfungsi", keterangan: "Sensor mesin tidak terbaca sehingga pengemasan berhenti.", dest: "PROTECH", reporter: "Pemohon contoh D", division: "Produksi", read: true,
            tindakan: "delegasi", delegasi: "Petugas teknik contoh B", plans: [plan("Pengecekan", "2026-12-03", "Cek sensor dan kabel", "done", false, "Kabel sensor longgar."), plan("Perbaikan", "2026-12-05", "Pasang ulang kabel", "done", false, "Sudah normal.")] }),
        R({ fasilitas: "Kursi ruang tunggu", at: ago(8), kategori: "Fasilitas", plant: "Surabaya SIER", area: "Tamu", jenis: "Kerusakan Ringan", keterangan: "Dua kursi goyang karena baut longgar.", dest: "GA", read: true,
            tindakan: "sendiri", plans: [plan("Perbaikan", "2026-11-30", "Kencangkan baut", "done", true, "Baut sudah dikencangkan.")] }),
        R({ fasilitas: "Genset cadangan", at: ago(9), kategori: "Mesin / Alat", plant: "Surabaya SIER", area: "Halaman & Parkir", jenis: "Aus / Usang", keterangan: "Genset tidak menyala saat uji mingguan, starter sudah aus.", dest: "PROTECH", reporter: "Pemohon contoh E", division: "Security", read: true,
            tindakan: "sendiri", plans: [plan("Penggantian komponen", "2026-11-29", "Ganti starter genset", "done", false, "Diganti dengan starter baru.")] }),
    ],
});

export const planCount = (r) => ({ done: r.plans.filter((p) => p.status === "done").length, total: r.plans.length });
export function statusOf(r) {
    if (!r.plans.length) return "pending";
    return r.plans.every((p) => p.status === "done") ? "completed" : "processed";
}
// Laporan yang menunggu tindakan lebih dari empat hari kadaluarsa dan terkunci, hanya Admin IT yang bisa membukanya (aturan asli
// dihitung server, angka empat hari adalah tebakan untuk lab). HARI_INI dipatok supaya data contoh tidak berubah tiap hari.
export const HARI_INI = new Date(2026, 11, 7, 12);
export const isExpired = (r) => statusOf(r) === "pending" && !r.unlocked && (HARI_INI - r.at) / 864e5 > 4;
export const bukaKunci = (list) => list.forEach((r) => { r.unlocked = true; });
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
