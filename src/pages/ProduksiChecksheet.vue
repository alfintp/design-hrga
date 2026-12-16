<script setup>
import { computed, reactive, ref, watch } from "vue";
import { DialogClose, DialogContent, DialogDescription, DialogOverlay, DialogPortal, DialogRoot, DialogTitle } from "reka-ui";
import { Blend, Brush, Download, Eye, FlaskConical, FlaskRound, Flame, Package, PencilLine, RotateCcw, Search, Slice, Tag, Trash2, TriangleAlert, Wheat, X } from "lucide-vue-next";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import AppDateInput from "@/components/app/AppDateInput.vue";
import AppPagination from "@/components/app/AppPagination.vue";
import AppSelect from "@/components/app/AppSelect.vue";
import AppTabs from "@/components/app/AppTabs.vue";
import PageHeader from "@/components/app/PageHeader.vue";
import { useToast } from "@/components/app/useToast.js";
import { sel as theme } from "@/design/theme.js";
import { hrefFor, routerState } from "@/shims/router-state.js";
import { dayOf, dt, ymd } from "./modul/util.js";
import { CATS, CLEANING_SUB, CURRENT_SHIFT, FORMS, FORM_TYPES, SHIFTS, STATUS, history } from "./produksi-check.js";

/*
 * Checksheet Produksi (Pages/Production/ProductionCheck.vue di aplikasi asli), satu halaman untuk SBY dan PSN. Tiga tab:
 * Form Checksheet (menu kategori, subkategori cleaning, kartu form per kelompok produk), Riwayat Data (filter, tabel, pagination),
 * dan Revisi (laporan yang diminta direvisi Karu). Di atasnya ada status tiga shift hari ini, dan tombol Unduh Laporan (ZIP).
 * Isi tiap form belum dibuat di lab: kartu form membuka halaman keterangan. Semua data adalah data contoh.
 */
const toast = useToast();
const loc = computed(() => (routerState.path.split("/")[2].startsWith("psn") ? "PSN" : "SBY"));
const isPsn = computed(() => loc.value === "PSN");
const plant = computed(() => (isPsn.value ? "Pasuruan" : "Surabaya"));
const ICON = { FlaskConical, Blend, Package, Flame, Brush, Slice, Tag, FlaskRound, Wheat };
const isCleaning = (id) => id === "cleaning" || id === "cleaning_psn";

const rows = computed(() => history[loc.value]);
const revisi = computed(() => rows.value.filter((r) => r.status === "revision"));
const tab = ref("forms");
const tabs = computed(() => [
    { value: "forms", label: "Form Checksheet" },
    { value: "history", label: "Riwayat Data", count: rows.value.length },
    { value: "revisi", label: "Revisi", count: revisi.value.length },
]);

/* ===== tab Form Checksheet ===== */
const cats = computed(() => CATS[loc.value]);
const cat = ref(CATS[loc.value][0].id);
const sub = ref("harian");
const catForms = (id) => FORMS[loc.value].filter((x) => x.cat === id);
const shown = computed(() => (isCleaning(cat.value) ? catForms(cat.value).filter((x) => x.sub === sub.value) : catForms(cat.value)));
const groups = computed(() => {
    if (isCleaning(cat.value)) return [["Cleaning", shown.value]];
    const g = {};
    shown.value.forEach((x) => (g[x.group] ||= []).push(x));
    return Object.entries(g);
});
const catLabel = computed(() => cats.value.find((c) => c.id === cat.value)?.label);
const formHref = (x) => hrefFor("/halaman/" + (isPsn.value ? "psnchk" : "sbychk") + "-form/" + x.i);

/* ===== tab Riwayat Data ===== */
const draft = reactive({ q: "", status: "", form: "", from: "", to: "" });
const applied = reactive({ q: "", status: "", form: "", from: "", to: "" });
const page = ref(1);
const pageSize = ref(15);
const apply = () => {
    Object.assign(applied, draft);
    page.value = 1;
};
const resetFilter = () => {
    Object.assign(draft, { q: "", status: "", form: "", from: "", to: "" });
    apply();
};
watch(loc, () => {
    cat.value = CATS[loc.value][0].id;
    sub.value = "harian";
    tab.value = "forms";
    resetFilter();
});
watch(pageSize, () => (page.value = 1));
const statusOpts = Object.entries(STATUS).map(([value, v]) => ({ value, label: v.label }));
const formOpts = computed(() => FORM_TYPES[loc.value].map((v) => ({ value: v, label: v })));
const filtered = computed(() => {
    const q = applied.q.trim().toLowerCase();
    return rows.value.filter((r) => (!applied.status || r.status === applied.status) && (!applied.form || r.form === applied.form) && (!q || (r.by + " shift " + r.shift).toLowerCase().includes(q)) && (!applied.from || ymd(r.tgl) >= applied.from) && (!applied.to || ymd(r.tgl) <= applied.to));
});
const visible = computed(() => filtered.value.slice((page.value - 1) * pageSize.value, page.value * pageSize.value));
const anyFilter = computed(() => !!(applied.q || applied.status || applied.form || applied.from || applied.to));

/* ===== dialog: lihat, hapus, unduh ZIP ===== */
const view = ref(null);
const viewOpen = computed({ get: () => !!view.value, set: (v) => !v && (view.value = null) });
const del = ref(null);
const delOpen = computed({ get: () => !!del.value, set: (v) => !v && (del.value = null) });
function hapus() {
    const r = del.value;
    rows.value.splice(rows.value.indexOf(r), 1);
    del.value = null;
    toast.push({ kind: "ok", title: "Checksheet dihapus", description: r.form + ". Data contoh, tidak ada yang dikirim ke server." });
}

const exp = reactive({ open: false, from: "", to: "", err: "", busy: false });
function openExport() {
    const end = new Date(2026, 11, 7);
    const start = new Date(2026, 11, 1);
    Object.assign(exp, { open: true, from: ymd(start), to: ymd(end), err: "", busy: false });
}
function submitExport() {
    exp.err = "";
    if (!exp.from || !exp.to) return void (exp.err = "Tanggal awal dan akhir wajib diisi.");
    const days = Math.floor((new Date(exp.to) - new Date(exp.from)) / 86400000);
    if (days < 0) return void (exp.err = "Tanggal akhir harus setelah tanggal awal.");
    if (days > 31) return void (exp.err = "Periode maksimal 31 hari (1 bulan).");
    exp.busy = true;
    setTimeout(() => {
        exp.busy = false;
        exp.open = false;
        toast.push({ kind: "ok", title: "Export diproses", description: "Simulasi: berkas ZIP tidak dibuat di lab." });
    }, 600);
}
</script>

<template>
    <div class="flex flex-col" :style="{ gap: 'calc(var(--gap) + 4px)' }">
        <PageHeader :crumb="(isPsn ? 'Produksi PSN' : 'Produksi SBY') + ' / Checksheet Produksi'" :title="'Checksheet Produksi ' + plant" description="Pilih form checksheet, pantau riwayat datanya, dan perbaiki laporan yang diminta revisi. Semua data di halaman ini adalah data contoh.">
            <template #actions>
                <Badge variant="outline" class="ds-status" data-status="info">Plant {{ plant }} ({{ loc }})</Badge>
                <Button type="button" variant="default" @click="openExport"><Download aria-hidden="true" />Unduh Laporan (ZIP)</Button>
            </template>
        </PageHeader>

        <!-- status shift hari ini -->
        <section class="pc-shift ds-card" aria-labelledby="pc-shift-h">
            <div class="pc-shift-h">
                <h2 id="pc-shift-h">Status Shift Hari Ini</h2>
                <span>Shift aktif: {{ CURRENT_SHIFT }}</span>
            </div>
            <ul class="pc-shift-grid">
                <li v-for="s in SHIFTS" :key="s.n" :data-status="s.status" :aria-current="s.n === CURRENT_SHIFT ? 'true' : undefined">
                    <b>Shift {{ s.n }}</b>
                    <span>{{ s.jam }}</span>
                    <strong>{{ s.label }}</strong>
                    <small>{{ s.total }} laporan<template v-if="s.approved"> ({{ s.approved }} approved)</template></small>
                </li>
            </ul>
            <p class="pc-shift-n">Batas waktu approval (expired) otomatis diperpanjang bila jatuh pada Hari Libur Nasional atau Minggu.</p>
        </section>

        <AppTabs v-model="tab" :tabs="tabs" label="Tampilan checksheet">
            <!-- menu form -->
            <template #forms>
                <div class="pc-cats" role="group" aria-label="Kategori form">
                    <button v-for="c in cats" :key="c.id" type="button" class="pc-cat" :aria-pressed="cat === c.id" @click="cat = c.id">
                        <component :is="ICON[c.icon]" aria-hidden="true" />
                        <span class="pc-cat-t">{{ c.label }}</span>
                        <span class="pc-cat-n">{{ catForms(c.id).length }} form</span>
                    </button>
                </div>

                <div v-if="isCleaning(cat)" class="pc-sub" role="group" aria-label="Periode cleaning">
                    <button v-for="s in CLEANING_SUB" :key="s.id" type="button" :aria-pressed="sub === s.id" @click="sub = s.id">
                        {{ s.label }}<span>{{ catForms(cat).filter((x) => x.sub === s.id).length }}</span>
                    </button>
                </div>

                <h2 class="pc-h">
                    {{ catLabel }}<template v-if="isCleaning(cat)"> / {{ CLEANING_SUB.find((s) => s.id === sub).label }}</template>
                    <span>{{ shown.length }} form</span>
                </h2>

                <div v-if="shown.length" class="pc-groups">
                    <section v-for="[name, list] in groups" :key="name">
                        <h3 v-if="groups.length > 1 || name !== 'Lainnya'" class="pc-gh">{{ name }}</h3>
                        <ul class="pc-grid">
                            <li v-for="x in list" :key="x.i">
                                <a class="pc-form" :href="formHref(x)">
                                    <span class="pc-form-t">{{ x.title }}</span>
                                    <span class="pc-form-d">{{ x.desc }}</span>
                                </a>
                            </li>
                        </ul>
                    </section>
                </div>
                <div v-else class="ds-card tk-empty">
                    <p class="tk-empty-t">Belum ada form</p>
                    <p>Form untuk kategori ini belum tersedia.</p>
                </div>
            </template>

            <!-- riwayat -->
            <template #history>
                <div class="ds-flt" role="search" aria-label="Filter riwayat checksheet">
                    <div class="ds-flt-row">
                        <div class="ds-flt-field ds-flt-q">
                            <Label for="pc-q">Cari</Label>
                            <div class="ds-flt-search"><Search aria-hidden="true" /><Input id="pc-q" v-model="draft.q" type="search" placeholder="Cari nama user atau shift..." @keyup.enter="apply" /></div>
                        </div>
                        <div class="ds-flt-field"><Label for="pc-st">Status</Label><AppSelect id="pc-st" v-model="draft.status" :options="statusOpts" empty-label="Semua Status" /></div>
                        <div class="ds-flt-field"><Label for="pc-jf">Jenis Form</Label><AppSelect id="pc-jf" v-model="draft.form" :options="formOpts" empty-label="Semua Jenis" /></div>
                    </div>
                    <div class="ds-flt-row">
                        <div class="ds-flt-field"><Label for="pc-from">Tanggal Dari</Label><AppDateInput id="pc-from" v-model="draft.from" /></div>
                        <div class="ds-flt-field"><Label for="pc-to">Tanggal Sampai</Label><AppDateInput id="pc-to" v-model="draft.to" /></div>
                        <Button type="button" variant="default" @click="apply">Terapkan Filter</Button>
                        <Button type="button" variant="outline" class="ds-flt-reset" @click="resetFilter"><RotateCcw aria-hidden="true" />Reset</Button>
                    </div>
                    <p class="ds-flt-sum" role="status">{{ filtered.length }} checksheet cocok dengan filter (data contoh)</p>
                </div>

                <div class="ds-card overflow-hidden">
                    <div v-if="!filtered.length" class="tk-empty">
                        <p class="tk-empty-t">{{ anyFilter ? "Tidak ada yang cocok" : "Belum ada data" }}</p>
                        <p>{{ anyFilter ? "Filter terlalu sempit. Tekan Reset untuk melihat semua." : "Belum ada data checksheet produksi." }}</p>
                    </div>
                    <div v-else class="prf-tbl">
                        <Table class="min-w-[960px]">
                            <TableCaption class="sr-only">Riwayat checksheet produksi {{ plant }}. Data contoh, bukan data asli.</TableCaption>
                            <TableHeader>
                                <TableRow>
                                    <TableHead scope="col">No</TableHead><TableHead scope="col">Tanggal</TableHead><TableHead scope="col">Jenis Form</TableHead><TableHead scope="col">Shift</TableHead>
                                    <TableHead scope="col">Dibuat Oleh</TableHead><TableHead scope="col">Status</TableHead><TableHead scope="col">Submitted</TableHead><TableHead scope="col">Approved</TableHead>
                                    <TableHead scope="col" class="text-right">Aksi</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                <TableRow v-for="(r, k) in visible" :key="r.id">
                                    <TableCell class="tabular-nums">{{ (page - 1) * pageSize + k + 1 }}</TableCell>
                                    <TableCell class="whitespace-nowrap">{{ dayOf(r.tgl) }}</TableCell>
                                    <TableCell class="font-semibold">{{ r.form }}</TableCell>
                                    <TableCell class="tabular-nums">{{ r.shift }}</TableCell>
                                    <TableCell>{{ r.by }}</TableCell>
                                    <TableCell><Badge variant="outline" class="ds-status" :data-status="STATUS[r.status].tone">{{ STATUS[r.status].label }}</Badge></TableCell>
                                    <TableCell class="whitespace-nowrap">{{ r.sub ? dayOf(r.sub) : "-" }}</TableCell>
                                    <TableCell class="whitespace-nowrap">{{ r.appr ? dayOf(r.appr) : "-" }}</TableCell>
                                    <TableCell class="pc-act">
                                        <Button type="button" size="sm" variant="outline" :aria-label="(r.status === 'draft' ? 'Lanjutkan ' : 'Lihat ') + r.form" @click="view = r">
                                            <PencilLine v-if="r.status === 'draft'" aria-hidden="true" /><Eye v-else aria-hidden="true" />{{ r.status === "draft" ? "Lanjutkan" : "Lihat" }}
                                        </Button>
                                        <Button type="button" size="sm" variant="destructive" :aria-label="'Hapus ' + r.form" @click="del = r"><Trash2 aria-hidden="true" />Hapus</Button>
                                    </TableCell>
                                </TableRow>
                            </TableBody>
                        </Table>
                    </div>
                    <AppPagination v-if="filtered.length" v-model="page" v-model:page-size="pageSize" :total="filtered.length" :variant="theme.pgn" :sizes="[10, 15, 25, 50, 100]" class="border-t" />
                </div>
            </template>

            <!-- revisi -->
            <template #revisi>
                <div class="pc-info" role="note">
                    <TriangleAlert aria-hidden="true" />
                    <div>
                        <p><b>Laporan Perlu Direvisi</b></p>
                        <p>Laporan berikut diminta direvisi oleh Karu. Tekan Edit &amp; Revisi untuk membuka form dan memperbaikinya. Setelah selesai, kirim ulang untuk disetujui.</p>
                        <p>Tidak ada batas waktu, laporan bisa diedit kapan saja.</p>
                    </div>
                </div>
                <div class="ds-card overflow-hidden">
                    <div v-if="!revisi.length" class="tk-empty">
                        <p class="tk-empty-t">Tidak ada revisi</p>
                        <p>Tidak ada laporan yang perlu direvisi.</p>
                    </div>
                    <div v-else class="prf-tbl">
                        <Table class="min-w-[900px]">
                            <TableCaption class="sr-only">Laporan yang diminta revisi. Data contoh.</TableCaption>
                            <TableHeader>
                                <TableRow>
                                    <TableHead scope="col">No</TableHead><TableHead scope="col">Tanggal</TableHead><TableHead scope="col">Shift</TableHead><TableHead scope="col">Operator</TableHead>
                                    <TableHead scope="col">Jenis Form</TableHead><TableHead scope="col">Catatan Revisi</TableHead><TableHead scope="col">Diminta Oleh</TableHead><TableHead scope="col" class="text-right">Aksi</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                <TableRow v-for="(r, k) in revisi" :key="r.id">
                                    <TableCell class="tabular-nums">{{ k + 1 }}</TableCell>
                                    <TableCell class="whitespace-nowrap">{{ dayOf(r.tgl) }}</TableCell>
                                    <TableCell class="tabular-nums">{{ r.shift }}</TableCell>
                                    <TableCell>{{ r.by }}</TableCell>
                                    <TableCell class="font-semibold">{{ r.form }}</TableCell>
                                    <TableCell>{{ r.note }}</TableCell>
                                    <TableCell class="whitespace-nowrap"><p>{{ r.minta }}</p><p class="tk-sub">{{ dt(r.mintaAt) }}</p></TableCell>
                                    <TableCell class="pc-act"><Button type="button" size="sm" variant="default" :aria-label="'Edit dan revisi ' + r.form" @click="view = r"><PencilLine aria-hidden="true" />Edit &amp; Revisi</Button></TableCell>
                                </TableRow>
                            </TableBody>
                        </Table>
                    </div>
                </div>
            </template>
        </AppTabs>

        <!-- detail checksheet -->
        <DialogRoot v-model:open="viewOpen">
            <DialogPortal>
                <DialogOverlay class="ds-dlg-overlay" />
                <DialogContent class="ds-dlg ds-dlg--vA tk-dlg" aria-describedby="pc-view-d">
                    <div class="ds-dlg-head">
                        <div>
                            <DialogTitle class="ds-dlg-title">{{ view?.form }}</DialogTitle>
                            <DialogDescription id="pc-view-d" class="ds-dlg-desc">Ringkasan checksheet. Isi lengkap form belum dibuat di lab.</DialogDescription>
                        </div>
                    </div>
                    <DialogClose as-child><button type="button" class="ds-dlg-x" aria-label="Tutup"><X aria-hidden="true" /></button></DialogClose>
                    <dl v-if="view" class="tk-sum">
                        <div><dt>Tanggal</dt><dd>{{ dayOf(view.tgl) }}</dd></div>
                        <div><dt>Shift</dt><dd>{{ view.shift }}</dd></div>
                        <div><dt>Dibuat oleh</dt><dd>{{ view.by }}</dd></div>
                        <div><dt>Status</dt><dd><Badge variant="outline" class="ds-status" :data-status="STATUS[view.status].tone">{{ STATUS[view.status].label }}</Badge></dd></div>
                        <div><dt>Submitted</dt><dd>{{ view.sub ? dt(view.sub) : "Belum" }}</dd></div>
                        <div><dt>Approved</dt><dd>{{ view.appr ? dt(view.appr) : "Belum" }}</dd></div>
                        <div v-if="view.note"><dt>Catatan</dt><dd>{{ view.note }}</dd></div>
                    </dl>
                    <div class="ds-dlg-foot"><DialogClose as-child><Button type="button" variant="outline">Tutup</Button></DialogClose></div>
                </DialogContent>
            </DialogPortal>
        </DialogRoot>

        <!-- konfirmasi hapus -->
        <DialogRoot v-model:open="delOpen">
            <DialogPortal>
                <DialogOverlay class="ds-dlg-overlay" />
                <DialogContent class="ds-dlg ds-dlg--vA" aria-describedby="pc-del-d">
                    <div class="ds-dlg-head">
                        <div>
                            <DialogTitle class="ds-dlg-title">Hapus checksheet?</DialogTitle>
                            <DialogDescription id="pc-del-d" class="ds-dlg-desc">{{ del?.form }}, {{ del ? dayOf(del.tgl) : "" }}. Data yang dihapus tidak bisa dikembalikan.</DialogDescription>
                        </div>
                    </div>
                    <div class="ds-dlg-foot">
                        <Button type="button" variant="outline" @click="del = null">Batal</Button>
                        <Button type="button" variant="destructive" @click="hapus">Hapus</Button>
                    </div>
                </DialogContent>
            </DialogPortal>
        </DialogRoot>

        <!-- unduh ZIP -->
        <DialogRoot v-model:open="exp.open">
            <DialogPortal>
                <DialogOverlay class="ds-dlg-overlay" />
                <DialogContent class="ds-dlg ds-dlg--vA" aria-describedby="pc-exp-d">
                    <div class="ds-dlg-head">
                        <div>
                            <DialogTitle class="ds-dlg-title">Unduh Laporan (ZIP)</DialogTitle>
                            <DialogDescription id="pc-exp-d" class="ds-dlg-desc">Semua checksheet produksi (selain draft) untuk plant Anda dibuat di latar belakang. Periode maksimal 31 hari.</DialogDescription>
                        </div>
                    </div>
                    <DialogClose as-child><button type="button" class="ds-dlg-x" aria-label="Tutup"><X aria-hidden="true" /></button></DialogClose>
                    <form class="tk-form" novalidate @submit.prevent="submitExport">
                        <div class="tk-fld"><Label for="pc-plant">Plant</Label><Input id="pc-plant" :model-value="plant" disabled aria-describedby="pc-plant-h" /><p id="pc-plant-h" class="tk-sub">Terkunci ke plant akun Anda (SBY atau PSN).</p></div>
                        <div class="tk-2">
                            <div class="tk-fld"><Label for="pc-ef">Dari tanggal</Label><AppDateInput id="pc-ef" v-model="exp.from" /></div>
                            <div class="tk-fld"><Label for="pc-et">Sampai tanggal</Label><AppDateInput id="pc-et" v-model="exp.to" /></div>
                        </div>
                        <p v-if="exp.err" class="tk-err" role="alert">{{ exp.err }}</p>
                    </form>
                    <div class="ds-dlg-foot">
                        <Button type="button" variant="outline" :disabled="exp.busy" @click="exp.open = false">Batal</Button>
                        <Button type="button" variant="default" :disabled="exp.busy" @click="submitExport">{{ exp.busy ? "Memproses..." : "Mulai Export" }}</Button>
                    </div>
                </DialogContent>
            </DialogPortal>
        </DialogRoot>
    </div>
</template>
