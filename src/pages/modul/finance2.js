/*
 * Grup Finance, halaman tambahan. Alur FPP (Pages/FPP di aplikasi asli): FPP (Form Payment) saya, Approval Kepala Divisi,
 * Management (Operational Manager atau GM), Top Management (approval FPP, approval pengajuan AP, otorisasi), dan Finance AP
 * (pengajuan AP, siap Maker, progress pembayaran, riwayat upload). Satu data FPP dipakai semua halaman dengan status yang sama
 * dengan aplikasi asli. Monitoring Budget (Budget/Monitoring.vue) dan Master OPEX (Kpi/FatKpi.vue). Data contoh.
 */
import { budRows, bt } from "./finance.js";
import { R, ago, dayOf, dt, eq, nextNo, num, opt, pad, rupiah, steps, ymd } from "./util.js";

const ST = {
    draft: { label: "Draft", tone: "info" }, pending_division: { label: "Menunggu Persetujuan Kepala Divisi", tone: "wait" }, pending_management: { label: "Menunggu Persetujuan Management", tone: "wait" }, pending_top_management: { label: "Menunggu Persetujuan Top Management", tone: "wait" },
    pengajuan_ap: { label: "Pengajuan AP", tone: "wait" }, pending_ap_approval: { label: "Menunggu Approval AP", tone: "wait" }, ap_approved: { label: "AP Disetujui, Menunggu Maker", tone: "wait" }, maker_done: { label: "Selesai Maker, Menunggu Otorisasi", tone: "wait" },
    authorized: { label: "Sudah Diotorisasi", tone: "ok" }, uploaded: { label: "FPP Upload (Sudah Ditandatangani)", tone: "ok" }, rejected_division: { label: "Ditolak Kepala Divisi", tone: "bad" }, rejected_management: { label: "Ditolak Management", tone: "bad" }, rejected_top_management: { label: "Ditolak Top Management", tone: "bad" }, revision: { label: "Revisi", tone: "info" }, cancelled: { label: "Dibatalkan", tone: "info" },
};
const FLOW = ["Draft", "Approval Kepala Divisi", "Approval Management", "Approval Top Management", "Pengajuan AP (Finance AP)", "Approval AP (Top Management)", "Maker (Finance AP)", "Otorisasi (Top Management)"];
const KAT_BUD = ["Operasional kantor", "Perawatan gedung", "Pengadaan aset"];
/* Ringkasan budget yang dipakai FPP, diturunkan dari id FPP supaya selalu sama (data contoh). */
const fbud = (r) => { const i = Number(r.id.slice(2)); const total = (100 + (i % 5) * 40) * 1e6; const prf = Math.round(total * (0.12 + (i % 3) * 0.05)); const rab = Math.round(total * (0.08 + (i % 4) * 0.03)); const fpp = Math.round(total * 0.1) + r.nominal; return { kode: "BC-" + pad(i % 7 + 1, 3), item: KAT_BUD[i % 3], total, prf, rab, fpp, used: prf + rab + fpp, sisa: total - prf - rab - fpp }; };
const PELAKU = ["Pemohon", "Kepala divisi contoh", "GM contoh", "Top management contoh", "Finance AP contoh", "Top management contoh", "Maker contoh A", "Top management contoh"];
const AKSI = ["Dibuat", "Disetujui Kepala Divisi", "Disetujui Management", "Disetujui Top Management", "Pengajuan AP dikirim", "Pengajuan AP disetujui", "Maker selesai", "Pembayaran diotorisasi"];
const hari = (r, k) => new Date(r.at.getTime() + k * 864e5);
const fhist = (r) => { const n = Math.min(IDX[r.status] + (r.status === "authorized" || r.status === "uploaded" ? 0 : 0), 8); const out = AKSI.slice(0, Math.max(1, n)).map((a, k) => ({ head: a, body: (k === 0 ? r.req : PELAKU[k]) + " · " + dt(hari(r, k)) })); if (r.status.startsWith("rejected")) out.push({ head: "Ditolak", body: PELAKU[IDX[r.status]] + " · " + dt(hari(r, IDX[r.status])) + (r.note ? " · " + r.note : ""), badge: { label: ST[r.status].label, tone: "bad" } }); return out; };
const IDX = { draft: 0, pending_division: 1, pending_management: 2, pending_top_management: 3, pengajuan_ap: 4, pending_ap_approval: 5, ap_approved: 6, maker_done: 7, authorized: 8, uploaded: 8, rejected_division: 1, rejected_management: 2, rejected_top_management: 3, revision: 0, cancelled: 0 };
const fp = (i, status, desk, req, div, nominal, o = {}) => ({ id: "fp" + i, no: "FPP-2026-" + pad(i), status, desk, req, div, nominal, at: ago(i % 20), due: ago(-(3 + (i % 9))), budget: o.budget || "BUD-2026-000" + (1 + (i % 7)), prf: o.prf || "", rab: o.rab || "", path: o.path || "gm", apAt: o.apAt || null, maker: o.maker || "", makerAt: o.makerAt || null, auth: o.auth || "", authAt: o.authAt || null, note: o.note || "" });
const fpps = R([
    fp(31, "pending_division", "Pembayaran jasa servis AC kantor pusat", "Pemohon contoh A", "HRGA", 4800000, { prf: "FPP-2026-0044" }), fp(30, "pending_division", "Pembayaran pemasok kertas dan alat tulis", "Pemohon contoh B", "Purchasing", 3240000, { prf: "FPP-2026-0042" }),
    fp(29, "pending_management", "Pembayaran pengadaan rak gudang", "Pemohon contoh C", "Warehouse", 7400000, { path: "om", prf: "FPP-2026-0048" }), fp(28, "pending_management", "Pembayaran sewa tempat acara kebersamaan", "Pemohon contoh A", "HRGA", 9500000, { path: "gm", rab: "RAB-2026-0022" }),
    fp(27, "pending_top_management", "Pembayaran pengadaan genset", "Pemohon contoh D", "Produksi", 185000000, { path: "gm", prf: "FPP-2026-0045" }), fp(26, "pengajuan_ap", "Pembayaran renovasi ruang tunggu", "Pemohon contoh A", "HRGA", 26500000, { rab: "RAB-2026-0024" }),
    fp(25, "pending_ap_approval", "Pembayaran peralatan laboratorium", "Pemohon contoh E", "QAQC", 9400000, { prf: "FPP-2026-0047", apAt: ago(2) }), fp(24, "ap_approved", "Pembayaran lisensi perangkat lunak", "Pemohon contoh F", "IT", 15600000, { apAt: ago(4) }),
    fp(23, "maker_done", "Pembayaran pelatihan K3", "Pemohon contoh G", "HRGA", 15700000, { rab: "RAB-2026-0019", apAt: ago(6), maker: "Maker contoh A", makerAt: ago(1) }), fp(22, "authorized", "Pembayaran perawatan taman", "Pemohon contoh A", "HRGA", 10400000, { rab: "RAB-2026-0021", apAt: ago(10), maker: "Maker contoh A", makerAt: ago(5), auth: "Top management contoh", authAt: ago(3) }),
    fp(21, "uploaded", "FPP bertanda tangan: pembelian materai", "Pemohon contoh H", "Finance", 600000, {}), fp(20, "rejected_division", "Pembayaran sofa tamu", "Pemohon contoh A", "HRGA", 13000000, { note: "Belum ada anggaran." }), fp(19, "draft", "Pembayaran konsumsi rapat bulanan", "Pemohon contoh A", "HRGA", 1850000), fp(18, "revision", "Pembayaran kendaraan operasional", "Pemohon contoh B", "HRGA", 4500000, { note: "Lampirkan penawaran." }),
]);
const mine = (r) => r.req === "Pemohon contoh A";
const base = (extra = []) => [{ label: "Nomor FPP", cell: (r) => r.no, link: true, nowrap: true }, { label: "Status", badge: (r) => ST[r.status] }, { label: "Deskripsi", cell: (r) => r.desk }, ...extra];
const peminta = [{ label: "Pemohon", cell: (r) => r.req, sub: (r) => r.div }];
const meta = [{ label: "Tanggal Pengajuan", nowrap: true, cell: (r) => dayOf(r.at) }, { label: "Due", nowrap: true, cell: (r) => dayOf(r.due) }, { label: "Budget", cell: (r) => r.budget || "-" }, { label: "No. PRF", cell: (r) => r.prf || "-" }, { label: "No. RAB", cell: (r) => r.rab || "-" }, { label: "Nominal", num: true, nowrap: true, cell: (r) => rupiah(r.nominal) }];
const detail = (acts) => ({
    page: true,
    title: (r) => r.no, meta: (r) => `${r.req} (${r.div}) / ${dayOf(r.at)} / ${rupiah(r.nominal)}`, badges: (r) => [ST[r.status]],
    sections: [
        { kind: "note", tone: "wait", text: (r) => "Catatan: " + r.note, show: (r) => !!r.note },
        { kind: "dl", title: "Detail FPP", items: (r) => [["Pemohon", r.req], ["Divisi", r.div], ["Tanggal pengajuan", dayOf(r.at)], ["Due date", dayOf(r.due)], ["Nominal", rupiah(r.nominal)], ["Jalur approval", r.path === "om" ? "Operational Manager (jalur PRF operasional)" : "GM"], ["Deskripsi", r.desk]] },
        { kind: "dl", title: "Budget", items: (r) => { const b = fbud(r); return [["Kode dan item", b.kode + " - " + b.item], ["Nomor budget", r.budget + " · TA 2026 · " + r.div], ["Total budget", rupiah(b.total)], ["Digunakan PRF", rupiah(b.prf)], ["Digunakan RAB", rupiah(b.rab)], ["Digunakan FPP", rupiah(b.fpp)], ["Total digunakan", rupiah(b.used)], ["Sisa budget", rupiah(b.sisa)], ["Referensi PRF", r.prf || "-"], ["Referensi RAB", r.rab || "-"]]; } },
        { kind: "list", title: "Riwayat", items: (r) => fhist(r) },
        { kind: "steps", title: "Progress alur FPP", steps: (r) => steps(FLOW, IDX[r.status], FLOW.map((_, k) => (k < IDX[r.status] ? (k === 0 ? r.req : PELAKU[k]) + " · " + dayOf(hari(r, k)) : "")), r.status.startsWith("rejected")) },
    ],
    actions: acts,
});
const decide = (to, label, rej) => ({ key: label, label, variant: rej ? "destructive" : "default", title: `${label} FPP?`, desc: rej ? "Pemohon akan menerima catatan penolakan." : "FPP diteruskan ke tahap berikutnya.", note: rej ? "required" : "optional", noteLabel: "Catatan", placeholder: "Tulis catatan", confirm: "Ya, " + label.toLowerCase(), kind: rej ? "bad" : "ok", run: (x, n) => { x.status = to(x); if (n) x.note = n; return { title: `${x.no}: ${label.toLowerCase()}`, desc: n }; } });
const stats3 = (st) => (r) => [{ label: "Menunggu approval", value: r.filter((x) => st.includes(x.status)).length, unit: "FPP", tone: "wait" }, { label: "Total nominal menunggu", value: rupiah(r.filter((x) => st.includes(x.status)).reduce((s, x) => s + x.nominal, 0)) }];

export const fpp = {
    crumb: "Finance / FPP (Form Payment)", title: "FPP: Form Payment", description: "Pengajuan pembayaran terintegrasi budget (PRF, RAB, dan FPP memakai sumber budget yang sama).", unit: "FPP", rowLabel: (r) => r.no,
    rows: fpps, minWidth: 1100,
    headActions: [{ label: "Upload FPP", run: () => ({ title: "Upload FPP", desc: "Di aplikasi asli ini membuka halaman unggah fotokopi FPP bertanda tangan." }) }],
    stats: (r) => { const m = r.filter(mine); return [{ label: "Draft", value: m.filter((x) => x.status === "draft").length }, { label: "Dalam proses", value: m.filter((x) => !["draft", "authorized", "uploaded"].includes(x.status) && !x.status.startsWith("rejected")).length, tone: "wait" }, { label: "Selesai", value: m.filter((x) => ["authorized", "uploaded"].includes(x.status)).length, tone: "ok" }, { label: "Ditolak atau revisi", value: m.filter((x) => x.status.startsWith("rejected") || x.status === "revision").length, tone: "bad" }]; },
    tabs: [{ value: "all", label: "Semua", match: mine }, { value: "draft", label: "Draft", match: (r) => mine(r) && r.status === "draft" }, { value: "proses", label: "Diproses", match: (r) => mine(r) && !["draft", "authorized", "uploaded"].includes(r.status) && !r.status.startsWith("rejected") }, { value: "done", label: "Selesai", match: (r) => mine(r) && ["authorized", "uploaded"].includes(r.status) }, { value: "bad", label: "Ditolak", match: (r) => mine(r) && (r.status.startsWith("rejected") || r.status === "revision") }], tabsLabel: "Status FPP",
    search: { label: "Cari nomor FPP atau deskripsi", placeholder: "Contoh: FPP-2026-0031", text: (r) => r.no + " " + r.desk },
    cols: base(meta),
    detail: detail((r) => [["draft", "revision"].includes(r.status) && { key: "edit", label: "Edit", variant: "outline", page: "fpp-edit/" + r.id }, r.status === "draft" && { key: "submit", label: "Submit", title: `Submit ${r.no}?`, desc: "FPP dikirim ke kepala divisi.", note: "none", confirm: "Ya, submit", run: (x) => { x.status = "pending_division"; return { title: x.no + " disubmit", desc: "Menunggu Kepala Divisi." }; } }, ["draft", "revision"].includes(r.status) && { key: "hapus", label: "Hapus", variant: "destructive", title: "Hapus FPP?", desc: "FPP yang dihapus tidak bisa dikembalikan.", note: "none", confirm: "Hapus", kind: "wait", run: (x) => { fpps.splice(fpps.indexOf(x), 1); return { title: x.no + " dihapus", desc: "" }; } }]),
    create: { button: "Buat FPP", page: "fpp-baru" },
};
const approvalPage = (crumb, title, desc, waitSt, acts, extraCols = [], rej = "") => ({
    crumb: "Finance / " + crumb, title, description: desc, unit: "FPP", rowLabel: (r) => r.no,
    rows: fpps, minWidth: 1100, stats: stats3(waitSt),
    tabs: [{ value: "w", label: "Menunggu Approval", match: (r) => waitSt.includes(r.status) }, { value: "h", label: "Riwayat", match: (r) => !waitSt.includes(r.status) && (IDX[r.status] > IDX[waitSt[0]] || r.status === rej) }], tabsLabel: "Status FPP",
    search: { label: "Cari nomor FPP atau deskripsi", placeholder: "Contoh: FPP-2026-0031", text: (r) => r.no + " " + r.desk },
    filters: [{ key: "div", label: "Divisi", empty: "Semua divisi", options: opt([...new Set(fpps.map((r) => r.div))].sort()), test: eq("div") }],
    cols: base([...peminta, ...meta.slice(2), ...extraCols]), rowPrimary: (r) => waitSt.includes(r.status), rowVerb: (r) => (waitSt.includes(r.status) ? "Tinjau" : "Lihat"),
    detail: detail((r) => (waitSt.includes(r.status) ? acts(r) : [])),
});
export const fppkadiv = approvalPage("Approval FPP (Kadiv)", "Approval FPP: Kepala Divisi", "Setujui atau tolak FPP dari divisi Anda.", ["pending_division"], (r) => [decide(() => "rejected_division", "Tolak", true), decide((x) => { x.path = ["Produksi", "Warehouse", "Maintenance"].includes(x.div) ? "om" : "gm"; return "pending_management"; }, "Setujui", false)], [], "rejected_division");
export const fppmgt = approvalPage("Approval FPP (Management)", "Approval FPP: Management", "Setujui atau tolak FPP sebagai Operational Manager atau GM.", ["pending_management"], (r) => [decide(() => "rejected_management", "Tolak", true), decide(() => "pending_top_management", "Setujui", false)], [{ label: "Jalur", cell: (r) => (r.path === "om" ? "Operational Manager" : "GM") }], "rejected_management");
const topWait = ["pending_top_management", "pending_ap_approval", "maker_done"];
export const fpptop = {
    crumb: "Finance / Approval FPP (Top Management)", title: "FPP: Top Management", description: "Approval FPP, approval pengajuan AP, dan otorisasi pembayaran.", unit: "FPP", rowLabel: (r) => r.no,
    rows: fpps, minWidth: 1100, stats: stats3(topWait),
    tabs: [{ value: "fpp", label: "Approval FPP", match: (r) => r.status === "pending_top_management" }, { value: "ap", label: "Approval AP", match: (r) => r.status === "pending_ap_approval" }, { value: "otor", label: "Otorisasi", match: (r) => r.status === "maker_done" }, { value: "h", label: "Riwayat", match: (r) => ["pengajuan_ap", "ap_approved", "authorized", "rejected_top_management"].includes(r.status) }], tabsLabel: "Tahap Top Management",
    search: { label: "Cari nomor FPP atau deskripsi", placeholder: "Contoh: FPP-2026-0027", text: (r) => r.no + " " + r.desk },
    cols: base([...peminta, ...meta.slice(2), { label: "Pengajuan AP", nowrap: true, cell: (r) => (r.apAt ? dt(r.apAt) : "-") }, { label: "Maker oleh", cell: (r) => (r.maker ? `${r.maker} / ${dayOf(r.makerAt)}` : "-") }]), rowPrimary: (r) => topWait.includes(r.status), rowVerb: (r) => (topWait.includes(r.status) ? "Tinjau" : "Lihat"),
    detail: detail((r) => ({ pending_top_management: [decide(() => "rejected_top_management", "Tolak", true), decide(() => "pengajuan_ap", "Setujui", false)], pending_ap_approval: [decide(() => "ap_approved", "Setujui AP", false)], maker_done: [decide(() => "authorized", "Otorisasi", false)] })[r.status] || []),
};
const apWait = ["pengajuan_ap", "ap_approved"];
export const fpap = {
    crumb: "Finance / Finance AP: FPP", title: "Finance AP: FPP", description: "Ajukan AP ke Top Management, selesaikan Maker, dan pantau progres pembayaran.", unit: "FPP", rowLabel: (r) => r.no,
    rows: fpps, minWidth: 1100,
    stats: (r) => [{ label: "Perlu diproses", value: r.filter((x) => apWait.includes(x.status)).length, unit: "FPP", tone: "wait" }, { label: "Progress pembayaran", value: r.filter((x) => ["pending_ap_approval", "maker_done"].includes(x.status)).length, unit: "FPP" }, { label: "Sudah diotorisasi", value: r.filter((x) => x.status === "authorized").length, unit: "FPP", tone: "ok" }],
    tabs: [{ value: "aj", label: "Pengajuan AP", match: (r) => r.status === "pengajuan_ap" }, { value: "mk", label: "Siap Maker", match: (r) => r.status === "ap_approved" }, { value: "pr", label: "Progress Pembayaran", match: (r) => ["pending_ap_approval", "maker_done", "authorized"].includes(r.status) }, { value: "up", label: "History FPP Upload", match: (r) => r.status === "uploaded" }], tabsLabel: "Tahap Finance AP",
    search: { label: "Cari nomor FPP atau deskripsi", placeholder: "Contoh: FPP-2026-0026", text: (r) => r.no + " " + r.desk },
    cols: base([...peminta, { label: "Due", nowrap: true, cell: (r) => dayOf(r.due) }, { label: "Budget", cell: (r) => r.budget || "-" }, { label: "Nominal", num: true, nowrap: true, cell: (r) => rupiah(r.nominal) }, { label: "Pengajuan AP", nowrap: true, cell: (r) => (r.apAt ? dt(r.apAt) : "-") }, { label: "Maker oleh", cell: (r) => (r.maker ? `${r.maker} / ${dayOf(r.makerAt)}` : "-") }, { label: "Diotorisasi", cell: (r) => (r.auth ? `${r.auth} / ${dayOf(r.authAt)}` : "-") }]), rowPrimary: (r) => apWait.includes(r.status), rowVerb: (r) => (apWait.includes(r.status) ? "Proses" : "Lihat"),
    detail: detail((r) => ({ pengajuan_ap: [{ ...decide(() => "pending_ap_approval", "Ajukan AP", false), run: (x, n) => { x.status = "pending_ap_approval"; x.apAt = new Date(); return { title: x.no + ": AP diajukan", desc: "Menunggu approval Top Management." }; }, desc: "Pengajuan AP akan dikirim ke Top Management." }], ap_approved: [{ ...decide(() => "maker_done", "MAKER", false), title: "Selesaikan Maker?", desc: "Maker pembayaran selesai dan menunggu otorisasi.", confirm: "Selesaikan Maker", run: (x) => { x.status = "maker_done"; x.maker = "Maker contoh A"; x.makerAt = new Date(); return { title: x.no + ": Maker selesai", desc: "Menunggu otorisasi." }; } }] })[r.status] || []),
};

/* ===== Monitoring Budget ===== */
/* Satu baris per form budget (Budget/Monitoring.vue). Klik membuka ringkasan pemakaian per sumber, form lengkapnya di halaman Form Budgeting. */
const TX = (b, k, tipe, total) => Array.from({ length: 3 }, (_, n) => ({ no: tipe + "-2026-" + pad(k * 10 + n + 1), ket: ["Pembelian perlengkapan kantor", "Perawatan rutin gedung", "Pengadaan peralatan"][n] + " (" + b.no + ")", tgl: dayOf(ago(n * 9 + k)), st: ["Approved", "Approved", "Dalam proses"][n], nom: Math.round(total * [0.5, 0.3, 0.2][n]) }));
const mbRows = R(budRows.map((b, k) => { const total = bt(b); const prf = Math.round(total * (0.18 + (k % 3) * 0.06)); const rab = Math.round(total * (0.08 + (k % 2) * 0.05)); const fpp = Math.round(total * (0.12 + (k % 4) * 0.04)); return { id: b.id, no: b.no, tahun: String(b.tahun), div: b.div || "HRGA", items: b.items.length, total, prf, rab, fpp, used: prf + rab + fpp, sisa: total - prf - rab - fpp, b }; }));
export const monbud = {
    crumb: "Finance / Monitoring Budget", title: "Monitoring Budget Tahunan", description: "Pantau pemakaian budget tiap form dari PRF, RAB, dan FPP.", unit: "budget", rowLabel: (r) => r.no,
    rows: mbRows, minWidth: 1000,
    stats: (r) => { const b = r.reduce((s, x) => s + x.total, 0), u = r.reduce((s, x) => s + x.used, 0); return [{ label: "Total budget", value: rupiah(b) }, { label: "Total terpakai", value: rupiah(u), tone: u > b ? "bad" : "wait", caption: Math.round((u / (b || 1)) * 100) + "% dari budget" }, { label: "Sisa budget", value: rupiah(b - u), tone: b - u < 0 ? "bad" : "ok" }]; },
    filters: [{ key: "th", label: "Tahun", empty: "Semua tahun", options: opt(["2027", "2026"]), test: eq("tahun") }, { key: "div", label: "Divisi", empty: "Semua divisi", options: opt(["HRGA"]), test: eq("div") }],
    cols: [{ label: "Budget", cell: (r) => r.no, link: true, nowrap: true, sub: (r) => r.div + " · TA " + r.tahun + " · " + r.items + " item" }, { label: "Total Budget", num: true, nowrap: true, cell: (r) => rupiah(r.total) }, { label: "PRF", num: true, nowrap: true, cell: (r) => rupiah(r.prf) }, { label: "RAB", num: true, nowrap: true, cell: (r) => rupiah(r.rab) }, { label: "FPP", num: true, nowrap: true, cell: (r) => rupiah(r.fpp) }, { label: "Total Digunakan", num: true, nowrap: true, cell: (r) => rupiah(r.used) }, { label: "Sisa Budget", badge: (r) => ({ label: rupiah(r.sisa), tone: r.sisa < 0 ? "bad" : r.used / r.total > 0.85 ? "wait" : "ok" }) }],
    rowVerb: () => "Pemakaian",
    detail: {
        title: (r) => "Pemakaian budget: " + r.no, meta: (r) => r.div + " · TA " + r.tahun + " · Sisa " + rupiah(r.sisa), badges: (r) => [{ label: "Sisa " + rupiah(r.sisa), tone: r.sisa < 0 ? "bad" : "ok" }],
        tabs: [{ key: "ring", label: "Ringkasan" }, { key: "prf", label: "PRF" }, { key: "rab", label: "RAB" }, { key: "fpp", label: "FPP" }],
        sections: [
            { tab: "ring", kind: "dl", title: "Pemakaian per sumber", items: (r) => [["Total budget", rupiah(r.total)], ["Digunakan PRF", rupiah(r.prf)], ["Digunakan RAB", rupiah(r.rab)], ["Digunakan FPP", rupiah(r.fpp)], ["Total digunakan", rupiah(r.used)], ["Sisa budget", rupiah(r.sisa)]] },
            ...["prf", "rab", "fpp"].map((t, ti) => ({ tab: t, kind: "table", title: "Transaksi " + t.toUpperCase(), head: ["Nomor", "Keterangan", "Status", "Nominal"], num: [3], minWidth: 520, rows: (r) => TX(r, ti + 1, t.toUpperCase(), r[t]).map((x) => [x.no, x.ket + " · " + x.tgl, x.st, rupiah(x.nom)]) })),
        ],
        actions: (r) => [{ key: "open", label: "Buka form budget", variant: "outline", page: "budget/" + r.id }],
    },
};

/* ===== Master OPEX ===== */
const opx = (i, nama, desk, bobot, target, satuan, tipe, aktif = true) => ({ id: "ox" + i, nama, desk, bobot, target, satuan, tipe, aktif });
const opxRows = R([opx(1, "OPEX kantor", "Biaya operasional kantor terhadap anggaran", 30, 100, "%", "Target / Actual (Semakin kecil hasil semakin baik)"), opx(2, "Biaya perjalanan dinas", "Realisasi perjalanan dinas terhadap anggaran", 20, 100, "%", "Target / Actual (Semakin kecil hasil semakin baik)"), opx(3, "Penghematan energi", "Pengurangan pemakaian listrik", 25, 5, "%", "Actual / Target (Semakin besar hasil semakin baik)"), opx(4, "Ketepatan laporan biaya", "Laporan biaya terkirim sebelum tenggat", 25, 95, "%", "Actual / Target (Semakin besar hasil semakin baik)", false)]);
export const opex = {
    crumb: "Finance / Master OPEX", title: "Master OPEX", description: "Atur komponen penilaian OPEX untuk KPI: bobot, target, dan tipe pencapaian.", unit: "komponen", rowLabel: (o) => o.nama,
    rows: opxRows, minWidth: 900,
    stats: (r) => [{ label: "Komponen OPEX", value: r.length }, { label: "Total bobot aktif", value: r.filter((o) => o.aktif).reduce((s, o) => s + o.bobot, 0) + "%", tone: r.filter((o) => o.aktif).reduce((s, o) => s + o.bobot, 0) === 100 ? "ok" : "wait" }],
    cols: [{ label: "Komponen", cell: (o) => o.nama, link: true, bold: true, sub: (o) => o.desk }, { label: "Bobot", num: true, cell: (o) => o.bobot + "%" }, { label: "Target Default", num: true, cell: (o) => `${o.target} ${o.satuan}` }, { label: "Tipe Pencapaian", cell: (o) => o.tipe }, { label: "Status", badge: (o) => (o.aktif ? { label: "Aktif", tone: "ok" } : { label: "Nonaktif", tone: "info" }) }],
    rowVerb: () => "Kelola",
    detail: { title: (o) => o.nama, meta: (o) => o.desk, badges: (o) => [o.aktif ? { label: "Aktif", tone: "ok" } : { label: "Nonaktif", tone: "info" }], sections: [{ kind: "dl", items: (o) => [["Bobot", o.bobot + "%"], ["Target default", `${o.target} ${o.satuan}`], ["Tipe pencapaian", o.tipe]] }], actions: (o) => [{ key: "tog", label: o.aktif ? "Nonaktifkan" : "Aktifkan", variant: "outline", title: (o.aktif ? "Nonaktifkan " : "Aktifkan ") + o.nama + "?", desc: "Komponen nonaktif tidak muncul di form KPI.", note: "none", confirm: "Ya", closes: false, run: (x) => { x.aktif = !x.aktif; return { title: x.nama + (x.aktif ? " diaktifkan" : " dinonaktifkan"), desc: "" }; } }, { key: "hapus", label: "Hapus", variant: "destructive", title: "Hapus komponen?", desc: "KPI lama tetap tersimpan.", note: "none", confirm: "Ya, hapus", kind: "wait", run: (x) => { opxRows.splice(opxRows.indexOf(x), 1); return { title: x.nama + " dihapus", desc: "" }; } }] },
    create: { button: "Tambah komponen", title: "Tambah komponen OPEX", submit: "Simpan komponen", fields: [{ k: "nama", label: "Nama komponen", req: true }, { k: "desk", label: "Deskripsi", ph: "Opsional" }, { k: "bobot", label: "Bobot (%)", type: "number", req: true }, { k: "target", label: "Target", type: "number", req: true }, { k: "satuan", label: "Satuan", req: true, ph: "%, Rp" }, { k: "tipe", label: "Tipe pencapaian", type: "select", options: ["Actual / Target (Semakin besar hasil semakin baik)", "Target / Actual (Semakin kecil hasil semakin baik)"], req: true }], make: (v) => opx(opxRows.length + 1, v.nama.trim(), v.desk.trim() || "-", Number(v.bobot), Number(v.target), v.satuan.trim(), v.tipe), toast: (r) => ({ title: "Komponen " + r.nama + " ditambahkan", desc: "" }) },
};

/* Halaman Buat FPP (FPP/Form.vue di aplikasi asli): satu formulir tanpa daftar barang. */
export const fppBaru = {
    rows: fpps, back: "fpp", backLabel: "FPP (Form Payment)", title: "Buat FPP", description: "Isi pembayaran yang diajukan beserta sumber budgetnya. FPP disimpan sebagai draft, submit dari detailnya.",
    infoTitle: "Informasi pembayaran",
    fields: [
        { k: "desk", label: "Deskripsi pembayaran", type: "textarea", req: true, ph: "Pembayaran untuk apa dan kepada siapa" }, { k: "nominal", label: "Nominal (Rp)", type: "number", req: true }, { k: "due", label: "Jatuh tempo (due)", type: "date", req: true },
        { k: "budget", label: "Kode budget", ph: "Contoh: BUD-2026-0001" }, { k: "prf", label: "No. PRF (jika ada)" }, { k: "rab", label: "No. RAB (jika ada)" },
    ],
    make: (v) => ({ ...fp(Math.max(...fpps.map((x) => +x.no.slice(-4))) + 1, "draft", v.desk.trim(), "Pemohon contoh A", "HRGA", Number(v.nominal), { budget: v.budget.trim(), prf: v.prf.trim(), rab: v.rab.trim() }), at: new Date(), due: new Date(v.due + "T09:00:00") }),
    toast: (r) => ({ title: r.no + " disimpan sebagai draft", desc: "Submit dari detail FPP." }),
    edit: {
        title: (r) => "Edit " + r.no, desc: "Ubah pembayaran yang diajukan. FPP yang sudah disubmit tidak bisa diubah, kecuali dikembalikan untuk revisi.", detailPage: true,
        load: (r) => ({ v: { desk: r.desk, nominal: String(r.nominal), due: ymd(r.due), budget: r.budget || "", prf: r.prf || "", rab: r.rab || "" }, items: [] }),
        save: (r, v) => Object.assign(r, { desk: v.desk.trim(), nominal: Number(v.nominal), due: new Date(v.due + "T09:00:00"), budget: v.budget.trim(), prf: v.prf.trim(), rab: v.rab.trim() }),
        toast: (r) => ({ title: r.no + " diperbarui", desc: "" }),
    },
};
