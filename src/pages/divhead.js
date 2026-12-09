/*
 * Data contoh halaman Approval Kepala Divisi (Pages/DivisionHeadApprovals.vue di aplikasi HRGA). Dua jenis pengajuan yang
 * ditinjau kepala divisi: PRF (permintaan pembelian) dan RAB (rencana anggaran biaya, dengan beberapa approver berurutan).
 * Aturan: PRF disetujui dengan prioritas (Urgent atau Tidak mendesak), dikembalikan untuk revisi atau ditolak wajib beralasan.
 * Semua nomor, nama, dan angka adalah data contoh yang hidup di memori halaman.
 */
import { reactive } from "vue";

export const rupiah = (n) => "Rp " + Number(n || 0).toLocaleString("id-ID");
export const MIN_NOTE = 8;
const at = (d, h = 10) => new Date(2026, 10, d, h, 20);

const it = (name, spec, qty, unit, price) => ({ name, spec, qty, unit, price });
const prf = (no, requester, description, items, status, o = {}) => ({
    id: "p" + no, fpp: "FPP-2026-" + String(no).padStart(4, "0"), division: "HRGA", requester, description, items, status,
    priority: o.priority || "", note: o.note || "", at: o.at || at(2 + (no % 20)), decidedAt: o.decidedAt || null,
});
const rab = (no, project, by, division, items, status, approvers, o = {}) => ({
    id: "r" + no, no: "RAB-2026-" + String(no).padStart(4, "0"), project, by, division, items, status, approvers, attachment: o.attachment || "", note: o.note || "",
    at: o.at || at(3 + (no % 20)),
});
const ap = (name, role, status = "pending", d = null, notes = "") => ({ name, role, status, at: d ? at(d) : null, notes });

export const prfStore = reactive({
    list: [
        prf(41, "Pemohon contoh A", "Penggantian perangkat kerja ruang resepsionis yang sudah rusak.", [it("Komputer all in one", "https://contoh.id/produk/aio-24", 1, "unit", 9800000), it("Keyboard dan mouse", "Set kabel, hitam", 1, "set", 260000)], "pending"),
        prf(40, "Pemohon contoh B", "Perlengkapan kebersihan area kantor bulan ini.", [it("Cairan pembersih lantai", "Isi 5 liter", 6, "jerigen", 145000), it("Kain pel microfiber", "Ukuran 40 x 60 cm", 12, "pcs", 35000), it("Tempat sampah injak", "Plastik 20 liter", 4, "pcs", 90000)], "pending"),
        prf(39, "Pemohon contoh C", "Pengadaan rak arsip untuk ruang dokumen.", [it("Rak arsip besi 4 susun", "Tinggi 180 cm", 3, "unit", 1450000)], "pending"),
        prf(38, "Pemohon contoh D", "Konsumsi acara pelatihan karyawan baru.", [it("Paket konsumsi", "Termasuk minuman", 40, "porsi", 38000)], "pending"),
        prf(37, "Pemohon contoh E", "Pembelian alat tulis kantor triwulan.", [it("Kertas A4 80 gram", "Rim", 30, "rim", 54000), it("Bolpoin hitam", "Kotak isi 12", 10, "kotak", 42000)], "approved", { priority: "urgent", note: "Segera, stok hampir habis.", decidedAt: at(9) }),
        prf(36, "Pemohon contoh F", "Pembelian proyektor untuk ruang meeting kecil.", [it("Proyektor 4000 lumen", "Resolusi minimal 1080p", 1, "unit", 8200000)], "approved", { priority: "normal", note: "Sesuai anggaran divisi.", decidedAt: at(8) }),
        prf(35, "Pemohon contoh G", "Pembelian dispenser baru lantai dua.", [it("Dispenser galon bawah", "Panas dan dingin", 2, "unit", 1750000)], "revision", { note: "Mohon lampirkan perbandingan harga dari dua pemasok.", decidedAt: at(7) }),
        prf(34, "Pemohon contoh H", "Pembelian sofa tamu baru.", [it("Sofa tamu 3 dudukan", "Kulit sintetis", 2, "unit", 6500000)], "rejected", { note: "Belum masuk prioritas anggaran tahun ini.", decidedAt: at(6) }),
        prf(33, "Pemohon contoh A", "Pembelian pengharum ruangan otomatis.", [it("Pengharum otomatis", "Isi ulang 300 ml", 8, "unit", 120000)], "approved", { priority: "normal", note: "", decidedAt: at(5) }),
    ],
});

export const rabStore = reactive({
    list: [
        rab(17, "Renovasi ruang tunggu tamu", "Pemohon contoh A", "HRGA", [
            { cat: "Material", name: "Cat dinding", qty: 20, price: 350000 }, { cat: "Material", name: "Keramik lantai", qty: 40, price: 180000 }, { cat: "Jasa", name: "Tukang dan pekerja", qty: 1, price: 6500000 },
        ], "pending", [ap("Kepala divisi contoh", "Kepala Divisi"), ap("GM contoh", "General Manager"), ap("Manajemen contoh A", "Top Management")], { attachment: "gambar-rencana-ruang-tunggu.pdf" }),
        rab(16, "Pengadaan kendaraan operasional", "Pemohon contoh B", "HRGA", [
            { cat: "Aset", name: "Mobil niaga ringan", qty: 1, price: 215000000 }, { cat: "Biaya", name: "Pengurusan surat kendaraan", qty: 1, price: 4500000 },
        ], "pending", [ap("Kepala divisi contoh", "Kepala Divisi"), ap("GM contoh", "General Manager"), ap("Manajemen contoh A", "Top Management")], { attachment: "penawaran-kendaraan.pdf" }),
        rab(15, "Kegiatan kebersamaan akhir tahun", "Pemohon contoh C", "HRGA", [
            { cat: "Konsumsi", name: "Makan siang bersama", qty: 120, price: 55000 }, { cat: "Acara", name: "Sewa tempat dan perlengkapan", qty: 1, price: 9500000 },
        ], "pending", [ap("Kepala divisi contoh", "Kepala Divisi"), ap("GM contoh", "General Manager")]),
        rab(14, "Perawatan taman kantor", "Pemohon contoh D", "HRGA", [
            { cat: "Material", name: "Tanaman dan pupuk", qty: 1, price: 3200000 }, { cat: "Jasa", name: "Jasa perawatan bulanan", qty: 6, price: 1200000 },
        ], "approved", [ap("Kepala divisi contoh", "Kepala Divisi", "approved", 4, "Disetujui."), ap("GM contoh", "General Manager", "approved", 5)]),
        rab(13, "Pembelian peralatan dapur kantor", "Pemohon contoh A", "HRGA", [
            { cat: "Aset", name: "Kulkas dua pintu", qty: 1, price: 5800000 }, { cat: "Aset", name: "Dispenser", qty: 1, price: 1750000 },
        ], "rejected", [ap("Kepala divisi contoh", "Kepala Divisi", "rejected", 3, "Ditunda sampai anggaran tahun depan.")]),
        rab(12, "Pelatihan K3 seluruh karyawan", "Pemohon contoh E", "HRGA", [
            { cat: "Pelatihan", name: "Instruktur dan materi", qty: 1, price: 12500000 }, { cat: "Konsumsi", name: "Konsumsi peserta", qty: 80, price: 40000 },
        ], "approved", [ap("Kepala divisi contoh", "Kepala Divisi", "approved", 2), ap("GM contoh", "General Manager", "approved", 3), ap("Manajemen contoh A", "Top Management", "approved", 4)]),
    ],
});

export const prfTotal = (p) => p.items.reduce((s, i) => s + i.qty * i.price, 0);
export const rabTotal = (r) => r.items.reduce((s, i) => s + i.qty * i.price, 0);
export const PRF_STATUS = { pending: { label: "Menunggu", tone: "wait" }, approved: { label: "Disetujui", tone: "ok" }, revision: { label: "Revisi", tone: "info" }, rejected: { label: "Ditolak", tone: "bad" } };
export const PRIORITY = { urgent: "Mendesak", normal: "Tidak Mendesak" };
export const APPROVER_STATUS = { approved: { label: "Disetujui", tone: "ok" }, rejected: { label: "Ditolak", tone: "bad" }, pending: { label: "Menunggu", tone: "wait" }, waiting_turn: { label: "Belum giliran", tone: "info" } };
export function approverStatus(r, i) {
    const a = r.approvers[i];
    if (a.status !== "pending") return a.status;
    return i > r.approvers.findIndex((x) => x.status === "pending") ? "waiting_turn" : "pending";
}

export function decidePrf(p, kind, note, priority) {
    p.status = { approve: "approved", revise: "revision", reject: "rejected" }[kind];
    p.note = note.trim();
    p.priority = kind === "approve" ? priority : "";
    p.decidedAt = new Date();
}
export function decideRab(r, kind, note) {
    const i = r.approvers.findIndex((a) => a.status === "pending");
    const a = r.approvers[i];
    a.status = kind === "approve" ? "approved" : "rejected";
    a.at = new Date();
    a.notes = note.trim();
    r.status = kind === "reject" ? "rejected" : r.approvers.every((x) => x.status === "approved") ? "approved" : "pending";
}
