/*
 * Data Checksheet Produksi SBY dan PSN. Daftar kategori dan form disalin dari Pages/Production/ProductionCheck.vue di aplikasi asli
 * (sbyForms dan psnForms), termasuk pengelompokan dan subkategori cleaning. Isi form belum dibuat di lab. Riwayat, revisi, dan status
 * shift adalah data contoh.
 */
import { reactive } from "vue";
import { ago } from "./modul/util.js";

export const CATS = {
    SBY: [
        { id: "formulasi", label: "Formulasi", icon: "FlaskConical" },
        { id: "mixing", label: "Mixing", icon: "Blend" },
        { id: "packing", label: "Packing", icon: "Package" },
        { id: "proses", label: "Proses", icon: "Flame" },
        { id: "cleaning", label: "Cleaning", icon: "Brush" },
    ],
    PSN: [
        { id: "pengupasan_perendaman", label: "Pengupasan & Perendaman", icon: "Slice" },
        { id: "packing_psn", label: "Packing", icon: "Package" },
        { id: "cleaning_psn", label: "Cleaning", icon: "Brush" },
        { id: "coding_psn", label: "Coding", icon: "Tag" },
        { id: "premix_psn", label: "Premix", icon: "FlaskRound" },
        { id: "penepungan", label: "Penepungan", icon: "Wheat" },
    ],
};
export const CLEANING_SUB = [{ id: "harian", label: "Harian" }, { id: "mingguan", label: "Mingguan" }, { id: "bulanan", label: "Bulanan" }];

const f = (cat, group, title, desc, sub = "") => ({ cat, group, title, desc, sub });
const SBY = [
    f("formulasi", "Mie & Pasta", "Pasta", "Data material formulasi pasta"), f("formulasi", "Mie & Pasta", "Mie Kuah", "Data material formulasi mie kuah"),
    f("formulasi", "Cookies", "Cookies Cheesethins", "Data material formulasi cookies cheesethins"), f("formulasi", "Cookies", "Cookies Blackthins", "Data material formulasi cookies blackthins"),
    f("formulasi", "Cookies", "Cookies Pumberry", "Data material formulasi cookies pumberry"), f("formulasi", "Cookies", "Cookies Blackmond", "Data material formulasi cookies blackmond"),
    f("formulasi", "Cookies", "Cookies Matchathins", "Data material formulasi cookies matchathins"), f("formulasi", "Mie & Pasta", "Mie Beet", "Data material formulasi mie beet"),
    f("formulasi", "Mie & Pasta", "Mie Korean", "Data material formulasi mie korean"), f("formulasi", "Mie & Pasta", "Mie Kale", "Data material formulasi mie kale"),
    f("formulasi", "Rice Crunch", "Rice Crunch", "Data material rice crunch"), f("formulasi", "Mie & Pasta", "Pengering Mie & Pasta", "Data material pengering mie dan pasta"),
    f("packing", "Bumbu", "Filling & Packing Bumbu", "Formulir filling dan packing bumbu"), f("packing", "Mie & Pasta", "Packing Noodle & Pasta", "Data material packing noodle dan pasta"),
    f("packing", "Cookies", "Packing Cookies", "Data material packing cookies"),
    f("mixing", "Bumbu", "Mixing, Filing & Packing Bumbu", "Formulir mixing, filing dan packing bumbu"), f("mixing", "Mie & Pasta", "Mie", "Checksheet mixing mie"),
    f("mixing", "Mie & Pasta", "Cetak Pasta", "Checksheet mixing cetak pasta"), f("mixing", "Cookies", "Cookies Pumberry", "Checksheet mixing cookies pumberry"),
    f("mixing", "Cookies", "Cookies Blackmond", "Checksheet mixing cookies blackmond"), f("mixing", "Cookies", "Cookies Cheesethins", "Checksheet mixing cookies cheesethins"),
    f("mixing", "Cookies", "Cookies Blackthins", "Checksheet mixing cookies blackthins"), f("mixing", "Cookies", "Cookies Matchathins", "Checksheet mixing cookies matchathins"),
    f("proses", "Cookies", "Pengovenan Cookies", "Checksheet proses pengovenan cookies"), f("proses", "Rice Crunch", "Produksi Rice Crunch", "Proses produksi rice crunch"),
    ...["harian", "mingguan", "bulanan"].flatMap((s) => ["Area Cetak", "Area Formulasi", "Area Packing", s === "bulanan" ? "Cleaning Bulanan Oven" : "Area Oven"].map((a) => f("cleaning", "Cleaning", a, a === "Cleaning Bulanan Oven" ? "Checklist bulanan cleaning area oven" : "Checksheet cleaning " + a.toLowerCase(), s))),
];
const PSN = [
    f("pengupasan_perendaman", "Tepung", "Shifter Tepung Produksi", "Formulir shifter tepung produksi"), f("pengupasan_perendaman", "Singkong", "Data Pengupasan Singkong", "Formulir data pengupasan singkong"),
    f("pengupasan_perendaman", "Singkong", "Pengupasan dan Sortasi Singkong", "Form pengupasan dan sortasi singkong"), f("pengupasan_perendaman", "Singkong", "Perajangan dan Perendaman Singkong", "Formulir perajangan dan perendaman singkong"),
    f("coding_psn", "Coding", "Coding Kode Produksi Pouch dan Karton", "Formulir coding kode produksi pouch dan karton"), f("coding_psn", "Coding", "Coding Kode Produksi", "Formulir coding kode produksi pouch dan karton"),
    f("coding_psn", "Coding", "Form Kontrol Tuangan dan Suhu", "Formulir kontrol tuangan dan suhu"),
    ...[["Premix Sweet Tepung Pancake", "premix sweet tepung pancake"], ["Premix Sweet Tepung Pisang Goreng", "premix sweet tepung pisang goreng"], ["Premix Sweet Bread Mix", "premix sweet bread mix"], ["Premix Sweet Brownies", "premix sweet brownies"], ["Data Material Formulasi Premix Nastar", "data material formulasi premix nastar"], ["Premix Savory Tepung Bakwan", "premix savory tepung bakwan"], ["Premix Savory Tepung Bumbu", "premix savory tepung bumbu"], ["Formulasi Tepung Bumbu Plant Based 5KG", "data material formulasi tepung bumbu plant based 5kg"], ["Formulasi Easy Mix for Pizza & Bread", "data material formulasi easy mix for pizza & bread"], ["Premix Sweet Pancake Vanilla", "premix sweet pancake vanilla"], ["Premix Pancake Mix Ekspor", "premix pancake mix ekspor"], ["Data Material Formulasi Pasta", "data material formulasi pasta (PSN)"], ["Data Material Premix Pisang Goreng", "data material premix pisang goreng (PSN)"], ["Data Material Formulasi Premix Bumbu", "data material formulasi premix bumbu (PSN)"], ["Form Kastangel", "kastangel"]].map(([t, d]) => f("premix_psn", "Premix", t, "Formulir " + d)),
    f("penepungan", "Tepung", "Penepungan", "Formulir penepungan"), f("penepungan", "Tepung", "Pengayakan Tepung Mocaf", "Formulir pengayakan tepung mocaf"),
    f("packing_psn", "Premix", "Form Cetak Pasta", "Formulir cetak pasta"), f("packing_psn", "Tepung", "Packing Tepung 25 KG", "Form packing tepung 25 kg"),
    f("packing_psn", "Tepung", "Data Material Packing Line Turunan", "Formulir data material packing line turunan"), f("packing_psn", "Tepung", "Tepung APF Jans", "Formulir tepung apf jans"),
    ...["Cleaning Area Packing Sekunder", "Cleaning Area T. Bumbu", "Cleaning Area Packing APF 500GR", "Cleaning Area Pengupasan", "Cleaning Area Fermentasi", "Cleaning Area Penepungan", "Cleaning Area Silo & Packing 25 KG", "Form Cleaning Alat Area Penepungan", "Cleaning Area Pancake", "Cleaning Area Pasta", "Cleaning Area Formulasi"].map((t) => f("cleaning_psn", "Cleaning", t, "Formulir " + t.toLowerCase().replace("form ", ""), "harian")),
    f("cleaning_psn", "Cleaning", "Cleaning Peralatan & Area Formulasi Turunan", "Checksheet cleaning peralatan dan area formulasi turunan", "harian"),
    f("cleaning_psn", "Cleaning", "Cleaning Peralatan & Area Formulasi Turunan (Mingguan)", "Checksheet cleaning mingguan peralatan dan area formulasi turunan", "mingguan"),
    f("cleaning_psn", "Cleaning", "Cleaning Peralatan & Area Formulasi Turunan (Bulanan)", "Checksheet cleaning bulanan peralatan dan area formulasi turunan", "bulanan"),
];
export const FORMS = { SBY: SBY.map((x, i) => ({ ...x, i })), PSN: PSN.map((x, i) => ({ ...x, i })) };

/* Bentuk isian per kategori. Halaman isian cukup empat contoh, bukan satu per form. */
export const KIND = {
    formulasi: "material", premix_psn: "material",
    mixing: "proses", proses: "proses",
    cleaning: "cleaning", cleaning_psn: "cleaning",
    packing: "data", packing_psn: "data", coding_psn: "data", pengupasan_perendaman: "data", penepungan: "data",
};
export const KIND_NAME = { material: "data material", proses: "parameter proses", cleaning: "checklist cleaning", data: "data per jam" };
export const PARAMS = ["Suhu adonan (C)", "Waktu mixing (menit)", "Kecepatan mesin (rpm)", "Kondisi hasil cetakan", "Kadar air (%)"];
export const CLEAN_ITEMS = {
    harian: ["Lantai area bebas sisa bahan", "Permukaan meja dan mesin bersih", "Tempat sampah dikosongkan", "Peralatan kembali ke tempatnya"],
    mingguan: ["Bagian bawah dan sela mesin dibersihkan", "Saluran pembuangan bebas sumbatan", "Dinding dan pintu area bersih", "Alat bantu dicuci dan dikeringkan"],
    bulanan: ["Bagian dalam mesin dibongkar dan dibersihkan", "Filter dan saringan diganti atau dicuci", "Pelumas dan baut diperiksa", "Langit-langit dan lampu area bersih"],
};

/* Bentuk isian dari nama form di riwayat contoh. Production Approvals memakainya untuk memilih tabel rincian. */
const kindOfLabel = (t) => (/^cleaning/i.test(t) ? "cleaning" : /^(mixing|pengovenan)/i.test(t) ? "proses" : /^(packing|filling|coding|shifter|data pengupasan|pengupasan|perajangan|penepungan|pengayakan)/i.test(t) ? "data" : "material");

export const STATUS = {
    draft: { label: "Draft", tone: "info" },
    submitted: { label: "Menunggu Approval", tone: "wait" },
    approved: { label: "Disetujui", tone: "ok" },
    rejected: { label: "Ditolak", tone: "bad" },
    revision: { label: "Perlu Revisi", tone: "wait" },
    oprev: { label: "Revisi Operator", tone: "wait" },
};

const LABELS = {
    SBY: ["Formulasi Pasta", "Formulasi Mie Kuah", "Formulasi Cookies Cheesethins", "Formulasi Mie Beet", "Filling Packing Bumbu", "Mixing Filling Packing Bumbu", "Material Rice Crunch", "Pengovenan Cookies", "Mixing Mie", "Mixing Cookies Pumberry", "Mixing Cetak Pasta", "Packing Cookies", "Cleaning Harian Area Oven", "Cleaning Harian Area Packing Cookies", "Cleaning Cetak Cookies"],
    PSN: ["Shifter Tepung Produksi", "Data Pengupasan Singkong", "Pengupasan dan Sortasi Singkong", "Perajangan dan Perendaman Singkong", "Coding Kode Produksi", "Premix Sweet Tepung Pancake", "Premix Sweet Brownies", "Penepungan", "Pengayakan Tepung Mocaf", "Cleaning Area Pengupasan", "Cleaning Area Pasta", "Packing Tepung 25 KG"],
};
export const FORM_TYPES = LABELS;
const OPERATORS = ["Operator contoh A", "Operator contoh B", "Operator contoh C", "Operator contoh D"];
const ORDER = ["approved", "approved", "submitted", "approved", "draft", "rejected", "approved", "revision", "submitted", "approved"];
const MINTA = "Karu contoh";

function build(loc) {
    return Array.from({ length: 48 }, (_, n) => {
        // tiga laporan per lokasi sudah direvisi operator dan menunggu approval lagi (tab Revisi Operator)
        const status = n % 16 === 5 ? "oprev" : ORDER[n % ORDER.length];
        const day = Math.floor(n / 3);
        const l = LABELS[loc];
        return {
            id: loc + n,
            tgl: ago(day),
            shift: (n % 3) + 1,
            form: l[(n * 7) % l.length],
            kind: kindOfLabel(l[(n * 7) % l.length]),
            by: OPERATORS[n % 4],
            status,
            sub: status === "draft" ? null : ago(day, status === "oprev" ? 20 : 16),
            appr: status === "approved" ? ago(day, 18) : null,
            diproses: status === "approved" || status === "rejected" ? "Supervisor contoh" : "",
            at: status === "approved" || status === "rejected" ? ago(day, 18) : null,
            note: status === "revision" || status === "oprev" ? "Lengkapi jam mulai dan jam selesai." : status === "rejected" ? "Data suhu tidak sesuai standar." : "",
            minta: status === "revision" || status === "oprev" ? MINTA : "",
            mintaAt: status === "revision" || status === "oprev" ? ago(day, 19) : null,
        };
    });
}
export const history = reactive({ SBY: build("SBY"), PSN: build("PSN") });

// Status shift hari ini (jam shift sama dengan ShiftSecurityService di aplikasi asli: 07-15, 15-23, 23-07).
export const SHIFTS = [
    { n: 1, jam: "07:00 - 15:00", status: "approved", label: "Approved", total: 6, approved: 6 },
    { n: 2, jam: "15:00 - 23:00", status: "open", label: "Sedang Berjalan", total: 3, approved: 0 },
    { n: 3, jam: "23:00 - 07:00", status: "pending", label: "Belum Dimulai", total: 0, approved: 0 },
];
export const CURRENT_SHIFT = 2;
