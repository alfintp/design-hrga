/*
 * Manajemen Nomor Dokumen untuk Produksi (Production/DocumentNumbers.vue di aplikasi asli) dan QAQC SBY dan PSN
 * (QAQC/DocumentNumbersSBY.vue dan DocumentNumbersPSN.vue). Kolom sama dengan halaman Nomor Dokumen HRGA: No. Dokumen, Tgl Berlaku,
 * Status Revisi, Halaman, Tertaut Pada, Status, Aksi. Tiap halaman punya data sendiri. Data contoh.
 */
import { R, ago, dayOf, eq, opt } from "./util.js";

const stores = {};
export const docNumbers = (key, { crumb, title, desc, prefix, forms }) => {
    const nd = (i, form, rev, hal, aktif = true) => ({ id: key + i, no: `${prefix}/${String(i).padStart(3, "0")}`, form, rev, hal, tertaut: form, aktif, at: ago(30 + i * 13) });
    stores[key] ||= R(forms.map((f, i) => nd(i + 1, f, i % 3, i % 2 ? "1 dari 2" : "1 dari 1", i !== forms.length - 1)));
    const rows = stores[key];
    return {
        crumb, title, description: desc, unit: "nomor dokumen", rowLabel: (n) => n.no,
        rows, minWidth: 900,
        search: { label: "Cari nomor dokumen atau jenis form", placeholder: "Contoh: " + prefix, text: (n) => n.no + " " + n.form },
        filters: [{ key: "f", label: "Form", empty: "Semua form", options: opt(forms), test: eq("form") }, { key: "st", label: "Status", empty: "Semua status", options: [{ value: "1", label: "Aktif" }, { value: "0", label: "Tidak Aktif" }], test: (n, v) => String(n.aktif ? 1 : 0) === v }],
        cols: [{ label: "No. Dokumen", cell: (n) => n.no, link: true, nowrap: true, bold: true }, { label: "Tgl Berlaku", cell: (n) => dayOf(n.at), nowrap: true }, { label: "Status Revisi", cell: (n) => "Revisi " + n.rev }, { label: "Halaman", cell: (n) => n.hal }, { label: "Tertaut Pada", cell: (n) => n.tertaut }, { label: "Status", badge: (n) => (n.aktif ? { label: "Aktif", tone: "ok" } : { label: "Tidak Aktif", tone: "info" }) }],
        rowVerb: () => "Kelola",
        detail: { title: (n) => n.no, meta: (n) => n.form, badges: (n) => [n.aktif ? { label: "Aktif", tone: "ok" } : { label: "Tidak Aktif", tone: "info" }], sections: [{ kind: "dl", items: (n) => [["Nomor", n.no], ["Jenis form", n.form], ["Status revisi", n.rev], ["Halaman", n.hal], ["Tertaut pada", n.tertaut], ["Tanggal berlaku", dayOf(n.at)]] }], actions: (n) => [{ key: "tog", label: n.aktif ? "Nonaktifkan" : "Aktifkan", variant: "outline", title: (n.aktif ? "Nonaktifkan " : "Aktifkan ") + n.no + "?", desc: n.aktif ? "Nomor tidak dipakai di form checklist baru." : "Nomor dipakai di form checklist.", note: "none", confirm: "Ya", closes: false, run: (x) => { x.aktif = !x.aktif; return { title: x.no + (x.aktif ? " diaktifkan" : " dinonaktifkan"), desc: "" }; } }] },
        create: { button: "Tambah Nomor Dokumen", title: "Tambah nomor dokumen", submit: "Simpan", fields: [{ k: "form", label: "Jenis form", type: "select", options: forms, req: true, ph: "Pilih jenis form" }, { k: "no", label: "No. dokumen", req: true, ph: `Contoh: ${prefix}/001` }, { k: "rev", label: "Status revisi", type: "number", req: true, ph: "0" }, { k: "hal", label: "Halaman", req: true, ph: "1 dari 1" }, { k: "ket", label: "Deskripsi", type: "textarea", ph: "Keterangan tambahan (opsional)" }], make: (v) => ({ ...nd(rows.length + 1, v.form, Number(v.rev), v.hal.trim()), no: v.no.trim(), at: new Date() }), toast: (r) => ({ title: "Nomor " + r.no + " ditambahkan", desc: "" }) },
    };
};
