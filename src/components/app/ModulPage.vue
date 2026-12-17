<script setup>
import { computed, defineAsyncComponent, nextTick, reactive, ref, watch } from "vue";
import { DialogClose, DialogContent, DialogDescription, DialogOverlay, DialogPortal, DialogRoot, DialogTitle } from "reka-ui";
import { CircleAlert, Eye, Pencil, Plus, RotateCcw, Search, Trash2, X } from "lucide-vue-next";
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
import ModulField from "./ModulField.vue";
import PageHeader from "./PageHeader.vue";
import StatCard from "./StatCard.vue";
import { useToast } from "./useToast.js";
import { dataState } from "./useDataState.js";
import { sel as theme } from "@/design/theme.js";
import ModulDetail from "./ModulDetail.vue";
import { hrefFor, navigate, routerState } from "@/shims/router-state.js";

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
const fv = reactive(Object.fromEntries((c.filters || []).map((f) => [f.key, f.def ?? ""])));
const page = ref(1);
const pageSize = ref(c.pageSize || 10);
const sel = ref(null);
const dtab = ref(c.detail?.tabs?.[0]?.key);
/* Detail sebagai halaman sendiri (detail.page) atau dialog. Alamatnya #/halaman/<menu>/<id baris>, jadi tombol kembali peramban berfungsi. */
const asPage = !!c.detail?.page;
// halaman detail yang isinya terlalu khusus untuk konfigurasi bagian (mis. form tahap retur) memakai komponennya sendiri
const VIEWS = { retur: defineAsyncComponent(() => import("@/pages/ReturShow.vue")), complain: defineAsyncComponent(() => import("@/pages/ComplainShow.vue")) };
const menuId = () => routerState.path.split("/")[2];
const openRow = (r) => (asPage ? navigate("/halaman/" + menuId() + "/" + r.id) : (sel.value = r));
const closeRow = () => (asPage ? navigate("/halaman/" + menuId()) : (sel.value = null));
if (asPage) watch(() => routerState.path.split("/")[3], (id) => { if (routerState.path.split("/")[2] === menuId()) sel.value = id ? c.rows.find((r) => String(r.id) === id) || null : null; }, { immediate: true });


const rows = computed(() => c.rows);
const tabRows = (t) => (t.match ? rows.value.filter((r) => t.match(r)) : []);
const tabs = computed(() => (c.tabs || []).map((t) => ({ value: t.value, label: t.label, count: t.match ? tabRows(t).length : undefined })));
const curTab = computed(() => c.tabs?.find((t) => t.value === tab.value));
// kolom bisa berbeda per tab (properti cols pada tab), bila tidak ada dipakai cols halaman
const colsNow = computed(() => curTab.value?.cols || c.cols);
const curSeg = computed(() => c.seg?.options.find((o) => o.value === seg.value));
const anyFilter = computed(() => !!(q.value || Object.values(fv).some(Boolean)));
const filtered = computed(() => {
    const s = q.value.trim().toLowerCase();
    return rows.value
        .filter((r) => !curTab.value?.match || curTab.value.match(r))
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
// baris yang diproses langsung lewat tombol baris (rowAction), tanpa dialog detail
const target = ref(null);
const note = ref("");
const qty = ref("");
const actErr = ref("");
const prio = ref("");
const choice = ref("");
const iq = ref([]);
const PRIO_OPTS = [{ value: "urgent", label: "Mendesak (Urgent)" }, { value: "normal", label: "Normal" }, { value: "low", label: "Tidak mendesak (Low)" }];
function ask(a, t = null) {
    target.value = t;
    act.value = a;
    note.value = "";
    qty.value = "";
    prio.value = "";
    choice.value = a.choice?.def || "";
    iq.value = a.items ? a.items(t || sel.value).map((i) => String(i.value)) : [];
    actErr.value = "";
}
// label jumlah bisa bergantung pada baris dan pilihan jenis (mis. Sesuaikan Stok: Jumlah atau Stok Baru)
const qtyLabel = computed(() => { const q = act.value?.qty; return typeof q?.label === "function" ? q.label(target.value || sel.value, choice.value) : q?.label; });
function runAct() {
    const a = act.value;
    if (a.qty && !(Number(qty.value) >= 0 && qty.value !== "")) return void (actErr.value = `${qtyLabel.value} harus berupa angka.`);
    const nmin = a.noteMin || 8;
    if (a.note === "required" && note.value.trim().length < nmin) return void (actErr.value = `Catatan wajib diisi, minimal ${nmin} karakter.`);
    const r = target.value || sel.value;
    const direct = !!target.value;
    if (a.prio && !prio.value) return void (actErr.value = "Pilih prioritas terlebih dahulu.");
    if (a.items && a.items(r).some((i, k) => !/^\d+$/.test(iq.value[k] ?? "") || Number(iq.value[k]) > i.value)) return void (actErr.value = "Jumlah disetujui harus berupa angka dan tidak boleh melebihi jumlah diminta.");
    const out = a.run(r, note.value.trim(), Number(qty.value), [...picked.value], prio.value, [...iq.value], choice.value);
    picked.value = [];
    chosen.value = [];
    act.value = null;
    target.value = null;
    if (a.closes !== false && !direct) closeRow();
    toast.push({ kind: a.kind || "ok", title: out?.title || a.label, description: (out?.desc || "") + " Data contoh, tidak tersimpan ke server." });
}
// pilihan baris pada tabel bertanda selectable (mis. approve atau reject beberapa item sekaligus)
const picked = ref([]);
watch(sel, () => { picked.value = []; dtab.value = c.detail?.tabs?.[0]?.key; });
const allPicked = (n) => n > 0 && picked.value.length === n;
const togglePick = (i, on) => (picked.value = on ? [...new Set([...picked.value, i])].sort((a, b) => a - b) : picked.value.filter((x) => x !== i));
const toggleAll = (n, on) => (picked.value = on ? Array.from({ length: n }, (_, i) => i) : []);
const detailActions = computed(() => (sel.value && c.detail.actions ? c.detail.actions(sel.value, picked.value).filter(Boolean) : []));

/* ===== pilih banyak baris (c.bulk): satu tindakan untuk semua baris yang dicentang, mis. satu berita acara dari beberapa retur ===== */
const chosen = ref([]);
const bulkOn = computed(() => !!c.bulk && (!c.bulk.tab || c.bulk.tab === tab.value));
const canPick = (r) => bulkOn.value && c.bulk.can(r);
const pickable = computed(() => visible.value.filter(canPick));
const allChosen = computed(() => pickable.value.length > 0 && pickable.value.every((r) => chosen.value.includes(r.id)));
const toggleRow = (id, on) => (chosen.value = on ? [...new Set([...chosen.value, id])] : chosen.value.filter((x) => x !== id));
const toggleAllRows = (on) => (chosen.value = on ? pickable.value.map((r) => r.id) : []);
watch([tab, page, q, pageSize, () => ({ ...fv })], () => (chosen.value = []), { deep: true });
const askBulk = () => ask(c.bulk.action, rows.value.filter((r) => chosen.value.includes(r.id)));

/* ===== form tambah ===== */
const cre = ref(false);
const cv = reactive({});
const cerr = ref([]);
const csum = ref(null);
const cbad = (k) => cerr.value.find((e) => e.key === k);
/* Satu dialog untuk tambah dan ubah: fcfg menunjuk c.create atau c.edit (bersama c.create bila tab tidak ditimpa). */
const fcfg = ref(c.create);
const editing = ref(null);
const flat = (cfg) => (cfg?.tabs ? cfg.tabs.flatMap((t) => t.sections.flatMap((x) => x.fields.map((f) => ({ ...f, tab: t.key })))) : cfg?.fields || []);
const cfields = computed(() => flat(fcfg.value));
const ctab = ref(c.create?.tabs?.[0]?.key);
const cinit = (f) => f.def ?? (f.type === "multi" ? [] : f.type === "check" ? false : "");
const v0 = (f) => (Array.isArray(cv[f.k]) ? cv[f.k].length : cv[f.k]);
const cmsg = (f) => {
    const v = f.type === "multi" || f.type === "check" ? v0(f) : String(cv[f.k] ?? "").trim();
    if (f.req && !v) return `${f.label} ${f.type === "select" ? "belum dipilih" : "belum diisi"}.`;
    if (f.type === "email" && v && !/^\S+@\S+\.\S+$/.test(v)) return `${f.label} belum berbentuk alamat email.`;
    if (f.min && v && v.length < f.min) return `${f.label} minimal ${f.min} karakter.`;
    return "";
};
const ctabList = computed(() => (fcfg.value?.tabs || []).map((t) => ({ value: t.key, label: t.label, count: cerr.value.filter((e) => e.tab === t.key).length || undefined })));
const fdesc = computed(() => (typeof fcfg.value?.desc === "function" ? fcfg.value.desc(editing.value) : fcfg.value?.desc) || "Kolom bertanda bintang wajib diisi.");
function openForm(cfg, row = null, vals = {}) {
    fcfg.value = cfg;
    editing.value = row;
    flat(cfg).forEach((f) => (cv[f.k] = vals[f.k] ?? cinit(f)));
    cerr.value = [];
    ctab.value = cfg.tabs?.[0]?.key;
    cre.value = true;
}
const openCreate = () => openForm(c.create);
function openEdit(row) {
    const r = row?.id !== undefined ? row : sel.value;
    if (!asPage && r === sel.value) sel.value = null;
    openForm({ ...c.create, ...c.edit }, r, JSON.parse(JSON.stringify(c.edit.load(r))));
}
async function goErr(e) {
    if (e.tab) ctab.value = e.tab;
    await nextTick();
    fokus(e.id);
}
async function submitCreate() {
    cerr.value = cfields.value.map((f) => ({ key: f.k, id: "mc-" + f.k, tab: f.tab, msg: cmsg(f) })).filter((e) => e.msg);
    if (cerr.value.length) {
        await nextTick();
        csum.value?.$el?.focus?.();
        return;
    }
    const vals = JSON.parse(JSON.stringify(cv));
    let t;
    if (editing.value) {
        fcfg.value.save(editing.value, vals);
        t = fcfg.value.toast?.(editing.value) || {};
    } else {
        const r = c.create.make(vals);
        rows.value.unshift(r);
        t = c.create.toast?.(r) || {};
    }
    cre.value = false;
    toast.push({ kind: "ok", title: t.title || "Data tersimpan", description: (t.desc || "") + " Data contoh, tidak tersimpan ke server." });
}
const fokus = (id) => document.getElementById(id)?.focus();
const headAction = (a) => {
    const out = a.run?.() || {};
    toast.push({ kind: "info", title: out.title || a.label, description: (out.desc || "Data contoh.") });
};
// hitungan chip dihitung dari baris tab yang sedang dibuka, tanpa filter chip itu sendiri
const chipN = (f, v) => rows.value.filter((r) => (!curTab.value?.match || curTab.value.match(r)) && (!v || f.test(r, v))).length;
const opts = (f) => (f.options || []).map((o) => (typeof o === "string" ? { value: o, label: o } : o));
</script>

<template>
    <div class="flex flex-col" :style="{ gap: 'calc(var(--gap) + 4px)' }">
        <!-- ===== detail sebagai halaman ===== -->
        <component :is="VIEWS[c.detail.view]" v-if="asPage && sel && c.detail.view" :row="sel" :rows="rows" :menu="menuId()" />
        <template v-else-if="asPage && sel">
            <PageHeader :crumb="c.crumb" :title="c.detail.title(sel)" :description="c.detail.meta(sel)" :back-href="hrefFor('/halaman/' + menuId())" back-label="Kembali ke daftar" />
            <div class="ds-card mp-page"><ModulDetail v-model:picked="picked" v-model:dtab="dtab" :cfg="c" :row="sel" :actions="detailActions" :dialog="false" @close="closeRow" @ask="ask" @edit="openEdit" @item="headAction" /></div>
        </template>
        <template v-else>
        <PageHeader :crumb="c.crumb" :back-href="c.back ? hrefFor('/halaman/' + c.back) : ''" :back-label="'Kembali ke ' + c.backLabel" :title="c.title" :description="c.description + ' Semua data di halaman ini adalah data contoh.'">
            <template #actions>
                <Button v-for="a in c.headActions || []" :key="a.label" :as="a.page ? 'a' : undefined" :type="a.page ? undefined : 'button'" variant="outline" :href="a.page ? hrefFor('/halaman/' + a.page) : undefined" @click="a.page ? undefined : headAction(a)"><component :is="a.icon" v-if="a.icon" aria-hidden="true" />{{ a.label }}</Button>
                <Button v-if="c.create?.page" as="a" variant="default" :href="hrefFor('/halaman/' + c.create.page)"><Plus aria-hidden="true" />{{ c.create.button }}</Button>
                <Button v-else-if="c.create" type="button" variant="default" @click="openCreate"><Plus aria-hidden="true" />{{ c.create.button }}</Button>
            </template>
        </PageHeader>

        <section v-if="stats.length && dataState.v === 'ready'" class="grid gap-4 sm:grid-cols-2" :class="stats.length >= 4 ? 'lg:grid-cols-4' : stats.length === 3 ? 'lg:grid-cols-3' : ''" aria-label="Ringkasan">
            <StatCard v-for="s in stats" :key="s.label" :label="s.label" :value="s.value" :unit="s.unit" :caption="s.caption" :tone="s.tone" />
        </section>

        <p v-if="c.headNote && dataState.v === 'ready'" class="mp-note" :data-tone="c.headNote(rows).tone" role="status">{{ c.headNote(rows).text }}</p>

        <div v-if="c.seg" class="prf-top">
            <div class="prf-seg" role="group" :aria-label="c.seg.label">
                <button v-for="o in c.seg.options" :key="o.value" type="button" :aria-pressed="seg === o.value" @click="seg = o.value">{{ o.label }}</button>
            </div>
            <p v-if="c.chips" class="prf-chips" role="status"><Badge v-for="ch in c.chips(rows).filter((x) => x.n)" :key="ch.label" variant="outline" class="ds-status" :data-status="ch.tone">{{ ch.n }} {{ ch.label }}</Badge></p>
        </div>

        <component :is="c.tabs ? AppTabs : 'div'" v-bind="c.tabs ? { modelValue: tab, tabs, label: c.tabsLabel || 'Status' } : {}" @update:model-value="tab = $event">
            <template #default>
                <div class="flex flex-col gap-4 pt-1">
                    <component :is="curTab.view" v-if="curTab?.view" :rows="rows" />
                    <div v-if="!curTab?.view && (c.search || c.filters)" class="ds-flt" role="search" :aria-label="'Filter ' + c.title">
                        <div class="ds-flt-row">
                            <div v-if="c.search" class="ds-flt-field ds-flt-q">
                                <Label for="mp-q">{{ c.search.label }}</Label>
                                <div class="ds-flt-search"><Search aria-hidden="true" /><Input id="mp-q" v-model="q" type="search" :placeholder="c.search.placeholder" /></div>
                            </div>
                            <div v-for="f in (c.filters || []).filter((x) => !x.chips)" :key="f.key" class="ds-flt-field">
                                <Label :for="'mp-' + f.key">{{ f.label }}</Label>
                                <AppDateInput v-if="f.kind === 'date'" :id="'mp-' + f.key" v-model="fv[f.key]" />
                                <AppSelect v-else :id="'mp-' + f.key" v-model="fv[f.key]" :options="opts(f)" :empty-label="f.empty || 'Semua'" />
                            </div>
                            <Button type="button" variant="outline" class="ds-flt-reset" :disabled="!anyFilter" @click="resetFilters"><RotateCcw aria-hidden="true" />Setel ulang</Button>
                        </div>
                        <div v-for="f in (c.filters || []).filter((x) => x.chips)" :key="'ch' + f.key" class="mp-chips" role="group" :aria-label="f.label">
                            <button type="button" :aria-pressed="!fv[f.key]" @click="fv[f.key] = ''">Semua <b>{{ chipN(f, "") }}</b></button>
                            <button v-for="o in opts(f).filter((x) => chipN(f, x.value))" :key="o.value" type="button" :aria-pressed="fv[f.key] === o.value" @click="fv[f.key] = o.value">{{ o.label }} <b>{{ chipN(f, o.value) }}</b></button>
                        </div>
                        <p v-if="dataState.v === 'ready'" class="ds-flt-sum" role="status">{{ filtered.length }} {{ c.unit || "data" }} cocok dengan pencarian (data contoh)</p>
                    </div>

                    <section v-if="!curTab?.view && c.rules && (!c.rules.tab || c.rules.tab === tab)" class="mp-rules" :aria-label="c.rules.title">
                        <h2>{{ c.rules.title }}</h2>
                        <dl><div v-for="it in c.rules.items" :key="it.k"><dt>{{ it.k }}</dt><dd>{{ it.v }}</dd></div></dl>
                    </section>

                    <div v-if="!curTab?.view" class="ds-card overflow-hidden">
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
                            <div v-if="bulkOn && chosen.length" class="mp-bulk" role="status">
                                <p>{{ chosen.length }} {{ c.bulk.noun }} dipilih</p>
                                <div><Button type="button" variant="ghost" size="sm" @click="chosen = []">Batal</Button><Button type="button" size="sm" @click="askBulk">{{ c.bulk.action.label }}</Button></div>
                            </div>
                            <ul v-if="c.cards" class="mp-cards" :aria-label="c.title">
                                <li v-for="r in visible" :key="r.id" class="mp-card">
                                    <span class="mp-card-ic" aria-hidden="true"><component :is="c.cards.icon(r)" /></span>
                                    <div class="mp-card-b">
                                        <div class="mp-card-t">
                                            <button type="button" class="prf-fpp" @click="openRow(r)">{{ c.cards.title(r) }}</button>
                                            <Badge v-if="c.cards.badge(r)" variant="outline" class="ds-status" :data-status="toneOf(c.cards.badge(r).tone)">{{ c.cards.badge(r).label }}</Badge>
                                        </div>
                                        <p v-for="(ln, li) in c.cards.lines(r)" :key="li" :class="li ? 'mp-card-l2' : 'mp-card-l'">{{ ln }}</p>
                                    </div>
                                    <div class="mp-card-a">
                                        <button type="button" class="mp-card-btn" :title="'Detail ' + c.rowLabel(r)" :aria-label="'Detail ' + c.rowLabel(r)" @click="openRow(r)"><Eye aria-hidden="true" /><span class="mp-card-bl">Detail</span></button>
                                        <button v-for="a in c.rowActions ? c.rowActions(r) : []" :key="a.key || a.label" type="button" class="mp-card-btn" :data-tone="a.variant === 'destructive' ? 'bad' : 'ok'" :title="a.label + ' ' + c.rowLabel(r)" :aria-label="a.label + ' ' + c.rowLabel(r)" @click="ask(a, r)"><component :is="a.icon" v-if="a.icon" aria-hidden="true" /><span class="mp-card-bl">{{ a.label }}</span></button>
                                    </div>
                                </li>
                            </ul>
                            <div v-else class="tk-tbl" :class="{ 'mp-dense': c.dense }">
                                <Table :style="{ minWidth: (c.minWidth || 820) + 'px' }">
                                    <TableCaption class="sr-only">{{ c.title }}. Data contoh, bukan data asli.</TableCaption>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead v-if="bulkOn" scope="col" class="mp-chk"><label class="mp-chkl"><input type="checkbox" :checked="allChosen" :disabled="!pickable.length" :aria-label="'Pilih semua ' + c.bulk.noun + ' di halaman ini'" @change="toggleAllRows($event.target.checked)" /></label></TableHead>
                                            <TableHead v-for="col in colsNow" :key="col.label" scope="col" :class="{ 'text-right': col.num }">{{ col.label }}</TableHead>
                                            <TableHead scope="col" class="text-right">Aksi</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        <TableRow v-for="r in visible" :key="r.id">
                                            <TableCell v-if="bulkOn" class="mp-chk"><label v-if="canPick(r)" class="mp-chkl"><input type="checkbox" :checked="chosen.includes(r.id)" :aria-label="'Pilih ' + c.rowLabel(r)" @change="toggleRow(r.id, $event.target.checked)" /></label><span v-else class="tk-sub">{{ c.bulk.done }}</span></TableCell>
                                            <TableCell v-for="col in colsNow" :key="col.label" :class="{ 'text-right tabular-nums': col.num, 'whitespace-nowrap': col.nowrap }">
                                                <template v-if="col.badge"><Badge v-if="col.badge(r)" variant="outline" class="ds-status" :data-status="toneOf(col.badge(r).tone)">{{ col.badge(r).label }}</Badge><span v-else class="text-muted-foreground">-</span></template>
                                                <template v-else>
                                                    <button v-if="col.link" type="button" class="prf-fpp" @click="openRow(r)">{{ col.cell(r) }}</button>
                                                    <span v-else :class="{ 'font-semibold': col.bold }">{{ col.cell(r) }}</span>
                                                    <template v-if="col.sub"><p v-for="(s, si) in [].concat(col.sub(r)).filter(Boolean)" :key="si" class="tk-sub">{{ s }}</p></template>
                                                </template>
                                            </TableCell>
                                            <TableCell class="text-right"><div class="mp-rowact"><Button v-for="l in c.rowLinks?.(r) || []" :key="l.page" as="a" size="sm" variant="outline" :href="hrefFor('/halaman/' + l.page)">{{ l.label }}</Button><template v-if="c.rowActions"><Button v-for="a in c.rowActions(r)" :key="a.label" type="button" size="sm" :variant="a.variant || 'outline'" :aria-label="a.label + ' ' + c.rowLabel(r)" @click="a.edit ? openEdit(r) : ask(a, r)"><Trash2 v-if="a.variant === 'destructive'" aria-hidden="true" /><Pencil v-else-if="a.edit" aria-hidden="true" />{{ a.label }}</Button></template><Button v-else-if="c.detail || !c.rowLinks" type="button" size="sm" :variant="c.rowPrimary && c.rowPrimary(r) ? 'default' : 'outline'" :aria-label="(c.rowVerb ? c.rowVerb(r) : 'Detail') + ' ' + c.rowLabel(r)" @click="openRow(r)"><Eye aria-hidden="true" />{{ c.rowVerb ? c.rowVerb(r) : "Detail" }}</Button></div></TableCell>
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
        </template>

        <slot />

        <!-- ===== detail dalam dialog ===== -->
        <DialogRoot v-if="!asPage" :open="!!sel" @update:open="(v) => !v && closeRow()">
            <DialogPortal>
                <DialogOverlay class="ds-dlg-overlay" />
                <DialogContent v-if="sel" class="ds-dlg ds-dlg--vA prf-dlg" aria-describedby="mp-meta">
                    <ModulDetail v-model:picked="picked" v-model:dtab="dtab" :cfg="c" :row="sel" :actions="detailActions" dialog @close="closeRow" @ask="ask" @edit="openEdit" @item="headAction" />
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
                    <div v-if="act.choice" class="ds-dlg-field"><Label for="mp-choice">{{ act.choice.label }}</Label><AppSelect id="mp-choice" v-model="choice" :options="act.choice.options" :allow-all="false" /></div>
                    <div v-if="act.qty" class="ds-dlg-field"><Label for="mp-qty">{{ qtyLabel }} <span class="tk-req" aria-hidden="true">*</span><span class="sr-only">(wajib diisi)</span></Label><Input id="mp-qty" v-model="qty" type="number" min="0" inputmode="numeric" :aria-invalid="actErr && !String(qty).length ? 'true' : undefined" /></div>
                    <div v-if="act.items" class="ds-dlg-field mp-iq"><p class="mp-iq-h">Jumlah disetujui per barang</p><div v-for="(it, k) in act.items(target || sel)" :key="k" class="mp-iq-r"><Label :for="'mp-iq' + k">{{ it.label }} (diminta {{ it.value }} {{ it.unit }})</Label><Input :id="'mp-iq' + k" v-model="iq[k]" type="number" min="0" inputmode="numeric" /></div></div>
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
        <DialogRoot v-if="(c.create && !c.create.page) || c.edit" :open="cre" @update:open="cre = $event">
            <DialogPortal>
                <DialogOverlay class="ds-dlg-overlay" />
                <DialogContent class="ds-dlg ds-dlg--vA prf-dlg" aria-describedby="mp-cd">
                    <header class="prf-dh">
                        <div class="min-w-0"><DialogTitle class="prf-dh-n">{{ fcfg.title }}</DialogTitle><DialogDescription id="mp-cd" class="prf-meta">{{ fdesc }}</DialogDescription></div>
                        <DialogClose as-child><button type="button" class="ds-icon-btn" aria-label="Tutup form"><X aria-hidden="true" /></button></DialogClose>
                    </header>
                    <form id="mp-cform" class="prf-body" novalidate @submit.prevent="submitCreate">
                        <Alert v-if="cerr.length" ref="csum" variant="destructive" class="ds-alert" data-status="bad" tabindex="-1">
                            <CircleAlert class="h-4 w-4" aria-hidden="true" />
                            <AlertTitle>{{ cerr.length }} isian perlu diperbaiki</AlertTitle>
                            <AlertDescription><ul class="mt-1 list-disc pl-5"><li v-for="e in cerr" :key="e.key"><button type="button" class="font-semibold underline underline-offset-2" @click="goErr(e)">{{ e.msg }}</button></li></ul></AlertDescription>
                        </Alert>
                        <AppTabs v-if="fcfg.tabs" v-model="ctab" :tabs="ctabList" label="Bagian form">
                            <template v-for="t in fcfg.tabs" :key="t.key" #[t.key]>
                                <section v-for="sec in t.sections" :key="sec.title" class="mf-sec">
                                    <h3 class="mf-st">{{ sec.title }}</h3>
                                    <p v-if="sec.desc" class="mf-sd">{{ sec.desc }}</p>
                                    <div class="tw-form"><ModulField v-for="f in sec.fields" :key="f.k" v-model="cv[f.k]" :f="f" :error="cbad(f.k)" /></div>
                                </section>
                            </template>
                        </AppTabs>
                        <div v-else class="tw-form"><ModulField v-for="f in fcfg.fields" :key="f.k" v-model="cv[f.k]" :f="f" :error="cbad(f.k)" /></div>
                    </form>
                    <footer class="prf-df"><Button type="button" variant="outline" @click="cre = false">Batal</Button><div class="prf-df-r"><Button type="submit" form="mp-cform" variant="default">{{ fcfg.submit || "Simpan" }}</Button></div></footer>
                </DialogContent>
            </DialogPortal>
        </DialogRoot>
    </div>
</template>
