/*
 * Ticketing IT (menu Hubungi IT di header): kategori, urgensi, status, contoh isian, dan data contoh bersama untuk halaman
 * Buat Laporan, Riwayat Laporan, dan Detail. Isi kategori, urgensi, status, dan contoh isian mengikuti Pages/Ticketing/ticketingMeta.js
 * di aplikasi HRGA. Semua tiket, nama, dan komentar di sini adalah data contoh yang hanya hidup di memori halaman.
 */
import { reactive } from "vue";

export const CATEGORIES = [
    { value: "web_sistem", label: "Web / Sistem", hint: "Aplikasi atau website bermasalah", chart: 1 },
    { value: "hardware", label: "Hardware", hint: "Printer, laptop, komputer, dan perangkat lain", chart: 2 },
    { value: "jaringan", label: "Jaringan", hint: "WiFi, internet, koneksi", chart: 3 },
    { value: "akses_akun", label: "Akses / Akun", hint: "Lupa password, minta akses", chart: 4 },
];
export const URGENCIES = [
    { value: "rendah", label: "Rendah", hint: "Permintaan biasa, tidak mendesak", level: 1 },
    { value: "sedang", label: "Sedang", hint: "Terganggu, tapi pekerjaan masih bisa jalan", level: 2 },
    { value: "tinggi", label: "Tinggi", hint: "Pekerjaan berhenti total", level: 3 },
];
// tone: wait, ok, info (info = Diproses, abu-abu netral). Teks status selalu tertulis.
export const STATUS = {
    baru: { label: "Baru", tone: "wait" },
    diproses: { label: "Diproses", tone: "info" },
    pending: { label: "Pending", tone: "wait" },
    konfirmasi: { label: "Menunggu konfirmasi", tone: "wait" },
    selesai: { label: "Selesai", tone: "ok" },
};
export const EXAMPLES = {
    title: {
        web_sistem: "Contoh: Tombol Simpan di form PRF tidak berfungsi",
        hardware: "Contoh: Printer ruang HRGA tidak bisa mencetak",
        jaringan: "Contoh: WiFi ruang meeting tidak tersambung",
        akses_akun: "Contoh: Tidak bisa login aplikasi HRGA",
        default: "Pilih kategori terlebih dahulu, contoh isian akan menyesuaikan.",
    },
    app_name: "Contoh: Aplikasi HRGA, Accurate, Zoho",
    module_feature: "Contoh: PRF, Digital Checklist, Absensi",
    page_url: "Contoh: tempel alamat halaman yang bermasalah",
    item_type: "Contoh: Printer, Laptop, Komputer",
    location_hardware: "Contoh: Ruang HRGA lantai 2",
    location_jaringan: "Contoh: Ruang meeting, gudang",
    account_system: "Contoh: nama.pengguna@contoh.id",
    image: {
        web_sistem: "Contoh: tangkapan layar halaman yang error atau pesan error yang muncul.",
        hardware: "Contoh: foto perangkat yang bermasalah, lampu indikator, atau hasil cetak yang rusak.",
        jaringan: "Contoh: tangkapan layar pesan koneksi (mis. 'tanpa internet') atau foto perangkat jaringan.",
        akses_akun: "Contoh: tangkapan layar pesan gagal login atau halaman yang tidak bisa diakses.",
        default: "Contoh gambar akan menyesuaikan kategori yang dipilih.",
    },
    description: {
        web_sistem: "Contoh: Saat menekan Simpan di form PRF muncul tulisan error merah dan data tidak tersimpan sejak pagi ini.",
        hardware: "Contoh: Printer di ruang HRGA tidak bisa mencetak, lampu indikator merah berkedip dan dokumen tertahan di antrean.",
        jaringan: "Contoh: WiFi di ruang meeting tidak bisa tersambung, semua perangkat menampilkan tanpa internet sejak pagi.",
        akses_akun: "Contoh: Saya lupa password akun sehingga tidak bisa login sejak kemarin sore, mohon bantuan reset password.",
        default: "Pilih kategori terlebih dahulu, contoh isian akan menyesuaikan.",
    },
};
// Deskripsi minimal 30 huruf (spasi, angka, tanda baca tidak dihitung), sama dengan aturan di server asli.
export const MIN_LETTERS = 30;
export const letterCount = (s) => (String(s || "").match(/\p{L}/gu) || []).length;

export const catOf = (v) => CATEGORIES.find((c) => c.value === v);
export const urgOf = (v) => URGENCIES.find((u) => u.value === v);
export const dayOf = (d) => (d ? d.toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" }) : "-");
export const clockOf = (d) => (d ? d.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }) : "");
export const dateTime = (d) => (d ? d.toLocaleString("id-ID", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "-");

export const PELAPOR = { nama: "Pemohon contoh A", divisi: "HRGA" };
const IT = ["Petugas IT contoh A", "Petugas IT contoh B"];
const ago = (min) => new Date(Date.now() - min * 60000);

/* [kategori, judul, urgensi, status, menit lalu, petugas (indeks atau -1), ada pembaruan, rincian, alasan pending] */
const SEED = [
    ["hardware", "Printer ruang HRGA tidak bisa mencetak", "sedang", "konfirmasi", 3100, 0, true, { item_type: "Printer", location: "Ruang HRGA lantai 2" }],
    ["web_sistem", "Tombol Simpan di form PRF tidak berfungsi", "tinggi", "diproses", 700, 1, true, { app_name: "Aplikasi HRGA", module_feature: "PRF" }],
    ["jaringan", "WiFi ruang meeting tidak tersambung", "sedang", "pending", 2900, 0, false, { location: "Ruang meeting" }, "Menunggu perangkat pengganti dari vendor, estimasi dua hari kerja."],
    ["akses_akun", "Tidak bisa login aplikasi HRGA", "tinggi", "baru", 35, -1, false, { app_name: "Aplikasi HRGA", account_system: "nama.pengguna@contoh.id" }],
    ["hardware", "Layar komputer resepsionis berkedip", "rendah", "selesai", 9000, 1, false, { item_type: "Komputer", location: "Resepsionis" }],
    ["web_sistem", "Halaman Booking lambat dibuka", "rendah", "selesai", 12500, 0, false, { app_name: "Aplikasi HRGA", module_feature: "Booking" }],
    ["jaringan", "Internet gudang sering terputus", "tinggi", "selesai", 15800, 1, false, { location: "Gudang" }],
    ["akses_akun", "Minta akses ke modul Warehouse", "rendah", "selesai", 20100, 0, false, { app_name: "Aplikasi HRGA", account_system: "nama.pengguna@contoh.id" }],
    ["hardware", "Laptop tidak mau menyala setelah mati listrik", "sedang", "selesai", 25000, 1, false, { item_type: "Laptop", location: "Ruang Purchasing" }],
    ["web_sistem", "Ekspor laporan ke Excel gagal", "sedang", "selesai", 30400, 0, false, { app_name: "Aplikasi HRGA", module_feature: "Laporan" }],
    ["hardware", "Pemindai dokumen tidak terbaca komputer", "rendah", "selesai", 36000, 1, false, { item_type: "Pemindai", location: "Ruang arsip" }],
    ["jaringan", "Sinyal WiFi lemah di ruang produksi", "sedang", "selesai", 41000, 0, false, { location: "Ruang produksi" }],
];

const DESC = {
    web_sistem: "Saat membuka halaman tersebut muncul pesan error dan data tidak bisa disimpan. Sudah dicoba muat ulang dan keluar masuk akun, hasilnya sama.",
    hardware: "Perangkat tidak berfungsi seperti biasa sejak pagi. Kabel dan sumber listrik sudah dicek, perangkat sudah dimatikan lalu dinyalakan ulang.",
    jaringan: "Koneksi tidak stabil dan sering terputus sejak beberapa hari terakhir. Beberapa perangkat lain di lokasi yang sama mengalami hal yang sama.",
    akses_akun: "Akun tidak bisa dipakai untuk masuk atau membuka menu yang dibutuhkan untuk pekerjaan. Mohon dibantu pengecekan akses.",
};

function thread(t) {
    const out = [{ type: "status", user: t.nama, at: t.created, meta: { to: "baru" }, body: "Laporan dibuat." }];
    let at = t.created.getTime();
    const step = (m) => new Date((at += m * 60000));
    if (t.status !== "baru") {
        out.push({ type: "status", user: t.assignee, at: step(25), meta: { from: "baru", to: "diproses" }, body: "Tiket diambil dan sedang diproses." });
        out.push({ type: "comment", user: t.assignee, at: step(40), reporter: false, body: "Sudah kami cek. Mohon ditunggu, kami kabari lagi bila ada perkembangan." });
    }
    if (t.status === "pending") out.push({ type: "status", user: t.assignee, at: step(90), meta: { from: "diproses", to: "pending" }, body: t.pendingReason });
    if (t.status === "konfirmasi" || t.status === "selesai") {
        out.push({ type: "status", user: t.assignee, at: step(120), meta: { from: "diproses", to: "konfirmasi" }, body: "Masalah sudah ditangani. Mohon konfirmasi apakah sudah beres." });
    }
    if (t.status === "selesai") out.push({ type: "status", user: t.nama, at: step(300), meta: { from: "konfirmasi", to: "selesai" }, body: "Pelapor mengonfirmasi laporan sudah selesai." });
    return out;
}

function build(row, i, total) {
    const [category, title, urgency, status, minutes, a, unread, extra, pendingReason] = row;
    const created = ago(minutes);
    const t = {
        id: "TKT-" + String(total - i).padStart(4, "0"),
        category, title, urgency, status, created, unread,
        nama: PELAPOR.nama, divisi: PELAPOR.divisi,
        assignee: a >= 0 ? IT[a] : "",
        description: DESC[category],
        pendingReason: pendingReason || "",
        confirmDue: status === "konfirmasi" ? new Date(Date.now() + 5 * 86400000 + 6 * 3600000) : null,
        app_name: "", module_feature: "", page_url: "", item_type: "", location: "", account_system: "",
        ...extra,
    };
    t.thread = thread(t);
    return t;
}

export const tiket = reactive({ list: SEED.map((r, i) => build(r, i, SEED.length)) });

export function tambahTiket(f) {
    const n = tiket.list.length + 1;
    const t = {
        id: "TKT-" + String(n).padStart(4, "0"),
        category: f.category, title: f.title.trim(), urgency: f.urgency, status: "baru", created: new Date(), unread: false,
        nama: PELAPOR.nama, divisi: PELAPOR.divisi, assignee: "", description: f.description.trim(), pendingReason: "", confirmDue: null,
        app_name: f.app_name.trim(), module_feature: f.module_feature.trim(), page_url: f.page_url.trim(), item_type: f.item_type.trim(),
        location: f.location.trim(), account_system: f.account_system.trim(), images: f.images || [],
    };
    t.thread = [{ type: "status", user: t.nama, at: t.created, meta: { to: "baru" }, body: "Laporan dibuat." }];
    tiket.list.unshift(t);
    return t;
}
export const cariTiket = (id) => tiket.list.find((t) => t.id === id);

function gantiStatus(t, to, body, user) {
    t.thread.push({ type: "status", user, at: new Date(), meta: { from: t.status, to }, body });
    t.status = to;
    if (to !== "konfirmasi") t.confirmDue = null;
}
export function konfirmasiSelesai(t) {
    gantiStatus(t, "selesai", "Pelapor mengonfirmasi laporan sudah selesai.", t.nama);
}
export function belumSelesai(t, alasan) {
    gantiStatus(t, "diproses", "Pelapor menyatakan belum selesai. Alasan: " + alasan, t.nama);
}
export function komentar(t, body) {
    t.thread.push({ type: "comment", user: t.nama, at: new Date(), reporter: true, body: body.trim() });
}

export const hitung = () => {
    const l = tiket.list;
    const aktif = l.filter((t) => ["baru", "diproses", "pending"].includes(t.status)).length;
    const konfirmasi = l.filter((t) => t.status === "konfirmasi").length;
    return { aktif, konfirmasi, selesai: l.filter((t) => t.status === "selesai").length, semua: l.length, perhatian: l.filter((t) => t.unread || t.status === "konfirmasi").length };
};
