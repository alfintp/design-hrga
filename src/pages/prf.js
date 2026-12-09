/*
 * Data contoh dan aturan halaman Admin PRF (menu Admin PRF). Bentuk data dan aturan mengikuti halaman asli
 * (Pages/PRF/AdminIndex.vue dan Models/PrfProgressStep.php di aplikasi HRGA): PRF punya daftar item, tiap item diberi
 * keputusan admin (proses, hold, reject), item yang diproses punya enam langkah pengadaan, langkah 3 memilih CBD atau TOP
 * (TOP melewati langkah 4). Semua nomor, nama, dan angka di sini adalah data contoh yang hidup di memori halaman.
 */
import { reactive } from "vue";

export const STEPS = [
    { n: 1, name: "Pencarian Vendor" },
    { n: 2, name: "Penawaran Harga / Comparing Vendor" },
    { n: 3, name: "Approval Pengajuan PO" },
    { n: 4, name: "Pengajuan Pembayaran" },
    { n: 5, name: "Menunggu Kedatangan / On Delivery" },
    { n: 6, name: "Barang Sudah Datang" },
];
export const PRIORITY = { urgent: "Urgent", normal: "Normal", low: "Low", none: "Belum Diprioritaskan" };
export const STATUS = { received_by_prf_admin: "Diterima Admin", in_process: "Dalam Proses", completed: "Selesai" };
export const DECISION = { proses: "Proses", hold: "Hold", reject: "Reject" };
export const ITEM_STATUS = { pending: "Pending", in_progress: "In Progress", completed: "Completed" };
export const MIN_REASON = 12;
export const ADMIN = "Admin PRF contoh";

export const rupiah = (n) => "Rp " + Number(n || 0).toLocaleString("id-ID");
const day = (d, h = 9) => new Date(2026, 10, d, h, 15);

/* ===== aturan progres ===== */
export const visibleSteps = (item) => {
    const top = item.steps.find((s) => s.n === 3)?.payment === "TOP";
    return item.steps.filter((s) => !(top && s.n === 4));
};
export const itemPct = (item) => {
    const v = visibleSteps(item);
    return v.length ? Math.round((v.filter((s) => s.status === "completed").length / v.length) * 100) : 0;
};
export const itemStatus = (item) => {
    const p = itemPct(item);
    if (p === 100) return "completed";
    return item.steps.some((s) => s.status !== "pending") ? "in_progress" : "pending";
};
export const currentStep = (item) => {
    const v = visibleSteps(item);
    return v.find((s) => s.status === "in_progress") || (itemPct(item) === 100 ? v[v.length - 1] : null);
};
// item yang ikut dihitung progresnya: yang diputuskan Proses
export const activeItems = (prf) => prf.items.filter((i) => i.decision === "proses");
export const prfPct = (prf) => {
    const a = activeItems(prf);
    return a.length ? Math.round(a.reduce((s, i) => s + itemPct(i), 0) / a.length) : 0;
};
export const prfProgressText = (prf) => {
    const a = activeItems(prf);
    if (prf.status === "received_by_prf_admin" || !a.length) return "Belum dimulai";
    const done = a.filter((i) => itemPct(i) === 100).length;
    if (done === a.length) return "Sudah selesai";
    return done ? `Dalam proses, ${done} item sudah selesai` : "Dalam proses";
};
export const allDecided = (prf) => prf.items.every((i) => ["proses", "hold", "reject"].includes(i.decision));

/* ===== pembuat data ===== */
let seqItem = 0;
function mkSteps(done, pay, active) {
    const steps = STEPS.map((s) => ({ n: s.n, name: s.name, status: "pending", payment: null, note: "", by: "", at: null }));
    const order = (pay === "TOP" ? [1, 2, 3, 5, 6] : [1, 2, 3, 4, 5, 6]);
    order.forEach((n, i) => {
        const st = steps[n - 1];
        if (i < done) Object.assign(st, { status: "completed", by: ADMIN, at: day(10 + i, 10), note: i === 0 ? "Tiga vendor dihubungi" : "" });
        else if (i === done && active) st.status = "in_progress";
    });
    if (done >= 3 && pay) steps[2].payment = pay;
    return steps;
}
function I(name, category, type, qty, unit, price, o = {}) {
    const hist = [];
    if (o.dec === "hold" || o.dec === "reject") hist.push({ decision: o.dec, notes: o.why, at: day(12, 14), by: ADMIN });
    return {
        id: "it" + ++seqItem, name, category, type, qty, unit, price,
        spec: o.spec || "", notes: o.notes || "", decision: o.dec || null, adminNotes: o.why || "", history: hist,
        steps: mkSteps(o.done || 0, o.pay || null, o.active !== false && o.dec === "proses"),
    };
}
function flow(op, status) {
    const s = [
        ["Pengajuan PRF", "Pemohon contoh", day(3)],
        ["Approval Kepala Divisi", "Kepala divisi contoh", day(4)],
    ];
    if (op) s.push(["Approval Operational Manager", "Operational manager contoh", day(5)]);
    s.push(["Approval GM", "GM contoh", day(6)], ["Approval Top Management", "Manajemen contoh A", day(7)]);
    const out = s.map(([label, who, at]) => ({ label, who, at, state: "approved" }));
    out.push({ label: "Admin PRF", who: status === "completed" ? ADMIN : status === "in_process" ? ADMIN : "", at: null, state: status === "completed" ? "completed" : status === "in_process" ? "in_process" : "current" });
    return out;
}
function P(no, division, priority, status, op, category, budgetDesc, items, notes = "") {
    const total = items.reduce((a, i) => a + i.qty * i.price, 0);
    // PRF yang baru diterima belum punya langkah yang berjalan, langkah 1 baru aktif setelah PRF ditandai In Process
    if (status === "received_by_prf_admin") items.forEach((i) => i.steps.forEach((s) => (s.status = "pending")));
    return {
        id: "prf" + no, fpp: "FPP-2026-" + String(no).padStart(4, "0"), division, priority, status, op, category,
        requester: "Pemohon contoh " + String.fromCharCode(64 + (no % 9) + 1), description: budgetDesc, budget: total,
        approvedBy: "Manajemen contoh A", approvedAt: day(7, 11), adminNotes: notes,
        flow: flow(op, status), items, updated: day(8 + (no % 18), 10),
    };
}

const rawPrf = [
    P(31, "HRGA", "urgent", "received_by_prf_admin", false, "IT & Elektronik", "Penggantian perangkat kerja staf yang sudah tidak layak pakai.", [
        I("Laptop kerja staf", "IT & Elektronik", "Non Rutin", 2, "unit", 12500000, { spec: "https://contoh.id/produk/laptop-14", notes: "Untuk dua staf baru" }),
        I("Mouse nirkabel", "IT & Elektronik", "Rutin", 4, "pcs", 185000),
    ]),
    P(30, "Purchasing", "normal", "received_by_prf_admin", false, "ATK & Kantor", "Kebutuhan alat tulis dan kertas bulan berjalan.", [
        I("Kertas A4 80 gram", "ATK & Kantor", "Rutin", 20, "rim", 54000, { dec: "proses" }),
        I("Map plastik berkancing", "ATK & Kantor", "Rutin", 100, "pcs", 4500),
        I("Stempel nama divisi", "ATK & Kantor", "Non Rutin", 3, "pcs", 95000),
    ]),
    P(29, "Produksi", null, "received_by_prf_admin", true, "K3 / Safety", "Perlengkapan keselamatan kerja area produksi.", [
        I("Sarung tangan anti potong", "K3 / Safety", "Rutin", 30, "pasang", 68000, { dec: "proses" }),
    ]),
    P(28, "Warehouse", "low", "received_by_prf_admin", true, "Mesin & Sparepart", "Rak dan perlengkapan gudang tambahan.", [
        I("Rak besi gudang 5 susun", "Mesin & Sparepart", "Non Rutin", 4, "unit", 1850000, { dec: "hold", why: "Menunggu hasil pengukuran ulang area gudang." }),
        I("Label rak", "ATK & Kantor", "Rutin", 200, "pcs", 1500, { dec: "proses" }),
    ]),

    P(27, "Maintenance", "urgent", "in_process", true, "Mesin & Sparepart", "Penggantian sparepart mesin lini yang rusak.", [
        I("Bearing mesin utama", "Mesin & Sparepart", "Non Rutin", 6, "pcs", 940000, { dec: "proses", done: 2, spec: "Tipe 6310 dua sisi tertutup" }),
        I("Sabuk konveyor", "Mesin & Sparepart", "Non Rutin", 2, "roll", 3200000, { dec: "proses", done: 4, pay: "CBD" }),
    ]),
    P(26, "PPIC", "normal", "in_process", true, "Mesin & Sparepart", "Perangkat pendukung perencanaan produksi.", [
        I("Label printer industri", "IT & Elektronik", "Non Rutin", 1, "unit", 7800000, { dec: "proses", done: 3, pay: "TOP" }),
        I("Pita label", "ATK & Kantor", "Rutin", 12, "roll", 125000, { dec: "proses", done: 5, pay: "TOP" }),
    ]),
    P(25, "QAQC", "low", "in_process", true, "Mesin & Sparepart", "Alat ukur untuk laboratorium QAQC.", [
        I("Jangka sorong digital", "Mesin & Sparepart", "Rutin", 5, "unit", 420000, { dec: "proses", done: 5, pay: "CBD" }),
        I("Timbangan analitik", "Mesin & Sparepart", "Non Rutin", 1, "unit", 9400000, { dec: "proses", done: 3, pay: "CBD" }),
    ]),
    P(24, "Marketing", "normal", "in_process", false, "ATK & Kantor", "Materi promosi untuk pameran.", [
        I("Cetak brosur produk", "ATK & Kantor", "Non Rutin", 2000, "lembar", 1800, { dec: "proses", done: 1 }),
        I("Banner pameran", "ATK & Kantor", "Non Rutin", 2, "pcs", 450000, { dec: "reject", why: "Banner sudah tersedia di gudang, tidak perlu beli baru." }),
    ]),
    P(23, "HRGA", "normal", "in_process", false, "Kebersihan", "Perlengkapan kebersihan kantor.", [
        I("Cairan pembersih lantai", "Kebersihan", "Rutin", 24, "liter", 38000, { dec: "proses", done: 4, pay: "CBD" }),
    ]),

    P(22, "Purchasing", "normal", "completed", false, "ATK & Kantor", "Perlengkapan arsip tahunan.", [
        I("Box arsip", "ATK & Kantor", "Rutin", 50, "pcs", 22000, { dec: "proses", done: 6, pay: "CBD" }),
    ]),
    P(21, "Produksi", "urgent", "completed", true, "K3 / Safety", "Alat pemadam ringan pengganti.", [
        I("APAR 6 kg", "K3 / Safety", "Non Rutin", 6, "unit", 780000, { dec: "proses", done: 5, pay: "TOP" }),
        I("Penyangga APAR", "K3 / Safety", "Non Rutin", 6, "pcs", 95000, { dec: "proses", done: 5, pay: "TOP" }),
    ]),
    P(20, "IT", "low", "completed", false, "IT & Elektronik", "Kabel jaringan dan konektor.", [
        I("Kabel LAN Cat6", "IT & Elektronik", "Rutin", 3, "roll", 1450000, { dec: "proses", done: 6, pay: "CBD" }),
    ]),
    P(19, "Warehouse", "normal", "completed", true, "Mesin & Sparepart", "Troli angkut gudang.", [
        I("Troli angkut 300 kg", "Mesin & Sparepart", "Non Rutin", 2, "unit", 1250000, { dec: "proses", done: 6, pay: "CBD" }),
    ]),
];
// item yang sudah selesai total di PRF Selesai: semua langkah selesai
rawPrf.filter((p) => p.status === "completed").forEach((p) => p.items.forEach((i) => {
    const order = i.steps.find((s) => s.n === 3)?.payment === "TOP" ? [1, 2, 3, 5, 6] : [1, 2, 3, 4, 5, 6];
    order.forEach((n, k) => Object.assign(i.steps[n - 1], { status: "completed", by: ADMIN, at: day(10 + k, 10) }));
}));

export const DIVISIONS = [...new Set(rawPrf.map((p) => p.division))].sort();
export const CATEGORIES = [...new Set(rawPrf.flatMap((p) => p.items.map((i) => i.category)))].sort();
export const TYPES = ["Rutin", "Non Rutin"];
export const prfStore = reactive({ list: rawPrf });

/* ===== aksi (mengubah data contoh di memori) ===== */
export function setDecision(item, decision, notes = "") {
    item.decision = decision;
    item.adminNotes = decision === "proses" ? "" : notes.trim();
    if (decision !== "proses") item.history.push({ decision, notes: notes.trim(), at: new Date(), by: ADMIN });
}
export function markInProcess(prf) {
    prf.status = "in_process";
    prf.items.forEach((i) => {
        if (i.decision === "proses" && !i.steps.some((s) => s.status !== "pending")) i.steps[0].status = "in_progress";
    });
}
export function markCompleted(prf) {
    prf.status = "completed";
}
export function completeStep(item, n, payment = null, note = "") {
    const st = item.steps[n - 1];
    Object.assign(st, { status: "completed", by: ADMIN, at: new Date(), note: note.trim() });
    if (n === 3) st.payment = payment;
    const next = visibleSteps(item).find((s) => s.n > n);
    if (next) next.status = "in_progress";
}
export function revertStep(item, n) {
    item.steps.forEach((s) => {
        if (s.n >= n) Object.assign(s, { status: s.n === n ? "in_progress" : "pending", by: "", at: null, note: "", payment: null });
    });
}
export function hitungPrf() {
    const l = prfStore.list;
    const c = (s) => l.filter((p) => p.status === s).length;
    return {
        need: c("received_by_prf_admin"),
        running: c("in_process"),
        done: c("completed"),
        all: l.length,
        urgentNeed: l.filter((p) => p.status === "received_by_prf_admin" && p.priority === "urgent").length,
        items: l.reduce((a, p) => a + p.items.length, 0),
    };
}
