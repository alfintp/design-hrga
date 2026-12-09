<script setup>
import { computed, nextTick, reactive, ref, watch } from "vue";
import { ArrowLeft, CircleAlert, FileText, Pencil, Plus, Search, Trash2, X } from "lucide-vue-next";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import AppPagination from "@/components/app/AppPagination.vue";
import AppSelect from "@/components/app/AppSelect.vue";
import AppTabs from "@/components/app/AppTabs.vue";
import PageHeader from "@/components/app/PageHeader.vue";
import { useToast } from "@/components/app/useToast.js";
import { sel as theme } from "@/design/theme.js";
import { FREKUENSI, GRADES, PERIODE, RECIPIENTS, STATUS, fmt, gradeOf, kpiStore, newComponents, pencapaian, simpanKpi, skor, total, totalBobot } from "./kpi.js";

/*
 * KPI Saya (Pages/Kpi/Index.vue di aplikasi asli). Daftar dengan tab KPI Saya (penilaian yang diterima dari atasan dan rekan, hanya
 * dilihat), KPI Rekan dan KPI Bawahan (evaluasi yang saya buat). Detail penilaian per komponen dengan rentang grade, dan form
 * evaluasi (total bobot harus 100%, estimasi skor dan grade langsung terlihat). Data contoh, hanya di memori halaman.
 */
const toast = useToast();
const view = ref("list");
const tab = ref("my");
const q = ref("");
const periode = ref("");
const page = ref(1);
const pageSize = ref(10);
const viewing = ref(null);

const counts = computed(() => ({ my: kpiStore.my.filter((k) => !k.hidden).length, peer: kpiStore.peer.filter((k) => !k.hidden).length, leader: kpiStore.leader.filter((k) => !k.hidden).length }));
const tabs = computed(() => [
    { value: "my", label: "KPI Saya", count: counts.value.my },
    { value: "peer", label: "KPI Rekan", count: counts.value.peer },
    { value: "leader", label: "KPI Bawahan", count: counts.value.leader },
]);
const heading = { my: "Penilaian yang diterima", peer: "Evaluasi rekan", leader: "Evaluasi bawahan" };
const blurb = { my: "Penilaian dari atasan dan rekan. Hanya bisa dilihat.", peer: "Evaluasi kinerja yang Anda kirim untuk rekan kerja.", leader: "Evaluasi kinerja untuk bawahan. Bisa diedit sebelum disetujui." };
const periodeOpts = PERIODE.map((p) => ({ value: p, label: p }));
const hiddenN = computed(() => kpiStore[tab.value].filter((k) => k.hidden).length);

const leaderScore = (k) => (k.leaderComps ? total(k.leaderComps) : null);
const peerScore = (k) => (k.peerComps ? total(k.peerComps) : null);
const cardScore = (k) => (tab.value === "leader" ? leaderScore(k) : tab.value === "peer" ? peerScore(k) : null);
const rows = computed(() => {
    const s = q.value.trim().toLowerCase();
    return kpiStore[tab.value].filter((k) => !k.hidden && (!periode.value || k.periode === periode.value) && (!s || (k.periode + " " + k.user + " " + k.divisi).toLowerCase().includes(s)));
});
const visible = computed(() => rows.value.slice((page.value - 1) * pageSize.value, page.value * pageSize.value));
watch([tab, q, periode, pageSize], () => (page.value = 1));
watch(tab, () => {
    q.value = "";
    periode.value = "";
});
const anyFilter = computed(() => !!(q.value || periode.value));

function sembunyikan(k) {
    k.hidden = true;
    toast.push({ kind: "info", title: "KPI disembunyikan dari daftar", description: k.periode + (k.user ? " / " + k.user : "") + ". Data tetap tersimpan.", action: { label: "Urungkan", onClick: () => (k.hidden = false) } });
}
function tampilkanSemua() {
    kpiStore[tab.value].forEach((k) => (k.hidden = false));
}

/* ===== detail penilaian ===== */
function lihat(k) {
    viewing.value = k;
    view.value = "detail";
    toTitle();
}
const detailDesc = computed(() => {
    const k = viewing.value;
    return k ? [k.user, k.frekuensi, k.divisi, k.jabatan].filter(Boolean).join(" / ") : "";
});
const sections = computed(() => {
    const k = viewing.value;
    if (!k) return [];
    const out = [];
    if (k.leaderComps) out.push({ key: "leader", title: tab.value === "leader" ? "Penilaian atasan" : "Penilaian atasan", comps: k.leaderComps });
    if (k.peerComps) out.push({ key: "peer", title: "Penilaian rekan", comps: k.peerComps });
    return out;
});

/* ===== form evaluasi ===== */
const form = reactive({ id: "", user: "", periode: "", frekuensi: "Bulanan", jabatan: "", komponen: [] });
const errors = ref([]);
const summary = ref(null);
const bad = (k) => errors.value.find((e) => e.key === k);
const formTotal = computed(() => total(form.komponen));
const formBobot = computed(() => totalBobot(form.komponen));
const recipientOpts = computed(() => RECIPIENTS[tab.value].map((v) => ({ value: v, label: v })));
function buat() {
    Object.assign(form, { id: "", user: "", periode: "", frekuensi: "Bulanan", jabatan: "", komponen: newComponents() });
    errors.value = [];
    view.value = "form";
    toTitle();
}
function ubah(k) {
    const src = tab.value === "leader" ? k.leaderComps : k.peerComps;
    Object.assign(form, { id: k.id, user: k.user, periode: k.periode, frekuensi: k.frekuensi, jabatan: k.jabatan, komponen: src.map((c) => ({ ...c })) });
    errors.value = [];
    view.value = "form";
    toTitle();
}
const tambahKomponen = () => form.komponen.push({ nama: "", deskripsi: "", bobot: 0, target: "", satuan: "%", real: "" });
const hapusKomponen = (i) => form.komponen.splice(i, 1);
function validate(kirim) {
    const out = [];
    const add = (key, id, msg) => out.push({ key, id, msg });
    if (!form.user) add("user", "kp-user", tab.value === "peer" ? "Rekan yang dinilai belum dipilih." : "Bawahan yang dinilai belum dipilih.");
    if (!form.periode) add("periode", "kp-periode", "Periode belum dipilih.");
    form.komponen.forEach((c, i) => {
        if (!c.nama.trim()) add("n" + i, `kp-n-${i}`, `Komponen ${i + 1}: nama belum diisi.`);
        if (!(Number(c.bobot) > 0)) add("b" + i, `kp-b-${i}`, `Komponen ${i + 1}: bobot harus lebih dari 0.`);
        if (kirim && (c.target === "" || !(Number(c.target) > 0))) add("t" + i, `kp-t-${i}`, `Komponen ${i + 1}: target belum diisi.`);
        if (kirim && c.real === "") add("r" + i, `kp-r-${i}`, `Komponen ${i + 1}: realisasi belum diisi.`);
    });
    if (formBobot.value !== 100) add("bobot", "kp-bobot", `Total bobot harus 100% (saat ini ${formBobot.value}%).`);
    errors.value = out;
    return !out.length;
}
async function simpan(kirim) {
    if (!validate(kirim)) {
        await nextTick();
        summary.value?.$el?.focus?.();
        return;
    }
    const k = simpanKpi(tab.value, form, kirim ? "submit" : "draft");
    toast.push({ kind: "ok", title: kirim ? "Evaluasi terkirim" : "Draf tersimpan", description: `${k.user}, ${k.periode}. Data contoh, tidak dikirim ke server.` });
    view.value = "list";
    toTitle();
}
const fokus = (id) => document.getElementById(id)?.focus();
function kembali() {
    view.value = "list";
    toTitle();
}
async function toTitle() {
    await nextTick();
    document.getElementById("judul-halaman")?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
}
const isForm = computed(() => view.value === "form");
const pc = (c, key) => {
    const p = pencapaian(c, key);
    return p === null ? "-" : Math.round(p) + "%";
};
</script>

<template>
    <div class="flex flex-col" :style="{ gap: 'calc(var(--gap) + 4px)' }">
        <!-- ===== daftar ===== -->
        <template v-if="view === 'list'">
            <PageHeader crumb="Human Resource / KPI Saya" title="Key Performance Indicator" description="Lihat penilaian KPI Anda, beri evaluasi rekan, dan kelola evaluasi bawahan. Semua data di halaman ini adalah data contoh.">
                <template #actions>
                    <Button v-if="tab === 'peer'" type="button" variant="default" @click="buat"><Plus aria-hidden="true" />Buat evaluasi rekan</Button>
                    <Button v-else-if="tab === 'leader'" type="button" variant="default" @click="buat"><Plus aria-hidden="true" />Buat evaluasi bawahan</Button>
                </template>
            </PageHeader>

            <AppTabs v-model="tab" :tabs="tabs" label="Jenis KPI">
                <template #default>
                    <div class="flex flex-col gap-4 pt-1">
                        <div>
                            <h2 class="da-h2">{{ heading[tab] }}</h2>
                            <p class="tk-sub">{{ blurb[tab] }}</p>
                        </div>
                        <div class="ds-flt" role="search" aria-label="Cari riwayat KPI">
                            <div class="ds-flt-row">
                                <div class="ds-flt-field ds-flt-q">
                                    <Label for="kp-q">Cari riwayat</Label>
                                    <div class="ds-flt-search"><Search aria-hidden="true" /><Input id="kp-q" v-model="q" type="search" placeholder="Cari periode, nama, atau divisi" /></div>
                                </div>
                                <div class="ds-flt-field"><Label for="kp-per">Periode</Label><AppSelect id="kp-per" v-model="periode" :options="periodeOpts" empty-label="Semua periode" /></div>
                                <Button v-if="anyFilter" type="button" variant="outline" class="ds-flt-reset" @click="(q = ''), (periode = '')">Setel ulang</Button>
                            </div>
                            <p class="ds-flt-sum" role="status">{{ rows.length }} KPI cocok (data contoh)
                                <template v-if="hiddenN"> / <button type="button" class="tk-link" @click="tampilkanSemua">Tampilkan {{ hiddenN }} yang disembunyikan</button></template>
                            </p>
                        </div>

                        <div class="ds-card overflow-hidden">
                            <div v-if="!rows.length" class="tk-empty">
                                <FileText aria-hidden="true" />
                                <p class="tk-empty-t">{{ anyFilter ? "Tidak ada riwayat yang cocok" : tab === "my" ? "Belum ada penilaian" : "Belum ada data KPI" }}</p>
                                <p>{{ anyFilter ? "Ubah kata kunci atau periode, atau setel ulang filter." : tab === "my" ? "Penilaian dari atasan dan rekan akan tampil di sini." : "Klik tombol Buat evaluasi untuk memulai." }}</p>
                            </div>
                            <template v-else>
                                <div class="tk-tbl">
                                    <Table class="min-w-[760px]">
                                        <TableCaption class="sr-only">Daftar KPI. Data contoh, bukan data asli.</TableCaption>
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead v-if="tab !== 'my'" scope="col">Nama</TableHead>
                                                <TableHead scope="col">Periode</TableHead>
                                                <TableHead scope="col">Status</TableHead>
                                                <template v-if="tab === 'my'"><TableHead scope="col" class="text-right">Skor atasan</TableHead><TableHead scope="col" class="text-right">Skor rekan</TableHead></template>
                                                <template v-else><TableHead scope="col" class="text-right">Total skor</TableHead><TableHead scope="col">Grade</TableHead></template>
                                                <TableHead scope="col" class="text-right">Aksi</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            <TableRow v-for="k in visible" :key="k.id">
                                                <TableCell v-if="tab !== 'my'" class="font-semibold">{{ k.user }}</TableCell>
                                                <TableCell><p class="font-semibold">{{ k.periode }}</p><p class="tk-sub">{{ k.frekuensi }} / {{ k.divisi }}</p></TableCell>
                                                <TableCell><Badge variant="outline" class="ds-status" :data-status="STATUS[k.status].tone">{{ tab === "peer" && k.status === "submit" ? "Terkirim" : STATUS[k.status].label }}</Badge></TableCell>
                                                <template v-if="tab === 'my'">
                                                    <TableCell class="text-right tabular-nums">{{ fmt(leaderScore(k)) }}</TableCell>
                                                    <TableCell class="text-right tabular-nums">{{ fmt(peerScore(k)) }}</TableCell>
                                                </template>
                                                <template v-else>
                                                    <TableCell class="text-right tabular-nums">{{ fmt(cardScore(k)) }}</TableCell>
                                                    <TableCell><Badge variant="outline" class="ds-status" :data-status="gradeOf(cardScore(k)).tone">{{ gradeOf(cardScore(k)).grade }} / {{ gradeOf(cardScore(k)).label }}</Badge></TableCell>
                                                </template>
                                                <TableCell class="text-right">
                                                    <div class="kp-act">
                                                        <Button v-if="tab === 'leader' && k.status !== 'approved'" type="button" size="sm" variant="outline" :aria-label="'Edit KPI ' + k.user + ' ' + k.periode" @click="ubah(k)"><Pencil aria-hidden="true" />Edit</Button>
                                                        <Button v-else type="button" size="sm" variant="outline" :aria-label="'Lihat penilaian ' + k.periode + (k.user ? ' ' + k.user : '')" @click="lihat(k)"><FileText aria-hidden="true" />Lihat</Button>
                                                        <Button type="button" size="sm" variant="ghost" :aria-label="'Sembunyikan KPI ' + k.periode + (k.user ? ' ' + k.user : '')" @click="sembunyikan(k)"><Trash2 aria-hidden="true" />Sembunyikan</Button>
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        </TableBody>
                                    </Table>
                                </div>
                                <AppPagination v-model="page" v-model:page-size="pageSize" :total="rows.length" :variant="theme.pgn" class="border-t" />
                            </template>
                        </div>
                    </div>
                </template>
            </AppTabs>
        </template>

        <!-- ===== detail penilaian ===== -->
        <template v-else-if="view === 'detail' && viewing">
            <div class="flex flex-col gap-1">
                <button type="button" class="ds-ph-back" @click="kembali"><ArrowLeft aria-hidden="true" />Kembali ke daftar</button>
                <PageHeader :title="'Detail penilaian ' + viewing.periode" :description="detailDesc" />
            </div>
            <section class="kp-scores" aria-label="Ringkasan skor">
                <div v-for="s in sections" :key="s.key" class="ds-card kp-score">
                    <p class="tk-cap">{{ s.title }}</p>
                    <p class="kp-score-n">{{ fmt(total(s.comps)) }}</p>
                    <Badge variant="outline" class="ds-status" :data-status="gradeOf(total(s.comps)).tone">Grade {{ gradeOf(total(s.comps)).grade }} / {{ gradeOf(total(s.comps)).label }}</Badge>
                </div>
                <div v-if="!sections.length" class="ds-card kp-score"><p class="tk-sub">Belum ada penilaian untuk periode ini.</p></div>
            </section>
            <section v-for="s in sections" :key="s.key" class="ds-card kp-sec" :aria-labelledby="'kp-s-' + s.key">
                <h2 :id="'kp-s-' + s.key" class="da-h2">{{ s.title }}: skor per komponen</h2>
                <div class="tk-tbl">
                    <Table class="min-w-[720px]">
                        <TableCaption class="sr-only">Rincian skor {{ s.title }}. Data contoh.</TableCaption>
                        <TableHeader>
                            <TableRow><TableHead scope="col">Komponen</TableHead><TableHead scope="col" class="text-right">Bobot</TableHead><TableHead scope="col" class="text-right">Target</TableHead><TableHead scope="col" class="text-right">Realisasi</TableHead><TableHead scope="col" class="text-right">Pencapaian</TableHead><TableHead scope="col" class="text-right">Skor</TableHead></TableRow>
                        </TableHeader>
                        <TableBody>
                            <TableRow v-for="c in s.comps" :key="c.nama">
                                <TableCell><p class="font-semibold">{{ c.nama }}</p><p class="tk-sub">{{ c.deskripsi }}</p></TableCell>
                                <TableCell class="text-right tabular-nums">{{ c.bobot }}%</TableCell>
                                <TableCell class="text-right tabular-nums">{{ c.target }} {{ c.satuan }}</TableCell>
                                <TableCell class="text-right tabular-nums">{{ c.real }} {{ c.satuan }}</TableCell>
                                <TableCell class="text-right tabular-nums">{{ pc(c, "real") }}</TableCell>
                                <TableCell class="text-right tabular-nums font-semibold">{{ fmt(skor(c)) }}</TableCell>
                            </TableRow>
                            <TableRow><TableCell class="font-semibold">Total</TableCell><TableCell class="text-right tabular-nums font-semibold">{{ totalBobot(s.comps) }}%</TableCell><TableCell colspan="3"></TableCell><TableCell class="text-right tabular-nums font-semibold">{{ fmt(total(s.comps)) }}</TableCell></TableRow>
                        </TableBody>
                    </Table>
                </div>
                <p v-if="s.key === 'leader' && viewing.catatan" class="tk-note" data-tone="info"><b>Catatan atasan:</b> {{ viewing.catatan }}</p>
            </section>
            <section class="ds-card kp-sec" aria-labelledby="kp-gr">
                <h2 id="kp-gr" class="da-h2">Rentang grade</h2>
                <ul class="kp-grades"><li v-for="g in GRADES" :key="g.grade"><Badge variant="outline" class="ds-status" :data-status="g.tone">{{ g.grade }}</Badge><span>{{ g.range }}</span><span class="tk-sub">{{ g.label }}</span></li></ul>
            </section>
        </template>

        <!-- ===== form evaluasi ===== -->
        <template v-else-if="isForm">
            <div class="flex flex-col gap-1">
                <button type="button" class="ds-ph-back" @click="kembali"><ArrowLeft aria-hidden="true" />Kembali ke daftar</button>
                <PageHeader :title="(form.id ? 'Edit ' : 'Buat ') + (tab === 'peer' ? 'evaluasi rekan' : 'evaluasi bawahan')" description="Isi target dan realisasi tiap komponen. Total bobot harus 100%. Skor dan grade dihitung otomatis." />
            </div>
            <ol class="kp-steps" aria-label="Tahapan">
                <li data-on="true"><b>1</b>Draf KPI<span class="tk-sub">Isi target dan nilai</span></li>
                <li><b>2</b>Terkirim<span class="tk-sub">Data dikirim</span></li>
                <li><b>3</b>Selesai<span class="tk-sub">Disetujui atasan</span></li>
            </ol>
            <form novalidate class="flex flex-col gap-4" @submit.prevent="simpan(true)">
                <Alert v-if="errors.length" ref="summary" variant="destructive" class="ds-alert" data-status="bad" tabindex="-1">
                    <CircleAlert class="h-4 w-4" aria-hidden="true" />
                    <AlertTitle>{{ errors.length }} isian perlu diperbaiki</AlertTitle>
                    <AlertDescription><ul class="mt-1 list-disc pl-5"><li v-for="e in errors" :key="e.key"><button type="button" class="font-semibold underline underline-offset-2" @click="fokus(e.id)">{{ e.msg }}</button></li></ul></AlertDescription>
                </Alert>
                <div class="ds-card kp-sec">
                    <div class="kp-fields">
                        <div class="tk-fld"><Label for="kp-user">{{ tab === "peer" ? "Rekan yang dinilai" : "Bawahan yang dinilai" }} <span class="tk-req" aria-hidden="true">*</span><span class="sr-only">(wajib diisi)</span></Label><AppSelect id="kp-user" v-model="form.user" :options="recipientOpts" empty-label="Pilih nama" :invalid="!!bad('user')" /><p v-if="bad('user')" class="tk-err">{{ bad("user").msg }}</p></div>
                        <div class="tk-fld"><Label for="kp-periode">Periode <span class="tk-req" aria-hidden="true">*</span><span class="sr-only">(wajib diisi)</span></Label><AppSelect id="kp-periode" v-model="form.periode" :options="periodeOpts" empty-label="Pilih periode" :invalid="!!bad('periode')" /><p v-if="bad('periode')" class="tk-err">{{ bad("periode").msg }}</p></div>
                        <div class="tk-fld"><Label for="kp-frek">Frekuensi</Label><AppSelect id="kp-frek" v-model="form.frekuensi" :options="FREKUENSI.map((v) => ({ value: v, label: v }))" :allow-all="false" /></div>
                        <div class="tk-fld"><Label for="kp-jab">Jabatan</Label><Input id="kp-jab" v-model="form.jabatan" placeholder="Masukkan jabatan" /></div>
                    </div>
                </div>
                <div class="ds-card kp-sec">
                    <div class="kp-comp-h">
                        <h2 class="da-h2">Komponen KPI</h2>
                        <Badge variant="outline" class="ds-status" :data-status="formBobot === 100 ? 'ok' : 'bad'" id="kp-bobot" tabindex="-1">Total bobot: {{ formBobot }}%</Badge>
                    </div>
                    <div class="tk-tbl">
                        <Table class="min-w-[860px]">
                            <TableCaption class="sr-only">Komponen KPI yang bisa diisi. Data contoh.</TableCaption>
                            <TableHeader><TableRow><TableHead scope="col">Komponen</TableHead><TableHead scope="col">Bobot (%)</TableHead><TableHead scope="col">Target</TableHead><TableHead scope="col">Realisasi</TableHead><TableHead scope="col" class="text-right">Skor</TableHead><TableHead scope="col" class="text-right"><span class="sr-only">Hapus</span></TableHead></TableRow></TableHeader>
                            <TableBody>
                                <TableRow v-for="(c, i) in form.komponen" :key="i">
                                    <TableCell class="kp-c1">
                                        <Label :for="'kp-n-' + i" class="sr-only">Nama komponen {{ i + 1 }}</Label>
                                        <Input :id="'kp-n-' + i" v-model="c.nama" placeholder="Nama komponen" :aria-invalid="bad('n' + i) ? 'true' : undefined" />
                                        <Label :for="'kp-d-' + i" class="sr-only">Deskripsi komponen {{ i + 1 }}</Label>
                                        <Input :id="'kp-d-' + i" v-model="c.deskripsi" placeholder="Deskripsi (boleh dikosongkan)" />
                                    </TableCell>
                                    <TableCell class="kp-c2"><Label :for="'kp-b-' + i" class="sr-only">Bobot komponen {{ i + 1 }}</Label><Input :id="'kp-b-' + i" v-model.number="c.bobot" type="number" min="0" max="100" :aria-invalid="bad('b' + i) ? 'true' : undefined" /></TableCell>
                                    <TableCell class="kp-c3"><Label :for="'kp-t-' + i" class="sr-only">Target komponen {{ i + 1 }}</Label><Input :id="'kp-t-' + i" v-model="c.target" type="number" min="0" :aria-invalid="bad('t' + i) ? 'true' : undefined" /><Label :for="'kp-s-' + i" class="sr-only">Satuan komponen {{ i + 1 }}</Label><Input :id="'kp-s-' + i" v-model="c.satuan" placeholder="Satuan" /></TableCell>
                                    <TableCell class="kp-c3"><Label :for="'kp-r-' + i" class="sr-only">Realisasi komponen {{ i + 1 }}</Label><Input :id="'kp-r-' + i" v-model="c.real" type="number" min="0" :aria-invalid="bad('r' + i) ? 'true' : undefined" /></TableCell>
                                    <TableCell class="text-right tabular-nums font-semibold">{{ fmt(skor(c)) }}</TableCell>
                                    <TableCell class="text-right"><Button type="button" size="icon" variant="ghost" :disabled="form.komponen.length <= 1" :aria-label="'Hapus komponen ' + (i + 1)" @click="hapusKomponen(i)"><Trash2 aria-hidden="true" /></Button></TableCell>
                                </TableRow>
                                <TableRow><TableCell class="font-semibold">Total</TableCell><TableCell class="font-semibold tabular-nums">{{ formBobot }}%</TableCell><TableCell colspan="2"></TableCell><TableCell class="text-right tabular-nums font-semibold">{{ fmt(formTotal) }}</TableCell><TableCell></TableCell></TableRow>
                            </TableBody>
                        </Table>
                    </div>
                    <div><Button type="button" variant="outline" @click="tambahKomponen"><Plus aria-hidden="true" />Tambah komponen</Button></div>
                </div>
                <div class="ds-card kp-sec kp-est" role="status">
                    <div><p class="tk-cap">Estimasi total skor</p><p class="kp-score-n">{{ fmt(formTotal) }}</p></div>
                    <Badge variant="outline" class="ds-status" :data-status="gradeOf(formTotal).tone">Grade {{ gradeOf(formTotal).grade }} / {{ gradeOf(formTotal).label }}</Badge>
                    <ul class="kp-grades kp-grades--row"><li v-for="g in GRADES" :key="g.grade"><Badge variant="outline" class="ds-status" :data-status="g.tone">{{ g.grade }}</Badge><span class="tk-sub">{{ g.range }}</span></li></ul>
                </div>
                <div class="kp-foot">
                    <Button type="button" variant="ghost" @click="kembali">Batal</Button>
                    <Button type="button" variant="outline" @click="simpan(false)">Simpan draf</Button>
                    <Button type="submit" variant="default">Kirim evaluasi</Button>
                </div>
            </form>
        </template>
    </div>
</template>
