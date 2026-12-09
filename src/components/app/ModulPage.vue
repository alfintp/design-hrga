<script setup>
import { computed, nextTick, reactive, ref, watch } from "vue";
import { DialogClose, DialogContent, DialogDescription, DialogOverlay, DialogPortal, DialogRoot, DialogTitle } from "reka-ui";
import { CircleAlert, Eye, Plus, RotateCcw, Search, X } from "lucide-vue-next";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import AppDateInput from "./AppDateInput.vue";
import AppPagination from "./AppPagination.vue";
import AppSelect from "./AppSelect.vue";
import AppTabs from "./AppTabs.vue";
import PageHeader from "./PageHeader.vue";
import StatCard from "./StatCard.vue";
import { useToast } from "./useToast.js";
import { dataState } from "./useDataState.js";
import { sel as theme } from "@/design/theme.js";

/*
 * Halaman modul berbasis konfigurasi (src/pages/modul/*.js). Satu mesin untuk pola yang berulang di aplikasi HRGA: kartu ringkasan,
 * pilihan jenis, tab status, filter sebaris, tabel, pagination, detail dalam dialog (bagian informasi, teks, tabel, tahapan, daftar),
 * keputusan (setujui, tolak, hold, sesuaikan stok, dan sebagainya, dengan catatan atau angka), serta form tambah data.
 * Semua data adalah data contoh di memori halaman. Pola dialog dan tabel sama dengan halaman lain di lab ini.
 */
const props = defineProps({ cfg: { type: Object, required: true } });
const toast = useToast();
const c = props.cfg;
const tab = ref(c.tabs?.[0]?.value || "");
const seg = ref(c.seg?.options?.[0]?.value || "");
const q = ref("");
const fv = reactive(Object.fromEntries((c.filters || []).map((f) => [f.key, ""])));
const page = ref(1);
const pageSize = ref(c.pageSize || 10);
const sel = ref(null);

const rows = computed(() => c.rows);
const tabRows = (t) => rows.value.filter((r) => t.match(r));
const tabs = computed(() => (c.tabs || []).map((t) => ({ value: t.value, label: t.label, count: tabRows(t).length })));
const curTab = computed(() => c.tabs?.find((t) => t.value === tab.value));
// kolom bisa berbeda per tab (properti cols pada tab), bila tidak ada dipakai cols halaman
const colsNow = computed(() => curTab.value?.cols || c.cols);
const curSeg = computed(() => c.seg?.options.find((o) => o.value === seg.value));
const anyFilter = computed(() => !!(q.value || Object.values(fv).some(Boolean)));
const filtered = computed(() => {
    const s = q.value.trim().toLowerCase();
    return rows.value
        .filter((r) => !curTab.value || curTab.value.match(r))
        .filter((r) => !curSeg.value || curSeg.value.match(r))
        .filter((r) => !s || (c.search?.text(r) || "").toLowerCase().includes(s))
        .filter((r) => (c.filters || []).every((f) => !fv[f.key] || f.test(r, fv[f.key])))
        .sort(c.sort || (() => 0));
});
const visible = computed(() => filtered.value.slice((page.value - 1) * pageSize.value, page.value * pageSize.value));
watch([tab, seg, q, pageSize, () => ({ ...fv })], () => (page.value = 1), { deep: true });
const resetFilters = () => {
    q.value = "";
    Object.keys(fv).forEach((k) => (fv[k] = ""));
};
const stats = computed(() => (c.stats ? c.stats(rows.value) : []));
const toneOf = (t) => t || "info";

/* ===== keputusan ===== */
const act = ref(null);
const note = ref("");
const qty = ref("");
const actErr = ref("");
const prio = ref("");
const PRIO_OPTS = [{ value: "urgent", label: "Mendesak (Urgent)" }, { value: "normal", label: "Normal" }, { value: "low", label: "Tidak mendesak (Low)" }];
function ask(a) {
    act.value = a;
    note.value = "";
    qty.value = "";
    prio.value = "";
    actErr.value = "";
}
function runAct() {
    const a = act.value;
    if (a.qty && !(Number(qty.value) >= 0 && qty.value !== "")) return void (actErr.value = `${a.qty.label} harus berupa angka.`);
    if (a.note === "required" && note.value.trim().length < 8) return void (actErr.value = "Catatan wajib diisi, minimal 8 karakter.");
    const r = sel.value;
    if (a.prio && !prio.value) return void (actErr.value = "Pilih prioritas terlebih dahulu.");
    const out = a.run(r, note.value.trim(), Number(qty.value), [...picked.value], prio.value);
    picked.value = [];
    act.value = null;
    if (a.closes !== false) sel.value = null;
    toast.push({ kind: a.kind || "ok", title: out?.title || a.label, description: (out?.desc || "") + " Data contoh, tidak tersimpan ke server." });
}
// pilihan baris pada tabel bertanda selectable (mis. approve atau reject beberapa item sekaligus)
const picked = ref([]);
watch(sel, () => (picked.value = []));
const allPicked = (n) => n > 0 && picked.value.length === n;
const togglePick = (i, on) => (picked.value = on ? [...new Set([...picked.value, i])].sort((a, b) => a - b) : picked.value.filter((x) => x !== i));
const toggleAll = (n, on) => (picked.value = on ? Array.from({ length: n }, (_, i) => i) : []);
const detailActions = computed(() => (sel.value && c.detail.actions ? c.detail.actions(sel.value, picked.value).filter(Boolean) : []));

/* ===== form tambah ===== */
const cre = ref(false);
const cv = reactive({});
const cerr = ref([]);
const csum = ref(null);
const cbad = (k) => cerr.value.find((e) => e.key === k);
function openCreate() {
    (c.create.fields || []).forEach((f) => (cv[f.k] = f.def ?? ""));
    cerr.value = [];
    cre.value = true;
}
async function submitCreate() {
    cerr.value = c.create.fields.filter((f) => f.req && !String(cv[f.k]).trim()).map((f) => ({ key: f.k, id: "mc-" + f.k, msg: `${f.label} ${f.type === "select" ? "belum dipilih" : "belum diisi"}.` }));
    if (cerr.value.length) {
        await nextTick();
        csum.value?.$el?.focus?.();
        return;
    }
    const r = c.create.make({ ...cv });
    rows.value.unshift(r);
    cre.value = false;
    const t = c.create.toast?.(r) || {};
    toast.push({ kind: "ok", title: t.title || "Data tersimpan", description: (t.desc || "") + " Data contoh, tidak tersimpan ke server." });
}
const fokus = (id) => document.getElementById(id)?.focus();
const headAction = (a) => {
    const out = a.run?.() || {};
    toast.push({ kind: "info", title: out.title || a.label, description: (out.desc || "Data contoh.") });
};
const opts = (f) => (f.options || []).map((o) => (typeof o === "string" ? { value: o, label: o } : o));
</script>

<template>
    <div class="flex flex-col" :style="{ gap: 'calc(var(--gap) + 4px)' }">
        <PageHeader :crumb="c.crumb" :title="c.title" :description="c.description + ' Semua data di halaman ini adalah data contoh.'">
            <template #actions>
                <Button v-for="a in c.headActions || []" :key="a.label" type="button" variant="outline" @click="headAction(a)"><component :is="a.icon" v-if="a.icon" aria-hidden="true" />{{ a.label }}</Button>
                <Button v-if="c.create" type="button" variant="default" @click="openCreate"><Plus aria-hidden="true" />{{ c.create.button }}</Button>
            </template>
        </PageHeader>

        <section v-if="stats.length && dataState.v === 'ready'" class="grid gap-4 sm:grid-cols-2" :class="stats.length >= 4 ? 'lg:grid-cols-4' : stats.length === 3 ? 'lg:grid-cols-3' : ''" aria-label="Ringkasan">
            <StatCard v-for="s in stats" :key="s.label" :label="s.label" :value="s.value" :unit="s.unit" :caption="s.caption" :tone="s.tone" />
        </section>

        <div v-if="c.seg" class="prf-top">
            <div class="prf-seg" role="group" :aria-label="c.seg.label">
                <button v-for="o in c.seg.options" :key="o.value" type="button" :aria-pressed="seg === o.value" @click="seg = o.value">{{ o.label }}</button>
            </div>
            <p v-if="c.chips" class="prf-chips" role="status"><Badge v-for="ch in c.chips(rows).filter((x) => x.n)" :key="ch.label" variant="outline" class="ds-status" :data-status="ch.tone">{{ ch.n }} {{ ch.label }}</Badge></p>
        </div>

        <component :is="c.tabs ? AppTabs : 'div'" v-bind="c.tabs ? { modelValue: tab, tabs, label: c.tabsLabel || 'Status' } : {}" @update:model-value="tab = $event">
            <template #default>
                <div class="flex flex-col gap-4 pt-1">
                    <div v-if="c.search || c.filters" class="ds-flt" role="search" :aria-label="'Filter ' + c.title">
                        <div class="ds-flt-row">
                            <div v-if="c.search" class="ds-flt-field ds-flt-q">
                                <Label for="mp-q">{{ c.search.label }}</Label>
                                <div class="ds-flt-search"><Search aria-hidden="true" /><Input id="mp-q" v-model="q" type="search" :placeholder="c.search.placeholder" /></div>
                            </div>
                            <div v-for="f in c.filters || []" :key="f.key" class="ds-flt-field">
                                <Label :for="'mp-' + f.key">{{ f.label }}</Label>
                                <AppDateInput v-if="f.kind === 'date'" :id="'mp-' + f.key" v-model="fv[f.key]" />
                                <AppSelect v-else :id="'mp-' + f.key" v-model="fv[f.key]" :options="opts(f)" :empty-label="f.empty || 'Semua'" />
                            </div>
                            <Button type="button" variant="outline" class="ds-flt-reset" :disabled="!anyFilter" @click="resetFilters"><RotateCcw aria-hidden="true" />Setel ulang</Button>
                        </div>
                        <p v-if="dataState.v === 'ready'" class="ds-flt-sum" role="status">{{ filtered.length }} {{ c.unit || "data" }} cocok dengan pencarian (data contoh)</p>
                    </div>

                    <div class="ds-card overflow-hidden">
                        <div v-if="dataState.v === 'loading'" class="mp-skel" role="status" aria-live="polite">
                            <p class="mp-skel-t">Memuat daftar {{ c.unit || "data" }}...</p>
                            <div v-for="n in 6" :key="n" class="mp-skel-row" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
                        </div>
                        <div v-else-if="dataState.v === 'error'" class="tk-empty" role="alert">
                            <p class="tk-empty-t">Daftar {{ c.unit || "data" }} gagal dimuat</p>
                            <p>Koneksi ke server terputus, jadi daftar belum bisa ditampilkan. Periksa koneksi Anda, lalu coba lagi.</p>
                            <Button type="button" variant="outline" class="mt-3" @click="dataState.v = 'ready'"><RotateCcw aria-hidden="true" />Coba lagi</Button>
                        </div>
                        <div v-else-if="!filtered.length" class="tk-empty"><p class="tk-empty-t">{{ anyFilter ? "Tidak ada yang cocok" : c.emptyTitle || "Belum ada data" }}</p><p>{{ anyFilter ? "Kata kunci atau filter terlalu sempit. Setel ulang filter untuk melihat semua." : c.emptyText || "Data akan muncul di sini." }}</p></div>
                        <template v-else>
                            <div class="tk-tbl">
                                <Table :style="{ minWidth: (c.minWidth || 820) + 'px' }">
                                    <TableCaption class="sr-only">{{ c.title }}. Data contoh, bukan data asli.</TableCaption>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead v-for="col in colsNow" :key="col.label" scope="col" :class="{ 'text-right': col.num }">{{ col.label }}</TableHead>
                                            <TableHead scope="col" class="text-right">Aksi</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        <TableRow v-for="r in visible" :key="r.id">
                                            <TableCell v-for="col in colsNow" :key="col.label" :class="{ 'text-right tabular-nums': col.num, 'whitespace-nowrap': col.nowrap }">
                                                <Badge v-if="col.badge" variant="outline" class="ds-status" :data-status="toneOf(col.badge(r).tone)">{{ col.badge(r).label }}</Badge>
                                                <template v-else>
                                                    <button v-if="col.link" type="button" class="prf-fpp" @click="sel = r">{{ col.cell(r) }}</button>
                                                    <span v-else :class="{ 'font-semibold': col.bold }">{{ col.cell(r) }}</span>
                                                    <p v-if="col.sub && col.sub(r)" class="tk-sub">{{ col.sub(r) }}</p>
                                                </template>
                                            </TableCell>
                                            <TableCell class="text-right"><Button type="button" size="sm" :variant="c.rowPrimary && c.rowPrimary(r) ? 'default' : 'outline'" :aria-label="(c.rowVerb ? c.rowVerb(r) : 'Detail') + ' ' + c.rowLabel(r)" @click="sel = r"><Eye aria-hidden="true" />{{ c.rowVerb ? c.rowVerb(r) : "Detail" }}</Button></TableCell>
                                        </TableRow>
                                    </TableBody>
                                </Table>
                            </div>
                            <AppPagination v-model="page" v-model:page-size="pageSize" :total="filtered.length" :variant="theme.pgn" class="border-t" />
                        </template>
                    </div>
                </div>
            </template>
        </component>

        <slot />

        <!-- ===== detail ===== -->
        <DialogRoot :open="!!sel" @update:open="(v) => !v && (sel = null)">
            <DialogPortal>
                <DialogOverlay class="ds-dlg-overlay" />
                <DialogContent v-if="sel" class="ds-dlg ds-dlg--vA prf-dlg" aria-describedby="mp-meta">
                    <header class="prf-dh">
                        <div class="min-w-0">
                            <div class="prf-dh-t">
                                <DialogTitle class="prf-dh-n">{{ c.detail.title(sel) }}</DialogTitle>
                                <Badge v-for="b in c.detail.badges?.(sel) || []" :key="b.label" variant="outline" class="ds-status" :data-status="toneOf(b.tone)">{{ b.label }}</Badge>
                            </div>
                            <DialogDescription id="mp-meta" class="prf-meta">{{ c.detail.meta(sel) }}</DialogDescription>
                        </div>
                        <DialogClose as-child><button type="button" class="ds-icon-btn" aria-label="Tutup detail"><X aria-hidden="true" /></button></DialogClose>
                    </header>
                    <div class="prf-body">
                        <template v-for="(s, si) in c.detail.sections" :key="si">
                            <section v-if="!s.show || s.show(sel)" :aria-labelledby="s.title ? 'mp-s' + si : undefined">
                                <h3 v-if="s.title" :id="'mp-s' + si" class="prf-h">{{ typeof s.title === "function" ? s.title(sel) : s.title }}</h3>
                                <dl v-if="s.kind === 'dl'" class="tw-dl"><div v-for="[l, v] in s.items(sel)" :key="l"><dt>{{ l }}</dt><dd>{{ v }}</dd></div></dl>
                                <p v-else-if="s.kind === 'text'" class="tk-pre">{{ s.text(sel) }}</p>
                                <div v-else-if="s.kind === 'note'" class="tk-note" :data-tone="s.tone || 'info'">{{ s.text(sel) }}</div>
                                <div v-else-if="s.kind === 'table'" class="tk-tbl">
                                    <Table :style="{ minWidth: (s.minWidth || 560) + 'px' }">
                                        <TableCaption class="sr-only">{{ typeof s.title === "function" ? s.title(sel) : s.title }}. Data contoh.</TableCaption>
                                        <TableHeader><TableRow>
                                            <TableHead v-if="s.selectable" scope="col" class="w-11"><label class="inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center"><input type="checkbox" class="h-4 w-4 rounded" :checked="allPicked(s.rows(sel).length)" :aria-label="'Pilih semua baris pada ' + (typeof s.title === 'function' ? s.title(sel) : s.title)" @change="toggleAll(s.rows(sel).length, $event.target.checked)" /></label></TableHead>
                                            <TableHead v-for="(h, hi) in s.head" :key="h" scope="col" :class="{ 'text-right': s.num?.includes(hi) }">{{ h }}</TableHead>
                                        </TableRow></TableHeader>
                                        <TableBody>
                                            <TableRow v-for="(row, ri) in s.rows(sel)" :key="ri" :aria-selected="s.selectable ? picked.includes(ri) : undefined">
                                                <TableCell v-if="s.selectable"><label class="inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center"><input type="checkbox" class="h-4 w-4 rounded" :checked="picked.includes(ri)" :aria-label="'Pilih ' + row[1]" @change="togglePick(ri, $event.target.checked)" /></label></TableCell>
                                                <TableCell v-for="(cell, ci) in row" :key="ci" :class="{ 'text-right tabular-nums': s.num?.includes(ci), 'font-semibold': ci === 1 && s.boldSecond }">{{ cell }}</TableCell>
                                            </TableRow>
                                            <TableRow v-if="s.foot"><TableCell v-if="s.selectable"></TableCell><TableCell v-for="(cell, ci) in s.foot(sel)" :key="ci" class="font-semibold" :class="{ 'text-right tabular-nums': s.num?.includes(ci) }">{{ cell }}</TableCell></TableRow>
                                        </TableBody>
                                    </Table>
                                </div>
                                <ol v-else-if="s.kind === 'steps'" class="prf-flow">
                                    <li v-for="(st, k) in s.steps(sel)" :key="st.label" :data-state="st.state === 'done' ? 'approved' : st.state === 'current' ? 'current' : st.state">
                                        <span class="prf-flow-n" aria-hidden="true">{{ k + 1 }}</span>
                                        <div>
                                            <p class="prf-flow-l">{{ st.label }}<Badge variant="outline" class="ds-status" :data-status="st.state === 'done' ? 'ok' : st.state === 'current' ? 'wait' : st.state === 'bad' ? 'bad' : 'info'">{{ { done: "Selesai", current: "Tahap saat ini", todo: "Menunggu", bad: "Ditolak" }[st.state] }}</Badge></p>
                                            <p v-if="st.sub" class="tk-sub">{{ st.sub }}</p>
                                        </div>
                                    </li>
                                </ol>
                                <ul v-else-if="s.kind === 'list'" class="dh-ap">
                                    <li v-for="(it, k) in s.items(sel)" :key="k"><div><p class="prf-flow-l">{{ it.head }}<Badge v-if="it.badge" variant="outline" class="ds-status" :data-status="toneOf(it.badge.tone)">{{ it.badge.label }}</Badge></p><p v-if="it.body" class="tk-sub">{{ it.body }}</p></div></li>
                                </ul>
                            </section>
                        </template>
                    </div>
                    <footer class="prf-df">
                        <Button type="button" variant="outline" @click="sel = null">Tutup</Button>
                        <div v-if="detailActions.length" class="prf-df-r">
                            <Button v-for="a in detailActions" :key="a.key" type="button" :variant="a.variant || 'default'" :disabled="a.needPick && !picked.length" @click="ask(a)"><component :is="a.icon" v-if="a.icon" aria-hidden="true" />{{ a.label }}</Button>
                        </div>
                    </footer>
                </DialogContent>
            </DialogPortal>
        </DialogRoot>

        <!-- ===== keputusan ===== -->
        <DialogRoot :open="!!act" @update:open="(v) => !v && (act = null)">
            <DialogPortal>
                <DialogOverlay class="ds-dlg-overlay prf-ov2" />
                <DialogContent v-if="act" class="ds-dlg ds-dlg--vA prf-dlg2" aria-describedby="mp-ad">
                    <div class="ds-dlg-head"><div><DialogTitle class="ds-dlg-title">{{ act.title || act.label }}</DialogTitle><DialogDescription id="mp-ad" class="ds-dlg-desc">{{ act.desc || "Keputusan akan dicatat di riwayat." }}</DialogDescription></div></div>
                    <DialogClose as-child><button type="button" class="ds-dlg-x" aria-label="Tutup"><X aria-hidden="true" /></button></DialogClose>
                    <div v-if="act.prio" class="ds-dlg-field"><Label for="mp-prio">Prioritas <span class="tk-req" aria-hidden="true">*</span><span class="sr-only">(wajib diisi)</span></Label><AppSelect id="mp-prio" v-model="prio" :options="PRIO_OPTS" empty-label="Pilih prioritas" :allow-all="false" :invalid="!!actErr && !prio" /></div>
                    <div v-if="act.qty" class="ds-dlg-field"><Label for="mp-qty">{{ act.qty.label }} <span class="tk-req" aria-hidden="true">*</span><span class="sr-only">(wajib diisi)</span></Label><Input id="mp-qty" v-model="qty" type="number" min="0" inputmode="numeric" :aria-invalid="actErr && !String(qty).length ? 'true' : undefined" /></div>
                    <div v-if="act.note && act.note !== 'none'" class="ds-dlg-field">
                        <Label for="mp-note">{{ act.noteLabel || "Catatan" }} <template v-if="act.note === 'required'"><span class="tk-req" aria-hidden="true">*</span><span class="sr-only">(wajib diisi)</span></template><template v-else>(boleh dikosongkan)</template></Label>
                        <Textarea id="mp-note" v-model="note" rows="3" :placeholder="act.placeholder || 'Tambahkan catatan'" :aria-invalid="actErr && act.note === 'required' ? 'true' : undefined" :aria-describedby="actErr ? 'mp-ae' : undefined" />
                    </div>
                    <p v-if="actErr" id="mp-ae" class="ds-dlg-err" role="alert">{{ actErr }}</p>
                    <div class="ds-dlg-foot"><Button type="button" variant="outline" @click="act = null">Batal</Button><Button type="button" :variant="act.variant === 'destructive' ? 'destructive' : 'default'" @click="runAct">{{ act.confirm || act.label }}</Button></div>
                </DialogContent>
            </DialogPortal>
        </DialogRoot>

        <!-- ===== form tambah ===== -->
        <DialogRoot v-if="c.create" :open="cre" @update:open="cre = $event">
            <DialogPortal>
                <DialogOverlay class="ds-dlg-overlay" />
                <DialogContent class="ds-dlg ds-dlg--vA prf-dlg" aria-describedby="mp-cd">
                    <header class="prf-dh">
                        <div class="min-w-0"><DialogTitle class="prf-dh-n">{{ c.create.title }}</DialogTitle><DialogDescription id="mp-cd" class="prf-meta">{{ c.create.desc || "Kolom bertanda bintang wajib diisi." }}</DialogDescription></div>
                        <DialogClose as-child><button type="button" class="ds-icon-btn" aria-label="Tutup form"><X aria-hidden="true" /></button></DialogClose>
                    </header>
                    <form id="mp-cform" class="prf-body" novalidate @submit.prevent="submitCreate">
                        <Alert v-if="cerr.length" ref="csum" variant="destructive" class="ds-alert" data-status="bad" tabindex="-1">
                            <CircleAlert class="h-4 w-4" aria-hidden="true" />
                            <AlertTitle>{{ cerr.length }} isian perlu diperbaiki</AlertTitle>
                            <AlertDescription><ul class="mt-1 list-disc pl-5"><li v-for="e in cerr" :key="e.key"><button type="button" class="font-semibold underline underline-offset-2" @click="fokus(e.id)">{{ e.msg }}</button></li></ul></AlertDescription>
                        </Alert>
                        <div class="tw-form">
                            <div v-for="f in c.create.fields" :key="f.k" class="tk-fld" :class="{ 'tw-wide': f.wide || f.type === 'textarea' }">
                                <Label :for="'mc-' + f.k">{{ f.label }}<template v-if="f.req"> <span class="tk-req" aria-hidden="true">*</span><span class="sr-only">(wajib diisi)</span></template></Label>
                                <AppSelect v-if="f.type === 'select'" :id="'mc-' + f.k" v-model="cv[f.k]" :options="opts(f)" :empty-label="f.ph || 'Pilih'" :invalid="!!cbad(f.k)" />
                                <AppDateInput v-else-if="f.type === 'date'" :id="'mc-' + f.k" v-model="cv[f.k]" :aria-invalid="cbad(f.k) ? 'true' : undefined" />
                                <Textarea v-else-if="f.type === 'textarea'" :id="'mc-' + f.k" v-model="cv[f.k]" rows="3" :placeholder="f.ph" :aria-invalid="cbad(f.k) ? 'true' : undefined" />
                                <Input v-else :id="'mc-' + f.k" v-model="cv[f.k]" :type="f.type || 'text'" :placeholder="f.ph" :min="f.type === 'number' ? 0 : undefined" :aria-invalid="cbad(f.k) ? 'true' : undefined" />
                                <p v-if="cbad(f.k)" class="tk-err">{{ cbad(f.k).msg }}</p>
                            </div>
                        </div>
                    </form>
                    <footer class="prf-df"><Button type="button" variant="outline" @click="cre = false">Batal</Button><div class="prf-df-r"><Button type="submit" form="mp-cform" variant="default">{{ c.create.submit || "Simpan" }}</Button></div></footer>
                </DialogContent>
            </DialogPortal>
        </DialogRoot>
    </div>
</template>
