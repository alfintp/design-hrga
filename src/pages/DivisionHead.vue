<script setup>
import { computed, reactive, ref, watch } from "vue";
import { DialogClose, DialogContent, DialogDescription, DialogOverlay, DialogPortal, DialogRoot, DialogTitle } from "reka-ui";
import { Check, ExternalLink, Eye, Paperclip, Search, Undo2, X } from "lucide-vue-next";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import AppSelect from "@/components/app/AppSelect.vue";
import AppTabs from "@/components/app/AppTabs.vue";
import PageHeader from "@/components/app/PageHeader.vue";
import StatCard from "@/components/app/StatCard.vue";
import { useToast } from "@/components/app/useToast.js";
import { dateTime, dayOf } from "./tiket.js";
import { APPROVER_STATUS, MIN_NOTE, PRF_STATUS, PRIORITY, approverStatus, decidePrf, decideRab, prfStore, prfTotal, rabStore, rabTotal, rupiah } from "./divhead.js";

/*
 * Approval Kepala Divisi (Pages/DivisionHeadApprovals.vue di aplikasi asli): kepala divisi meninjau PRF dan RAB. Tab PRF dan RAB,
 * tiap tab punya sub-tab Menunggu dan Riwayat, pencarian, tabel, detail dalam dialog, lalu keputusan. PRF: Setujui (pilih
 * prioritas), Kembalikan untuk revisi, Tolak. RAB: Setujui atau Tolak, dengan status approver berurutan. Data contoh di memori.
 */
const toast = useToast();
const isLink = (t) => /^https?:\/\//i.test((t || "").trim());
const main = ref("prf");
const sub = ref({ prf: "pending", rab: "pending" });
const q = ref("");
const hist = ref("");
const statusOpts = [{ value: "approved", label: "Disetujui" }, { value: "rejected", label: "Ditolak" }, { value: "revision", label: "Revisi" }];
const rabHistOpts = [{ value: "approved", label: "Disetujui" }, { value: "rejected", label: "Ditolak" }];

const prfPending = computed(() => prfStore.list.filter((p) => p.status === "pending"));
const prfDone = computed(() => prfStore.list.filter((p) => p.status !== "pending"));
const rabPending = computed(() => rabStore.list.filter((r) => r.approvers[0].status === "pending"));
const rabDone = computed(() => rabStore.list.filter((r) => r.approvers[0].status !== "pending"));
const cards = computed(() => [
    { label: "PRF menunggu", value: prfPending.value.length, caption: "Pengajuan PRF yang perlu ditinjau", tone: prfPending.value.length ? "wait" : "" },
    { label: "RAB menunggu", value: rabPending.value.length, caption: "RAB yang menunggu keputusan Anda", tone: rabPending.value.length ? "wait" : "" },
    { label: "Riwayat diproses", value: prfDone.value.length + rabDone.value.length, caption: "PRF dan RAB yang sudah diputuskan", tone: "ok" },
]);
const tabs = computed(() => [
    { value: "prf", label: "PRF", count: prfPending.value.length },
    { value: "rab", label: "RAB", count: rabPending.value.length },
]);

const match = (s, fields) => !q.value.trim() || fields.join(" ").toLowerCase().includes(q.value.trim().toLowerCase());
const prfRows = computed(() => (sub.value.prf === "pending" ? prfPending.value : prfDone.value).filter((p) => match(0, [p.fpp, p.requester, p.description, p.items.map((i) => i.name).join(" ")]) && (sub.value.prf === "pending" || !hist.value || p.status === hist.value)));
const rabRows = computed(() => (sub.value.rab === "pending" ? rabPending.value : rabDone.value).filter((r) => match(0, [r.no, r.project, r.by, r.division]) && (sub.value.rab === "pending" || !hist.value || r.status === hist.value)));
watch([main, sub], () => ((q.value = ""), (hist.value = "")), { deep: true });

/* ===== detail ===== */
const prfSel = ref(null);
const rabSel = ref(null);
const canDecidePrf = computed(() => prfSel.value?.status === "pending");
const canDecideRab = computed(() => rabSel.value && rabSel.value.approvers[0].status === "pending");

/* ===== keputusan ===== */
const dlg = ref(null);
const note = ref("");
const priority = ref("");
const err = ref("");
const TITLE = { approve: "Setujui", revise: "Kembalikan untuk revisi", reject: "Tolak" };
function ask(target, kind) {
    dlg.value = { target, kind };
    note.value = "";
    priority.value = "";
    err.value = "";
}
const needNote = computed(() => dlg.value && (dlg.value.kind !== "approve"));
function submit() {
    const d = dlg.value;
    if (d.target === "prf" && d.kind === "approve" && !priority.value) return void (err.value = "Pilih prioritas PRF terlebih dahulu.");
    if (needNote.value && note.value.trim().length < MIN_NOTE) return void (err.value = `Catatan wajib diisi, minimal ${MIN_NOTE} karakter.`);
    if (d.target === "prf") {
        const p = prfSel.value;
        decidePrf(p, d.kind, note.value, priority.value);
        toast.push({ kind: d.kind === "approve" ? "ok" : d.kind === "reject" ? "bad" : "info", title: `${p.fpp} ${{ approve: "disetujui", revise: "dikembalikan untuk revisi", reject: "ditolak" }[d.kind]}`, description: "Data contoh, tidak tersimpan ke server." });
        prfSel.value = null;
    } else {
        const r = rabSel.value;
        decideRab(r, d.kind, note.value);
        toast.push({ kind: d.kind === "approve" ? "ok" : "bad", title: `${r.no} ${d.kind === "approve" ? "disetujui" : "ditolak"}`, description: d.kind === "approve" && r.status === "pending" ? "Diteruskan ke approver berikutnya. Data contoh." : "Data contoh, tidak tersimpan ke server." });
        rabSel.value = null;
    }
    dlg.value = null;
}
const prfLabel = (p) => PRF_STATUS[p.status];
const rabHistLabel = (r) => (r.status === "pending" ? { label: "Menunggu approver lain", tone: "wait" } : { label: r.status === "approved" ? "Disetujui" : "Ditolak", tone: r.status === "approved" ? "ok" : "bad" });
</script>

<template>
    <div class="flex flex-col" :style="{ gap: 'calc(var(--gap) + 4px)' }">
        <PageHeader crumb="General Affairs / Approval Division Head" title="Approval Kepala Divisi" description="Tinjau PRF dan RAB yang diajukan divisi Anda lalu putuskan. Semua data di halaman ini adalah data contoh." />

        <section class="grid gap-4 sm:grid-cols-3" aria-label="Ringkasan approval">
            <StatCard v-for="c in cards" :key="c.label" :label="c.label" :value="c.value" :caption="c.caption" :tone="c.tone" />
        </section>

        <AppTabs v-model="main" :tabs="tabs" label="Jenis approval">
            <template #default="{ value }">
                <div class="flex flex-col gap-4 pt-1">
                    <div class="dh-bar">
                        <div class="prf-seg" role="group" :aria-label="'Daftar ' + value.toUpperCase()">
                            <button type="button" :aria-pressed="sub[value] === 'pending'" @click="sub[value] = 'pending'">Menunggu ({{ value === "prf" ? prfPending.length : rabPending.length }})</button>
                            <button type="button" :aria-pressed="sub[value] === 'history'" @click="sub[value] = 'history'">Riwayat ({{ value === "prf" ? prfDone.length : rabDone.length }})</button>
                        </div>
                        <div class="ds-flt" role="search" :aria-label="'Cari ' + value.toUpperCase()">
                            <div class="ds-flt-row">
                                <div class="ds-flt-field ds-flt-q">
                                    <Label for="dh-q">{{ value === "prf" ? "Cari nomor FPP, pemohon, atau barang" : "Cari nomor RAB, nama project, atau divisi" }}</Label>
                                    <div class="ds-flt-search"><Search aria-hidden="true" /><Input id="dh-q" v-model="q" type="search" :placeholder="value === 'prf' ? 'Contoh: FPP-2026-0041' : 'Contoh: RAB-2026-0017'" /></div>
                                </div>
                                <div v-if="sub[value] === 'history'" class="ds-flt-field"><Label for="dh-st">Status</Label><AppSelect id="dh-st" v-model="hist" :options="value === 'prf' ? statusOpts : rabHistOpts" empty-label="Semua status" /></div>
                                <Button v-if="q || hist" type="button" variant="outline" class="ds-flt-reset" @click="(q = ''), (hist = '')">Setel ulang</Button>
                            </div>
                        </div>
                    </div>

                    <!-- tabel PRF -->
                    <div v-if="value === 'prf'" class="ds-card overflow-hidden">
                        <div v-if="!prfRows.length" class="tk-empty"><p class="tk-empty-t">{{ sub.prf === "pending" && !q ? "Tidak ada PRF yang menunggu" : "Tidak ada PRF yang cocok" }}</p><p>{{ sub.prf === "pending" && !q ? "PRF baru dari divisi Anda akan muncul di sini." : "Ubah kata kunci atau filter." }}</p></div>
                        <div v-else class="tk-tbl">
                            <Table class="min-w-[820px]">
                                <TableCaption class="sr-only">Daftar PRF {{ sub.prf === "pending" ? "yang menunggu" : "yang sudah diputuskan" }}. Data contoh.</TableCaption>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead scope="col">Nomor FPP</TableHead><TableHead scope="col">Divisi</TableHead><TableHead scope="col">Pemohon</TableHead><TableHead scope="col">Nama Barang</TableHead><TableHead scope="col" class="text-right">Est. Budget</TableHead>
                                        <TableHead v-if="sub.prf === 'history'" scope="col">Status</TableHead><TableHead scope="col" class="text-right">Aksi</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    <TableRow v-for="p in prfRows" :key="p.id">
                                        <TableCell class="font-semibold whitespace-nowrap">{{ p.fpp }}<p class="tk-sub">{{ dayOf(p.at) }}</p></TableCell>
                                        <TableCell>{{ p.division }}</TableCell>
                                        <TableCell>{{ p.requester }}</TableCell>
                                        <TableCell class="prf-names"><p class="prf-names-t" :title="p.items.map((i) => i.name).join(', ')">{{ p.items.map((i) => i.name).join(", ") }}</p><p class="tk-sub">{{ p.items.length }} item</p></TableCell>
                                        <TableCell class="text-right tabular-nums whitespace-nowrap">{{ rupiah(prfTotal(p)) }}</TableCell>
                                        <TableCell v-if="sub.prf === 'history'"><Badge variant="outline" class="ds-status" :data-status="prfLabel(p).tone">{{ prfLabel(p).label }}</Badge></TableCell>
                                        <TableCell class="text-right"><Button type="button" size="sm" :variant="sub.prf === 'pending' ? 'default' : 'outline'" :aria-label="(sub.prf === 'pending' ? 'Tinjau ' : 'Lihat ') + p.fpp" @click="prfSel = p"><Eye aria-hidden="true" />{{ sub.prf === "pending" ? "Tinjau" : "Lihat" }}</Button></TableCell>
                                    </TableRow>
                                </TableBody>
                            </Table>
                        </div>
                    </div>

                    <!-- tabel RAB -->
                    <div v-else class="ds-card overflow-hidden">
                        <div v-if="!rabRows.length" class="tk-empty"><p class="tk-empty-t">{{ sub.rab === "pending" && !q ? "Tidak ada RAB yang menunggu" : "Tidak ada RAB yang cocok" }}</p><p>{{ sub.rab === "pending" && !q ? "RAB baru akan muncul di sini." : "Ubah kata kunci atau filter." }}</p></div>
                        <div v-else class="tk-tbl">
                            <Table class="min-w-[860px]">
                                <TableCaption class="sr-only">Daftar RAB {{ sub.rab === "pending" ? "yang menunggu" : "yang sudah diputuskan" }}. Data contoh.</TableCaption>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead scope="col">Nomor RAB</TableHead><TableHead scope="col">Nama Project</TableHead><TableHead scope="col">Dibuat Oleh</TableHead><TableHead scope="col">Divisi</TableHead><TableHead scope="col" class="text-right">Total Anggaran</TableHead>
                                        <TableHead scope="col">{{ sub.rab === "pending" ? "Tanggal" : "Status" }}</TableHead><TableHead scope="col" class="text-right">Aksi</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    <TableRow v-for="r in rabRows" :key="r.id">
                                        <TableCell class="font-semibold whitespace-nowrap">{{ r.no }}</TableCell>
                                        <TableCell>{{ r.project }}</TableCell>
                                        <TableCell>{{ r.by }}</TableCell>
                                        <TableCell>{{ r.division }}</TableCell>
                                        <TableCell class="text-right tabular-nums whitespace-nowrap">{{ rupiah(rabTotal(r)) }}</TableCell>
                                        <TableCell v-if="sub.rab === 'pending'" class="whitespace-nowrap">{{ dayOf(r.at) }}</TableCell>
                                        <TableCell v-else><Badge variant="outline" class="ds-status" :data-status="rabHistLabel(r).tone">{{ rabHistLabel(r).label }}</Badge></TableCell>
                                        <TableCell class="text-right"><Button type="button" size="sm" :variant="sub.rab === 'pending' ? 'default' : 'outline'" :aria-label="(sub.rab === 'pending' ? 'Tinjau ' : 'Lihat ') + r.no" @click="rabSel = r"><Eye aria-hidden="true" />{{ sub.rab === "pending" ? "Tinjau" : "Lihat" }}</Button></TableCell>
                                    </TableRow>
                                </TableBody>
                            </Table>
                        </div>
                    </div>
                </div>
            </template>
        </AppTabs>

        <!-- ===== detail PRF ===== -->
        <DialogRoot :open="!!prfSel" @update:open="(v) => !v && (prfSel = null)">
            <DialogPortal>
                <DialogOverlay class="ds-dlg-overlay" />
                <DialogContent v-if="prfSel" class="ds-dlg ds-dlg--vA prf-dlg" aria-describedby="dh-pm">
                    <header class="prf-dh">
                        <div class="min-w-0">
                            <div class="prf-dh-t"><DialogTitle class="prf-dh-n">{{ prfSel.fpp }}</DialogTitle><Badge variant="outline" class="ds-status" :data-status="prfLabel(prfSel).tone">{{ prfLabel(prfSel).label }}</Badge><Badge v-if="prfSel.priority" variant="outline" class="ds-status" :data-status="prfSel.priority === 'urgent' ? 'bad' : 'info'">{{ PRIORITY[prfSel.priority] }}</Badge></div>
                            <DialogDescription id="dh-pm" class="prf-meta">{{ prfSel.division }} / {{ prfSel.requester }} / diajukan {{ dateTime(prfSel.at) }}</DialogDescription>
                        </div>
                        <DialogClose as-child><button type="button" class="ds-icon-btn" aria-label="Tutup detail"><X aria-hidden="true" /></button></DialogClose>
                    </header>
                    <div class="prf-body">
                        <p v-if="prfSel.description" class="prf-desc">{{ prfSel.description }}</p>
                        <div v-if="prfSel.status !== 'pending'" class="tk-note" :data-tone="prfSel.status === 'approved' ? 'info' : 'wait'"><b>{{ prfLabel(prfSel).label }}</b> / {{ dateTime(prfSel.decidedAt) }}<template v-if="prfSel.note"> / Catatan: {{ prfSel.note }}</template></div>
                        <section aria-labelledby="dh-items">
                            <h3 id="dh-items" class="prf-h">Daftar item ({{ prfSel.items.length }})</h3>
                            <div class="tk-tbl">
                                <Table class="min-w-[640px]">
                                    <TableCaption class="sr-only">Item PRF {{ prfSel.fpp }}. Data contoh.</TableCaption>
                                    <TableHeader><TableRow><TableHead scope="col">No</TableHead><TableHead scope="col">Nama Barang</TableHead><TableHead scope="col">Spesifikasi</TableHead><TableHead scope="col" class="text-right">Qty</TableHead><TableHead scope="col" class="text-right">Harga</TableHead><TableHead scope="col" class="text-right">Total</TableHead></TableRow></TableHeader>
                                    <TableBody>
                                        <TableRow v-for="(i, k) in prfSel.items" :key="i.name">
                                            <TableCell>{{ k + 1 }}</TableCell><TableCell class="font-semibold">{{ i.name }}</TableCell>
                                            <TableCell><a v-if="isLink(i.spec)" :href="i.spec" target="_blank" rel="noopener noreferrer" class="tk-link">Buka link produk <ExternalLink class="prf-ext" aria-hidden="true" /></a><template v-else>{{ i.spec }}</template></TableCell>
                                            <TableCell class="text-right tabular-nums">{{ i.qty }} {{ i.unit }}</TableCell><TableCell class="text-right tabular-nums">{{ rupiah(i.price) }}</TableCell><TableCell class="text-right tabular-nums font-semibold">{{ rupiah(i.qty * i.price) }}</TableCell>
                                        </TableRow>
                                        <TableRow><TableCell colspan="5" class="text-right font-semibold">Total estimasi</TableCell><TableCell class="text-right tabular-nums font-semibold">{{ rupiah(prfTotal(prfSel)) }}</TableCell></TableRow>
                                    </TableBody>
                                </Table>
                            </div>
                        </section>
                    </div>
                    <footer class="prf-df">
                        <Button type="button" variant="outline" @click="prfSel = null">Tutup</Button>
                        <div v-if="canDecidePrf" class="prf-df-r">
                            <Button type="button" variant="outline" @click="ask('prf', 'revise')"><Undo2 aria-hidden="true" />Revisi</Button>
                            <Button type="button" variant="destructive" @click="ask('prf', 'reject')"><X aria-hidden="true" />Tolak</Button>
                            <Button type="button" variant="default" @click="ask('prf', 'approve')"><Check aria-hidden="true" />Setujui</Button>
                        </div>
                    </footer>
                </DialogContent>
            </DialogPortal>
        </DialogRoot>

        <!-- ===== detail RAB ===== -->
        <DialogRoot :open="!!rabSel" @update:open="(v) => !v && (rabSel = null)">
            <DialogPortal>
                <DialogOverlay class="ds-dlg-overlay" />
                <DialogContent v-if="rabSel" class="ds-dlg ds-dlg--vA prf-dlg" aria-describedby="dh-rm">
                    <header class="prf-dh">
                        <div class="min-w-0">
                            <div class="prf-dh-t"><DialogTitle class="prf-dh-n">{{ rabSel.no }}</DialogTitle><Badge variant="outline" class="ds-status" :data-status="rabHistLabel(rabSel).tone">{{ canDecideRab ? "Menunggu keputusan Anda" : rabHistLabel(rabSel).label }}</Badge></div>
                            <DialogDescription id="dh-rm" class="prf-meta">{{ rabSel.project }} / {{ rabSel.by }} ({{ rabSel.division }}) / <b>{{ rupiah(rabTotal(rabSel)) }}</b></DialogDescription>
                        </div>
                        <DialogClose as-child><button type="button" class="ds-icon-btn" aria-label="Tutup detail"><X aria-hidden="true" /></button></DialogClose>
                    </header>
                    <div class="prf-body">
                        <p v-if="rabSel.attachment" class="da-file"><Paperclip aria-hidden="true" />Lampiran: {{ rabSel.attachment }}</p>
                        <section aria-labelledby="dh-ap">
                            <h3 id="dh-ap" class="prf-h">Status approver</h3>
                            <ol class="dh-ap">
                                <li v-for="(a, i) in rabSel.approvers" :key="a.name">
                                    <span class="prf-flow-n" aria-hidden="true">{{ i + 1 }}</span>
                                    <div>
                                        <p class="prf-flow-l">{{ a.name }}<Badge variant="outline" class="ds-status" :data-status="APPROVER_STATUS[approverStatus(rabSel, i)].tone">{{ APPROVER_STATUS[approverStatus(rabSel, i)].label }}</Badge></p>
                                        <p class="tk-sub">{{ a.role }}<template v-if="a.at"> / {{ dateTime(a.at) }}</template><template v-if="a.notes"> / "{{ a.notes }}"</template></p>
                                    </div>
                                </li>
                            </ol>
                        </section>
                        <section aria-labelledby="dh-ri">
                            <h3 id="dh-ri" class="prf-h">Rincian anggaran</h3>
                            <div class="tk-tbl">
                                <Table class="min-w-[560px]">
                                    <TableCaption class="sr-only">Rincian anggaran {{ rabSel.no }}. Data contoh.</TableCaption>
                                    <TableHeader><TableRow><TableHead scope="col">No</TableHead><TableHead scope="col">Kategori</TableHead><TableHead scope="col">Nama Item</TableHead><TableHead scope="col" class="text-right">Qty</TableHead><TableHead scope="col" class="text-right">Harga Satuan</TableHead><TableHead scope="col" class="text-right">Total</TableHead></TableRow></TableHeader>
                                    <TableBody>
                                        <TableRow v-for="(i, k) in rabSel.items" :key="i.name"><TableCell>{{ k + 1 }}</TableCell><TableCell>{{ i.cat }}</TableCell><TableCell class="font-semibold">{{ i.name }}</TableCell><TableCell class="text-right tabular-nums">{{ i.qty }}</TableCell><TableCell class="text-right tabular-nums">{{ rupiah(i.price) }}</TableCell><TableCell class="text-right tabular-nums font-semibold">{{ rupiah(i.qty * i.price) }}</TableCell></TableRow>
                                        <TableRow><TableCell colspan="5" class="text-right font-semibold">Total anggaran</TableCell><TableCell class="text-right tabular-nums font-semibold">{{ rupiah(rabTotal(rabSel)) }}</TableCell></TableRow>
                                    </TableBody>
                                </Table>
                            </div>
                        </section>
                    </div>
                    <footer class="prf-df">
                        <Button type="button" variant="outline" @click="rabSel = null">Tutup</Button>
                        <div v-if="canDecideRab" class="prf-df-r">
                            <Button type="button" variant="destructive" @click="ask('rab', 'reject')"><X aria-hidden="true" />Tolak</Button>
                            <Button type="button" variant="default" @click="ask('rab', 'approve')"><Check aria-hidden="true" />Setujui</Button>
                        </div>
                    </footer>
                </DialogContent>
            </DialogPortal>
        </DialogRoot>

        <!-- ===== keputusan ===== -->
        <DialogRoot :open="!!dlg" @update:open="(v) => !v && (dlg = null)">
            <DialogPortal>
                <DialogOverlay class="ds-dlg-overlay prf-ov2" />
                <DialogContent v-if="dlg" class="ds-dlg ds-dlg--vA prf-dlg2" aria-describedby="dh-d2">
                    <div class="ds-dlg-head"><div>
                        <DialogTitle class="ds-dlg-title">{{ TITLE[dlg.kind] }} {{ dlg.target === "prf" ? prfSel?.fpp : rabSel?.no }}?</DialogTitle>
                        <DialogDescription id="dh-d2" class="ds-dlg-desc">{{ dlg.kind === "approve" ? "Keputusan akan diteruskan ke tahap berikutnya." : dlg.kind === "revise" ? "Pemohon akan menerima catatan dan memperbaiki pengajuannya." : "Pemohon perlu tahu alasannya, jadi catatan wajib diisi." }}</DialogDescription>
                    </div></div>
                    <DialogClose as-child><button type="button" class="ds-dlg-x" aria-label="Tutup"><X aria-hidden="true" /></button></DialogClose>
                    <div v-if="dlg.target === 'prf' && dlg.kind === 'approve'" class="ds-dlg-field">
                        <Label for="dh-pri">Prioritas <span class="tk-req" aria-hidden="true">*</span><span class="sr-only">(wajib diisi)</span></Label>
                        <AppSelect id="dh-pri" v-model="priority" :options="[{ value: 'urgent', label: 'Mendesak' }, { value: 'normal', label: 'Tidak Mendesak' }]" empty-label="Pilih prioritas" :invalid="!!err && !priority" />
                    </div>
                    <div class="ds-dlg-field">
                        <Label for="dh-note">Catatan <template v-if="needNote"><span class="tk-req" aria-hidden="true">*</span><span class="sr-only">(wajib diisi)</span></template><template v-else>(boleh dikosongkan)</template></Label>
                        <Textarea id="dh-note" v-model="note" rows="3" :placeholder="dlg.kind === 'revise' ? 'Jelaskan apa yang perlu diperbaiki' : 'Tambahkan catatan'" :aria-invalid="err && needNote ? 'true' : undefined" :aria-describedby="err ? 'dh-err' : undefined" />
                        <p v-if="err" id="dh-err" class="ds-dlg-err">{{ err }}</p>
                    </div>
                    <div class="ds-dlg-foot">
                        <Button type="button" variant="outline" @click="dlg = null">Batal</Button>
                        <Button type="button" :variant="dlg.kind === 'reject' ? 'destructive' : 'default'" @click="submit">{{ dlg.kind === "approve" ? "Setujui" : dlg.kind === "revise" ? "Kembalikan untuk revisi" : "Tolak" }}</Button>
                    </div>
                </DialogContent>
            </DialogPortal>
        </DialogRoot>
    </div>
</template>
