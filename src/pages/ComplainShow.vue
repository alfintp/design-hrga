<script setup>
import { computed, reactive, ref } from "vue";
import { Check, ChevronLeft, ChevronRight, X } from "lucide-vue-next";
import { DialogClose, DialogContent, DialogDescription, DialogOverlay, DialogPortal, DialogRoot, DialogTitle } from "reka-ui";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import AppSelect from "@/components/app/AppSelect.vue";
import PageHeader from "@/components/app/PageHeader.vue";
import { useToast } from "@/components/app/useToast.js";
import { hrefFor } from "@/shims/router-state.js";
import { CIDX, CPRI, CST, CSTEP, cUsers, complain } from "@/pages/modul/sales.js";
import { ago, dayOf, dt } from "@/pages/modul/util.js";

/*
 * Detail Complain (Complain/Show.vue di aplikasi asli): tahapan, tombol aksi sesuai status, hitung mundur CAPA, daftar meeting, item CAPA,
 * lalu riwayat. Jadwal meeting, hasil meeting, submit atau edit CAPA, tolak CAPA, minta revisi, dan edit form semuanya dialog, sama seperti
 * modal di aplikasi asli. Data contoh di memori halaman, tidak dikirim ke server. Dipakai oleh Form Complain, Manajemen Complain, dan Dashboard Complain.
 */
const props = defineProps({ row: { type: Object, required: true }, rows: { type: Array, required: true }, menu: { type: String, required: true } });
const toast = useToast();
const say = (title, description = "") => toast.push({ kind: "ok", title, description: description + " Data contoh, tidak tersimpan ke server." });
const r = computed(() => props.row);
const now = () => ago(0);
const crumb = computed(() => (props.menu === "complain" ? "Sales / Form Complain" : "QAQC / Complain"));

const idx = computed(() => props.rows.findIndex((x) => x.id === r.value.id));
const prev = computed(() => props.rows[idx.value - 1]);
const next = computed(() => props.rows[idx.value + 1]);
const cur = computed(() => CIDX[r.value.status]);
const OPEN_FIRST = ["sub", "wait", "rev"];
const log = (head, body = "") => r.value.log.push({ head, body: [body, dt(now())].filter(Boolean).join(" · ") });

/* ===== tombol aksi per status ===== */
const ACTS = computed(() => {
    const s = r.value.status, a = [];
    if (OPEN_FIRST.includes(s)) a.push({ key: "edit", label: "Edit Form Complain", variant: "outline" });
    if (s === "sub") a.push({ key: "fwd", label: "Teruskan ke ACC" });
    if (s === "wait") a.push({ key: "revisi", label: "Minta Revisi", variant: "outline" }, { key: "acc", label: "ACC Complain" });
    if (s === "appr") a.push({ key: "valid", label: "Validasi & Generate No" });
    if (s === "valid") a.push({ key: "jadwal", label: "Jadwalkan Meeting" });
    if (s === "mtg") a.push({ key: "hasil", label: "Input Hasil Meeting" });
    if (s === "mtgdone") a.push({ key: "capa", label: r.value.capa ? "Submit Ulang CAPA" : "Submit CAPA" });
    if (s === "capa") a.push({ key: "tolak", label: "Tolak CAPA", variant: "outline" }, { key: "terima", label: "Terima CAPA" });
    return a;
});
const canEditCapa = computed(() => ["capa", "capaok"].includes(r.value.status) && !!r.value.capa);

/* ===== hitung mundur CAPA ===== */
const daysLeft = computed(() => (r.value.capa ? Math.ceil((r.value.capa.deadline.getTime() - now().getTime()) / 864e5) : 0));
const showDead = computed(() => !!r.value.capa && ["capa", "capaok", "mtgdone"].includes(r.value.status));
const pending = computed(() => (r.value.capa?.items || []).filter((x) => !x.done));

/* ===== dialog ===== */
const dlg = ref(null); // { type }
const err = reactive({});
const clearErr = () => Object.keys(err).forEach((k) => delete err[k]);
const open = (type) => { clearErr(); prep(type); dlg.value = { type }; };
const close = () => { dlg.value = null; clearErr(); };
const iso = (d) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0") + "T" + String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");

const CONFIRM = {
    fwd: { t: "Teruskan ke ACC?", d: "Complain diteruskan ke QA untuk di-ACC.", btn: "Teruskan", to: "wait", head: "Diteruskan ke ACC", toast: "Complain diteruskan ke ACC" },
    acc: { t: "ACC complain ini?", d: "Complain disetujui dan siap divalidasi.", btn: "ACC Complain", to: "appr", head: "Disetujui ACC", toast: "Complain di-ACC" },
    valid: { t: "Validasi dan buat nomor?", d: "Complain divalidasi, setelah itu meeting bisa dijadwalkan.", btn: "Validasi & Generate No", to: "valid", head: "Divalidasi dan nomor dibuat", toast: "Complain divalidasi" },
    terima: { t: "Terima CAPA?", d: "Semua item CAPA diterima. Setelah itu PIC mengerjakan dan menandai tiap item selesai.", btn: "Terima CAPA", to: "capaok", head: "CAPA diterima", toast: "CAPA diterima" },
};

/* form meeting */
const mf = reactive({ at: "", lokasi: "", judul: "", agenda: "", peserta: [], q: "", pick: "", page: 1 });
const PAGE = 10;
const filtered = computed(() => { const q = mf.q.trim().toLowerCase(); return cUsers.filter((u) => !q || (u.nama + " " + u.div + " " + u.email).toLowerCase().includes(q)); });
const paged = computed(() => filtered.value.slice((mf.page - 1) * PAGE, mf.page * PAGE));
const pages = computed(() => Math.max(1, Math.ceil(filtered.value.length / PAGE)));
const pickOpts = computed(() => cUsers.filter((u) => !mf.peserta.includes(u.nama)).map((u) => ({ value: u.nama, label: u.nama + " (" + u.div + ")" })));
const toggleP = (n) => { const i = mf.peserta.indexOf(n); if (i === -1) mf.peserta.push(n); else mf.peserta.splice(i, 1); };
const addPick = () => { if (mf.pick && !mf.peserta.includes(mf.pick)) mf.peserta.push(mf.pick); mf.pick = ""; };
/* form hasil, tolak, revisi */
const tf = reactive({ text: "" });
/* form CAPA */
const blank = () => ({ problem: "", root: "", corrective: "", preventive: "", pic: "", done: false, doneAt: null, doneNote: "", file: "" });
const cf = reactive({ items: [blank()] });
const picOpts = cUsers.map((u) => ({ value: u.nama, label: u.nama + " (" + u.div + ")" }));
/* form edit complain */
const ef = reactive({});
const norm = (o) => (typeof o === "string" ? { value: o, label: o } : o);

function prep(type) {
    if (type === "jadwal") { const d = now(); d.setDate(d.getDate() + 1); d.setHours(9, 0); Object.assign(mf, { at: iso(d), lokasi: "", judul: "", agenda: "", peserta: [], q: "", pick: "", page: 1 }); }
    else if (type === "hasil" || type === "tolak" || type === "revisi") tf.text = "";
    else if (type === "capa" || type === "editcapa") cf.items = r.value.capa ? r.value.capa.items.map((x) => ({ ...x })) : [blank()];
    else if (type === "edit") Object.assign(ef, complain.edit.load(r.value));
}
const need = (k, ok, msg) => { if (!ok) err[k] = msg; };
const asNo = (msg) => { toast.push({ kind: "bad", title: msg }); };

function submit() {
    clearErr();
    const t = dlg.value.type, x = r.value;
    if (CONFIRM[t]) {
        const c = CONFIRM[t];
        x.status = c.to; log(c.head, "QA contoh"); say(c.toast, x.no);
    } else if (t === "revisi") {
        need("text", tf.text.trim().length >= 10, "Alasan revisi wajib diisi, minimal 10 karakter.");
        if (Object.keys(err).length) return;
        x.status = "rev"; x.revisi = tf.text.trim(); log("Diminta revisi", "QA contoh"); say("Revisi diminta", x.no);
    } else if (t === "jadwal") {
        need("at", !!mf.at, "Tanggal dan waktu wajib diisi."); need("lokasi", !!mf.lokasi.trim(), "Lokasi wajib diisi.");
        if (Object.keys(err).length) return;
        x.meetings.push({ id: "m" + Date.now(), at: new Date(mf.at), lokasi: mf.lokasi.trim(), judul: mf.judul.trim(), agenda: mf.agenda.trim(), peserta: [...mf.peserta], by: "QA contoh", hasil: "", hasilBy: "", hasilAt: null });
        x.status = "mtg"; log("Meeting dijadwalkan", "QA contoh"); say("Meeting dijadwalkan", x.no);
    } else if (t === "hasil") {
        need("text", !!tf.text.trim(), "Hasil meeting wajib diisi.");
        if (Object.keys(err).length) return;
        const m = x.meetings.find((y) => !y.hasil) || x.meetings[x.meetings.length - 1];
        Object.assign(m, { hasil: tf.text.trim(), hasilBy: "QA contoh", hasilAt: now() });
        x.status = "mtgdone"; log("Hasil meeting dicatat", "QA contoh"); say("Hasil meeting disimpan", x.no);
    } else if (t === "capa" || t === "editcapa") {
        cf.items.forEach((it, i) => { need("p" + i, !!it.problem.trim(), "Problem wajib diisi."); need("r" + i, !!it.root.trim(), "Root cause wajib diisi."); need("c" + i, !!it.corrective.trim(), "Corrective action wajib diisi."); need("i" + i, !!it.pic, "PIC wajib dipilih."); });
        if (Object.keys(err).length) return;
        const items = cf.items.map((it, i) => ({ ...it, problem: it.problem.trim(), root: it.root.trim(), corrective: it.corrective.trim(), preventive: it.preventive.trim(), history: [...(x.capa?.items[i]?.history || []), { action: x.capa?.items[i] ? "Item diperbarui" : "Item dibuat", user: x.capa?.items[i] ? "QA contoh" : "PIC contoh", at: now(), notes: "" }] }));
        if (x.capa) { x.capa.items = items; x.capa.rejected = null; } else { const d = now(); d.setDate(d.getDate() + 14); x.capa = { deadline: d, rejected: null, items }; }
        if (t === "capa") { x.status = "capa"; log("CAPA dikirim", "PIC contoh"); say("CAPA dikirim", x.no); } else say("CAPA diperbarui", x.no);
    } else if (t === "tolak") {
        need("text", tf.text.trim().length >= 10, "Alasan penolakan wajib diisi, minimal 10 karakter.");
        if (Object.keys(err).length) return;
        x.capa.rejected = { reason: tf.text.trim(), by: "QA contoh", at: now() }; x.status = "mtgdone"; log("CAPA ditolak", "QA contoh"); say("CAPA ditolak", x.no);
    } else if (t === "edit") {
        for (const f of complain.edit.fields) { const v = String(ef[f.k] ?? "").trim(); if (f.req && !v) err[f.k] = f.label + " wajib diisi."; else if (f.min && v && v.length < f.min) err[f.k] = f.label + " minimal " + f.min + " karakter."; }
        if (Object.keys(err).length) return;
        complain.edit.save(x, ef);
        if (x.status === "rev") { x.status = "wait"; log("Form diperbaiki dan dikirim ulang", x.pengaju); }
        say("Perubahan " + x.no + " disimpan");
    }
    close();
}

/* ===== PIC menandai item selesai ===== */
const done = reactive({}); // per item: { note, file }
const doneOf = (i) => (done[i] ||= { note: "", file: "" });
const pickFile = (i, e) => { const f = e.target.files?.[0]; if (!f) return; if (f.size > 2 * 1024 * 1024) { asNo("Berkas lebih dari 2 MB"); e.target.value = ""; return; } doneOf(i).file = f.name; };
function finish(i) {
    const x = r.value, it = x.capa.items[i];
    Object.assign(it, { done: true, doneAt: now(), doneNote: doneOf(i).note.trim(), file: doneOf(i).file });
    (it.history ||= []).push({ action: "Ditandai selesai", user: it.pic, at: now(), notes: doneOf(i).note.trim() });
    delete done[i];
    if (x.capa.items.every((y) => y.done)) { x.status = "done"; log("Complain selesai", "QA contoh"); say("Complain selesai", "Semua item CAPA " + x.no + " sudah selesai."); }
    else say("Item CAPA #" + (i + 1) + " ditandai selesai", x.no);
}

const histList = computed(() => r.value.log);
const statusBadge = computed(() => CST[r.value.status]);
</script>

<template>
    <div class="flex flex-col" :style="{ gap: 'calc(var(--gap) + 4px)' }">
        <PageHeader :crumb="crumb" :title="'Complain ' + r.no" :description="r.customer + ' (' + r.perusahaan + ') · ' + dayOf(r.at)" :back-href="hrefFor('/halaman/' + menu)" back-label="Kembali ke daftar">
            <template #actions>
                <Button v-if="prev" as="a" variant="outline" :href="hrefFor('/halaman/' + menu + '/' + prev.id)" :aria-label="'Complain sebelumnya ' + prev.no"><ChevronLeft aria-hidden="true" />{{ prev.no }}</Button>
                <Button v-if="next" as="a" variant="outline" :href="hrefFor('/halaman/' + menu + '/' + next.id)" :aria-label="'Complain berikutnya ' + next.no">{{ next.no }}<ChevronRight aria-hidden="true" /></Button>
            </template>
        </PageHeader>

        <!-- Progress -->
        <section class="ds-card rs-card" aria-label="Progress complain">
            <h2 class="rs-h">Progress Complain
                <Badge variant="outline" class="ds-status" :data-status="statusBadge.tone">{{ statusBadge.label }}</Badge>
                <Badge variant="outline" class="ds-status" :data-status="CPRI[r.pri].tone">{{ CPRI[r.pri].label }}</Badge>
            </h2>
            <ol class="rs-steps">
                <li v-for="(s, i) in CSTEP" :key="s" :data-state="r.status === 'rev' && i === 0 ? 'bad' : i < cur ? 'done' : i === cur ? 'now' : 'next'" :aria-current="i === cur ? 'step' : undefined">
                    <b aria-hidden="true"><Check v-if="i < cur && !(r.status === 'rev' && i === 0)" />{{ i < cur && !(r.status === "rev" && i === 0) ? "" : i + 1 }}</b><span>{{ s }}</span>
                </li>
            </ol>
            <p v-if="r.status === 'rev' && r.revisi" class="mp-note" data-tone="bad" role="status">Revisi diminta: {{ r.revisi }}</p>
        </section>

        <!-- Hitung mundur CAPA -->
        <section v-if="showDead" class="ds-card rs-card cx-dead" :data-tone="daysLeft < 0 ? 'bad' : 'info'" aria-label="CAPA deadline">
            <div><h2 class="rs-h">CAPA Deadline</h2><p class="tk-sub">{{ dayOf(r.capa.deadline) }}</p></div>
            <p class="cx-days"><b>{{ Math.abs(daysLeft) }}</b> hari {{ daysLeft < 0 ? "terlambat" : "lagi" }}</p>
        </section>

        <!-- Aksi -->
        <section v-if="ACTS.length" class="ds-card rs-card" aria-label="Aksi complain">
            <h2 class="rs-h">Aksi</h2>
            <div class="cx-acts">
                <Button v-for="a in ACTS" :key="a.key" type="button" :variant="a.variant || 'default'" @click="open(a.key)">{{ a.label }}</Button>
            </div>
        </section>

        <!-- Informasi -->
        <section class="ds-card rs-card" aria-label="Customer">
            <h2 class="rs-h">Customer</h2>
            <dl class="rs-dl"><div><dt>Nama</dt><dd>{{ r.customer }}</dd></div><div><dt>Perusahaan</dt><dd>{{ r.perusahaan }}</dd></div><div><dt>Alamat</dt><dd>{{ r.alamat }}</dd></div><div><dt>Kontak</dt><dd>{{ r.kontak }}</dd></div></dl>
        </section>
        <section class="ds-card rs-card" aria-label="Informasi complain">
            <h2 class="rs-h">Informasi Complain</h2>
            <dl class="rs-dl">
                <div><dt>Diajukan oleh</dt><dd>{{ r.pengaju }} (Sales)</dd></div><div><dt>Kategori</dt><dd>{{ r.kat }}</dd></div><div><dt>Produk</dt><dd>{{ r.produk }}</dd></div><div><dt>Batch</dt><dd>{{ r.batch }}</dd></div>
                <div><dt>Gramasi</dt><dd>{{ r.gramasi }}</dd></div><div><dt>Tanggal complain</dt><dd>{{ dayOf(r.at) }}</dd></div><div><dt>Kode produksi</dt><dd>{{ r.kode }}</dd></div><div><dt>Jumlah</dt><dd>{{ r.jumlah }}</dd></div>
                <div><dt>Tempat pembelian</dt><dd>{{ r.tempat }}</dd></div><div><dt>Tanggal kejadian</dt><dd>{{ dayOf(r.kejadian) }}</dd></div><div><dt>Produk dapat dikirim</dt><dd>{{ r.bisaKirim ? "Ya" : "Tidak" }}</dd></div>
            </dl>
            <h3 class="rs-sh">Deskripsi complain</h3><p class="rs-p">{{ r.desc }}</p>
            <template v-if="r.catatan"><h3 class="rs-sh">Catatan sales</h3><p class="rs-p">{{ r.catatan }}</p></template>
        </section>

        <!-- Meeting -->
        <section v-if="r.meetings?.length" class="ds-card rs-card" aria-label="Meeting">
            <h2 class="rs-h">Meeting</h2>
            <article v-for="(m, i) in r.meetings" :key="m.id" class="cx-mtg">
                <dl class="rs-dl"><div><dt>Jadwal</dt><dd>{{ dt(m.at) }}</dd></div><div><dt>Lokasi</dt><dd>{{ m.lokasi }}</dd></div><div v-if="m.judul"><dt>Judul</dt><dd>{{ m.judul }}</dd></div><div><dt>Dijadwalkan oleh</dt><dd>{{ m.by }}</dd></div></dl>
                <div v-if="m.agenda"><h3 class="rs-sh">Agenda / Deskripsi</h3><p class="rs-p cx-box">{{ m.agenda }}</p></div>
                <div v-if="m.peserta.length"><h3 class="rs-sh">Peserta</h3><ul class="cx-chips"><li v-for="p in m.peserta" :key="p" class="cx-chip">{{ p }}</li></ul></div>
                <div v-if="m.hasil"><h3 class="rs-sh">Hasil Meeting</h3><p class="rs-p cx-box">{{ m.hasil }}</p><p class="tk-sub">Dicatat oleh: {{ m.hasilBy }} pada {{ dt(m.hasilAt) }}</p></div>
                <p v-else-if="i === r.meetings.length - 1" class="tk-sub">Hasil meeting belum diisi.</p>
            </article>
        </section>

        <!-- CAPA -->
        <section v-if="r.capa" class="ds-card rs-card" aria-label="CAPA">
            <h2 class="rs-h">CAPA Items
                <Button v-if="canEditCapa" type="button" variant="outline" size="sm" class="ml-auto" @click="open('editcapa')">Edit CAPA</Button>
            </h2>
            <div v-if="r.capa.rejected" class="mp-note" data-tone="bad" role="status">
                <b>CAPA Ditolak</b><br />{{ r.capa.rejected.reason }}<br /><span class="tk-sub">Ditolak oleh: {{ r.capa.rejected.by }} pada {{ dt(r.capa.rejected.at) }}</span>
            </div>
            <article v-for="(it, i) in r.capa.items" :key="i" class="cx-item" :data-done="it.done">
                <header><h3 class="rs-sh">Item #{{ i + 1 }}</h3><Badge variant="outline" class="ds-status" :data-status="it.done ? 'ok' : 'wait'">{{ it.done ? "Selesai" : "Pending" }}</Badge></header>
                <dl class="rs-dl">
                    <div><dt>Problem</dt><dd>{{ it.problem }}</dd></div><div><dt>Root Cause</dt><dd>{{ it.root }}</dd></div><div><dt>Corrective Action</dt><dd>{{ it.corrective }}</dd></div><div><dt>Preventive Action</dt><dd>{{ it.preventive || "-" }}</dd></div>
                    <div><dt>PIC</dt><dd>{{ it.pic }}</dd></div><div v-if="it.done"><dt>Selesai pada</dt><dd>{{ dt(it.doneAt) }}</dd></div><div v-if="it.done && it.doneNote"><dt>Catatan Penyelesaian</dt><dd>{{ it.doneNote }}</dd></div><div v-if="it.done && it.file"><dt>File Bukti</dt><dd>{{ it.file }}</dd></div>
                </dl>
                <details v-if="it.history?.length" class="cx-hist">
                    <summary>History ({{ it.history.length }})</summary>
                    <ul><li v-for="(h, hi) in it.history" :key="hi"><b>{{ h.action }}</b> / {{ h.user }} pada {{ dt(h.at) }}<span v-if="h.notes" class="tk-sub">{{ h.notes }}</span></li></ul>
                </details>
                <form v-if="r.status === 'capaok' && !it.done" class="rs-form cx-fin" novalidate @submit.prevent="finish(i)">
                    <div class="rs-fld"><Label :for="'cx-n' + i">Catatan Penyelesaian</Label><Textarea :id="'cx-n' + i" v-model="doneOf(i).note" rows="2" placeholder="Catatan opsional..." /></div>
                    <div class="rs-fld"><Label :for="'cx-f' + i">Upload Bukti (opsional, max 2MB)</Label><input :id="'cx-f' + i" type="file" accept=".jpg,.jpeg,.png,.pdf" class="cx-file" @change="pickFile(i, $event)" /><p class="tk-sub">Format jpg, jpeg, png, atau pdf. Di lab hanya nama berkas yang dicatat, berkas tidak diunggah.</p></div>
                    <div class="rs-foot"><Button type="submit">Tandai Selesai</Button></div>
                </form>
            </article>
        </section>

        <!-- Riwayat -->
        <section class="ds-card rs-card" aria-label="Riwayat complain">
            <h2 class="rs-h">Riwayat</h2>
            <ol class="cx-hist"><li v-for="(h, i) in histList" :key="i"><b>{{ h.head }}</b><span class="tk-sub">{{ h.body }}</span></li></ol>
            <p v-if="r.hasil" class="mp-note" data-tone="info">Hasil penanganan: {{ r.hasil }}</p>
        </section>

        <!-- Dialog: semua aksi yang memakai isian -->
        <DialogRoot :open="!!dlg" @update:open="(o) => !o && close()">
            <DialogPortal>
                <DialogOverlay class="ds-dlg-ov" />
                <DialogContent v-if="dlg" class="ds-dlg ds-dlg--vA cx-dlg" aria-describedby="cx-ad">
                    <div class="ds-dlg-head"><div>
                        <DialogTitle class="ds-dlg-title">
                            {{ CONFIRM[dlg.type]?.t || { revisi: "Minta revisi", jadwal: "Jadwalkan Meeting", hasil: "Hasil Meeting", capa: r.capa ? "Submit Ulang CAPA" : "Submit CAPA", editcapa: "Edit CAPA", tolak: "Tolak CAPA", edit: "Edit form complain" }[dlg.type] }}
                        </DialogTitle>
                        <DialogDescription id="cx-ad" class="ds-dlg-desc">
                            {{ CONFIRM[dlg.type]?.d || { revisi: "Tuliskan bagian yang perlu diperbaiki oleh sales.", jadwal: "Isi jadwal meeting dan pilih peserta dari daftar user.", hasil: "Catat hasil meeting " + (r.meetings.find((y) => !y.hasil)?.judul || r.no) + ".", capa: "Isi tindakan perbaikan dan PIC untuk tiap item.", editcapa: "Ubah item CAPA yang sudah dikirim.", tolak: "Jelaskan alasan CAPA ditolak. PIC akan memperbaikinya.", edit: r.no }[dlg.type] }}
                        </DialogDescription>
                    </div></div>
                    <DialogClose as-child><button type="button" class="ds-dlg-x" aria-label="Tutup"><X aria-hidden="true" /></button></DialogClose>

                    <!-- Jadwalkan meeting -->
                    <form v-if="dlg.type === 'jadwal'" id="cx-form" class="rs-form" novalidate @submit.prevent="submit">
                        <div class="rs-fld"><Label for="cx-at">Tanggal & Waktu <span class="tk-req" aria-hidden="true">*</span></Label><Input id="cx-at" v-model="mf.at" type="datetime-local" :aria-invalid="!!err.at || undefined" /><p v-if="err.at" class="tk-err" role="alert">{{ err.at }}</p></div>
                        <div class="rs-fld"><Label for="cx-lk">Lokasi <span class="tk-req" aria-hidden="true">*</span></Label><Input id="cx-lk" v-model="mf.lokasi" placeholder="Ruang meeting / online" :aria-invalid="!!err.lokasi || undefined" /><p v-if="err.lokasi" class="tk-err" role="alert">{{ err.lokasi }}</p></div>
                        <div class="rs-fld"><Label for="cx-jd">Judul (opsional)</Label><Input id="cx-jd" v-model="mf.judul" /></div>
                        <div class="rs-fld"><Label for="cx-ag">Agenda (opsional)</Label><Textarea id="cx-ag" v-model="mf.agenda" rows="3" /></div>
                        <fieldset class="cx-pick">
                            <legend>Peserta ({{ mf.peserta.length }} dipilih)</legend>
                            <div class="cx-pick-top">
                                <Input v-model="mf.q" type="search" placeholder="Cari nama, divisi, atau email..." aria-label="Cari peserta" @input="mf.page = 1" />
                                <Button v-if="mf.peserta.length" type="button" variant="outline" size="sm" @click="mf.peserta = []">Hapus semua</Button>
                            </div>
                            <div class="cx-pick-add"><AppSelect id="cx-pp" v-model="mf.pick" :options="pickOpts" empty-label="Pilih peserta..." :clearable="false" /><Button type="button" variant="outline" :disabled="!mf.pick" @click="addPick">Tambah</Button></div>
                            <ul v-if="mf.peserta.length" class="cx-chips"><li v-for="p in mf.peserta" :key="p" class="cx-chip">{{ p }}<button type="button" :aria-label="'Hapus ' + p" @click="toggleP(p)"><X aria-hidden="true" /></button></li></ul>
                            <ul v-if="paged.length" class="cx-list">
                                <li v-for="u in paged" :key="u.id"><label class="cx-opt"><input type="checkbox" :checked="mf.peserta.includes(u.nama)" @change="toggleP(u.nama)" /><span><b>{{ u.nama }}</b> / {{ u.div }} · {{ u.email }}</span></label></li>
                            </ul>
                            <p v-else class="tk-sub">Tidak ada user yang cocok dengan pencarian.</p>
                            <div v-if="filtered.length" class="cx-pg">
                                <span class="tk-sub">Menampilkan {{ (mf.page - 1) * PAGE + 1 }}-{{ Math.min(mf.page * PAGE, filtered.length) }} dari {{ filtered.length }} user</span>
                                <span class="cx-pg-b"><Button type="button" variant="outline" size="sm" :disabled="mf.page <= 1" @click="mf.page--">Prev</Button><span aria-live="polite">{{ mf.page }} / {{ pages }}</span><Button type="button" variant="outline" size="sm" :disabled="mf.page >= pages" @click="mf.page++">Next</Button></span>
                            </div>
                        </fieldset>
                    </form>

                    <!-- Hasil meeting, tolak, revisi -->
                    <form v-else-if="['hasil', 'tolak', 'revisi'].includes(dlg.type)" id="cx-form" class="rs-form" novalidate @submit.prevent="submit">
                        <div class="rs-fld"><Label for="cx-tx">{{ { hasil: "Hasil meeting", tolak: "Alasan penolakan", revisi: "Alasan revisi" }[dlg.type] }} <span class="tk-req" aria-hidden="true">*</span></Label>
                            <Textarea id="cx-tx" v-model="tf.text" rows="4" :placeholder="{ hasil: 'Catat hasil meeting...', tolak: 'Jelaskan alasan penolakan...', revisi: 'Jelaskan bagian yang perlu diperbaiki...' }[dlg.type]" :aria-invalid="!!err.text || undefined" @input="delete err.text" />
                            <p v-if="err.text" class="tk-err" role="alert">{{ err.text }}</p></div>
                    </form>

                    <!-- Submit dan edit CAPA -->
                    <form v-else-if="dlg.type === 'capa' || dlg.type === 'editcapa'" id="cx-form" class="rs-form" novalidate @submit.prevent="submit">
                        <fieldset v-for="(it, i) in cf.items" :key="i" class="cx-capa">
                            <legend>CAPA Item #{{ i + 1 }}</legend>
                            <div class="rs-fld"><Label :for="'cx-p' + i">Problem Description <span class="tk-req" aria-hidden="true">*</span></Label><Textarea :id="'cx-p' + i" v-model="it.problem" rows="2" :aria-invalid="!!err['p' + i] || undefined" /><p v-if="err['p' + i]" class="tk-err" role="alert">{{ err["p" + i] }}</p></div>
                            <div class="rs-fld"><Label :for="'cx-r' + i">Root Cause <span class="tk-req" aria-hidden="true">*</span></Label><Textarea :id="'cx-r' + i" v-model="it.root" rows="2" :aria-invalid="!!err['r' + i] || undefined" /><p v-if="err['r' + i]" class="tk-err" role="alert">{{ err["r" + i] }}</p></div>
                            <div class="rs-fld"><Label :for="'cx-c' + i">Corrective Action <span class="tk-req" aria-hidden="true">*</span></Label><Textarea :id="'cx-c' + i" v-model="it.corrective" rows="2" :aria-invalid="!!err['c' + i] || undefined" /><p v-if="err['c' + i]" class="tk-err" role="alert">{{ err["c" + i] }}</p></div>
                            <div class="rs-fld"><Label :for="'cx-v' + i">Preventive Action</Label><Textarea :id="'cx-v' + i" v-model="it.preventive" rows="2" /></div>
                            <div class="rs-fld"><Label :for="'cx-i' + i">PIC <span class="tk-req" aria-hidden="true">*</span></Label><AppSelect :id="'cx-i' + i" v-model="it.pic" :options="picOpts" empty-label="Pilih PIC..." :clearable="false" :invalid="!!err['i' + i]" /><p v-if="err['i' + i]" class="tk-err" role="alert">{{ err["i" + i] }}</p></div>
                            <Button v-if="cf.items.length > 1" type="button" variant="outline" size="sm" class="cx-del" @click="cf.items.splice(i, 1)">Hapus</Button>
                        </fieldset>
                        <Button type="button" variant="outline" class="cx-add" @click="cf.items.push(blank())">+ Tambah Item</Button>
                    </form>

                    <!-- Edit form complain -->
                    <form v-else-if="dlg.type === 'edit'" id="cx-form" class="rs-form" novalidate @submit.prevent="submit">
                        <div v-for="f in complain.edit.fields" :key="f.k" class="rs-fld">
                            <Label :for="'cx-e' + f.k">{{ f.label }} <span v-if="f.req" class="tk-req" aria-hidden="true">*</span></Label>
                            <AppSelect v-if="f.type === 'select'" :id="'cx-e' + f.k" v-model="ef[f.k]" :options="f.options.map(norm)" :allow-all="false" :clearable="false" :invalid="!!err[f.k]" />
                            <Textarea v-else-if="f.type === 'textarea'" :id="'cx-e' + f.k" v-model="ef[f.k]" rows="3" :aria-invalid="!!err[f.k] || undefined" />
                            <Input v-else :id="'cx-e' + f.k" v-model="ef[f.k]" :aria-invalid="!!err[f.k] || undefined" />
                            <p v-if="err[f.k]" class="tk-err" role="alert">{{ err[f.k] }}</p>
                        </div>
                    </form>

                    <div class="ds-dlg-foot">
                        <Button type="button" variant="outline" @click="close">Batal</Button>
                        <Button v-if="dlg.type !== 'tolak'" type="submit" :form="CONFIRM[dlg.type] ? undefined : 'cx-form'" @click="CONFIRM[dlg.type] && submit()">{{ CONFIRM[dlg.type]?.btn || { revisi: "Minta Revisi", jadwal: "Simpan Meeting", hasil: "Simpan Hasil", capa: "Submit CAPA", editcapa: "Simpan CAPA", edit: "Simpan perubahan" }[dlg.type] }}</Button>
                        <Button v-else type="submit" variant="destructive" form="cx-form">Tolak CAPA</Button>
                    </div>
                </DialogContent>
            </DialogPortal>
        </DialogRoot>
    </div>
</template>
