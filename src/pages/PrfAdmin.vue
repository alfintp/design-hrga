<script setup>
import { computed, reactive, ref, watch } from "vue";
import { DialogClose, DialogContent, DialogDescription, DialogOverlay, DialogPortal, DialogRoot, DialogTitle } from "reka-ui";
import { CheckCheck, CheckCircle2, Clock, Download, Eye, ExternalLink, RotateCcw, Search, X, XCircle, Zap } from "lucide-vue-next";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import AppPagination from "@/components/app/AppPagination.vue";
import AppSelect from "@/components/app/AppSelect.vue";
import AppTabs from "@/components/app/AppTabs.vue";
import PageHeader from "@/components/app/PageHeader.vue";
import { useToast } from "@/components/app/useToast.js";
import { sel as theme } from "@/design/theme.js";
import { dateTime, dayOf } from "./tiket.js";
import {
    CATEGORIES, DECISION, DIVISIONS, ITEM_STATUS, MIN_REASON, PRIORITY, STATUS, TYPES,
    activeItems, allDecided, completeStep, currentStep, hitungPrf, itemPct, itemStatus, markCompleted, markInProcess, prfPct, prfProgressText,
    prfStore, revertStep, rupiah, setDecision, visibleSteps,
} from "./prf.js";

/*
 * Admin PRF (Pages/PRF/AdminIndex.vue di aplikasi asli): admin pengadaan memutuskan tiap item PRF (Proses, Hold, Reject) dan
 * mencatat progres pengadaan enam langkah. Tab Perlu Diproses, Sedang Berjalan, Selesai, Semua PRF, dan Summary Progress Item;
 * filter, tabel, lalu detail PRF di dialog (alur approval, item, keputusan, progres). Semua data adalah data contoh di memori.
 */
const toast = useToast();
const isLink = (t) => /^https?:\/\//i.test((t || "").trim());
const pKey = (p) => p.priority || "none";
const tone = { priority: { urgent: "bad", normal: "info", low: "info", none: "wait" }, decision: { proses: "ok", hold: "wait", reject: "bad" }, item: { pending: "info", in_progress: "wait", completed: "ok" } };

/* ===== tab, filter, urutan ===== */
const type = ref("all");
const tab = ref("received_by_prf_admin");
const f = reactive({ q: "", priority: "", division: "", category: "", ptype: "", istatus: "", decision: "", sort: "updated", dir: "desc" });
const page = ref(1);
const pageSize = ref(10);
const isSummary = computed(() => tab.value === "item_summary");

const counts = computed(() => hitungPrf());
const tabs = computed(() => [
    { value: "received_by_prf_admin", label: "Perlu Diproses", count: counts.value.need },
    { value: "in_process", label: "Sedang Berjalan", count: counts.value.running },
    { value: "completed", label: "Selesai", count: counts.value.done },
    { value: "all", label: "Semua PRF", count: counts.value.all },
    { value: "item_summary", label: "Summary Progress Item", count: counts.value.items },
]);
const opt = (arr) => arr.map((v) => ({ value: v, label: v }));
const priorityOpts = [{ value: "urgent", label: "Urgent" }, { value: "normal", label: "Normal" }, { value: "low", label: "Low" }];
const itemStatusOpts = Object.entries(ITEM_STATUS).map(([value, label]) => ({ value, label }));
const decisionOpts = Object.entries(DECISION).map(([value, label]) => ({ value, label }));
const sortOpts = computed(() => [
    { value: "updated", label: "Terakhir Diupdate" },
    { value: "newest", label: "Terbaru Masuk" },
    { value: "fpp", label: "Nomor FPP" },
    ...(isSummary.value ? [] : [{ value: "approved", label: "Tanggal Approve Management" }]),
]);
const dirOpts = [{ value: "desc", label: "Terbaru" }, { value: "asc", label: "Terlama" }];
const anyFilter = computed(() => !!(f.q || f.priority || f.division || f.category || f.ptype || f.istatus || f.decision));
function reset() {
    Object.assign(f, { q: "", priority: "", division: "", category: "", ptype: "", istatus: "", decision: "", sort: "updated", dir: "desc" });
}
watch([tab, type, pageSize, () => ({ ...f })], () => (page.value = 1), { deep: true });
watch(tab, () => reset());

const keyOf = { updated: (p) => p.updated, newest: (p) => p.id.slice(3) * 1, fpp: (p) => p.fpp, approved: (p) => p.approvedAt };
const cmp = (a, b) => (a > b ? 1 : a < b ? -1 : 0);
const typeOk = (p) => type.value === "all" || (type.value === "operational" ? p.op : !p.op);

const prfRows = computed(() => {
    const q = f.q.trim().toLowerCase();
    const k = keyOf[f.sort] || keyOf.updated;
    return prfStore.list
        .filter((p) => (tab.value === "all" || p.status === tab.value) && typeOk(p))
        .filter((p) => (!f.priority || p.priority === f.priority) && (!f.division || p.division === f.division))
        .filter((p) => !q || (p.fpp + " " + p.description + " " + p.items.map((i) => i.name).join(" ")).toLowerCase().includes(q))
        .sort((a, b) => (f.dir === "asc" ? cmp(k(a), k(b)) : cmp(k(b), k(a))));
});

/* ringkasan item: satu baris per item, urutan lewat kepala kolom */
const sortCol = ref("");
const sortDir = ref("asc");
const COLS = [
    { k: "fpp", t: "FPP" }, { k: "name", t: "Nama Item" }, { k: "category", t: "Category" }, { k: "type", t: "Type" },
    { k: "qty", t: "Qty", num: true }, { k: "unit", t: "Unit" }, { k: "price", t: "Est. Harga", num: true },
    { k: "step", t: "Step" }, { k: "status", t: "Status" }, { k: "decision", t: "Decision" },
];
const flat = computed(() => {
    const q = f.q.trim().toLowerCase();
    return prfStore.list
        .filter(typeOk)
        .flatMap((p) => p.items.map((i) => ({ p, i, fpp: p.fpp, name: i.name, category: i.category, type: i.type, qty: i.qty, unit: i.unit, price: i.price, step: currentStep(i)?.name || "", status: itemStatus(i), decision: i.decision || "" })))
        .filter((r) => (!q || (r.fpp + " " + r.name).toLowerCase().includes(q)) && (!f.category || r.category === f.category) && (!f.ptype || r.type === f.ptype) && (!f.istatus || r.status === f.istatus) && (!f.decision || r.decision === f.decision))
        .sort((a, b) => {
            if (sortCol.value) return (sortDir.value === "asc" ? 1 : -1) * cmp(a[sortCol.value], b[sortCol.value]);
            const k = keyOf[f.sort] || keyOf.updated;
            return (f.dir === "asc" ? 1 : -1) * cmp(k(a.p), k(b.p));
        });
});
function sortBy(k) {
    if (sortCol.value === k) sortDir.value = sortDir.value === "asc" ? "desc" : "asc";
    else (sortCol.value = k), (sortDir.value = "asc");
}
const rows = computed(() => (isSummary.value ? flat.value : prfRows.value));
const visible = computed(() => rows.value.slice((page.value - 1) * pageSize.value, page.value * pageSize.value));

const scope = computed(() => prfStore.list.filter((p) => tab.value === "all" || tab.value === "item_summary" || p.status === tab.value));
const urgentN = computed(() => scope.value.filter((p) => p.priority === "urgent").length);

/* ===== detail PRF ===== */
const selId = ref(null);
const sel = computed(() => prfStore.list.find((p) => p.id === selId.value) || null);
const notes = reactive({});
const open = (p) => (selId.value = p.id);
const mayDecide = (i) => sel.value && i.decision !== "reject" && sel.value.status !== "completed" && itemPct(i) !== 100;
const showTracker = (i) => i.decision === "proses" && ["in_process", "completed"].includes(sel.value.status);
const lastDone = (i) => [...visibleSteps(i)].reverse().find((s) => s.status === "completed");

/* ===== keputusan item, alasan, batalkan langkah ===== */
const dlg = ref(null);
const reason = ref("");
const reasonErr = ref("");
function decide(i, d) {
    if (d === "proses") {
        setDecision(i, "proses");
        toast.push({ kind: "ok", title: `Item "${i.name}" diputuskan Proses`, description: "Data contoh: tidak tersimpan ke server." });
        return;
    }
    dlg.value = { kind: d, item: i };
    reason.value = i.adminNotes || "";
    reasonErr.value = "";
}
function askRevert(i, s) {
    dlg.value = { kind: "revert", item: i, step: s };
}
function submitDlg() {
    const d = dlg.value;
    if (d.kind === "revert") {
        revertStep(d.item, d.step.n);
        dlg.value = null;
        toast.push({ kind: "info", title: "Progres dibatalkan", description: `Langkah ${d.step.n} dan setelahnya dikembalikan.` });
        return;
    }
    if (reason.value.trim().length < MIN_REASON) {
        reasonErr.value = `Alasan minimal ${MIN_REASON} karakter untuk keputusan ${DECISION[d.kind].toUpperCase()}.`;
        document.getElementById("prf-reason")?.focus();
        return;
    }
    setDecision(d.item, d.kind, reason.value);
    dlg.value = null;
    toast.push({ kind: d.kind === "reject" ? "bad" : "wait", title: `Item "${d.item.name}" diputuskan ${DECISION[d.kind]}`, description: "Alasan tercatat di riwayat keputusan. Data contoh." });
}
function finishStep(i, s, pay = null) {
    completeStep(i, s.n, pay, notes[i.id + "-" + s.n] || "");
    notes[i.id + "-" + s.n] = "";
}

/* ===== tandai in process / selesai ===== */
function toInProcess() {
    const p = sel.value;
    const snap = p.items.map((i) => i.steps.map((s) => s.status));
    markInProcess(p);
    selId.value = null;
    toast.push({
        kind: "ok", title: p.fpp + " ditandai In Process", description: "Langkah pengadaan pertama mulai berjalan. Data contoh.",
        action: { label: "Urungkan", onClick: () => { p.status = "received_by_prf_admin"; p.items.forEach((i, k) => i.steps.forEach((s, j) => (s.status = snap[k][j]))); } },
    });
}
function toCompleted() {
    const p = sel.value;
    markCompleted(p);
    selId.value = null;
    toast.push({ kind: "ok", title: p.fpp + " diselesaikan", description: "Data contoh.", action: { label: "Urungkan", onClick: () => (p.status = "in_process") } });
}
const unduh = () => toast.push({ kind: "info", title: "Unduhan Excel disimulasikan", description: "Data contoh: tidak ada berkas yang dibuat." });
const progLabel = (p) => `${p.fpp}: ${prfProgressText(p)}`;
</script>

<template>
    <div class="flex flex-col" :style="{ gap: 'calc(var(--gap) + 4px)' }">
        <PageHeader crumb="Purchase / Admin PRF" title="Admin PRF" description="Putuskan tiap item PRF dan catat progres pengadaannya. Semua data di halaman ini adalah data contoh.">
            <template #actions>
                <Button type="button" variant="outline" @click="unduh"><Download aria-hidden="true" />Unduh Excel</Button>
            </template>
        </PageHeader>

        <div class="prf-top">
            <div class="prf-seg" role="group" aria-label="Jenis PRF">
                <button v-for="[v, l] in [['all', 'Semua'], ['operational', 'Operasional'], ['non_operational', 'Non Operasional']]" :key="v" type="button" :aria-pressed="type === v" @click="type = v">{{ l }}</button>
            </div>
            <p v-if="tab !== 'completed'" class="prf-chips" role="status">
                <Badge v-if="urgentN" variant="outline" class="ds-status" data-status="bad">{{ urgentN }} Urgent</Badge>
                <Badge v-if="counts.need && tab !== 'in_process'" variant="outline" class="ds-status" data-status="wait">{{ counts.need }} Perlu Diproses</Badge>
            </p>
        </div>

        <AppTabs v-model="tab" :tabs="tabs" label="Status PRF">
            <template #default>
                <div class="flex flex-col gap-4 pt-1">
                    <!-- filter -->
                    <div class="ds-flt" role="search" aria-label="Filter PRF">
                        <div class="ds-flt-row">
                            <div class="ds-flt-field ds-flt-q">
                                <Label for="prf-q">{{ isSummary ? "Cari FPP atau item" : "Cari FPP, deskripsi, atau item" }}</Label>
                                <div class="ds-flt-search"><Search aria-hidden="true" /><Input id="prf-q" v-model="f.q" type="search" placeholder="Contoh: FPP-2026-0031" /></div>
                            </div>
                            <template v-if="!isSummary">
                                <div class="ds-flt-field"><Label for="prf-pri">Prioritas</Label><AppSelect id="prf-pri" v-model="f.priority" :options="priorityOpts" empty-label="Semua prioritas" /></div>
                                <div class="ds-flt-field"><Label for="prf-div">Divisi</Label><AppSelect id="prf-div" v-model="f.division" :options="opt(DIVISIONS)" empty-label="Semua divisi" /></div>
                            </template>
                            <template v-else>
                                <div class="ds-flt-field"><Label for="prf-cat">Category</Label><AppSelect id="prf-cat" v-model="f.category" :options="opt(CATEGORIES)" empty-label="Semua category" /></div>
                                <div class="ds-flt-field"><Label for="prf-typ">Type</Label><AppSelect id="prf-typ" v-model="f.ptype" :options="opt(TYPES)" empty-label="Semua type" /></div>
                                <div class="ds-flt-field"><Label for="prf-ist">Status</Label><AppSelect id="prf-ist" v-model="f.istatus" :options="itemStatusOpts" empty-label="Semua status" /></div>
                                <div class="ds-flt-field"><Label for="prf-dec">Decision</Label><AppSelect id="prf-dec" v-model="f.decision" :options="decisionOpts" empty-label="Semua decision" /></div>
                            </template>
                            <div class="ds-flt-field"><Label for="prf-sort">Urutkan</Label><AppSelect id="prf-sort" v-model="f.sort" :options="sortOpts" :allow-all="false" /></div>
                            <div class="ds-flt-field"><Label for="prf-dir">Arah</Label><AppSelect id="prf-dir" v-model="f.dir" :options="dirOpts" :allow-all="false" /></div>
                            <Button type="button" variant="outline" class="ds-flt-reset" :disabled="!anyFilter" @click="reset"><RotateCcw aria-hidden="true" />Setel ulang</Button>
                        </div>
                        <p class="ds-flt-sum" role="status">{{ rows.length }} {{ isSummary ? "item" : "PRF" }} cocok dengan pencarian (data contoh)</p>
                    </div>

                    <div class="ds-card overflow-hidden">
                        <div v-if="!rows.length" class="tk-empty">
                            <p class="tk-empty-t">{{ anyFilter ? "Tidak ada yang cocok" : "Belum ada data" }}</p>
                            <p>{{ anyFilter ? "Kata kunci atau filter terlalu sempit. Setel ulang filter untuk melihat semua." : "Belum ada PRF pada tab ini." }}</p>
                        </div>

                        <!-- tabel PRF -->
                        <div v-else-if="!isSummary" class="prf-tbl">
                            <Table class="min-w-[980px]">
                                <TableCaption class="sr-only">Daftar PRF. Data contoh, bukan data asli.</TableCaption>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead scope="col">No</TableHead><TableHead scope="col">Nomor FPP</TableHead><TableHead scope="col">Divisi</TableHead><TableHead scope="col">Nama Barang</TableHead>
                                        <TableHead scope="col">Approved Head Dept</TableHead><TableHead scope="col">Prioritas</TableHead><TableHead scope="col">Progress</TableHead>
                                        <TableHead scope="col" class="text-right">Aksi</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    <TableRow v-for="p in visible" :key="p.id">
                                        <TableCell class="tabular-nums">{{ (page - 1) * pageSize + visible.indexOf(p) + 1 }}</TableCell>
                                        <TableCell>
                                            <button type="button" class="prf-fpp" @click="open(p)">{{ p.fpp }}</button>
                                            <p class="tk-sub">{{ p.op ? "Operasional" : "Non Operasional" }}</p>
                                        </TableCell>
                                        <TableCell>{{ p.division }}</TableCell>
                                        <TableCell class="prf-names">
                                            <p class="prf-names-t" :title="p.items.map((i) => i.name).join(', ')">{{ p.items.map((i) => i.name).join(", ") }}</p>
                                            <p class="tk-sub">{{ p.items.length }} item</p>
                                        </TableCell>
                                        <TableCell class="whitespace-nowrap"><p>{{ p.approvedBy }}</p><p class="tk-sub">{{ dayOf(p.approvedAt) }}</p></TableCell>
                                        <TableCell><Badge variant="outline" class="ds-status" :data-status="tone.priority[pKey(p)]">{{ PRIORITY[pKey(p)] }}</Badge></TableCell>
                                        <TableCell>
                                            <div class="prf-prog">
                                                <span class="prf-bar" role="progressbar" :aria-valuenow="prfPct(p)" aria-valuemin="0" aria-valuemax="100" :aria-label="progLabel(p)"><i :data-full="prfPct(p) === 100" :style="{ width: prfPct(p) + '%' }"></i></span>
                                                <b class="tabular-nums">{{ prfPct(p) }}%</b>
                                            </div>
                                            <p class="tk-sub">{{ prfProgressText(p) }}</p>
                                        </TableCell>
                                        <TableCell class="text-right"><Button type="button" size="sm" variant="outline" :aria-label="'Lihat detail ' + p.fpp" @click="open(p)"><Eye aria-hidden="true" />Detail</Button></TableCell>
                                    </TableRow>
                                </TableBody>
                            </Table>
                        </div>

                        <!-- ringkasan progres item -->
                        <div v-else class="prf-tbl">
                            <Table class="min-w-[1100px]">
                                <TableCaption class="sr-only">Ringkasan progres item. Klik kepala kolom untuk mengurutkan. Data contoh.</TableCaption>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead v-for="c in COLS" :key="c.k" scope="col" :class="{ 'text-right': c.num }" :aria-sort="sortCol === c.k ? (sortDir === 'asc' ? 'ascending' : 'descending') : 'none'">
                                            <button type="button" class="prf-sort" @click="sortBy(c.k)">{{ c.t }}<span aria-hidden="true">{{ sortCol === c.k ? (sortDir === "asc" ? "↑" : "↓") : "" }}</span></button>
                                        </TableHead>
                                        <TableHead scope="col" class="text-right">Aksi</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    <TableRow v-for="r in visible" :key="r.i.id">
                                        <TableCell class="font-semibold whitespace-nowrap">{{ r.fpp }}</TableCell>
                                        <TableCell class="prf-names"><p class="prf-names-t" :title="r.name">{{ r.name }}</p></TableCell>
                                        <TableCell>{{ r.category }}</TableCell>
                                        <TableCell>{{ r.type }}</TableCell>
                                        <TableCell class="text-right tabular-nums">{{ r.qty }}</TableCell>
                                        <TableCell>{{ r.unit }}</TableCell>
                                        <TableCell class="text-right tabular-nums whitespace-nowrap">{{ rupiah(r.price) }}</TableCell>
                                        <TableCell>{{ r.step || "-" }}</TableCell>
                                        <TableCell><Badge variant="outline" class="ds-status" :data-status="tone.item[r.status]">{{ ITEM_STATUS[r.status] }}</Badge></TableCell>
                                        <TableCell>
                                            <Badge v-if="r.decision" variant="outline" class="ds-status" :data-status="tone.decision[r.decision]">{{ DECISION[r.decision] }}</Badge>
                                            <span v-else class="tk-sub">Belum diputuskan</span>
                                        </TableCell>
                                        <TableCell class="text-right"><Button type="button" size="sm" variant="outline" :aria-label="'Buka ' + r.fpp + ', ' + r.name" @click="open(r.p)"><Eye aria-hidden="true" />Buka</Button></TableCell>
                                    </TableRow>
                                </TableBody>
                            </Table>
                        </div>
                        <AppPagination v-if="rows.length" v-model="page" v-model:page-size="pageSize" :total="rows.length" :variant="theme.pgn" class="border-t" />
                    </div>
                </div>
            </template>
        </AppTabs>

        <!-- ===== detail PRF ===== -->
        <DialogRoot :open="!!sel" @update:open="(v) => !v && (selId = null)">
            <DialogPortal>
                <DialogOverlay class="ds-dlg-overlay" />
                <DialogContent v-if="sel" class="ds-dlg ds-dlg--vA prf-dlg" aria-describedby="prf-meta">
                    <header class="prf-dh">
                        <div class="min-w-0">
                            <div class="prf-dh-t">
                                <DialogTitle class="prf-dh-n">{{ sel.fpp }}</DialogTitle>
                                <Badge variant="outline" class="ds-status" :data-status="tone.priority[pKey(sel)]">{{ PRIORITY[pKey(sel)] }}</Badge>
                                <Badge variant="outline" class="ds-status" data-status="info">{{ STATUS[sel.status] }}</Badge>
                            </div>
                            <DialogDescription id="prf-meta" class="prf-meta">{{ sel.category }} / {{ sel.division }} / {{ sel.requester }} / <b>{{ rupiah(sel.budget) }}</b></DialogDescription>
                        </div>
                        <DialogClose as-child><button type="button" class="ds-icon-btn" aria-label="Tutup detail"><X aria-hidden="true" /></button></DialogClose>
                    </header>

                    <div class="prf-body">
                        <section aria-labelledby="prf-flow-h">
                            <h3 id="prf-flow-h" class="prf-h">Alur PRF dan riwayat approval</h3>
                            <ol class="prf-flow">
                                <li v-for="(s, k) in sel.flow" :key="s.label" :data-state="s.state">
                                    <span class="prf-flow-n" aria-hidden="true">{{ k + 1 }}</span>
                                    <div>
                                        <p class="prf-flow-l">{{ s.label }}
                                            <Badge variant="outline" class="ds-status" :data-status="s.state === 'approved' || s.state === 'completed' ? 'ok' : s.state === 'rejected' ? 'bad' : 'wait'">{{ { approved: "Disetujui", current: "Tahap saat ini", in_process: "Sedang diproses", completed: "Selesai" }[s.state] }}</Badge>
                                        </p>
                                        <p class="tk-sub">{{ s.who || "Belum ada" }}<template v-if="s.at"> / {{ dateTime(s.at) }}</template></p>
                                    </div>
                                </li>
                            </ol>
                        </section>

                        <p v-if="sel.description" class="prf-desc">{{ sel.description }}</p>
                        <p class="prf-appr"><CheckCircle2 aria-hidden="true" />Disetujui oleh <b>{{ sel.approvedBy }}</b> / {{ dateTime(sel.approvedAt) }}</p>
                        <div v-if="sel.adminNotes" class="tk-note" data-tone="wait"><b>Catatan admin:</b> {{ sel.adminNotes }}</div>

                        <section aria-labelledby="prf-items-h">
                            <h3 id="prf-items-h" class="prf-h">Daftar item ({{ sel.items.length }})</h3>
                            <ul class="prf-items">
                                <li v-for="i in sel.items" :key="i.id" class="prf-item" :data-dec="i.decision || ''">
                                    <div class="prf-item-h">
                                        <div class="min-w-0">
                                            <p class="prf-item-n">{{ i.name }}</p>
                                            <p class="tk-sub">{{ i.category }} / {{ i.type }}</p>
                                            <p v-if="i.spec" class="tk-sub">Spek:
                                                <a v-if="isLink(i.spec)" :href="i.spec" target="_blank" rel="noopener noreferrer" class="tk-link">Buka link produk <ExternalLink class="prf-ext" aria-hidden="true" /></a>
                                                <template v-else>{{ i.spec }}</template>
                                            </p>
                                            <p v-if="i.notes" class="tk-sub">Catatan: {{ i.notes }}</p>
                                        </div>
                                        <div class="prf-item-p">
                                            <b>{{ rupiah(i.qty * i.price) }}</b>
                                            <span class="tk-sub">{{ i.qty }} {{ i.unit }} x {{ rupiah(i.price) }}</span>
                                        </div>
                                    </div>

                                    <div v-if="i.history.length" class="prf-hist">
                                        <p class="tk-cap">Riwayat keputusan admin</p>
                                        <ul>
                                            <li v-for="(h, k) in i.history" :key="k">
                                                <Badge variant="outline" class="ds-status" :data-status="tone.decision[h.decision]">{{ DECISION[h.decision] }}</Badge>
                                                <span class="tk-sub">{{ dateTime(h.at) }} / {{ h.by }}</span>
                                                <p>"{{ h.notes }}"</p>
                                            </li>
                                        </ul>
                                    </div>

                                    <div class="prf-dec" role="group" :aria-label="'Keputusan admin untuk ' + i.name">
                                        <span class="tk-cap">Keputusan admin</span>
                                        <button type="button" class="prf-dbtn" data-d="proses" :aria-pressed="i.decision === 'proses'" :disabled="!mayDecide(i)" @click="decide(i, 'proses')"><CheckCircle2 aria-hidden="true" />Proses</button>
                                        <button type="button" class="prf-dbtn" data-d="hold" :aria-pressed="i.decision === 'hold'" :disabled="!mayDecide(i)" @click="decide(i, 'hold')"><Clock aria-hidden="true" />Hold</button>
                                        <button type="button" class="prf-dbtn" data-d="reject" :aria-pressed="i.decision === 'reject'" :disabled="!mayDecide(i)" @click="decide(i, 'reject')"><XCircle aria-hidden="true" />Reject</button>
                                    </div>
                                    <p v-if="(i.decision === 'hold' || i.decision === 'reject') && i.adminNotes" class="tk-sub prf-why">Alasan {{ DECISION[i.decision] }}: {{ i.adminNotes }}</p>

                                    <!-- progres pengadaan -->
                                    <div v-if="showTracker(i)" class="prf-trk">
                                        <p class="tk-cap">Progress pengadaan</p>
                                        <div class="prf-prog">
                                            <span class="prf-bar" role="progressbar" :aria-valuenow="itemPct(i)" aria-valuemin="0" aria-valuemax="100" :aria-label="'Progres ' + i.name"><i :data-full="itemPct(i) === 100" :style="{ width: itemPct(i) + '%' }"></i></span>
                                            <b class="tabular-nums">{{ itemPct(i) }}%</b>
                                        </div>
                                        <ol class="prf-steps">
                                            <li v-for="s in visibleSteps(i)" :key="s.n" :data-st="s.status">
                                                <span class="prf-st-n" aria-hidden="true"><CheckCheck v-if="s.status === 'completed'" /><template v-else>{{ s.n }}</template></span>
                                                <div class="prf-st-b">
                                                    <p class="prf-st-t">{{ s.n }}. {{ s.name }}
                                                        <Badge v-if="s.payment" variant="outline" class="ds-status" data-status="info">{{ s.payment }}</Badge>
                                                        <span class="tk-sub">{{ { completed: "Selesai", in_progress: "Sedang berjalan", pending: "Menunggu" }[s.status] }}</span>
                                                    </p>
                                                    <p v-if="s.status === 'completed'" class="tk-sub">{{ s.by }} / {{ dateTime(s.at) }}<template v-if="s.note"> / {{ s.note }}</template></p>
                                                    <div v-if="sel.status === 'in_process' && s.status === 'in_progress'" class="prf-st-a">
                                                        <template v-if="s.n === 3">
                                                            <span class="tk-sub">Pilih jenis pembayaran untuk menyelesaikan langkah ini:</span>
                                                            <Button type="button" size="sm" variant="outline" @click="finishStep(i, s, 'CBD')">CBD</Button>
                                                            <Button type="button" size="sm" variant="outline" @click="finishStep(i, s, 'TOP')">TOP</Button>
                                                        </template>
                                                        <template v-else>
                                                            <Label :for="'prf-n-' + i.id + '-' + s.n" class="sr-only">Catatan langkah {{ s.name }} (boleh dikosongkan)</Label>
                                                            <Input :id="'prf-n-' + i.id + '-' + s.n" v-model="notes[i.id + '-' + s.n]" placeholder="Catatan (boleh dikosongkan)" class="prf-st-i" />
                                                            <Button type="button" size="sm" variant="default" @click="finishStep(i, s)">Selesai</Button>
                                                        </template>
                                                    </div>
                                                    <Button v-if="sel.status === 'in_process' && s.status === 'completed' && lastDone(i) === s" type="button" size="sm" variant="ghost" :aria-label="'Batalkan langkah ' + s.n" @click="askRevert(i, s)"><RotateCcw aria-hidden="true" />Batalkan</Button>
                                                </div>
                                            </li>
                                        </ol>
                                    </div>
                                </li>
                            </ul>
                        </section>
                    </div>

                    <footer class="prf-df">
                        <Button type="button" variant="outline" @click="selId = null">Tutup</Button>
                        <div class="prf-df-r">
                            <p v-if="sel.status === 'received_by_prf_admin' && !allDecided(sel)" class="tk-sub" role="status">Putuskan semua item dulu sebelum menandai In Process.</p>
                            <Button v-if="sel.status === 'received_by_prf_admin'" type="button" variant="default" :disabled="!allDecided(sel)" @click="toInProcess"><Zap aria-hidden="true" />Tandai In Process</Button>
                            <Button v-if="sel.status === 'in_process' && prfPct(sel) === 100" type="button" variant="default" @click="toCompleted"><CheckCheck aria-hidden="true" />Selesaikan PRF</Button>
                        </div>
                    </footer>
                </DialogContent>
            </DialogPortal>
        </DialogRoot>

        <!-- ===== alasan hold atau reject, dan konfirmasi batalkan langkah ===== -->
        <DialogRoot :open="!!dlg" @update:open="(v) => !v && (dlg = null)">
            <DialogPortal>
                <DialogOverlay class="ds-dlg-overlay prf-ov2" />
                <DialogContent v-if="dlg" class="ds-dlg ds-dlg--vA prf-dlg2" aria-describedby="prf-d2">
                    <div class="ds-dlg-head">
                        <div>
                            <DialogTitle class="ds-dlg-title">{{ dlg.kind === "revert" ? "Batalkan progress langkah ini?" : (dlg.kind === "hold" ? "Hold" : "Reject") + " item" }}</DialogTitle>
                            <DialogDescription id="prf-d2" class="ds-dlg-desc">
                                <template v-if="dlg.kind === 'revert'">Langkah {{ dlg.step.n }} ({{ dlg.step.name }}) dan semua langkah setelahnya akan direset untuk item "{{ dlg.item.name }}".</template>
                                <template v-else>Item "{{ dlg.item.name }}". Tuliskan alasannya supaya tercatat di riwayat keputusan.</template>
                            </DialogDescription>
                        </div>
                    </div>
                    <DialogClose as-child><button type="button" class="ds-dlg-x" aria-label="Tutup"><X aria-hidden="true" /></button></DialogClose>
                    <div v-if="dlg.kind !== 'revert'" class="ds-dlg-field">
                        <Label for="prf-reason">Alasan (minimal {{ MIN_REASON }} karakter) <span class="tk-req" aria-hidden="true">*</span><span class="sr-only">(wajib diisi)</span></Label>
                        <Textarea id="prf-reason" v-model="reason" rows="3" placeholder="Masukkan alasan" :aria-invalid="reasonErr ? 'true' : undefined" :aria-describedby="'prf-rc' + (reasonErr ? ' prf-re' : '')" />
                        <p id="prf-rc" class="tk-count" :data-ok="reason.trim().length >= MIN_REASON">Karakter: {{ reason.trim().length }} / {{ MIN_REASON }}</p>
                        <p v-if="reasonErr" id="prf-re" class="ds-dlg-err">{{ reasonErr }}</p>
                    </div>
                    <div class="ds-dlg-foot">
                        <Button type="button" variant="outline" @click="dlg = null">Batal</Button>
                        <Button type="button" :variant="dlg.kind === 'hold' ? 'default' : 'destructive'" @click="submitDlg">{{ dlg.kind === "revert" ? "Ya, batalkan" : dlg.kind === "hold" ? "Simpan Hold" : "Simpan Reject" }}</Button>
                    </div>
                </DialogContent>
            </DialogPortal>
        </DialogRoot>
    </div>
</template>
