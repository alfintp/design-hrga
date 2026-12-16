/*
 * Grup Other, halaman tambahan. Approval Booking (Booking/Approvals.vue di aplikasi asli), Laporan Daily Activity
 * (DailyActivity/SupervisorAdmin.vue), tamu (GuestVisits: Daftarkan Tamu, Approval Kedatangan Tamu oleh satpam, Data Tamu oleh HRGA,
 * dengan satu alur bersama), Digital Sosialisasi (DigitalSosialisasi.vue), dan Pengajuan serta Monitoring Sosialisasi
 * (Socialization). Data contoh yang hidup di memori halaman.
 */
import { Building2, Car, Check, Download, Presentation, Users, X } from "lucide-vue-next";
import { TYPES, typeOf } from "../daily.js";
import { R, ago, dayOf, dt, eq, nextNo, opt, pad } from "./util.js";

const TOAST = (title, desc = "") => ({ title, desc });

/* ===== Approval Booking ===== */
const BS = { wait: { label: "Menunggu", tone: "wait" }, ok: { label: "Disetujui", tone: "ok" }, no: { label: "Ditolak", tone: "bad" } };
const bk = (i, pemesan, divisi, res, hari, jam, keperluan, status, note = "") => ({ id: "bk" + i, no: "BKG-2026-" + pad(i), pemesan, divisi, res, hari, jam, keperluan, status, note, at: ago(i % 6) });
const bkRows = R([bk(14, "Pemohon contoh A", "Purchasing", "Ruang Meeting", ago(-1), "09:00 - 11:00", "Rapat evaluasi pemasok", "wait"), bk(13, "Pemohon contoh B", "Marketing", "Mobil", ago(-2), "08:00 - 16:00", "Kunjungan ke pelanggan di luar kota", "wait"), bk(12, "Pemohon contoh C", "Produksi", "Ruang Rapat Kecil", ago(-1), "13:00 - 14:30", "Briefing shift", "wait"), bk(11, "Pemohon contoh D", "QAQC", "Ruang Meeting", ago(0), "10:00 - 12:00", "Pelatihan analis baru", "ok"), bk(10, "Pemohon contoh E", "Sales", "Mobil", ago(1), "09:00 - 15:00", "Pengiriman sampel", "no", "Mobil sudah dipesan untuk kebutuhan produksi."), bk(9, "Pemohon contoh F", "Finance", "Ruang Rapat Kecil", ago(2), "14:00 - 15:00", "Rekonsiliasi bulanan", "ok")]);
export const appbook = {
    crumb: "Other / Approval Booking", title: "Approval Booking Fasilitas", description: "Setujui atau tolak permintaan booking ruang meeting dan mobil.", unit: "booking", rowLabel: (b) => b.no,
    rows: bkRows,
    filters: [{ key: "st", label: "Status", empty: "Semua", def: "wait", options: [{ value: "wait", label: "Menunggu" }, { value: "ok", label: "Disetujui" }, { value: "no", label: "Ditolak" }], test: eq("status") }],
    emptyTitle: "Tidak ada booking ditemukan.", emptyText: "Ubah filter status untuk melihat booking lain.",
    // Daftar berbentuk kartu seperti aslinya: ikon fasilitas, nama sebagai tautan ke detail, badge status, dua baris keterangan, lalu tombol ikon.
    cards: {
        icon: (b) => (b.res === "Mobil" ? Car : b.res === "Ruang Rapat Kecil" ? Users : b.res === "Ruang Meeting" ? Presentation : Building2),
        title: (b) => b.res, badge: (b) => BS[b.status],
        lines: (b) => [b.no + " · " + b.pemesan + " (" + b.pemesan.toLowerCase().replace(/\s+/g, ".") + "@contoh.id)", b.divisi + " · " + dt(b.at)],
    },
    cols: [
        { label: "Fasilitas", cell: (b) => b.res, link: true, bold: true, sub: (b) => [b.no + " · " + b.pemesan + " (" + b.pemesan.toLowerCase().replace(/\s+/g, ".") + "@contoh.id)"] },
        { label: "Divisi", cell: (b) => b.divisi, sub: (b) => [dt(b.at)] }, { label: "Status", badge: (b) => BS[b.status] },
    ],
    rowActions: (b) => b.status !== "wait" ? [] : [
        { key: "setuju", label: "Setujui", icon: Check, title: "Setujui booking ini?", desc: b.res + ", " + dayOf(b.hari) + " " + b.jam + ".", note: "none", confirm: "Ya, setujui", run: (x) => { x.status = "ok"; return TOAST(x.no + " disetujui", x.pemesan); } },
        { key: "tolak", label: "Tolak", icon: X, variant: "destructive", title: "Alasan Penolakan", desc: "Tolak " + b.no + "? Pemesan perlu tahu alasannya.", note: "required", noteLabel: "Alasan Penolakan", placeholder: "Tulis alasan penolakan...", confirm: "Tolak Booking", kind: "bad", run: (x, n) => { x.status = "no"; x.note = n; return TOAST(x.no + " ditolak", n); } },
    ],
    detail: {
        page: true,
        title: (b) => "Detail Booking: " + b.no, meta: (b) => `${b.pemesan} (${b.divisi}) / diajukan ${dayOf(b.at)}`, badges: (b) => [BS[b.status]],
        sections: [
            { kind: "dl", title: "Informasi booking", items: (b) => [["Fasilitas", b.res], ["Nomor booking", b.no], ["Pemohon", b.pemesan + " (" + b.pemesan.toLowerCase().replace(/\s+/g, ".") + "@contoh.id)"], ["Divisi", b.divisi], ["Diajukan", dt(b.at)], ...(b.status === "wait" ? [] : [["Diproses oleh", "Admin GA contoh · " + dt(new Date(b.at.getTime() + 36e5 * 5))]])] },
            { kind: "dl", title: "Detail jadwal", items: (b) => [["Tanggal", dayOf(b.hari)], ["Jam", b.jam]] },
            { kind: "text", title: "Keperluan", text: (b) => b.keperluan },
            { kind: "note", tone: "wait", text: (b) => "Alasan penolakan: " + b.note, show: (b) => b.status === "no" },
        ],
        actions: (b) => b.status !== "wait" ? [] : [{ key: "tolak", label: "Tolak booking", variant: "destructive", title: "Tolak booking?", desc: "Pemesan perlu tahu alasannya.", note: "required", noteLabel: "Alasan penolakan", placeholder: "Tulis alasan penolakan", confirm: "Tolak booking", kind: "bad", run: (x, n) => { x.status = "no"; x.note = n; return TOAST(x.no + " ditolak", n); } }, { key: "setuju", label: "Setujui", title: "Setujui booking?", desc: "Jadwal masuk ke kalender booking.", note: "none", confirm: "Ya, setujui", run: (x) => { x.status = "ok"; return TOAST(x.no + " disetujui"); } }],
    },
};

/* ===== Laporan Daily Activity ===== */
const STAFF = [["Staf contoh A", "HRGA"], ["Staf contoh B", "HRGA"], ["Staf contoh C", "Produksi"], ["Staf contoh D", "QAQC"], ["Staf contoh E", "Finance"], ["Staf contoh F", "Warehouse"]];
const DU = [["tugas_harian", 120, "Merekap data absensi dan lembur untuk penggajian."], ["rapat", 90, "Rapat koordinasi mingguan tim."], ["dinas_luar", 300, "Kunjungan ke kantor cabang untuk pemeriksaan fasilitas."], ["pelatihan", 180, "Mengikuti sosialisasi kebijakan K3 terbaru."], ["lembur", 150, "Menyiapkan ruangan untuk kunjungan tamu besar."], ["tugas_harian", 210, "Memeriksa kelengkapan dokumen karyawan baru."], ["loyalitas", 90, "Membantu persiapan acara kebersamaan karyawan."], ["rapat", 60, "Rapat singkat dengan divisi purchasing."]];
const dl = (i) => { const [nama, div] = STAFF[i % 6]; const [type, minutes, desc] = DU[i % 8]; return { id: "dl" + i, nama, div, type, minutes, desc, hasil: "Pekerjaan selesai dan hasilnya sudah dilaporkan kepada atasan, termasuk kendala dan tindak lanjutnya.", at: ago(i % 7) }; };
const dlRows = R(Array.from({ length: 24 }, (_, i) => dl(i + 1)));
export const dailylap = {
    crumb: "Other / Laporan Daily Activity", title: "Manajemen Daily Activity", description: "Pantau aktivitas harian staf per divisi: jenis aktivitas, durasi, uraian, dan hasilnya.", unit: "aktivitas", rowLabel: (a) => a.nama + " " + dayOf(a.at),
    rows: dlRows, minWidth: 980,
    headActions: [{ label: "Unduh PDF", icon: Download, run: () => TOAST("Unduhan PDF disimulasikan") }, { label: "Unduh Excel", icon: Download, run: () => TOAST("Unduhan Excel disimulasikan") }],
    stats: (r) => [{ label: "Total aktivitas", value: r.length }, { label: "Hari ini", value: r.filter((a) => dayOf(a.at) === dayOf(ago(0))).length }, { label: "Minggu ini", value: r.filter((a) => a.at >= ago(6)).length }, { label: "Total durasi", value: Math.round(r.reduce((s, a) => s + a.minutes, 0) / 60), unit: "jam" }],
    search: { label: "Cari nama staf atau uraian", placeholder: "Contoh: rapat", text: (a) => a.nama + " " + a.desc },
    filters: [{ key: "div", label: "Divisi", empty: "Semua divisi", options: opt([...new Set(STAFF.map((s) => s[1]))].sort()), test: eq("div") }, { key: "type", label: "Jenis aktivitas", empty: "Semua aktivitas", options: TYPES.map((t) => ({ value: t.value, label: t.label })), test: eq("type") }],
    sort: (a, b) => b.at - a.at,
    cols: [{ label: "Tanggal", nowrap: true, cell: (a) => dayOf(a.at) }, { label: "Nama Staff", cell: (a) => a.nama, link: true, bold: true, sub: (a) => a.div }, { label: "Type", badge: (a) => ({ label: typeOf(a.type).short, tone: a.type === "lembur" ? "wait" : "info" }) }, { label: "Uraian Kegiatan", cell: (a) => a.desc }, { label: "Hasil", cell: (a) => a.hasil }, { label: "Durasi", num: true, cell: (a) => a.minutes + " menit" }, { label: "Kritik & Saran", cell: (a) => (+a.id.slice(2) % 4 === 0 ? "Jadwal rapat mohon lebih awal." : "-") }, { label: "Lampiran", cell: (a) => (+a.id.slice(2) % 5 === 0 ? "laporan-kegiatan.pdf" : "-") }],
    detail: { title: (a) => a.nama, meta: (a) => `${a.div} / ${dayOf(a.at)}`, badges: (a) => [{ label: typeOf(a.type).label, tone: "info" }], sections: [{ kind: "dl", items: (a) => [["Tanggal", dayOf(a.at)], ["Divisi", a.div], ["Jenis", typeOf(a.type).label], ["Durasi", a.minutes + " menit"]] }, { kind: "text", title: "Uraian kegiatan", text: (a) => a.desc }, { kind: "text", title: "Hasil yang dicapai", text: (a) => a.hasil }] },
};

/* ===== Tamu: satu alur untuk Daftarkan Tamu, Approval Kedatangan (satpam), dan Data Tamu (HRGA) ===== */
const GS = { wait: { label: "Menunggu approval HRGA", tone: "wait" }, ok: { label: "Terjadwal", tone: "info" }, in: { label: "Hadir di lokasi", tone: "wait" }, out: { label: "Selesai (check-out)", tone: "ok" }, no: { label: "Ditolak HRGA", tone: "bad" }, absent: { label: "Tidak hadir", tone: "bad" } };
const gt = (i, nama, instansi, bertemu, jam, perlu, status, o = {}) => ({ id: "gt" + i, nama, instansi, bertemu, jam, perlu, status, jumlah: o.jumlah || 1, hari: ago(o.hari ?? -(i % 4)), note: o.note || "", mine: o.mine !== false });
const guests = R([gt(1, "Tamu contoh A", "PT Contoh Pemasok", "Pemohon contoh A", "09:00", "Presentasi produk baru", "wait"), gt(2, "Tamu contoh B", "Universitas Contoh", "Pemohon contoh A", "10:30", "Kunjungan studi mahasiswa", "wait", { jumlah: 12 }), gt(3, "Tamu contoh C", "CV Contoh Mandiri", "Pemohon contoh B", "13:00", "Pembahasan kontrak", "ok", { mine: false }), gt(4, "Tamu contoh D", "Dinas Contoh", "Pemohon contoh A", "08:30", "Inspeksi rutin", "ok"), gt(5, "Tamu contoh E", "PT Contoh Retail", "Pemohon contoh C", "11:00", "Audit pelanggan", "in", { hari: 0, mine: false }), gt(6, "Tamu contoh F", "Vendor Contoh Teknik", "Pemohon contoh A", "09:30", "Servis mesin", "out", { hari: 1 }), gt(7, "Tamu contoh G", "PT Contoh Logistik", "Pemohon contoh B", "14:00", "Negosiasi tarif", "no", { hari: 2, note: "Jadwal bentrok dengan kunjungan lain." }), gt(8, "Tamu contoh H", "Toko Contoh Makmur", "Pemohon contoh C", "10:00", "Pengambilan sampel", "absent", { hari: 3 })]);
const gcols = (extra = []) => [{ label: "Tamu", cell: (g) => g.nama, link: true, bold: true, sub: (g) => g.instansi }, { label: "Bertemu dengan", cell: (g) => g.bertemu }, { label: "Jadwal", cell: (g) => dayOf(g.hari), sub: (g) => g.jam, nowrap: true }, { label: "Keperluan", cell: (g) => g.perlu }, ...extra, { label: "Status", badge: (g) => GS[g.status] }];
const gdetail = (acts) => ({ title: (g) => g.nama, meta: (g) => `${g.instansi} / ${dayOf(g.hari)} ${g.jam}`, badges: (g) => [GS[g.status]], sections: [{ kind: "dl", title: "Informasi kunjungan", items: (g) => [["Tamu", g.nama], ["Asal instansi", g.instansi], ["Jumlah tamu", g.jumlah + " orang"], ["Bertemu dengan", g.bertemu], ["Tanggal", dayOf(g.hari)], ["Jam", g.jam]] }, { kind: "text", title: "Keperluan", text: (g) => g.perlu }, { kind: "note", tone: "wait", text: (g) => g.note, show: (g) => !!g.note }], actions: acts });
export const guest = {
    crumb: "Other / Daftarkan Tamu", title: "Kedatangan Tamu", description: "Daftarkan tamu yang akan berkunjung dan pantau persetujuan sampai tamu selesai berkunjung.", unit: "tamu", rowLabel: (g) => g.nama,
    rows: guests,
    stats: (r) => [{ label: "Menunggu approval", value: r.filter((g) => g.status === "wait").length, tone: "wait" }, { label: "Terjadwal", value: r.filter((g) => g.status === "ok").length }, { label: "Hadir hari ini", value: r.filter((g) => g.status === "in").length, tone: "wait" }, { label: "Selesai", value: r.filter((g) => g.status === "out").length, tone: "ok" }],
    tabs: [{ value: "aktif", label: "Akan datang", match: (g) => ["wait", "ok", "in"].includes(g.status) }, { value: "riwayat", label: "Riwayat", match: (g) => ["out", "no", "absent"].includes(g.status) }, { value: "all", label: "Semua", match: () => true }], tabsLabel: "Status kunjungan",
    search: { label: "Cari nama tamu atau instansi", placeholder: "Contoh: PT Contoh", text: (g) => [g.nama, g.instansi, g.perlu].join(" ") },
    cols: [{ label: "Nama Tamu", cell: (g) => g.nama, link: true, bold: true }, { label: "Asal Instansi", cell: (g) => g.instansi }, { label: "Tanggal", nowrap: true, cell: (g) => dayOf(g.hari) }, { label: "Jam", cell: (g) => g.jam }, { label: "Status", badge: (g) => GS[g.status] }], detail: gdetail(() => []),
    create: { button: "Daftarkan tamu", page: "guest-baru" },
};
export const guestBaru = {
    rows: guests, back: "guest", backLabel: "Kedatangan Tamu", title: "Daftarkan kedatangan tamu", description: "Isi data tamu dan jadwal kunjungannya. HRGA menyetujui lebih dulu, lalu satpam menerima jadwalnya.", submit: "Daftarkan tamu",
    sections: [
        { title: "Jenis kunjungan", fields: [{ k: "jenis", label: "Jumlah tamu", type: "choice", req: true, def: "individu", options: [{ value: "individu", label: "Individu atau bisnis", desc: "Cukup satu perwakilan." }, { value: "rombongan", label: "Rombongan", desc: "Pelajar atau mahasiswa, bisa mengisi banyak orang." }] }] },
        { items: true },
        { title: "Detail kunjungan", desc: "Kolom bertanda bintang wajib diisi.", fields: [{ k: "bertemu", label: "Bertemu dengan", req: true, ph: "Nama karyawan yang akan ditemui", hint: "Karyawan yang dihubungi saat tamu datang." }, { k: "tgl", label: "Rencana kedatangan", type: "date", req: true }, { k: "jam", label: "Estimasi jam kedatangan", type: "time", req: true }, { k: "perlu", label: "Keperluan tamu", type: "textarea", req: true, ph: "Tujuan kunjungan" }] },
    ],
    items: {
        title: "Data tamu", desc: "Satu kotak untuk tiap orang.", noun: "Tamu", addLabel: "Tambah anggota rombongan", max: (v) => (v.jenis === "rombongan" ? 50 : 1), blank: () => ({ nama: "", instansi: "", identitas: "", telp: "" }),
        cols: [{ k: "nama", label: "Nama lengkap tamu", req: true, ph: "Nama lengkap" }, { k: "instansi", label: "Perusahaan atau instansi", req: true, ph: "Nama perusahaan atau instansi" }, { k: "identitas", label: "No. identitas (KTP, SIM, atau paspor)", ph: "Boleh dikosongkan" }, { k: "telp", label: "No. telepon", ph: "Boleh dikosongkan" }],
    },
    make: (v, items) => ({ ...gt(guests.length + 1, items[0].nama.trim(), items[0].instansi.trim(), v.bertemu.trim(), v.jam.trim(), v.perlu.trim(), "wait", { jumlah: items.length }), hari: new Date(v.tgl + "T09:00:00") }),
    toast: (r) => ({ title: "Tamu " + r.nama + " didaftarkan", desc: "Menunggu approval HRGA." }),
};
export const tamu = {
    crumb: "Other / Data Tamu (HRGA)", title: "Kedatangan Tamu (HRGA)", description: "Setujui atau tolak pendaftaran tamu dari karyawan dan pantau semua kunjungan.", unit: "tamu", rowLabel: (g) => g.nama,
    rows: guests,
    stats: (r) => [{ label: "Menunggu approval", value: r.filter((g) => g.status === "wait").length, tone: "wait" }, { label: "Total kunjungan", value: r.length }, { label: "Ditolak", value: r.filter((g) => g.status === "no").length, tone: "bad" }],
    tabs: [{ value: "w", label: "Menunggu approval", match: (g) => g.status === "wait" }, { value: "all", label: "Semua kunjungan", match: () => true }], tabsLabel: "Status pendaftaran",
    search: { label: "Cari tamu, instansi, atau karyawan", placeholder: "Contoh: Pemohon contoh A", text: (g) => [g.nama, g.instansi, g.bertemu].join(" ") },
    cols: gcols(), rowPrimary: (g) => g.status === "wait", rowVerb: (g) => (g.status === "wait" ? "Tinjau" : "Lihat"),
    detail: gdetail((g) => g.status !== "wait" ? [] : [{ key: "reject", label: "Reject", variant: "destructive", title: "Tolak kunjungan tamu?", desc: "Karyawan pendaftar akan diberi tahu.", note: "required", noteLabel: "Catatan", placeholder: "Alasan penolakan", confirm: "Reject", kind: "bad", run: (x, n) => { x.status = "no"; x.note = n; return TOAST("Kunjungan " + x.nama + " ditolak", n); } }, { key: "approve", label: "Approve", title: "Setujui kunjungan tamu?", desc: "Satpam menerima jadwal kedatangan.", note: "optional", noteLabel: "Catatan", placeholder: "Tambahkan catatan", confirm: "Approve", run: (x) => { x.status = "ok"; return TOAST("Kunjungan " + x.nama + " disetujui", "Terjadwal untuk " + dayOf(x.hari) + "."); } }]),
};
export const appguest = {
    crumb: "Other / Approval Kedatangan Tamu", title: "Dashboard Satpam", description: "Setujui kedatangan tamu yang sudah dijadwalkan dan catat check-out saat tamu pulang.", unit: "tamu", rowLabel: (g) => g.nama,
    rows: guests,
    stats: (r) => [{ label: "Terjadwal", value: r.filter((g) => g.status === "ok").length }, { label: "Sedang di lokasi", value: r.filter((g) => g.status === "in").length, tone: "wait" }, { label: "Selesai", value: r.filter((g) => g.status === "out").length, tone: "ok" }, { label: "Tidak hadir", value: r.filter((g) => g.status === "absent").length, tone: "bad" }],
    tabs: [{ value: "ok", label: "Menunggu kedatangan", match: (g) => g.status === "ok" }, { value: "in", label: "Sedang di lokasi", match: (g) => g.status === "in" }, { value: "done", label: "Riwayat", match: (g) => ["out", "absent"].includes(g.status) }], tabsLabel: "Status kedatangan",
    search: { label: "Cari tamu atau karyawan yang ditemui", placeholder: "Contoh: Tamu contoh A", text: (g) => [g.nama, g.instansi, g.bertemu].join(" ") },
    cols: gcols(), rowPrimary: (g) => ["ok", "in"].includes(g.status), rowVerb: (g) => ({ ok: "Tinjau", in: "Check-out" })[g.status] || "Lihat",
    detail: gdetail((g) => g.status === "ok" ? [{ key: "absent", label: "Reject kedatangan", variant: "destructive", title: "Tamu tidak datang?", desc: "Kunjungan ditandai tidak hadir.", note: "optional", noteLabel: "Alasan tamu tidak datang", confirm: "Reject kedatangan", kind: "wait", run: (x, n) => { x.status = "absent"; x.note = n; return TOAST(x.nama + " ditandai tidak hadir"); } }, { key: "arrive", label: "Approve kedatangan", title: "Setujui kedatangan tamu?", desc: "Tamu diizinkan masuk dan tercatat hadir.", note: "optional", noteLabel: "Catatan satpam", confirm: "Approve kedatangan", run: (x) => { x.status = "in"; return TOAST(x.nama + " masuk", "Karyawan yang dituju diberi tahu."); } }] : g.status === "in" ? [{ key: "out", label: "Check-out", title: "Konfirmasi check-out?", desc: "Tamu tercatat sudah meninggalkan lokasi.", note: "optional", noteLabel: "Catatan satpam", confirm: "Konfirmasi check-out", run: (x) => { x.status = "out"; return TOAST(x.nama + " check-out"); } }] : []),
};

/* ===== Digital Sosialisasi ===== */
const PEMBACA = ["Karyawan contoh A", "Karyawan contoh B", "Karyawan contoh C", "Karyawan contoh D", "Karyawan contoh E", "Karyawan contoh F"];
const an = (i, judul, pesan, file, baca) => ({ id: "an" + i, judul, pesan, file, at: ago(i * 6), baca, total: 48 });
const anRows = R([an(1, "Sosialisasi kebijakan cuti akhir tahun", "Mohon dibaca sebelum mengajukan cuti akhir tahun.", "kebijakan-cuti-2026.pdf", 5), an(2, "Pembaruan prosedur keselamatan kerja", "Berlaku mulai awal bulan depan di semua plant.", "prosedur-k3-rev4.pdf", 4), an(3, "Jadwal pemeliharaan sistem", "Aplikasi tidak dapat diakses pada Sabtu malam.", "", 6)]);
export const sos = {
    crumb: "Other / Digital Sosialisasi", title: "Digital Sosialisasi", description: "Kirim pengumuman atau file sosialisasi ke karyawan dan pantau siapa yang sudah membacanya.", unit: "pengumuman", rowLabel: (a) => a.judul,
    rows: anRows,
    stats: (r) => [{ label: "Pengumuman", value: r.length }, { label: "Rata-rata pembaca", value: Math.round((r.reduce((s, a) => s + a.baca / a.total, 0) / r.length) * 100) + "%", caption: "Dari seluruh karyawan" }],
    search: { label: "Cari judul pengumuman", placeholder: "Contoh: kebijakan cuti", text: (a) => a.judul },
    cols: [{ label: "Pengumuman", cell: (a) => a.judul, link: true, bold: true, sub: (a) => a.pesan }, { label: "File", cell: (a) => a.file || "-" }, { label: "Dikirim", nowrap: true, cell: (a) => dayOf(a.at) }, { label: "Pembaca", num: true, cell: (a) => `${a.baca} dari ${a.total}` }],
    rowVerb: () => "Pembaca",
    detail: { title: (a) => a.judul, meta: (a) => `Dikirim ${dayOf(a.at)} / ${a.baca} dari ${a.total} karyawan sudah membaca`, badges: () => [], sections: [{ kind: "text", text: (a) => a.pesan }, { kind: "table", title: "Pembaca", head: ["No", "Nama", "Divisi", "Waktu baca"], minWidth: 480, rows: (a) => PEMBACA.slice(0, Math.min(6, a.baca)).map((n, k) => [k + 1, n, ["HRGA", "Produksi", "QAQC"][k % 3], dt(ago(k, 9 + k))]) }], actions: (a) => [{ key: "del", label: "Hapus pengumuman", variant: "destructive", title: "Hapus pengumuman?", desc: "Pengumuman dan catatan pembacanya dihapus.", note: "none", confirm: "Ya, hapus", kind: "wait", run: (x) => { anRows.splice(anRows.indexOf(x), 1); return TOAST("Pengumuman dihapus"); } }] },
    create: { button: "Kirim pengumuman", title: "Kirim pengumuman", submit: "Kirim ke semua karyawan", fields: [{ k: "judul", label: "Judul pengumuman", req: true, ph: "Contoh: Sosialisasi Kebijakan Cuti 2027" }, { k: "pesan", label: "Pesan singkat (opsional)", type: "textarea", ph: "Tambahkan catatan pengantar" }, { k: "file", label: "Nama file sosialisasi (PDF atau Doc, maks. 10 MB)", ph: "contoh.pdf" }], make: (v) => ({ ...an(anRows.length + 1, v.judul.trim(), v.pesan.trim() || "-", v.file.trim(), 0), at: new Date() }), toast: (r) => TOAST("Pengumuman terkirim", r.judul) },
};

/* ===== Pengajuan dan Monitoring Sosialisasi (data bersama) ===== */
const SS = { req: { label: "Diajukan", tone: "wait" }, ok: { label: "Disetujui", tone: "info" }, done: { label: "Selesai", tone: "ok" } };
const sj = (i, judul, tempat, hari, jam, tujuan, divisi, pic, peserta, status, bukti = "") => ({ id: "sj" + i, judul, tempat, hari: ago(-hari), jam, tujuan, divisi, pengaju: "Pemohon contoh A", pic, peserta, status, bukti });
const sjRows = R([sj(1, "Sosialisasi SOP kebersihan area produksi", "Area produksi", 3, "09:00", "Menyamakan standar kebersihan area produksi.", "Produksi", "PIC contoh A", 40, "ok"), sj(2, "Sosialisasi penggunaan aplikasi HRGA", "Meeting room HRGA", 5, "13:30", "Mengenalkan fitur baru kepada karyawan.", "Semua divisi", "PIC contoh B", 60, "req"), sj(3, "Sosialisasi hasil audit internal", "Ruang meeting besar", -2, "10:00", "Membahas temuan dan tindak lanjut audit.", "QAQC", "PIC contoh C", 25, "done", "daftar-hadir-audit.pdf"), sj(4, "Sosialisasi K3 triwulan", "Aula pabrik", -9, "08:30", "Penyegaran prosedur keselamatan kerja.", "Produksi", "PIC contoh A", 80, "done", "foto-kegiatan-k3.jpg")]);
const scols = [{ label: "Judul", cell: (s) => s.judul, link: true, bold: true, sub: (s) => s.tempat }, { label: "Tanggal", cell: (s) => dayOf(s.hari), sub: (s) => s.jam, nowrap: true }, { label: "Divisi", cell: (s) => s.divisi }, { label: "PIC", cell: (s) => s.pic }, { label: "Peserta", num: true, cell: (s) => s.peserta }, { label: "Status", badge: (s) => SS[s.status] }];
const sdet = (acts) => ({ title: (s) => s.judul, meta: (s) => `${s.tempat} / ${dayOf(s.hari)} ${s.jam}`, badges: (s) => [SS[s.status]], sections: [{ kind: "dl", items: (s) => [["Tempat", s.tempat], ["Tanggal", dayOf(s.hari)], ["Jam", s.jam], ["Divisi", s.divisi], ["Pengaju", s.pengaju], ["PIC", s.pic], ["Peserta", s.peserta]] }, { kind: "text", title: "Tujuan", text: (s) => s.tujuan }, { kind: "note", tone: "info", text: (s) => "Bukti kegiatan: " + s.bukti, show: (s) => !!s.bukti }], actions: acts });
export const sosaju = {
    crumb: "Other / Pengajuan Sosialisasi", title: "Pengajuan Sosialisasi", description: "Ajukan sosialisasi, undang peserta, dan selesaikan dengan bukti kegiatan setelah acara.", unit: "pengajuan", rowLabel: (s) => s.judul,
    rows: sjRows,
    tabs: [{ value: "a", label: "Akan datang", match: (s) => s.status !== "done" }, { value: "d", label: "Selesai", match: (s) => s.status === "done" }], tabsLabel: "Status sosialisasi",
    search: { label: "Cari judul atau tempat", placeholder: "Contoh: SOP kebersihan", text: (s) => [s.judul, s.tempat].join(" ") },
    cols: scols, detail: sdet((s) => s.status === "done" ? [] : [{ key: "fin", label: "Selesaikan", title: "Selesaikan sosialisasi?", desc: "Tuliskan bukti kegiatan, misalnya daftar hadir atau foto.", note: "required", noteLabel: "Bukti kegiatan", placeholder: "Contoh: daftar-hadir.pdf", confirm: "Selesaikan", run: (x, n) => { x.status = "done"; x.bukti = n; return TOAST("Sosialisasi selesai", x.judul); } }]),
    create: { button: "Ajukan sosialisasi baru", title: "Ajukan sosialisasi", submit: "Kirim pengajuan", fields: [{ k: "judul", label: "Judul sosialisasi", req: true, ph: "Contoh: Sosialisasi SOP Kebersihan Area Produksi" }, { k: "tempat", label: "Tempat", req: true, ph: "Contoh: Meeting Room HRGA" }, { k: "tgl", label: "Tanggal", type: "date", req: true }, { k: "jam", label: "Jam", req: true, ph: "09:00" }, { k: "divisi", label: "Divisi peserta", type: "select", options: ["Semua divisi", "Produksi", "QAQC", "HRGA", "Finance"], req: true }, { k: "pic", label: "PIC", req: true, ph: "Nama PIC" }, { k: "tujuan", label: "Tujuan", type: "textarea", req: true, ph: "Apa yang ingin dicapai dari sosialisasi ini?" }], make: (v) => ({ ...sj(sjRows.length + 1, v.judul.trim(), v.tempat.trim(), 2, v.jam.trim(), v.tujuan.trim(), v.divisi, v.pic.trim(), 0, "req"), hari: new Date(v.tgl + "T09:00:00") }), toast: (r) => TOAST("Pengajuan " + r.judul + " terkirim", "Undangan dikirim ke peserta setelah disetujui.") },
};
export const sosmon = {
    crumb: "Other / Monitoring Sosialisasi", title: "Monitoring Sosialisasi", description: "Pantau semua pengajuan sosialisasi lintas divisi beserta status dan bukti kegiatannya.", unit: "sosialisasi", rowLabel: (s) => s.judul,
    rows: sjRows, minWidth: 940,
    stats: (r) => [{ label: "Total pengajuan", value: r.length }, { label: "Akan datang", value: r.filter((s) => s.status !== "done").length, tone: "wait" }, { label: "Selesai", value: r.filter((s) => s.status === "done").length, tone: "ok" }],
    search: { label: "Cari judul, tempat, atau PIC", placeholder: "Contoh: audit", text: (s) => [s.judul, s.tempat, s.pic].join(" ") },
    filters: [{ key: "st", label: "Status", empty: "Semua status", options: Object.entries(SS).map(([value, v]) => ({ value, label: v.label })), test: eq("status") }, { key: "div", label: "Divisi", empty: "Semua divisi", options: opt([...new Set(sjRows.map((s) => s.divisi))]), test: eq("divisi") }],
    cols: [{ label: "Judul", cell: (s) => s.judul, link: true, bold: true }, { label: "Tanggal / Jam", cell: (s) => dayOf(s.hari), sub: (s) => s.jam, nowrap: true }, { label: "Tempat", cell: (s) => s.tempat }, { label: "Tujuan", cell: (s) => s.tujuan }, { label: "Divisi", cell: (s) => s.divisi }, { label: "Pengaju", cell: (s) => s.pengaju }, { label: "PIC", cell: (s) => s.pic }, { label: "Peserta", num: true, cell: (s) => s.peserta }, { label: "Status", badge: (s) => SS[s.status] }, { label: "Bukti", cell: (s) => s.bukti || "-" }], detail: sdet(() => []),
};
