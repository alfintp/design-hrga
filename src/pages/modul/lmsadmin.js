/*
 * Kelola Materi LMS: empat sub-halaman per course, mengikuti Admin/Lms di aplikasi HRGA
 * (Materials, Questions, TestResults, UserAccess). Isinya data contoh yang dibangkitkan dari id course,
 * jadi tiap course punya isi sendiri. Tingkat kemiripan sengaja ringan: kolom, filter, dan tombol utama.
 */
import { crsRows } from "./hr.js";
import { routerState } from "@/shims/router-state.js";
import { R, ago, dt, opt } from "./util.js";

const TOAST = (title, desc = "") => ({ title, desc });
const DIVISI = ["HRGA", "Produksi", "QAQC", "Warehouse", "Finance", "Sales"];
const KKM = 70;

const courseId = () => routerState.path.split("/")[3] || "";
const course = () => crsRows.find((c) => c.id === courseId());
const seed = (id) => +String(id).replace(/\D/g, "") || 1;
/* Satu set baris per course dan jenis, dibuat sekali lalu dipakai ulang supaya perubahan bertahan selama sesi. */
const cache = new Map();
const rowsFor = (kind, make) => {
    const k = kind + ":" + courseId();
    if (!cache.has(k)) cache.set(k, R(make(course(), seed(courseId()))));
    return cache.get(k);
};
const head = (kind, title, extra) => {
    const c = course();
    return {
        back: "lmsadmin", backLabel: "Kelola Materi LMS",
        crumb: "Human Resource / Kelola Materi LMS / " + kind,
        title: title + ": " + (c ? c.nama : "course tidak ditemukan"),
        ...extra,
    };
};

/* ===== Materi ===== */
const MAT_NAMA = ["Pengenalan", "Prosedur dasar", "Studi kasus", "Aturan keselamatan", "Alur kerja harian", "Ringkasan dan evaluasi", "Contoh penerapan", "Daftar istilah", "Tanya jawab"];
const mat = (i, judul, isi, file) => ({ id: "mt" + i, judul, isi, urutan: i, file });
export const lmsMateri = () => {
    const rows = rowsFor("mat", (c) => Array.from({ length: c?.mat || 0 }, (_, k) => mat(k + 1, MAT_NAMA[k % MAT_NAMA.length], "Isi materi " + (k + 1) + " untuk course ini.", "materi-" + (k + 1) + ".pdf")));
    return {
        ...head("Materi", "Kelola materi", {
            description: "Atur materi pembelajaran yang dibaca peserta pada course ini. Urutan menentukan susunan di halaman peserta.",
            unit: "materi", rowLabel: (m) => m.judul, rows,
            stats: (r) => [{ label: "Total materi", value: r.length }, { label: "Dengan berkas", value: r.filter((m) => m.file).length }],
            search: { label: "Cari materi", placeholder: "Cari judul materi", text: (m) => m.judul + " " + m.isi },
            cols: [{ label: "Urutan", num: true, cell: (m) => m.urutan }, { label: "Materi", cell: (m) => m.judul, bold: true, sub: (m) => m.isi }, { label: "Berkas", cell: (m) => m.file || "Tanpa berkas" }],
            rowVerb: () => "Edit atau hapus",
            detail: {
                title: (m) => m.judul, meta: (m) => "Urutan " + m.urutan, badges: () => [],
                sections: [{ kind: "dl", items: (m) => [["Judul", m.judul], ["Isi materi", m.isi], ["Urutan", m.urutan], ["Berkas", m.file || "Tanpa berkas"]] }],
                actions: (m) => [
                    { key: "edit", label: "Edit materi", variant: "outline", edit: true },
                    { key: "del", label: "Hapus materi", variant: "destructive", title: "Hapus materi " + m.judul + "?", desc: "Materi hilang dari halaman peserta.", note: "none", confirm: "Ya, hapus", kind: "wait", run: (x) => { rows.splice(rows.indexOf(x), 1); return TOAST("Materi " + x.judul + " dihapus"); } },
                ],
            },
            edit: { title: "Edit materi", desc: (m) => m.judul, submit: "Simpan perubahan", load: (m) => ({ judul: m.judul, isi: m.isi, urutan: String(m.urutan), sop: "" }), save: (m, v) => Object.assign(m, { judul: v.judul.trim(), isi: v.isi.trim(), urutan: Number(v.urutan) }), toast: (m) => TOAST("Perubahan materi " + m.judul + " disimpan") },
            create: {
                button: "Tambah materi", title: "Tambah materi", submit: "Simpan materi",
                fields: [
                    { k: "sop", label: "SOP terkait (boleh dikosongkan)", ph: "Ketik nomor atau judul SOP", hint: "Isi bila materi ini mengacu pada dokumen SOP yang sudah terbit." },
                    { k: "judul", label: "Judul materi", req: true, ph: "Contoh: Pengenalan K3" },
                    { k: "isi", label: "Isi materi", type: "textarea", req: true },
                    { k: "urutan", label: "Urutan", type: "number", req: true },
                ],
                make: (v) => ({ ...mat(Math.max(0, ...rows.map((m) => +m.id.slice(2))) + 1, v.judul.trim(), v.isi.trim(), ""), urutan: Number(v.urutan) }),
                toast: (r) => TOAST("Materi " + r.judul + " ditambahkan", "Berkas tidak diunggah di prototipe."),
            },
        }),
    };
};

/* ===== Soal ===== */
const OPS = ["A", "B", "C", "D"];
const soal = (i, tanya, div, benar) => ({ id: "sl" + i, no: i, tanya, div, benar, opsi: OPS.map((o) => "Pilihan " + o + " untuk soal " + i) });
export const lmsSoal = () => {
    const rows = rowsFor("soal", (c, sd) => Array.from({ length: c?.soal || 0 }, (_, k) => soal(k + 1, "Pertanyaan contoh nomor " + (k + 1) + " untuk course ini?", k % 3 === 0 ? "Semua divisi" : DIVISI[(k + sd) % DIVISI.length], OPS[(k + sd) % 4])));
    return {
        ...head("Soal", "Kelola soal test", {
            description: "Atur bank soal pilihan ganda untuk test course ini. Peserta lulus bila nilainya mencapai KKM " + KKM + ".",
            headActions: [{ label: "Lihat contoh halaman tes", page: "lmstest/" + courseId() + "/admin" }],
            unit: "soal", rowLabel: (s) => "Soal " + s.no, rows,
            stats: (r) => [{ label: "Total soal", value: r.length }, { label: "Syarat lulus", value: Math.ceil(r.length * KKM / 100), unit: "soal benar", caption: "KKM " + KKM }],
            search: { label: "Cari soal", placeholder: "Cari soal...", text: (s) => s.tanya },
            filters: [{ key: "dv", label: "Divisi", empty: "Semua divisi", options: opt(["Semua divisi", ...DIVISI]), test: (s, v) => s.div === v }],
            cols: [{ label: "No", num: true, cell: (s) => s.no }, { label: "Pertanyaan", cell: (s) => s.tanya, bold: true, sub: (s) => "Jawaban benar: " + s.benar + ". " + s.opsi[OPS.indexOf(s.benar)] }, { label: "Divisi", cell: (s) => s.div }],
            rowVerb: () => "Lihat soal",
            detail: {
                title: (s) => "Soal " + s.no, meta: (s) => s.div, badges: () => [],
                sections: [{ kind: "text", title: "Pertanyaan", text: (s) => s.tanya }, { kind: "list", title: "Pilihan jawaban", items: (s) => s.opsi.map((o, k) => ({ head: OPS[k] + ". " + o, badge: OPS[k] === s.benar ? { label: "Jawaban benar", tone: "ok" } : undefined })) }],
                actions: (s) => [
                    { key: "edit", label: "Edit soal", variant: "outline", edit: true },
                    { key: "del", label: "Hapus soal", variant: "destructive", title: "Hapus soal " + s.no + "?", desc: "Soal hilang dari bank soal course ini.", note: "none", confirm: "Ya, hapus", kind: "wait", run: (x) => { rows.splice(rows.indexOf(x), 1); return TOAST("Soal " + x.no + " dihapus"); } },
                ],
            },
            edit: { title: "Edit soal", desc: (s) => "Soal " + s.no, submit: "Simpan perubahan", load: (s) => ({ tanya: s.tanya, a: s.opsi[0], b: s.opsi[1], c: s.opsi[2], d: s.opsi[3], benar: s.benar, div: s.div }), save: (s, v) => Object.assign(s, { tanya: v.tanya.trim(), opsi: [v.a, v.b, v.c, v.d], benar: v.benar, div: v.div }), toast: (s) => TOAST("Perubahan soal " + s.no + " disimpan") },
            create: {
                button: "Tambah soal", title: "Tambah soal", submit: "Simpan soal",
                fields: [
                    { k: "tanya", label: "Pertanyaan", type: "textarea", req: true },
                    { k: "a", label: "Pilihan A", req: true }, { k: "b", label: "Pilihan B", req: true }, { k: "c", label: "Pilihan C", req: true }, { k: "d", label: "Pilihan D", req: true },
                    { k: "benar", label: "Jawaban benar", type: "select", req: true, options: OPS },
                    { k: "div", label: "Divisi", type: "select", req: true, options: ["Semua divisi", ...DIVISI] },
                ],
                make: (v) => ({ ...soal(rows.length + 1, v.tanya.trim(), v.div, v.benar), id: "sl" + (Math.max(0, ...rows.map((s) => +s.id.slice(2))) + 1), opsi: [v.a, v.b, v.c, v.d] }),
                toast: (r) => TOAST("Soal " + r.no + " ditambahkan"),
            },
        }),
    };
};

/* ===== Hasil test ===== */
const NAMA = ["Karyawan contoh A", "Karyawan contoh B", "Karyawan contoh C", "Karyawan contoh D", "Karyawan contoh E", "Karyawan contoh F", "Karyawan contoh G", "Karyawan contoh H"];
const hasil = (i, sd) => {
    const n = (i + sd) % 4;
    const skor = n === 0 ? [] : n === 1 ? [62, 78] : n === 2 ? [88] : [55, 61, 64];
    const lulus = skor.some((x) => x >= KKM);
    return { id: "hs" + i, nama: NAMA[i % NAMA.length], email: "user" + (i + 1) + "@contoh.id", div: DIVISI[(i + sd) % DIVISI.length], skor, sem: i % 5 === 4 ? "2025" : "2026", status: !skor.length ? "Belum mengerjakan" : lulus ? "Lulus" : "Tidak lulus", at: ago(i + 1) };
};
const TONE = { Lulus: "ok", "Tidak lulus": "bad", "Belum mengerjakan": "info" };
export const lmsHasil = () => {
    const rows = rowsFor("hasil", (c, sd) => Array.from({ length: 8 }, (_, i) => hasil(i, sd)));
    return {
        ...head("Hasil test", "Hasil test", {
            description: "Pantau hasil test peserta pada course ini. KKM " + KKM + ".",
            unit: "peserta", rowLabel: (h) => h.nama, rows, minWidth: 880,
            stats: (r) => { const done = r.filter((h) => h.skor.length); const all = done.flatMap((h) => h.skor); return [{ label: "Peserta", value: r.length }, { label: "Lulus", value: r.filter((h) => h.status === "Lulus").length, tone: "ok" }, { label: "Tidak lulus", value: r.filter((h) => h.status === "Tidak lulus").length, tone: "bad" }, { label: "Rata-rata nilai", value: all.length ? Math.round(all.reduce((s, x) => s + x, 0) / all.length) : "-" }]; },
            search: { label: "Cari peserta", placeholder: "Ketik nama atau email...", text: (h) => h.nama + " " + h.email },
            filters: [{ key: "sm", label: "Semester", empty: "Semua semester", options: opt(["2026", "2025"]), test: (h, v) => h.sem === v }, { key: "dv", label: "Divisi", empty: "Semua divisi", options: opt(DIVISI), test: (h, v) => h.div === v }],
            cols: [{ label: "Peserta", cell: (h) => h.nama, bold: true, sub: (h) => h.email }, { label: "Divisi", cell: (h) => h.div }, { label: "Percobaan terakhir", cell: (h) => (h.skor.length ? h.skor.length + " x, nilai " + h.skor[h.skor.length - 1] : "-") }, { label: "Status akhir", badge: (h) => ({ label: h.status, tone: TONE[h.status] }) }],
            rowVerb: () => "Detail jawaban",
            detail: {
                title: (h) => h.nama, meta: (h) => h.email + " / " + h.div, badges: (h) => [{ label: h.status, tone: TONE[h.status] }],
                sections: [{ kind: "table", title: "Riwayat percobaan", head: ["Percobaan", "Nilai", "Hasil"], num: [1], minWidth: 380, rows: (h) => h.skor.map((x, k) => ["Percobaan " + (k + 1), x, x >= KKM ? "Lulus" : "Belum lulus"]), show: (h) => h.skor.length }, { kind: "text", text: () => "Peserta ini belum mengerjakan test.", show: (h) => !h.skor.length }],
                actions: () => [],
            },
        }),
    };
};

/* ===== Akses user ===== */
const akses = (i, sd) => ({ id: "ak" + i, nama: NAMA[i % NAMA.length] + (i >= NAMA.length ? " " + (i + 1) : ""), email: "user" + (i + 1) + "@contoh.id", div: DIVISI[(i + sd) % DIVISI.length], aktif: (i + sd) % 3 !== 0, at: ago(i + 2) });
export const lmsAkses = () => {
    const rows = rowsFor("akses", (c, sd) => Array.from({ length: 10 }, (_, i) => akses(i, sd)));
    return {
        ...head("Akses user", "Kelola akses user", {
            description: "Tentukan siapa saja yang boleh membuka course ini.",
            unit: "user", rowLabel: (u) => u.nama, rows,
            stats: (r) => [{ label: "User", value: r.length }, { label: "Aktif", value: r.filter((u) => u.aktif).length, tone: "ok" }, { label: "Nonaktif", value: r.filter((u) => !u.aktif).length }],
            search: { label: "Cari user", placeholder: "Cari nama atau email", text: (u) => u.nama + " " + u.email },
            filters: [{ key: "dv", label: "Divisi", empty: "Semua divisi", options: opt(DIVISI), test: (u, v) => u.div === v }, { key: "st", label: "Status", empty: "Semua status", options: [{ value: "1", label: "Aktif" }, { value: "0", label: "Nonaktif" }], test: (u, v) => String(u.aktif ? 1 : 0) === v }],
            headActions: [
                { label: "Aktifkan semua", run: () => { rows.forEach((u) => (u.aktif = true)); return TOAST("Semua user diaktifkan", "Akses dibuka untuk " + rows.length + " user."); } },
                { label: "Nonaktifkan semua", run: () => { rows.forEach((u) => (u.aktif = false)); return TOAST("Semua user dinonaktifkan"); } },
            ],
            cols: [{ label: "User", cell: (u) => u.nama, bold: true, sub: (u) => u.email }, { label: "Divisi", cell: (u) => u.div }, { label: "Status", badge: (u) => (u.aktif ? { label: "Aktif", tone: "ok" } : { label: "Nonaktif", tone: "info" }) }, { label: "Diaktifkan", cell: (u) => (u.aktif ? dt(u.at) : "-"), nowrap: true }],
            rowVerb: () => "Atur akses",
            detail: {
                title: (u) => u.nama, meta: (u) => u.email + " / " + u.div, badges: (u) => [u.aktif ? { label: "Aktif", tone: "ok" } : { label: "Nonaktif", tone: "info" }],
                sections: [{ kind: "dl", items: (u) => [["Divisi", u.div], ["Akses course", u.aktif ? "Aktif" : "Nonaktif"], ["Diaktifkan", u.aktif ? dt(u.at) : "-"]] }],
                actions: (u) => [{ key: "tog", label: u.aktif ? "Nonaktifkan akses" : "Aktifkan akses", variant: u.aktif ? "outline" : "default", title: (u.aktif ? "Nonaktifkan akses " : "Aktifkan akses ") + u.nama + "?", desc: "Berlaku untuk course ini saja.", note: "none", confirm: "Ya", run: (x) => { x.aktif = !x.aktif; return TOAST(x.nama + (x.aktif ? " diaktifkan" : " dinonaktifkan")); } }],
            },
        }),
    };
};
