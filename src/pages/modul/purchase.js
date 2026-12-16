/*
 * Grup Purchase. Alur PRF (Pages/PRF di aplikasi asli): PRF Saya (MyRequests.vue), Approval Kepala Divisi (DivisionApprovals.vue),
 * Operational Manager (OperationalManagerApprovals.vue), GM (GmApprovals.vue), dan Top Management (ManagementApprovals.vue).
 * Satu data PRF dipakai semua halaman: PRF yang disetujui satu tahap muncul di tahap berikutnya. Persetujuan dilakukan per item
 * (Approve N item, Reject N item), kepala divisi menentukan prioritas dan bisa mengembalikan PRF untuk revisi. Kolom tabel dan
 * kolom item mengikuti halaman asli. Data contoh.
 */
import { R, ago, dayOf, dt, eq, nextNo, opt, pad, rupiah, steps } from "./util.js";

const PRI = { urgent: { label: "Urgent", tone: "bad" }, normal: { label: "Normal", tone: "info" }, low: { label: "Low", tone: "info" }, none: { label: "Belum diprioritaskan", tone: "wait" } };
const BATAS = 15000000;
const SL = { division: "Kepala Divisi", om: "Operational Manager", gm: "GM", mgmt: "Top Management" };
const IST = { pending: { label: "Pending", tone: "wait" }, approved: { label: "Approved", tone: "ok" }, rejected: { label: "Rejected", tone: "bad" } };
const it = (nama, kat, type, spec, peruntukan, qty, unit, price) => ({ nama, kat, type, spec, peruntukan, qty, unit, price, status: "pending", note: "" });
const total = (r) => r.items.reduce((s, i) => s + i.qty * i.price, 0);
const aktif = (r) => r.items.filter((i) => i.status !== "rejected");
const activeTotal = (r) => aktif(r).reduce((s, i) => s + i.qty * i.price, 0);
const pathOf = (r) => ["division", ...(r.op ? ["om"] : []), "gm", ...(activeTotal(r) > BATAS ? ["mgmt"] : [])];
const prf = (no, div, req, op, pri, items, o = {}) => ({ id: "g" + no, no: "FPP-2026-" + pad(no), div, req, op, pri, items, desc: o.desc || "", at: ago(no % 12), idx: o.idx ?? 0, state: o.state || "proses", note: o.note || "", kadiv: "Kepala divisi contoh", decided: o.decided || null });
const rows = R([
    prf(52, "Produksi", "Pemohon contoh A", true, "none", [it("Motor penggerak konveyor", "Mesin & Sparepart", "Non Rutin", "3 fase 2 HP", "Lini dua", 1, "unit", 18500000), it("Bearing 6310", "Mesin & Sparepart", "Rutin", "Dua sisi tertutup", "Mesin utama", 6, "pcs", 94000)], { desc: "Penggantian motor konveyor lini dua yang sering overheat." }),
    prf(51, "Maintenance", "Pemohon contoh B", true, "none", [it("Oli pelumas industri", "Mesin & Sparepart", "Rutin", "Drum 200 liter", "Perawatan bulanan", 2, "drum", 4200000)], { desc: "Persediaan pelumas bulan depan." }),
    prf(50, "HRGA", "Pemohon contoh C", false, "none", [it("Laptop staf", "IT & Elektronik", "Non Rutin", "Core i5, RAM 16 GB", "Staf baru", 3, "unit", 12400000)], { desc: "Perangkat kerja untuk tiga staf baru." }),
    prf(49, "HRGA", "Pemohon contoh A", false, "none", [it("Banner pameran", "ATK & Kantor", "Non Rutin", "3 x 2 meter", "Pameran akhir tahun", 2, "pcs", 520000), it("Brosur produk", "ATK & Kantor", "Non Rutin", "Art paper 150 gram", "Pameran akhir tahun", 2000, "lembar", 1650)], { desc: "Materi untuk pameran produk akhir tahun." }),
    prf(48, "Warehouse", "Pemohon contoh E", true, "low", [it("Rak besi gudang", "Mesin & Sparepart", "Non Rutin", "5 susun", "Gudang barang jadi", 4, "unit", 1850000)], { idx: 1 }),
    prf(47, "QAQC", "Pemohon contoh F", true, "urgent", [it("Timbangan analitik", "Mesin & Sparepart", "Non Rutin", "Ketelitian 0,001 gram", "Laboratorium", 1, "unit", 9400000)], { idx: 1, desc: "Kalibrasi laboratorium." }),
    prf(46, "IT", "Pemohon contoh G", false, "normal", [it("Switch jaringan 24 port", "IT & Elektronik", "Non Rutin", "Gigabit", "Ruang server", 2, "unit", 3400000)], { idx: 1 }),
    prf(45, "Produksi", "Pemohon contoh A", true, "urgent", [it("Genset 100 kVA", "Mesin & Sparepart", "Non Rutin", "Tipe silent", "Cadangan listrik pabrik", 1, "unit", 185000000)], { idx: 2, desc: "Cadangan listrik untuk lini produksi." }),
    prf(44, "Sales", "Pemohon contoh H", false, "low", [it("Meja rapat besar", "Perabot", "Non Rutin", "Kayu jati 3 meter", "Ruang meeting", 1, "unit", 14500000)], { state: "ditolak", note: "Belum masuk anggaran tahun ini.", decided: ago(4) }),
    prf(43, "HRGA", "Pemohon contoh A", false, "normal", [it("Dispenser galon bawah", "Perabot", "Non Rutin", "Panas dan dingin", "Lantai dua", 2, "unit", 1750000)], { state: "revisi", note: "Lampirkan perbandingan harga dari dua pemasok.", decided: ago(3) }),
    prf(42, "Purchasing", "Pemohon contoh D", false, "normal", [it("Kertas A4 80 gram", "ATK & Kantor", "Rutin", "Rim", "Kebutuhan kantor", 30, "rim", 54000)], { state: "selesai", idx: 3, decided: ago(6) }),
    prf(41, "HRGA", "Pemohon contoh A", false, "none", [it("Kursi kerja ergonomis", "Perabot", "Non Rutin", "Sandaran jaring", "Staf baru", 5, "pcs", 980000)], { state: "draft", idx: 0 }),
]);

const PS = (r) => {
    if (r.state === "draft") return { label: "Draft", tone: "info" };
    if (r.state === "ditolak") return { label: "Ditolak", tone: "bad" };
    if (r.state === "revisi") return { label: "Revisi", tone: "info" };
    if (r.state === "selesai") return { label: "Selesai", tone: "ok" };
    const p = pathOf(r);
    return { label: "Menunggu " + SL[p[r.idx]], tone: "wait" };
};
const waits = (stage) => (r) => r.state === "proses" && pathOf(r)[r.idx] === stage;
const done = (stage) => (r) => { const i = pathOf(r).indexOf(stage); return i >= 0 && r.state !== "draft" && (r.idx > i || r.state === "selesai" || (r.idx === i && r.state !== "proses")); };
const jalur = (r) => { const p = pathOf(r); return r.idx + 1 < p.length ? SL[p[r.idx + 1]] : "Admin PRF"; };
const itemRows = (r) => r.items.map((i, k) => [k + 1, i.nama, i.kat, i.type, i.spec, i.peruntukan, `${i.qty} ${i.unit}`, rupiah(i.price), rupiah(i.qty * i.price), i.note || "-", IST[i.status].label]);
const ITEM_HEAD = ["No", "Nama Item", "Kategori", "Type", "Spesifikasi", "Deskripsi Peruntukan", "Qty", "Harga/Qty", "Total", "Catatan", "Status"];

function advanceIfDecided(r, stage, note) {
    const open = r.items.filter((i) => i.status === "pending");
    if (open.length) return "Sebagian item masih menunggu keputusan Anda.";
    if (!r.items.some((i) => i.status === "approved")) { r.state = "ditolak"; r.note = note || "Semua item ditolak."; r.decided = new Date(); return "Semua item ditolak, PRF ditolak."; }
    r.idx += 1;
    if (r.idx >= pathOf(r).length) { r.state = "selesai"; r.decided = new Date(); return "PRF disetujui penuh dan diteruskan ke Admin PRF."; }
    r.items.forEach((i) => { if (i.status === "approved") i.status = "pending"; });
    return "Diteruskan ke " + SL[pathOf(r)[r.idx]] + ".";
}
const itemActs = (stage, withPriority) => (r, picked) => {
    if (!waits(stage)(r)) return [];
    const n = picked.length;
    const acts = [
        { key: "reject", label: n ? `Reject ${n} item` : "Reject item", variant: "destructive", needPick: true, title: `Reject ${n} item terpilih`, desc: "Item yang ditolak tidak ikut diteruskan. Alasan wajib diisi.", note: "required", noteLabel: "Alasan penolakan", placeholder: "Tambahkan alasan penolakan", confirm: "Reject item", kind: "bad", closes: false, run: (x, nt, q, pk) => { pk.forEach((k) => { x.items[k].status = "rejected"; x.items[k].note = nt; }); const m = advanceIfDecided(x, stage, nt); return { title: `${pk.length} item ditolak pada ${x.no}`, desc: m }; } },
        { key: "approve", label: n ? `Approve ${n} item` : "Approve item", needPick: true, title: `Approve ${n} item terpilih`, desc: withPriority ? "Pilih prioritas PRF, lalu item terpilih disetujui." : "Item terpilih disetujui dan diteruskan.", note: "optional", noteLabel: "Catatan (opsional)", placeholder: "Tambahkan catatan approval", confirm: "Approve item", closes: false, prio: withPriority, run: (x, nt, q, pk, pr) => { if (pr) x.pri = pr; pk.forEach((k) => { x.items[k].status = "approved"; x.items[k].note = nt || x.items[k].note; }); const m = advanceIfDecided(x, stage, nt); return { title: `${pk.length} item disetujui pada ${x.no}`, desc: m }; } },
    ];
    if (stage === "division") acts.unshift({ key: "revisi", label: "Kembalikan untuk revisi", variant: "outline", title: `Revisi PRF ${r.no}`, desc: "PRF kembali ke pemohon untuk diperbaiki.", note: "required", noteLabel: "Catatan revisi", placeholder: "Jelaskan apa yang perlu diperbaiki", confirm: "Kembalikan untuk revisi", kind: "wait", run: (x, nt) => { x.state = "revisi"; x.note = nt; x.decided = new Date(); return { title: x.no + " dikembalikan untuk revisi", desc: nt }; } });
    return acts;
};
const flowSteps = (r) => { const p = pathOf(r); return steps(["Pengajuan PRF", ...p.map((s) => "Approval " + SL[s]), "Admin PRF"], r.state === "selesai" ? 99 : r.state === "ditolak" || r.state === "revisi" ? r.idx + 1 : r.idx + 1, [], r.state === "ditolak"); };
const WHO = { division: "Kepala divisi contoh", om: "Operational Manager contoh", gm: "GM contoh", mgmt: "Top Management contoh" };
const prfHist = (r) => [...pathOf(r).filter((st) => done(st)(r)).map((st) => ({ head: SL[st] + " - " + WHO[st], body: dt(r.at), badge: { label: "Approved", tone: "ok" } })), ...(r.pri !== "none" && r.state !== "draft" ? [{ head: "Admin PRF", body: "Prioritas " + PRI[r.pri].label + " ditetapkan " + dt(r.at) }] : [])];
const common = (stage) => ({
    unit: "PRF", rowLabel: (r) => r.no, rows,
    detail: {
        title: (r) => "Detail PRF " + r.no, meta: (r) => `${r.div} / ${r.req} / diinput ${dt(r.at)} / ${rupiah(total(r))}`, badges: (r) => [PRI[r.pri], PS(r)],
        sections: [
            { kind: "text", text: (r) => r.desc, show: (r) => !!r.desc },
            { kind: "steps", title: "Alur approval", steps: flowSteps },
            { kind: "table", title: (r) => `Daftar item (${r.items.length} item)`, head: ITEM_HEAD, num: [6, 7, 8], boldSecond: true, minWidth: 980, selectable: true, rows: itemRows, foot: (r) => ["", "", "", "", "", "", "", "Total", rupiah(total(r)), "", ""] },
            { kind: "note", tone: "info", text: (r) => `${PS(r).label} / ${dt(r.decided)}${r.note ? " / Catatan: " + r.note : ""}`, show: (r) => r.decided && r.state !== "proses" },
        ],
        actions: itemActs(stage, stage === "division"),
    },
});

/* ===== Approval per tahap ===== */
const COLS = {
    division: [{ label: "Nomor FPP", cell: (r) => r.no, link: true, nowrap: true }, { label: "Divisi", cell: (r) => r.div }, { label: "Pemohon", cell: (r) => r.req }, { label: "Nama Barang", cell: (r) => r.items.map((i) => i.nama).join(", ") }, { label: "Budget", num: true, nowrap: true, cell: (r) => rupiah(total(r)) }],
    om: [{ label: "Nomor FPP", cell: (r) => r.no, link: true, nowrap: true }, { label: "Divisi", cell: (r) => r.div }, { label: "Pemohon", cell: (r) => r.req }, { label: "Budget", num: true, nowrap: true, cell: (r) => rupiah(total(r)) }, { label: "Prioritas", badge: (r) => PRI[r.pri] }, { label: "Jalur Berikutnya", cell: (r) => jalur(r) }],
    gm: [{ label: "Nomor FPP", cell: (r) => r.no, link: true, nowrap: true }, { label: "Divisi", cell: (r) => r.div }, { label: "Pemohon", cell: (r) => r.req }, { label: "Tanggal Input", nowrap: true, cell: (r) => dayOf(r.at) }, { label: "Budget", num: true, nowrap: true, cell: (r) => rupiah(total(r)) }, { label: "Prioritas", badge: (r) => PRI[r.pri] }, { label: "Jalur Berikutnya", cell: (r) => jalur(r) }],
    mgmt: [{ label: "Nomor FPP", cell: (r) => r.no, link: true, nowrap: true }, { label: "Divisi", cell: (r) => r.div }, { label: "Pemohon", cell: (r) => r.req }, { label: "Nama Barang", cell: (r) => r.items.map((i) => i.nama).join(", ") }, { label: "Est. Budget", num: true, nowrap: true, cell: (r) => rupiah(total(r)) }, { label: "Prioritas", badge: (r) => PRI[r.pri] }, { label: "Approved Kadiv", cell: (r) => r.kadiv }, { label: "Jalur Berikutnya", cell: (r) => jalur(r) }],
};
const TITLE = { division: ["Approval PRF dan RAB", "Persetujuan PRF (Division Head)"], om: ["Approval Operational Manager", "Persetujuan PRF (Operational Manager)"], gm: ["Approval GM", "Persetujuan PRF (General Manager)"], mgmt: ["Approval Management", "Persetujuan PRF (Top Management)"] };
export const prfApproval = (stage) => ({
    ...common(stage),
    crumb: "Purchase / " + TITLE[stage][0], title: TITLE[stage][1], description: "Tinjau PRF per item lalu putuskan. Item yang disetujui diteruskan ke tahap berikutnya.",
    stats: (r) => [{ label: "Menunggu approval", value: r.filter(waits(stage)).length, unit: "PRF", tone: "wait" }, { label: "Riwayat", value: r.filter(done(stage)).length, unit: "PRF", tone: "ok" }, { label: "Total budget menunggu", value: rupiah(r.filter(waits(stage)).reduce((s, x) => s + total(x), 0)) }],
    seg: stage === "division" ? undefined : { label: "Jenis PRF", options: [{ value: "all", label: "Semua PRF", match: () => true }, { value: "op", label: "Operasional", match: (r) => r.op }, { value: "non", label: "Non Operasional", match: (r) => !r.op }] },
    tabs: [{ value: "w", label: "Menunggu approval", match: waits(stage) }, { value: "h", label: "Riwayat", match: done(stage) }], tabsLabel: "Status PRF",
    search: { label: "Cari nomor FPP atau deskripsi", placeholder: "Contoh: FPP-2026-0052", text: (r) => r.no + " " + r.desc + " " + r.items.map((i) => i.nama).join(" ") },
    filters: [{ key: "div", label: "Divisi", empty: "Semua divisi", options: opt([...new Set(rows.map((r) => r.div))].sort()), test: eq("div") }, ...(stage === "division" ? [] : [{ key: "pri", label: "Prioritas", empty: "Semua prioritas", options: Object.entries(PRI).map(([value, v]) => ({ value, label: v.label })), test: eq("pri") }])],
    cols: [...COLS[stage], { label: "Status", badge: PS }],
    rowPrimary: waits(stage), rowVerb: (r) => (waits(stage)(r) ? "Tinjau" : "Lihat"), minWidth: 980,
});

/* ===== PRF Saya ===== */
const mine = (r) => r.req === "Pemohon contoh A";
const FST = { Draft: (r) => r.state === "draft", Disubmit: (r) => r.state === "proses" && r.idx < pathOf(r).length - 1, "Approval Mgmt": (r) => r.state === "proses" && pathOf(r)[r.idx] === "mgmt", Selesai: (r) => r.state === "selesai", Ditolak: (r) => r.state === "ditolak" };
export const prfSaya = {
    crumb: "Purchase / PRF Saya", title: "PRF Saya", description: "Ajukan PRF dan pantau persetujuannya. PRF draft bisa diubah atau dihapus.", unit: "PRF", rowLabel: (r) => r.no,
    rows, minWidth: 900,
    stats: (r) => { const m = r.filter(mine); return [{ label: "Draft", value: m.filter(FST.Draft).length }, { label: "Disubmit", value: m.filter(FST.Disubmit).length, tone: "wait" }, { label: "Selesai", value: m.filter(FST.Selesai).length, tone: "ok" }, { label: "Ditolak atau revisi", value: m.filter((x) => x.state === "ditolak" || x.state === "revisi").length, tone: "bad" }]; },
    tabs: [{ value: "all", label: "Semua", match: mine }, ...Object.entries(FST).map(([k, f]) => ({ value: k, label: k, match: (r) => mine(r) && f(r) }))], tabsLabel: "Status PRF saya",
    search: { label: "Cari nomor FPP", placeholder: "Contoh: FPP-2026-0049", text: (r) => r.no + " " + r.desc },
    cols: [{ label: "Informasi PRF", cell: (r) => r.no, link: true, nowrap: true, sub: (r) => r.items[0].kat + " · " + r.div + " · " + dayOf(r.at) }, { label: "Item", cell: (r) => r.items.length + " item", sub: (r) => r.items.map((i) => i.nama).join(", ") }, { label: "Budget", num: true, nowrap: true, cell: (r) => rupiah(total(r)) }, { label: "Status", badge: PS }, { label: "Prioritas", badge: (r) => PRI[r.pri] }],
    detail: {
        page: true,
        title: (r) => "Detail PRF - " + r.no, meta: (r) => `${r.div} · ${r.req}`, badges: (r) => [PRI[r.pri], PS(r)],
        sections: [{ kind: "steps", title: "Alur approval", steps: flowSteps }, { kind: "dl", title: "Informasi PRF", items: (r) => [["Nomor FPP", r.no], ["Kategori", r.items[0].kat], ["Divisi", r.div], ["Pemohon", r.req], ["Tanggal dibuat", dt(r.at)], ["Estimasi budget", rupiah(total(r))], ["Status", PS(r).label]] }, { kind: "text", title: "Deskripsi", text: (r) => r.desc || "-" }, { kind: "list", title: "Riwayat approval", show: (r) => prfHist(r).length > 0, items: prfHist }, { kind: "table", title: (r) => `Daftar item (${r.items.length} item)`, head: ITEM_HEAD, num: [6, 7, 8], boldSecond: true, minWidth: 980, rows: itemRows }, { kind: "note", tone: "wait", text: (r) => `${PS(r).label}: ${r.note}`, show: (r) => (r.state === "ditolak" || r.state === "revisi") && !!r.note }],
        actions: (r) => [(r.state === "draft") && { key: "kirim", label: "Submit PRF", title: `Submit ${r.no}?`, desc: "PRF dikirim ke kepala divisi dan tidak bisa diubah selama diproses.", note: "none", confirm: "Ya, submit", run: (x) => { x.state = "proses"; x.idx = 0; x.items.forEach((i) => (i.status = "pending")); return { title: x.no + " disubmit", desc: "Menunggu Kepala Divisi." }; } }, (r.state === "draft" || r.state === "ditolak") && { key: "hapus", label: "Hapus PRF", variant: "destructive", title: `Hapus ${r.no}?`, desc: "PRF yang dihapus tidak bisa dikembalikan.", note: "none", confirm: "Ya, hapus", kind: "wait", run: (x) => { rows.splice(rows.indexOf(x), 1); return { title: x.no + " dihapus", desc: "" }; } }, r.state === "revisi" && { key: "ulang", label: "Submit ulang", title: `Submit ulang ${r.no}?`, desc: "Pastikan catatan revisi sudah diperbaiki.", note: "none", confirm: "Submit ulang", run: (x) => { x.state = "proses"; x.idx = 0; x.items.forEach((i) => (i.status = "pending")); return { title: x.no + " disubmit ulang", desc: "Menunggu Kepala Divisi." }; } }],
    },
    create: { button: "Buat PRF baru", page: "prf-baru" },
};

/* Halaman Buat PRF (PRF/Create.vue di aplikasi asli): kebutuhan, jenis PRF, lalu daftar item yang dibeli. */
export const prfBaru = {
    rows, back: "prf", backLabel: "PRF Saya", title: "Buat PRF baru", description: "Isi kebutuhan pembelian dan item yang diminta. PRF disimpan sebagai draft, submit dari detailnya.",
    infoTitle: "Kebutuhan pembelian",
    fields: [{ k: "desc", label: "Deskripsi kebutuhan", type: "textarea", req: true, ph: "Jelaskan tujuan atau alasan pembelian" }, { k: "op", label: "Jenis PRF", type: "select", options: [{ value: "1", label: "Operasional" }, { value: "0", label: "Non Operasional" }], req: true }],
    items: {
        title: "Daftar item", desc: "Satu baris untuk tiap barang atau jasa. Spesifikasi dan peruntukan boleh dikosongkan.", noun: "Item", addLabel: "Tambah item", blank: () => ({ nama: "", kat: "", type: "", spec: "", per: "", qty: "", unit: "", price: "" }),
        cols: [{ k: "nama", label: "Nama item", req: true, wide: true, ph: "Nama barang atau jasa" }, { k: "kat", label: "Kategori", type: "select", options: ["ATK & Kantor", "IT & Elektronik", "Mesin & Sparepart", "Perabot", "K3 / Safety"], req: true }, { k: "type", label: "Type", type: "select", options: ["Rutin", "Non Rutin"], req: true }, { k: "spec", label: "Spesifikasi", ph: "Tautan produk atau spesifikasi" }, { k: "per", label: "Peruntukan", ph: "Dipakai untuk apa" }, { k: "qty", label: "Qty", type: "number", req: true }, { k: "unit", label: "Satuan", req: true, ph: "unit" }, { k: "price", label: "Harga per satuan (Rp)", type: "number", req: true }],
        total: (items) => ({ label: "Total perkiraan", value: rupiah(items.reduce((s, i) => s + (Number(i.qty) || 0) * (Number(i.price) || 0), 0)) }),
    },
    make: (v, items) => prf(Math.max(...rows.map((x) => +x.no.slice(-4))) + 1, "HRGA", "Pemohon contoh A", v.op === "1", "none", items.map((i) => it(i.nama.trim(), i.kat, i.type, i.spec.trim() || "-", i.per.trim() || v.desc.trim().slice(0, 40), Number(i.qty), i.unit.trim(), Number(i.price))), { state: "draft", desc: v.desc.trim() }),
    toast: (r) => ({ title: r.no + " disimpan sebagai draft", desc: "Submit dari detail PRF." }),
};
