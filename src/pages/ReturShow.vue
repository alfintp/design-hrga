<script setup>
import { computed, reactive, ref, watch } from "vue";
import { Check, ChevronLeft, ChevronRight } from "lucide-vue-next";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import AppDateInput from "@/components/app/AppDateInput.vue";
import AppSelect from "@/components/app/AppSelect.vue";
import PageHeader from "@/components/app/PageHeader.vue";
import { useToast } from "@/components/app/useToast.js";
import { hrefFor } from "@/shims/router-state.js";
import { rtStatus, viaProd } from "@/pages/modul/sales.js";
import { dayOf, dt, num, rupiah } from "@/pages/modul/util.js";

/*
 * Detail Retur (Sales/Retur/Show.vue di aplikasi asli): tahapan retur, satu kartu tindakan sesuai status (terima barang di gudang,
 * konfirmasi selisih qty, kirim ke QC, hasil QC, pengembalian dana, produksi, pengecekan akhir, pengambilan, rilis, berita acara),
 * lalu kartu informasi yang bertambah sesuai tahap. Di aplikasi asli kartu tindakan tampil bagi peran yang berhak, di lab tampil
 * untuk semua. Data contoh di memori halaman. Dipakai oleh menu Retur Saya, Retur Masuk, Retur QC, Retur Produksi, dan Retur Finance.
 */
const props = defineProps({ row: { type: Object, required: true }, rows: { type: Array, required: true }, menu: { type: String, required: true } });
const toast = useToast();
const say = (title, description = "") => toast.push({ kind: "ok", title, description: description + " Data contoh, tidak tersimpan ke server." });
const r = computed(() => props.row);
const TG = computed(() => r.value.jenis === "Tukar Guling");
const prod = computed(() => viaProd(r.value));
const items = computed(() => (r.value.items?.length ? r.value.items : [{ produk: r.value.produk, qty: r.value.qty, satuan: r.value.satuan, kode: r.value.kode, exp: r.value.exp }]));
const status = computed(() => rtStatus(r.value));
const iso = (d) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");

/* ===== urutan dan tahapan ===== */
const idx = computed(() => props.rows.findIndex((x) => x.id === r.value.id));
const prev = computed(() => props.rows[idx.value - 1]);
const next = computed(() => props.rows[idx.value + 1]);
const STEPS = ["Diajukan", "Barang Tiba", "Disetujui", "QC", "Hasil QC", "Produksi", "Selesai"];
const cur = computed(() => {
    const x = r.value;
    if (x.rejected) return 4;
    return [0, x.recv ? 2 : 1, 3, prod.value ? 5 : 4, prod.value ? 5 : 4, 6][x.stage];
});

/* ===== kartu tindakan ===== */
const minus = computed(() => !!r.value.pr?.qtys && r.value.pr.qtys.some((q, i) => q < (r.value.recv?.qtys?.[i] ?? items.value[i].qty)));
const card = computed(() => {
    const x = r.value;
    if (x.rejected) return x.ba ? "" : "ba";
    switch (x.stage) {
        case 0: return x.mm ? "confirm" : "receive";
        case 1: return "toqc";
        case 2: return "qc";
        case 3: return prod.value ? (x.pr?.accepted ? "progress" : "prodin") : "refund";
        case 4: return !prod.value ? "release" : !x.fqc ? "finalqc" : minus.value && !x.act ? "minus" : "pickup";
        default: return "";
    }
});
const CARD = {
    receive: { t: "Terima Barang di Gudang", d: "Mohon cek fisik barang dan kesesuaian qty", btn: "Konfirmasi Penerimaan" },
    confirm: { t: "Perhatian: Qty Tidak Sesuai!", d: "Gudang menerima barang dengan jumlah berbeda dari yang tertera di form", btn: "Kirim Konfirmasi" },
    toqc: { t: "Kirim Barang ke QC Incoming", d: "Barang sudah diterima dan sesuai, tandai siap diperiksa oleh tim QC", btn: "Kirim ke QC" },
    qc: { t: "Hasil Pemeriksaan QC", d: "Catat hasil QC dan tentukan nasib barang", btn: "Simpan Hasil QC" },
    refund: { t: "Proses Pengembalian Dana", d: "Cek DO, hitung refund, dan catat proses pengembalian dana ke customer", btn: "Konfirmasi Proses Refund" },
    release: { t: "Rilis Barang", d: "Konfirmasi barang sudah dirilis dan retur selesai", btn: "Konfirmasi Rilis Barang" },
    prodin: { t: "Terima Barang untuk Diproses", d: "Konfirmasi penerimaan barang dan mulai proses", btn: "Terima & Mulai Proses" },
    progress: { t: "Update Progress Produksi", d: "Perbarui status pengerjaan", btn: "Simpan Progress" },
    finalqc: { t: "Pengecekan Akhir QA/QC", d: "Tim produksi telah menyelesaikan proses. Mohon lakukan final pengecekan.", btn: "Simpan Final QC" },
    minus: { t: "Tindakan Produk Minus", d: "Produksi gagal menghasilkan kembali jumlah awal sepenuhnya. QA/QC sudah meng-acc hasil yang bisa diselamatkan.", btn: "Tentukan Tindakan" },
    pickup: { t: "Ambil Barang dari Produksi", d: "Produksi telah selesai, ambil barang dan kirim ke customer atau simpan sebagai stok", btn: "Konfirmasi Pengambilan & Selesaikan" },
    ba: { t: "Buat Berita Acara Penolakan", d: "Barang ditolak QC, dokumentasikan dan tentukan tindak lanjut (musnahkan atau kembalikan ke supplier)", btn: "Simpan Berita Acara & Selesaikan" },
};
// Peran yang menerima kartu tindakan di aplikasi asli (ACTION A sampai L di Show.vue). Di lab kartu tampil untuk semua peran supaya
// seluruh alur bisa dicoba, jadi peran hanya ditulis sebagai keterangan.
const ROLE = {"receive":"Warehouse","confirm":"Sales","toqc":"Warehouse","qc":"QC Incoming","refund":"Finance","release":"Warehouse","prodin":"Produksi","progress":"Produksi","finalqc":"QA/QC","minus":"Sales","pickup":"Warehouse","ba":"Warehouse"};
// Kartu rilis memakai teks berbeda untuk tukar guling (kirim barang pengganti) dan retur (keluarkan barang dari inventaris).
const info = computed(() => {
    const c = { ...CARD[card.value] };
    if (card.value === "release") {
        c.t = TG.value ? "Kirim Barang Pengganti" : "Release Barang dari Inventaris";
        c.d = TG.value ? "Siapkan dan kirim barang pengganti ke customer, lalu tandai selesai" : "Finance telah memproses refund, keluarkan barang retur dari inventaris";
        c.btn = TG.value ? "Kirim Barang Pengganti" : "Release Barang";
    }
    return c;
});
const DISP = [
    { value: "lanjut", label: "Release Barang" },
    { value: "reject", label: "Reject: buat Berita Acara & musnahkan atau kembalikan ke supplier" },
    { value: "repack", label: "Repack: kirim ke Produksi untuk dikemas ulang" },
    { value: "recoding", label: "Recoding: kirim ke Produksi untuk di-coding ulang" },
];
const DISP_LABEL = Object.fromEntries(DISP.map((o) => [o.value, o.label.split(":")[0]]));
const SITE = [{ value: "Surabaya", label: "Surabaya" }, { value: "Pasuruan", label: "Pasuruan" }];
const TINDAKAN = [
    { value: "so_baru", label: "Terbitkan SO Baru", desc: "Buatkan Sales Order (SO) baru untuk produk yang minus agar barang dikirim kembali secara lengkap." },
    { value: "kirim", label: "Kirim Saja Yang Ada", desc: "Tidak perlu melengkapi minus. Langsung perintahkan Gudang mengirim kembali apa adanya ke customer." },
];

/* ===== isian dan galat ===== */
const f = reactive({});
const err = ref({});
const reset = () => {
    Object.assign(f, { arrival: iso(new Date()), qtys: items.value.map(() => ""), wnote: "", conf: "", disp: "lanjut", site: "", qnote: "", refund: "", fnote: "", pnote: "", prog: "sedang_diproses", out: items.value.map((i) => String(i.qty)), minus: items.value.map(() => ""), fq: "release", fqnote: "", act: "so_baru", anote: "", pick: "", rel: "", ba: "" });
    err.value = {};
};
watch(() => r.value.id, reset, { immediate: true });
const bad = (k, m) => ((err.value[k] = m), false);
const recvQty = (i) => r.value.recv?.qtys?.[i] ?? items.value[i].qty;
const diff = (i) => (f.qtys[i] === "" ? null : Number(f.qtys[i]) - Number(items.value[i].qty));
const mmRows = computed(() => (r.value.recv?.qtys || []).map((q, i) => ({ ...items.value[i], got: q })));

function submit() {
    err.value = {};
    const x = r.value;
    const k = card.value;
    if (k === "receive") {
        if (!f.arrival) return bad("arrival", "Tanggal kedatangan belum diisi.");
        if (f.qtys.some((q) => q === "" || !(Number(q) >= 0))) return bad("qtys", "Isi qty diterima untuk setiap barang. Angka tidak boleh negatif.");
        const got = f.qtys.map(Number);
        x.recv = { by: "Staf gudang contoh", at: new Date(), arrival: f.arrival, notes: f.wnote.trim(), qtys: got };
        if (got.some((q, i) => q !== Number(items.value[i].qty))) { x.mm = true; return say(x.no + ": qty tidak sesuai", "Menunggu konfirmasi dari Sales."); }
        x.stage = 1; return say(x.no + ": penerimaan dikonfirmasi", "Qty sesuai, siap dikirim ke QC.");
    }
    if (k === "confirm") {
        if (f.conf.trim().length < 8) return bad("conf", "Catatan konfirmasi wajib diisi, minimal 8 karakter.");
        x.conf = { notes: f.conf.trim(), by: x.sales || "Sales contoh", at: new Date() }; x.mm = false; x.stage = 1;
        return say(x.no + ": konfirmasi dikirim", "Retur diteruskan ke gudang.");
    }
    if (k === "toqc") { x.stage = 2; return say(x.no + ": dikirim ke QC incoming", "Status menjadi Diproses QC."); }
    if (k === "qc") {
        if ((f.disp === "repack" || f.disp === "recoding") && !f.site) return bad("site", "Target produksi belum dipilih.");
        if (f.disp === "reject" && f.qnote.trim().length < 8) return bad("qnote", "Catatan QC wajib diisi untuk disposisi reject, minimal 8 karakter.");
        x.qc = { disp: f.disp, site: f.site, notes: f.qnote.trim(), by: "QC contoh", at: new Date() };
        if (f.disp === "reject") { x.rejected = true; x.note = f.qnote.trim(); return say(x.no + ": ditolak QC", "Lanjutkan dengan membuat berita acara."); }
        x.stage = 3; return say(x.no + ": hasil QC disimpan", f.disp === "lanjut" ? "Barang dilepas ke tahap berikutnya." : "Barang dikirim ke produksi " + f.site + ".");
    }
    if (k === "refund") {
        if (!(Number(f.refund) > 0)) return bad("refund", "Jumlah refund harus berupa angka lebih dari 0.");
        if (f.fnote.trim().length < 8) return bad("fnote", "Catatan Finance wajib diisi, minimal 8 karakter.");
        x.fin = { refund: Number(f.refund), notes: f.fnote.trim(), by: "Finance contoh", at: new Date() }; x.stage = 4;
        return say(x.no + ": refund diproses", rupiah(f.refund) + " dicatat.");
    }
    if (k === "release") { x.rel = { notes: f.rel.trim(), by: "Admin gudang contoh", at: new Date() }; x.stage = 5; return say(x.no + ": barang dirilis", "Retur selesai."); }
    if (k === "prodin") { x.pr = { accepted: true, at: new Date(), by: "Staf produksi contoh", progress: "sedang_diproses" }; return say(x.no + ": produksi dimulai", "Status menjadi Sedang Diproses Produksi."); }
    if (k === "progress") {
        if (f.prog === "sedang_diproses") { x.pr.notes = f.pnote.trim(); return say(x.no + ": progress disimpan", "Produksi masih berjalan."); }
        if (f.out.some((q) => q === "" || !(Number(q) >= 0))) return bad("out", "Isi qty hasil produksi untuk setiap barang.");
        if (f.out.some((q, i) => Number(q) < recvQty(i) && f.minus[i].trim().length < 5)) return bad("minus", "Barang yang hasilnya kurang dari qty diterima wajib diberi keterangan minus.");
        x.pr.qtys = f.out.map(Number); x.pr.minusNotes = f.minus.map((m) => m.trim()); x.pr.notes = f.pnote.trim(); x.pr.done = new Date(); x.stage = 4;
        return say(x.no + ": produksi selesai", "Menunggu pengecekan akhir QA/QC.");
    }
    if (k === "finalqc") {
        if (f.fq === "ulang") {
            if (f.fqnote.trim().length < 8) return bad("fqnote", "Alasan proses ulang wajib diisi, minimal 8 karakter.");
            x.stage = 3; x.pr = { ...x.pr, qtys: undefined, done: null }; return say(x.no + ": dikembalikan ke produksi", f.fqnote.trim());
        }
        x.fqc = { status: "release", notes: f.fqnote.trim(), by: "QA/QC contoh", at: new Date() };
        return say(x.no + ": lulus pengecekan akhir", minus.value ? "Ada qty minus, Sales menentukan tindakan." : "Siap diambil Gudang.");
    }
    if (k === "minus") { x.act = { tindakan: f.act, notes: f.anote.trim(), by: x.sales || "Sales contoh", at: new Date() }; return say(x.no + ": tindakan minus dipilih", TINDAKAN.find((t) => t.value === f.act).label + "."); }
    if (k === "pickup") { x.pick = { notes: f.pick.trim(), by: "Admin gudang contoh", at: new Date() }; x.stage = 5; return say(x.no + ": barang diambil", "Retur selesai."); }
    if (k === "ba") {
        if (f.ba.trim().length < 10) return bad("ba", "Isi berita acara wajib diisi, minimal 10 karakter.");
        x.ba = true; x.baNote = f.ba.trim(); return say("Berita acara untuk " + x.no + " disimpan", "Ajukan approval dari halaman Berita Acara Pemusnahan.");
    }
}

/* ===== isi kartu informasi (nilai bawaan untuk data awal yang belum melewati tahap itu di lab) ===== */
const recv = computed(() => r.value.recv || (r.value.stage >= 1 ? { by: "Staf gudang contoh", at: new Date(r.value.at.getTime() + 2 * 864e5), arrival: iso(new Date(r.value.at.getTime() + 2 * 864e5)), notes: "Kemasan utuh, jumlah sesuai.", qtys: items.value.map((i) => Number(i.qty)) } : null));
const qc = computed(() => r.value.qc || (r.value.stage >= 3 || r.value.rejected ? { disp: r.value.rejected ? "reject" : "lanjut", site: "", notes: r.value.rejected ? r.value.note || "Barang tidak memenuhi syarat retur." : "Barang layak diproses lebih lanjut.", by: "QC contoh", at: new Date(r.value.at.getTime() + 3 * 864e5) } : null));
const showFin = computed(() => !!r.value.fin || (!prod.value && r.value.stage >= 4 && !r.value.rejected));
const fin = computed(() => r.value.fin || { refund: 0, notes: "Pengembalian dana sudah ditransfer.", by: "Finance contoh", at: new Date(r.value.at.getTime() + 4 * 864e5) });
const dl = (rowsArr) => rowsArr.filter((x) => x[1] !== undefined && x[1] !== "");
const PROG = { sedang_diproses: "Sedang Diproses", selesai: "Selesai Diproses" };
</script>

<template>
    <div class="flex flex-col" :style="{ gap: 'calc(var(--gap) + 4px)' }">
        <PageHeader crumb="Sales / Retur" title="Detail Retur" :description="r.no + ' · ' + r.customer" :back-href="hrefFor('/halaman/' + menu)" back-label="Kembali ke daftar">
            <template #actions>
                <Button v-if="prev" as="a" variant="outline" :href="hrefFor('/halaman/' + menu + '/' + prev.id)" :aria-label="'Retur sebelumnya ' + prev.no"><ChevronLeft aria-hidden="true" />{{ prev.no }}</Button>
                <Button v-if="next" as="a" variant="outline" :href="hrefFor('/halaman/' + menu + '/' + next.id)" :aria-label="'Retur berikutnya ' + next.no">{{ next.no }}<ChevronRight aria-hidden="true" /></Button>
            </template>
        </PageHeader>

        <!-- Progress Retur -->
        <section class="ds-card rs-card" aria-label="Progress retur">
            <h2 class="rs-h">Progress Retur <Badge variant="outline" class="ds-status" :data-status="status.tone">{{ status.label }}</Badge></h2>
            <ol class="rs-steps">
                <li v-for="(s, i) in STEPS" :key="s" :data-state="r.rejected && i === cur ? 'bad' : i < cur ? 'done' : i === cur ? 'now' : 'next'" :aria-current="i === cur ? 'step' : undefined">
                    <b aria-hidden="true"><Check v-if="i < cur" />{{ i < cur ? "" : i + 1 }}</b><span>{{ s }}</span>
                </li>
            </ol>
        </section>

        <!-- Kartu tindakan sesuai status -->
        <section v-if="card" class="ds-card rs-card rs-act" :data-tone="card === 'confirm' ? 'bad' : 'ok'" :aria-labelledby="'rs-t-' + card">
            <header><h2 :id="'rs-t-' + card" class="rs-h">{{ info.t }}</h2><p class="tk-sub">{{ info.d }}</p><p class="rs-role"><Badge variant="outline" class="ds-status" data-status="info">Peran: {{ ROLE[card] }}</Badge><span class="tk-sub">Di aplikasi asli kartu ini hanya tampil untuk peran tersebut.</span></p></header>
            <form class="rs-form" novalidate @submit.prevent="submit">
                <template v-if="card === 'receive'">
                    <div class="rs-fld"><Label for="rs-arr">Tanggal Kedatangan Aktual</Label><AppDateInput id="rs-arr" v-model="f.arrival" :aria-invalid="!!err.arrival || undefined" /><p v-if="err.arrival" class="tk-err" role="alert">{{ err.arrival }}</p></div>
                    <div class="tk-tbl"><Table style="min-width: 460px">
                        <TableCaption class="sr-only">Qty barang yang diterima gudang</TableCaption>
                        <TableHeader><TableRow><TableHead scope="col">Nama Barang</TableHead><TableHead scope="col" class="text-right">Qty Form</TableHead><TableHead scope="col" class="text-right">Qty Diterima <span class="tk-req" aria-hidden="true">*</span></TableHead></TableRow></TableHeader>
                        <TableBody><TableRow v-for="(it, i) in items" :key="i">
                            <TableCell class="font-medium">{{ it.produk }}</TableCell><TableCell class="text-right tabular-nums">{{ num(it.qty) }} {{ it.satuan }}</TableCell>
                            <TableCell class="text-right"><div class="rs-qty"><Input v-model="f.qtys[i]" type="number" min="0" inputmode="numeric" placeholder="0" :aria-label="'Qty diterima ' + it.produk" :data-diff="diff(i) !== null && diff(i) !== 0" /><span>{{ it.satuan }}</span></div></TableCell>
                        </TableRow></TableBody>
                    </Table></div>
                    <p v-if="err.qtys" class="tk-err" role="alert">{{ err.qtys }}</p>
                    <p v-if="f.qtys.some((q, i) => diff(i) !== null && diff(i) !== 0)" class="mp-note" data-tone="bad" role="status">Qty diterima berbeda dari qty form. Sales akan diminta konfirmasi.</p>
                    <div class="rs-fld"><Label for="rs-wn">Catatan Gudang</Label><Textarea id="rs-wn" v-model="f.wnote" rows="3" placeholder="Kondisi barang, catatan penerimaan..." /></div>
                </template>

                <template v-else-if="card === 'confirm'">
                    <div class="tk-tbl"><Table style="min-width: 460px">
                        <TableCaption class="sr-only">Selisih qty barang</TableCaption>
                        <TableHeader><TableRow><TableHead scope="col">Nama Barang</TableHead><TableHead scope="col" class="text-right">Qty Form</TableHead><TableHead scope="col" class="text-right">Qty Diterima</TableHead><TableHead scope="col" class="text-right">Selisih</TableHead></TableRow></TableHeader>
                        <TableBody><TableRow v-for="(it, i) in mmRows" :key="i"><TableCell class="font-medium">{{ it.produk }}</TableCell><TableCell class="text-right tabular-nums">{{ num(it.qty) }} {{ it.satuan }}</TableCell><TableCell class="text-right tabular-nums">{{ num(it.got) }} {{ it.satuan }}</TableCell><TableCell class="text-right tabular-nums font-semibold">{{ it.got - it.qty > 0 ? "+" : "" }}{{ num(it.got - it.qty) }} {{ it.satuan }}</TableCell></TableRow></TableBody>
                    </Table></div>
                    <p class="mp-note" data-tone="bad">Terdapat ketidaksesuaian qty. Mohon konfirmasi ke customer apakah ada barang yang hilang.</p>
                    <div class="rs-fld"><Label for="rs-cf">Catatan Konfirmasi Sales <span class="tk-req" aria-hidden="true">*</span></Label><Textarea id="rs-cf" v-model="f.conf" rows="3" placeholder="Contoh: Customer konfirmasi hanya mengirim 8 pcs karena 2 pcs rusak saat pengiriman..." :aria-invalid="!!err.conf || undefined" /><p v-if="err.conf" class="tk-err" role="alert">{{ err.conf }}</p></div>
                </template>

                <template v-else-if="card === 'toqc'"><p class="tk-sub">Status akan berubah menjadi <b>Diproses QC</b> dan tim QC akan dapat mengisi hasil pemeriksaan.</p></template>

                <template v-else-if="card === 'qc'">
                    <fieldset class="rs-opts"><legend>Nasib Barang (Disposisi) <span class="tk-req" aria-hidden="true">*</span></legend>
                        <label v-for="o in DISP" :key="o.value" class="rs-opt" :data-on="f.disp === o.value"><input v-model="f.disp" type="radio" name="rs-disp" :value="o.value" /><span>{{ o.label }}</span></label>
                    </fieldset>
                    <div v-if="f.disp === 'repack' || f.disp === 'recoding'" class="rs-fld"><Label for="rs-site">Target Produksi <span class="tk-req" aria-hidden="true">*</span></Label><AppSelect id="rs-site" v-model="f.site" :options="SITE" empty-label="Pilih Target Produksi..." :allow-all="false" :invalid="!!err.site" /><p v-if="err.site" class="tk-err" role="alert">{{ err.site }}</p></div>
                    <div class="rs-fld"><Label for="rs-qn">Catatan QC <template v-if="f.disp === 'reject'"><span class="tk-req" aria-hidden="true">*</span></template></Label><Textarea id="rs-qn" v-model="f.qnote" rows="3" placeholder="Deskripsi kondisi barang, temuan QC..." :aria-invalid="!!err.qnote || undefined" /><p v-if="err.qnote" class="tk-err" role="alert">{{ err.qnote }}</p></div>
                </template>

                <template v-else-if="card === 'refund'">
                    <dl class="rs-dl"><div><dt>DO Number</dt><dd>{{ r.do }}</dd></div><div><dt>Hasil QC</dt><dd>{{ qc ? DISP_LABEL[qc.disp] : "QC Lulus" }}</dd></div></dl>
                    <div class="tk-tbl"><Table style="min-width: 360px"><TableCaption class="sr-only">Barang yang direfund</TableCaption><TableHeader><TableRow><TableHead scope="col">Nama Barang</TableHead><TableHead scope="col" class="text-right">Qty Diterima</TableHead></TableRow></TableHeader><TableBody><TableRow v-for="(it, i) in items" :key="i"><TableCell class="font-medium">{{ it.produk }}</TableCell><TableCell class="text-right tabular-nums">{{ num(recvQty(i)) }} {{ it.satuan }}</TableCell></TableRow></TableBody></Table></div>
                    <div class="rs-fld"><Label for="rs-rf">Jumlah Refund (Rp) <span class="tk-req" aria-hidden="true">*</span></Label><Input id="rs-rf" v-model="f.refund" type="number" min="0" inputmode="numeric" placeholder="0" :aria-invalid="!!err.refund || undefined" /><p v-if="err.refund" class="tk-err" role="alert">{{ err.refund }}</p></div>
                    <div class="rs-fld"><Label for="rs-fn">Catatan Finance <span class="tk-req" aria-hidden="true">*</span></Label><Textarea id="rs-fn" v-model="f.fnote" rows="3" placeholder="Nomor referensi transfer dan keterangan" :aria-invalid="!!err.fnote || undefined" /><p v-if="err.fnote" class="tk-err" role="alert">{{ err.fnote }}</p></div>
                </template>

                <template v-else-if="card === 'release'"><div class="rs-fld"><Label for="rs-rl">Catatan Release</Label><Textarea id="rs-rl" v-model="f.rel" rows="3" :placeholder="TG ? 'Keterangan pengiriman barang pengganti...' : 'Keterangan release barang dari gudang...'" /></div></template>

                <template v-else-if="card === 'prodin'">
                    <dl class="rs-dl"><div><dt>Proses</dt><dd>{{ r.qc?.disp === "recoding" ? "Recoding" : r.qc?.disp === "repack" ? "Repack" : "Tukar Guling" }}</dd></div><div><dt>Lokasi</dt><dd>{{ r.qc?.site || "Pasuruan" }}</dd></div></dl>
                    <div class="tk-tbl"><Table style="min-width: 420px"><TableCaption class="sr-only">Barang yang diproses</TableCaption><TableHeader><TableRow><TableHead scope="col">Nama Barang</TableHead><TableHead scope="col" class="text-right">Qty Form</TableHead><TableHead scope="col" class="text-right">Qty Diterima</TableHead></TableRow></TableHeader><TableBody><TableRow v-for="(it, i) in items" :key="i"><TableCell class="font-medium">{{ it.produk }}</TableCell><TableCell class="text-right tabular-nums">{{ num(it.qty) }} {{ it.satuan }}</TableCell><TableCell class="text-right tabular-nums">{{ num(recvQty(i)) }} {{ it.satuan }}</TableCell></TableRow></TableBody></Table></div>
                    <p v-if="recv?.notes" class="tk-sub">Catatan dari Gudang: {{ recv.notes }}</p>
                </template>

                <template v-else-if="card === 'progress'">
                    <fieldset class="rs-opts"><legend>Status Pengerjaan <span class="tk-req" aria-hidden="true">*</span></legend>
                        <label v-for="(l, v) in PROG" :key="v" class="rs-opt" :data-on="f.prog === v"><input v-model="f.prog" type="radio" name="rs-prog" :value="v" /><span>{{ l }}</span></label>
                    </fieldset>
                    <template v-if="f.prog === 'selesai'">
                        <div v-for="(it, i) in items" :key="i" class="rs-fld"><Label :for="'rs-out' + i">Qty Hasil Produksi: {{ it.produk }} (diterima {{ num(recvQty(i)) }} {{ it.satuan }}) <span class="tk-req" aria-hidden="true">*</span></Label><Input :id="'rs-out' + i" v-model="f.out[i]" type="number" min="0" inputmode="numeric" />
                            <template v-if="f.out[i] !== '' && Number(f.out[i]) < recvQty(i)"><Label :for="'rs-mn' + i">Keterangan minus</Label><Input :id="'rs-mn' + i" v-model="f.minus[i]" placeholder="Contoh: sebagian produk rusak saat dikemas ulang" /></template></div>
                        <p v-if="err.out || err.minus" class="tk-err" role="alert">{{ err.out || err.minus }}</p>
                    </template>
                    <div class="rs-fld"><Label for="rs-pn">Catatan Produksi</Label><Textarea id="rs-pn" v-model="f.pnote" rows="3" placeholder="Catatan pengerjaan" /></div>
                </template>

                <template v-else-if="card === 'finalqc'">
                    <fieldset class="rs-opts"><legend>Hasil Pengecekan <span class="tk-req" aria-hidden="true">*</span></legend>
                        <label class="rs-opt" :data-on="f.fq === 'release'"><input v-model="f.fq" type="radio" name="rs-fq" value="release" /><span><b>Release / Teruskan</b><br />Barang lulus QA/QC dan siap diambil Warehouse.</span></label>
                        <label class="rs-opt" :data-on="f.fq === 'ulang'"><input v-model="f.fq" type="radio" name="rs-fq" value="ulang" /><span><b>Proses Ulang</b><br />Barang belum lulus QA/QC. Kembalikan ke Produksi.</span></label>
                    </fieldset>
                    <div class="rs-fld"><Label for="rs-fqn">Catatan Final QA/QC <template v-if="f.fq === 'ulang'"><span class="tk-req" aria-hidden="true">*</span></template></Label><Textarea id="rs-fqn" v-model="f.fqnote" rows="3" :aria-invalid="!!err.fqnote || undefined" /><p v-if="err.fqnote" class="tk-err" role="alert">{{ err.fqnote }}</p></div>
                </template>

                <template v-else-if="card === 'minus'">
                    <fieldset class="rs-opts"><legend>Pilih Tindakan Penyelesaian <span class="tk-req" aria-hidden="true">*</span></legend>
                        <label v-for="t in TINDAKAN" :key="t.value" class="rs-opt" :data-on="f.act === t.value"><input v-model="f.act" type="radio" name="rs-act" :value="t.value" /><span><b>{{ t.label }}</b><br />{{ t.desc }}</span></label>
                    </fieldset>
                    <div class="rs-fld"><Label for="rs-an">Catatan</Label><Textarea id="rs-an" v-model="f.anote" rows="3" /></div>
                </template>

                <template v-else-if="card === 'pickup'"><div class="rs-fld"><Label for="rs-pk">Catatan Pengambilan</Label><Textarea id="rs-pk" v-model="f.pick" rows="3" placeholder="Catatan pengambilan barang" /></div></template>

                <template v-else-if="card === 'ba'">
                    <p class="tk-sub">Hasil QC: {{ qc ? DISP_LABEL[qc.disp] : "Reject" }}. Disposisi: REJECT.</p>
                    <div class="rs-fld"><Label for="rs-ba">Isi Berita Acara <span class="tk-req" aria-hidden="true">*</span></Label><Textarea id="rs-ba" v-model="f.ba" rows="4" placeholder="Jelaskan kondisi barang dan tindak lanjut yang dipilih" :aria-invalid="!!err.ba || undefined" /><p v-if="err.ba" class="tk-err" role="alert">{{ err.ba }}</p></div>
                </template>

                <div class="rs-foot"><Button type="submit" :variant="card === 'confirm' ? 'destructive' : 'default'">{{ card === "progress" && f.prog === "selesai" ? "Selesaikan Produksi" : info.btn }}</Button></div>
            </form>
        </section>

        <!-- Informasi Retur -->
        <section class="ds-card rs-card" aria-labelledby="rs-info">
            <h2 id="rs-info" class="rs-h">{{ r.no }} <span class="tk-sub">{{ r.sales || "-" }} · {{ r.tipe ? "Sales " + r.tipe.toUpperCase() : "Sales ECM" }}</span></h2>
            <dl class="rs-dl"><div><dt>Diajukan Oleh</dt><dd>{{ r.sales || "-" }}</dd></div><div><dt>Tanggal Barang Dikembalikan</dt><dd>{{ dayOf(r.at) }}</dd></div><div><dt>Nomor Delivery Order</dt><dd>{{ r.do }}</dd></div><div><dt>Customer</dt><dd>{{ r.customer }}</dd></div><div><dt>Jenis Penanganan</dt><dd>{{ r.jenis }}</dd></div></dl>
            <div class="tk-tbl"><Table style="min-width: 520px"><TableCaption class="sr-only">Barang yang diretur</TableCaption><TableHeader><TableRow><TableHead scope="col">Nama Barang</TableHead><TableHead scope="col">Kode Produksi</TableHead><TableHead scope="col">Expired Date</TableHead><TableHead scope="col" class="text-right">Jumlah (Form)</TableHead></TableRow></TableHeader><TableBody><TableRow v-for="(it, i) in items" :key="i"><TableCell class="font-medium">{{ it.produk }}</TableCell><TableCell>{{ it.kode }}</TableCell><TableCell>{{ it.exp }}</TableCell><TableCell class="text-right tabular-nums">{{ num(it.qty) }} {{ it.satuan }}</TableCell></TableRow></TableBody></Table></div>
            <h3 class="rs-sh">Keluhan Customer (Isu)</h3><p class="rs-p">{{ r.keluhan }}</p>
            <template v-if="r.catatan"><h3 class="rs-sh">Catatan Tambahan</h3><p class="rs-p">{{ r.catatan }}</p></template>
        </section>

        <section v-if="recv" class="ds-card rs-card" aria-labelledby="rs-rc">
            <h2 id="rs-rc" class="rs-h">Informasi Penerimaan Gudang</h2>
            <dl class="rs-dl"><div><dt>Diterima Oleh</dt><dd>{{ recv.by }}</dd></div><div><dt>Waktu Diterima</dt><dd>{{ dt(recv.at) }}</dd></div><div><dt>Tanggal Kedatangan Barang</dt><dd>{{ dayOf(new Date(recv.arrival + "T00:00:00")) }}</dd></div><div v-if="recv.notes"><dt>Catatan Gudang</dt><dd>{{ recv.notes }}</dd></div></dl>
            <div class="tk-tbl"><Table style="min-width: 460px"><TableCaption class="sr-only">Qty diterima gudang</TableCaption><TableHeader><TableRow><TableHead scope="col">Nama Barang</TableHead><TableHead scope="col" class="text-right">Qty Form</TableHead><TableHead scope="col" class="text-right">Qty Diterima</TableHead><TableHead scope="col">Status</TableHead></TableRow></TableHeader><TableBody><TableRow v-for="(it, i) in items" :key="i"><TableCell class="font-medium">{{ it.produk }}</TableCell><TableCell class="text-right tabular-nums">{{ num(it.qty) }} {{ it.satuan }}</TableCell><TableCell class="text-right tabular-nums">{{ num(recv.qtys[i]) }} {{ it.satuan }}</TableCell><TableCell><Badge variant="outline" class="ds-status" :data-status="recv.qtys[i] === Number(it.qty) ? 'ok' : 'bad'">{{ recv.qtys[i] === Number(it.qty) ? "Sesuai" : "Tidak Sesuai" }}</Badge></TableCell></TableRow></TableBody></Table></div>
        </section>

        <section v-if="r.conf" class="ds-card rs-card" aria-labelledby="rs-cf2"><h2 id="rs-cf2" class="rs-h">Konfirmasi Sales atas Selisih Qty</h2><dl class="rs-dl"><div><dt>Dikonfirmasi Oleh</dt><dd>{{ r.conf.by }}</dd></div><div><dt>Waktu</dt><dd>{{ dt(r.conf.at) }}</dd></div></dl><p class="rs-p">{{ r.conf.notes }}</p></section>

        <section v-if="qc" class="ds-card rs-card" aria-labelledby="rs-qc">
            <h2 id="rs-qc" class="rs-h">Hasil Pemeriksaan QC <Badge variant="outline" class="ds-status" :data-status="r.rejected ? 'bad' : 'ok'">{{ r.rejected ? "QC Tidak Lulus" : "QC Lulus" }}</Badge></h2>
            <dl class="rs-dl"><div><dt>Disposisi</dt><dd>{{ DISP_LABEL[qc.disp] }}</dd></div><div v-if="qc.site"><dt>Target Produksi</dt><dd>{{ qc.site }}</dd></div><div><dt>Diperiksa Oleh</dt><dd>{{ qc.by }}</dd></div><div><dt>Waktu</dt><dd>{{ dt(qc.at) }}</dd></div></dl>
            <h3 class="rs-sh">Catatan QC</h3><p class="rs-p">{{ qc.notes || "-" }}</p>
        </section>

        <section v-if="showFin" class="ds-card rs-card" aria-labelledby="rs-fi"><h2 id="rs-fi" class="rs-h">Informasi Finance</h2><dl class="rs-dl"><div><dt>Diproses Oleh</dt><dd>{{ fin.by }}</dd></div><div><dt>Waktu</dt><dd>{{ dt(fin.at) }}</dd></div><div v-if="fin.refund"><dt>Jumlah Refund</dt><dd>{{ rupiah(fin.refund) }}</dd></div></dl><h3 class="rs-sh">Catatan Finance</h3><p class="rs-p">{{ fin.notes }}</p></section>

        <section v-if="r.pr?.accepted" class="ds-card rs-card" aria-labelledby="rs-pr">
            <h2 id="rs-pr" class="rs-h">Informasi Produksi</h2>
            <dl class="rs-dl"><div><dt>Diterima Produksi</dt><dd>{{ r.pr.by }} · {{ dt(r.pr.at) }}</dd></div><div><dt>Status Pengerjaan</dt><dd>{{ r.pr.done ? "Selesai Diproses" : "Sedang Diproses" }}</dd></div><div v-if="r.pr.done"><dt>Selesai</dt><dd>{{ dt(r.pr.done) }}</dd></div></dl>
            <div v-if="r.pr.qtys" class="tk-tbl"><Table style="min-width: 420px"><TableCaption class="sr-only">Hasil produksi</TableCaption><TableHeader><TableRow><TableHead scope="col">Nama Barang</TableHead><TableHead scope="col" class="text-right">Qty Diterima</TableHead><TableHead scope="col" class="text-right">Qty Hasil</TableHead><TableHead scope="col">Keterangan</TableHead></TableRow></TableHeader><TableBody><TableRow v-for="(it, i) in items" :key="i"><TableCell class="font-medium">{{ it.produk }}</TableCell><TableCell class="text-right tabular-nums">{{ num(recvQty(i)) }}</TableCell><TableCell class="text-right tabular-nums">{{ num(r.pr.qtys[i]) }}</TableCell><TableCell>{{ r.pr.minusNotes?.[i] || "-" }}</TableCell></TableRow></TableBody></Table></div>
            <p v-if="r.pr.notes" class="rs-p">{{ r.pr.notes }}</p>
        </section>

        <section v-if="r.fqc" class="ds-card rs-card" aria-labelledby="rs-fq2"><h2 id="rs-fq2" class="rs-h">Pengecekan Akhir QA/QC <Badge variant="outline" class="ds-status" data-status="ok">Lulus</Badge></h2><dl class="rs-dl"><div><dt>Diperiksa Oleh</dt><dd>{{ r.fqc.by }}</dd></div><div><dt>Waktu</dt><dd>{{ dt(r.fqc.at) }}</dd></div></dl><p v-if="r.fqc.notes" class="rs-p">{{ r.fqc.notes }}</p></section>
        <section v-if="r.act" class="ds-card rs-card" aria-labelledby="rs-ac"><h2 id="rs-ac" class="rs-h">Tindakan Produk Minus</h2><dl class="rs-dl"><div><dt>Tindakan</dt><dd>{{ TINDAKAN.find((t) => t.value === r.act.tindakan).label }}</dd></div><div><dt>Ditentukan Oleh</dt><dd>{{ r.act.by }}</dd></div></dl><p v-if="r.act.notes" class="rs-p">{{ r.act.notes }}</p></section>
        <section v-if="r.pick || r.rel" class="ds-card rs-card" aria-labelledby="rs-pk2"><h2 id="rs-pk2" class="rs-h">{{ r.pick ? "Pengambilan Barang" : TG ? "Pengiriman Barang Pengganti" : "Release Barang" }}</h2><dl class="rs-dl"><div><dt>Diproses Oleh</dt><dd>{{ (r.pick || r.rel).by }}</dd></div><div><dt>Waktu</dt><dd>{{ dt((r.pick || r.rel).at) }}</dd></div></dl><p v-if="(r.pick || r.rel).notes" class="rs-p">{{ (r.pick || r.rel).notes }}</p></section>
        <section v-if="r.ba" class="ds-card rs-card" aria-labelledby="rs-bi"><h2 id="rs-bi" class="rs-h">Berita Acara</h2><p class="rs-p">{{ r.baNote || "Retur ini sudah masuk berita acara pemusnahan." }}</p></section>
    </div>
</template>
