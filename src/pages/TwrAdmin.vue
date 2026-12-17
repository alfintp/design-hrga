<script setup>
import { computed, reactive, ref, watch } from "vue";
import { DialogClose, DialogContent, DialogDescription, DialogOverlay, DialogPortal, DialogRoot, DialogTitle } from "reka-ui";
import { Download, Eye, Plus, RotateCcw, Search, Trash2, X } from "lucide-vue-next";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import AppDateInput from "@/components/app/AppDateInput.vue";
import AppPagination from "@/components/app/AppPagination.vue";
import AppSelect from "@/components/app/AppSelect.vue";
import AppTabs from "@/components/app/AppTabs.vue";
import PageHeader from "@/components/app/PageHeader.vue";
import TwrDetailDialog from "@/components/app/TwrDetailDialog.vue";
import { useToast } from "@/components/app/useToast.js";
import { sel as theme } from "@/design/theme.js";
import { routerState } from "@/shims/router-state.js";
import { DEST, JENIS_PEKERJAAN, MIN_NOTE, PETUGAS, STATUS, TINDAKAN, bukaKunci, dayOf, hitung, isExpired, mulaiBerikutnya, planCount, proses, selesaikanPlan, statusOf, tandaiDibaca, twrStore, ymd } from "./twr.js";

/*
 * Admin TWR (Pages/FacilityDamageReport/Admin.vue di aplikasi asli): admin membaca laporan, memprosesnya dengan rencana kerja
 * (dikerjakan sendiri, didelegasikan, atau lewat vendor), lalu menyelesaikan rencana satu per satu. Rencana bertanda Close by user
 * hanya ditutup pelapor (lihat halaman Technical Work Request). Tab departemen HRGA dan PROTECH, tab status, filter tanggal,
 * pencarian. Data contoh di memori halaman.
 */
const toast = useToast();
const dept = ref(routerState.path.split("/")[2] === "padm" ? "PROTECH" : "GA");
const tab = ref("pending");
const from = ref("");
const to = ref("");
const q = ref("");
const page = ref(1);
const pageSize = ref(10);
const detail = ref(null);

const inDept = (r) => r.dest === dept.value;
const cnt = computed(() => {
    const l = twrStore.list.filter(inDept);
    const c = (s) => l.filter((r) => statusOf(r) === s).length;
    return { pending: c("pending"), processed: c("processed") + c("completed"), completed: c("completed"), unread: l.filter((r) => !r.read).length };
});
const tabs = computed(() => [
    { value: "pending", label: "Menunggu Tindakan", count: cnt.value.pending },
    { value: "processed", label: "Sudah Diproses", count: cnt.value.processed },
]);
const fstat = ref("all");
const statOpts = [{ value: "belum_ditindak", label: "Belum Ditindak" }, { value: "sedang_diproses", label: "Sedang Diproses" }, { value: "dikerjakan", label: "Dikerjakan" }, { value: "selesai", label: "Selesai" }];
const statOf = (r) => (statusOf(r) === "pending" ? "belum_ditindak" : statusOf(r) === "completed" ? "selesai" : r.plans.some((p) => p.status === "doing" || p.status === "awaiting") ? "dikerjakan" : "sedang_diproses");
const statLabel = (r) => statOpts.find((o) => o.value === statOf(r)).label;
const statTone = (r) => ({ belum_ditindak: "wait", sedang_diproses: "info", dikerjakan: "info", selesai: "ok" })[statOf(r)];
const anyFilter = computed(() => !!(from.value || to.value || q.value || (tab.value === "processed" && fstat.value !== "all")));
const rows = computed(() =>
    twrStore.list
        .filter((r) => inDept(r) && (tab.value === "pending" ? statusOf(r) === "pending" : statusOf(r) !== "pending"))
        .filter((r) => tab.value === "pending" || fstat.value === "all" || statOf(r) === fstat.value)
        .filter((r) => (!from.value || ymd(r.at) >= from.value) && (!to.value || ymd(r.at) <= to.value))
        .filter((r) => !q.value.trim() || (r.fasilitas + " " + r.reporter + " " + r.area + " " + r.id).toLowerCase().includes(q.value.trim().toLowerCase()))
);
const visible = computed(() => rows.value.slice((page.value - 1) * pageSize.value, page.value * pageSize.value));
watch([tab, dept, from, to, q, fstat, pageSize], () => (page.value = 1));
const resetFilter = () => ((from.value = ""), (to.value = ""), (q.value = ""), (fstat.value = "all"));
const tind = (v) => TINDAKAN.find((t) => t.value === v)?.label || "-";

/* ===== buka kunci massal (Admin IT) ===== */
// Laporan kadaluarsa terkunci. Di aplikasi asli hanya peran Admin IT yang bisa memilih dan membukanya, di lab tampil untuk semua.
const picked = ref([]);
const lockable = computed(() => rows.value.filter(isExpired));
const allPicked = computed(() => lockable.value.length > 0 && picked.value.length === lockable.value.length);
const togglePick = (r) => (picked.value = picked.value.includes(r.id) ? picked.value.filter((x) => x !== r.id) : [...picked.value, r.id]);
const toggleAll = () => (picked.value = allPicked.value ? [] : lockable.value.map((r) => r.id));
watch([tab, dept, from, to, q, fstat], () => (picked.value = []));
const unlockAsk = ref(null);
const askUnlock = (list) => (unlockAsk.value = list);
function doUnlock() {
    const list = unlockAsk.value;
    bukaKunci(list);
    picked.value = picked.value.filter((id) => !list.some((r) => r.id === id));
    detail.value = null;
    unlockAsk.value = null;
    toast.push({ kind: "ok", title: list.length + " laporan dibuka kuncinya", description: "Laporan bisa diproses lagi. Data contoh, tidak tersimpan ke server." });
}

/* ===== proses laporan ===== */
const proc = ref(null);
const pf = reactive({ tindakan: "", delegasi: "", vendor: "", catatan: "", plans: [] });
const perr = ref([]);
const pbad = (k) => perr.value.find((e) => e.key === k);
const newPlan = () => ({ jenis: "", deadline: "", catatan: "", closeByUser: false });
function openProcess(r) {
    detail.value = null;
    proc.value = r;
    Object.assign(pf, { tindakan: "", delegasi: "", vendor: "", catatan: "", plans: [newPlan()] });
    perr.value = [];
}
const noClose = computed(() => pf.plans.length > 0 && !pf.plans.some((p) => p.closeByUser));
// setelah percobaan kirim pertama, daftar galat ikut diperbarui saat isian dibetulkan
watch(pf, () => perr.value.length && validateProc(), { deep: true });
function validateProc() {
    const out = [];
    const add = (key, id, msg) => out.push({ key, id, msg });
    if (!pf.tindakan) add("tindakan", "tw-t-0", "Pilih tindakan terlebih dahulu.");
    if (pf.tindakan === "delegasi" && !pf.delegasi) add("delegasi", "tw-delegasi", "Pilih petugas yang ditugaskan.");
    if (pf.tindakan === "vendor" && !pf.vendor.trim()) add("vendor", "tw-vendor", "Nama vendor belum diisi.");
    if (!pf.plans.length) add("plans", "tw-add", "Tambahkan minimal satu rencana kerja.");
    pf.plans.forEach((p, i) => {
        if (!p.jenis) add("pj" + i, `tw-pj-${i}`, `Rencana ${i + 1}: jenis pekerjaan belum dipilih.`);
        if (!p.deadline) add("pd" + i, `tw-pd-${i}`, `Rencana ${i + 1}: deadline belum diisi.`);
    });
    perr.value = out;
    return out;
}
function submitProcess() {
    const out = validateProc();
    if (out.length) return void document.getElementById(out[0].id)?.focus();
    const r = proc.value;
    proses(r, pf);
    proc.value = null;
    tab.value = "processed";
    toast.push({ kind: "ok", title: r.id + " diproses", description: `${pf.plans.length} rencana kerja dibuat. Data contoh, tidak tersimpan ke server.` });
}

/* ===== selesaikan rencana ===== */
const done = ref(null);
const doneNote = ref("");
const doneErr = ref("");
function askDone(p) {
    done.value = p;
    doneNote.value = "";
    doneErr.value = "";
}
function submitDone() {
    if (doneNote.value.trim().length < MIN_NOTE) return void (doneErr.value = `Tuliskan detail pengerjaan, minimal ${MIN_NOTE} karakter.`);
    const p = done.value;
    const r = detail.value;
    selesaikanPlan(p, doneNote.value);
    mulaiBerikutnya(r);
    toast.push({ kind: "ok", title: p.closeByUser ? "Menunggu konfirmasi pelapor" : "Rencana selesai", description: p.closeByUser ? p.jenis + " ditutup oleh pelapor setelah memeriksa hasilnya." : p.jenis + " ditandai selesai. Data contoh." });
    done.value = null;
}
const fokus = (id) => document.getElementById(id)?.focus();
const unduh = () => toast.push({ kind: "info", title: "Unduhan Excel disimulasikan", description: "Data contoh: tidak ada berkas yang dibuat." });
const bacaCepat = (r) => {
    tandaiDibaca(r);
    toast.push({ kind: "info", title: r.id + " ditandai sudah dibaca", description: "Pelapor melihat laporannya sudah dibaca admin." });
};
</script>

<template>
    <div class="flex flex-col" :style="{ gap: 'calc(var(--gap) + 4px)' }">
        <PageHeader :crumb="(dept === 'PROTECH' ? 'PROTECH' : 'General Affairs') + ' / Admin TWR'" title="Admin Technical Work Request" description="Kelola dan tindaklanjuti Technical Work Request dari divisi terkait. Semua data di halaman ini adalah data contoh.">
            <template #actions><Button type="button" variant="outline" @click="unduh"><Download aria-hidden="true" />Unduh Excel</Button></template>
        </PageHeader>

        <div class="prf-top">
            <div class="prf-seg" role="group" aria-label="Departemen tujuan">
                <button v-for="(l, v) in DEST" :key="v" type="button" :aria-pressed="dept === v" @click="dept = v">TWR {{ l === "HRGA" ? "GA" : l }}</button>
            </div>
            <p class="prf-chips" role="status"><Badge v-if="cnt.unread" variant="outline" class="ds-status" data-status="wait">{{ cnt.unread }} belum dibaca</Badge></p>
        </div>

        <AppTabs v-model="tab" :tabs="tabs" label="Status laporan">
            <template #default>
                <div class="flex flex-col gap-4 pt-1">
                    <div class="ds-flt" role="search" aria-label="Filter laporan">
                        <div class="ds-flt-row">
                            <div class="ds-flt-field"><Label for="tw-from">Dari tanggal</Label><AppDateInput id="tw-from" v-model="from" /></div>
                            <div class="ds-flt-field"><Label for="tw-to">Sampai tanggal</Label><AppDateInput id="tw-to" v-model="to" /></div>
                            <div v-if="tab === 'processed'" class="ds-flt-field"><Label for="tw-st">Status</Label><AppSelect id="tw-st" v-model="fstat" :options="statOpts" empty-label="Semua Status" /></div>
                            <div class="ds-flt-field ds-flt-q"><Label for="tw-aq">Cari pelapor, fasilitas, atau area</Label><div class="ds-flt-search"><Search aria-hidden="true" /><Input id="tw-aq" v-model="q" type="search" placeholder="Cari nama pelapor, fasilitas, area..." /></div></div>
                            <Button type="button" variant="outline" class="ds-flt-reset" :disabled="!anyFilter" @click="resetFilter"><RotateCcw aria-hidden="true" />Reset Filter</Button>
                        </div>
                        <p class="ds-flt-sum" role="status">{{ rows.length }} laporan cocok (data contoh)</p>
                    </div>

                    <div class="ds-card overflow-hidden">
                        <div v-if="tab === 'pending' && picked.length" class="mp-bulk" role="status">
                            <p>{{ picked.length }} laporan dipilih</p>
                            <div><Button type="button" variant="ghost" size="sm" @click="picked = []">Batal</Button><Button type="button" size="sm" @click="askUnlock(lockable.filter((r) => picked.includes(r.id)))">Buka Kunci Massal</Button></div>
                        </div>
                        <div v-if="!rows.length" class="tk-empty"><p class="tk-empty-t">{{ anyFilter ? "Tidak ada laporan yang cocok" : tab === "pending" ? "Tidak ada laporan yang menunggu" : "Belum ada laporan" }}</p><p>{{ anyFilter ? "Ubah tanggal atau kata kunci." : "Laporan baru dari pelapor akan muncul di sini." }}</p></div>
                        <template v-else>
                            <div class="tk-tbl">
                                <Table class="min-w-[880px]">
                                    <TableCaption class="sr-only">Daftar laporan {{ DEST[dept] }} pada tab {{ tab === "pending" ? "Menunggu Tindakan" : "Sudah Diproses" }}. Data contoh.</TableCaption>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead v-if="tab === 'pending'" scope="col" class="mp-chk"><label class="mp-chkl"><input type="checkbox" :checked="allPicked" :disabled="!lockable.length" aria-label="Pilih semua laporan kadaluarsa" @change="toggleAll" /></label></TableHead>
                                            <TableHead scope="col">Fasilitas & Pelapor</TableHead><TableHead scope="col">Lokasi & Kategori</TableHead>
                                            <template v-if="tab === 'pending'"><TableHead scope="col">Kerusakan</TableHead><TableHead scope="col">Tanggal</TableHead></template>
                                            <template v-else><TableHead scope="col">Tindakan & Delegasi</TableHead><TableHead scope="col">Status & Plan</TableHead><TableHead scope="col">Status</TableHead></template>
                                            <TableHead scope="col" class="text-right">Aksi</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        <TableRow v-for="r in visible" :key="r.id">
                                            <TableCell v-if="tab === 'pending'" class="mp-chk"><label v-if="isExpired(r)" class="mp-chkl"><input type="checkbox" :checked="picked.includes(r.id)" :aria-label="'Pilih ' + r.fasilitas" @change="togglePick(r)" /></label></TableCell>
                                            <TableCell><p class="font-semibold">{{ r.fasilitas }} <Badge v-if="isExpired(r)" variant="outline" class="ds-status" data-status="bad">Kadaluarsa</Badge></p><p class="tk-sub">{{ r.reporter }}, {{ r.division }}</p></TableCell>
                                            <TableCell>{{ r.plant }} - {{ r.area }}<p class="tk-sub">{{ r.kategori }}</p></TableCell>
                                            <template v-if="tab === 'pending'">
                                                <TableCell>{{ r.jenis }}<p v-if="!r.read" class="tk-sub">Belum dibaca</p></TableCell>
                                                <TableCell class="whitespace-nowrap">{{ dayOf(r.at) }}</TableCell>
                                            </template>
                                            <template v-else>
                                                <TableCell>{{ tind(r.tindakan) }}<p v-if="r.delegasi || r.vendor" class="tk-sub">{{ r.delegasi || r.vendor }}</p></TableCell>
                                                <TableCell class="tabular-nums">{{ planCount(r).done }} dari {{ planCount(r).total }} selesai<p v-if="r.plans.some((p) => p.status === 'awaiting')" class="tk-sub">Menunggu konfirmasi pelapor</p></TableCell>
                                                <TableCell><Badge variant="outline" class="ds-status" :data-status="statTone(r)">{{ statLabel(r) }}</Badge></TableCell>
                                            </template>
                                            <TableCell class="text-right">
                                                <div class="kp-act">
                                                    <Button type="button" size="sm" variant="outline" :aria-label="'Lihat detail ' + r.fasilitas" @click="detail = r"><Eye aria-hidden="true" />Detail</Button>
                                                    <Button v-if="tab === 'pending' && !isExpired(r)" type="button" size="sm" variant="default" :aria-label="'Proses ' + r.fasilitas" @click="openProcess(r)">Proses</Button>
                                                    <Badge v-else-if="tab === 'pending'" variant="outline" class="ds-status" data-status="bad">Expired</Badge>
                                                    <Button v-if="tab === 'pending' && !r.read" type="button" size="sm" variant="ghost" :aria-label="'Tandai ' + r.fasilitas + ' sudah dibaca'" @click="bacaCepat(r)">Tandai dibaca</Button>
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

        <TwrDetailDialog :report="detail" admin @close="detail = null" @complete="askDone" @read="tandaiDibaca(detail)" @process="openProcess(detail)" @unlock="askUnlock([detail])" />

        <!-- ===== buka kunci ===== -->
        <DialogRoot :open="!!unlockAsk" @update:open="(v) => !v && (unlockAsk = null)">
            <DialogPortal>
                <DialogOverlay class="ds-dlg-overlay prf-ov2" />
                <DialogContent v-if="unlockAsk" class="ds-dlg ds-dlg--vA prf-dlg2" aria-describedby="tw-ud">
                    <div class="ds-dlg-head"><div><DialogTitle class="ds-dlg-title">Buka kunci {{ unlockAsk.length }} laporan terpilih?</DialogTitle><DialogDescription id="tw-ud" class="ds-dlg-desc">Laporan yang kadaluarsa dibuka agar admin bisa memprosesnya lagi.</DialogDescription></div></div>
                    <DialogClose as-child><button type="button" class="ds-dlg-x" aria-label="Tutup"><X aria-hidden="true" /></button></DialogClose>
                    <div class="ds-dlg-foot"><Button type="button" variant="outline" @click="unlockAsk = null">Batal</Button><Button type="button" variant="default" @click="doUnlock">Ya, buka kunci</Button></div>
                </DialogContent>
            </DialogPortal>
        </DialogRoot>

        <!-- ===== proses laporan ===== -->
        <DialogRoot :open="!!proc" @update:open="(v) => !v && (proc = null)">
            <DialogPortal>
                <DialogOverlay class="ds-dlg-overlay" />
                <DialogContent v-if="proc" class="ds-dlg ds-dlg--vA prf-dlg" aria-describedby="tw-pd">
                    <header class="prf-dh">
                        <div class="min-w-0"><DialogTitle class="prf-dh-n">Proses laporan</DialogTitle><DialogDescription id="tw-pd" class="prf-meta">{{ proc.fasilitas }} / {{ proc.id }} / {{ proc.reporter }}</DialogDescription></div>
                        <DialogClose as-child><button type="button" class="ds-icon-btn" aria-label="Tutup"><X aria-hidden="true" /></button></DialogClose>
                    </header>
                    <form id="tw-pform" class="prf-body" novalidate @submit.prevent="submitProcess">
                        <div v-if="perr.length" class="tk-note" data-tone="wait" role="alert">
                            <p class="tk-note-t">{{ perr.length }} isian perlu diperbaiki</p>
                            <ul class="mt-1 list-disc pl-5"><li v-for="e in perr" :key="e.key"><button type="button" class="font-semibold underline underline-offset-2" @click="fokus(e.id)">{{ e.msg }}</button></li></ul>
                        </div>
                        <fieldset class="tk-fs">
                            <legend class="tk-lg">Tindakan <span class="tk-req" aria-hidden="true">*</span><span class="sr-only">(wajib diisi)</span></legend>
                            <div class="tk-opts tk-opts--3">
                                <label v-for="(t, i) in TINDAKAN" :key="t.value" class="tk-opt" :data-checked="pf.tindakan === t.value">
                                    <input :id="'tw-t-' + i" v-model="pf.tindakan" type="radio" name="tindakan" :value="t.value" class="sr-only" />
                                    <span><span class="tk-opt-t">{{ t.label }}</span><span class="tk-opt-h">{{ t.hint }}</span></span>
                                </label>
                            </div>
                        </fieldset>
                        <div v-if="pf.tindakan === 'delegasi'" class="tk-fld"><Label for="tw-delegasi">Petugas yang ditugaskan <span class="tk-req" aria-hidden="true">*</span><span class="sr-only">(wajib diisi)</span></Label><AppSelect id="tw-delegasi" v-model="pf.delegasi" :options="PETUGAS.map((v) => ({ value: v, label: v }))" empty-label="Pilih petugas" :invalid="!!pbad('delegasi')" /></div>
                        <div v-if="pf.tindakan === 'vendor'" class="tk-fld"><Label for="tw-vendor">Nama vendor <span class="tk-req" aria-hidden="true">*</span><span class="sr-only">(wajib diisi)</span></Label><Input id="tw-vendor" v-model="pf.vendor" placeholder="Ketik nama vendor" :aria-invalid="pbad('vendor') ? 'true' : undefined" /></div>

                        <section aria-labelledby="tw-rk">
                            <h3 id="tw-rk" class="prf-h">Rencana kerja</h3>
                            <ol class="tw-rows">
                                <li v-for="(p, i) in pf.plans" :key="i" class="tw-row">
                                    <span class="prf-st-n" aria-hidden="true">{{ i + 1 }}</span>
                                    <div class="tw-row-f">
                                        <div class="tk-fld"><Label :for="'tw-pj-' + i">Jenis pekerjaan</Label><AppSelect :id="'tw-pj-' + i" v-model="p.jenis" :options="JENIS_PEKERJAAN.map((v) => ({ value: v, label: v }))" empty-label="Pilih jenis" :invalid="!!pbad('pj' + i)" /></div>
                                        <div class="tk-fld"><Label :for="'tw-pd-' + i">Deadline</Label><AppDateInput :id="'tw-pd-' + i" v-model="p.deadline" :aria-invalid="pbad('pd' + i) ? 'true' : undefined" /></div>
                                        <div class="tk-fld tw-wide"><Label :for="'tw-pc-' + i">Catatan atau detail</Label><Input :id="'tw-pc-' + i" v-model="p.catatan" placeholder="Contoh: menunggu pengiriman material" /></div>
                                        <label class="tw-chk tw-wide"><input v-model="p.closeByUser" type="checkbox" />Close by user (hanya pelapor yang dapat menutup rencana ini)</label>
                                    </div>
                                    <Button type="button" size="icon" variant="ghost" :disabled="pf.plans.length <= 1" :aria-label="'Hapus rencana ' + (i + 1)" @click="pf.plans.splice(i, 1)"><Trash2 aria-hidden="true" /></Button>
                                </li>
                            </ol>
                            <Button id="tw-add" type="button" variant="outline" @click="pf.plans.push(newPlan())"><Plus aria-hidden="true" />Tambah rencana</Button>
                            <p v-if="noClose" class="tk-note" data-tone="wait">Belum ada rencana bertanda <b>Close by user</b>. Tandai minimal satu supaya pelapor dapat memastikan perbaikan sebelum laporan selesai.</p>
                        </section>
                        <div class="tk-fld"><Label for="tw-pcat">Catatan untuk pelapor (boleh dikosongkan)</Label><Textarea id="tw-pcat" v-model="pf.catatan" rows="2" placeholder="Berikan keterangan tambahan atau alasan" /></div>
                    </form>
                    <footer class="prf-df">
                        <Button type="button" variant="outline" @click="proc = null">Batal</Button>
                        <div class="prf-df-r"><Button type="submit" form="tw-pform" variant="default">Simpan dan proses</Button></div>
                    </footer>
                </DialogContent>
            </DialogPortal>
        </DialogRoot>

        <!-- ===== selesaikan rencana ===== -->
        <DialogRoot :open="!!done" @update:open="(v) => !v && (done = null)">
            <DialogPortal>
                <DialogOverlay class="ds-dlg-overlay prf-ov2" />
                <DialogContent v-if="done" class="ds-dlg ds-dlg--vA prf-dlg2" aria-describedby="tw-dd">
                    <div class="ds-dlg-head"><div><DialogTitle class="ds-dlg-title">Selesaikan rencana: {{ done.jenis }}</DialogTitle><DialogDescription id="tw-dd" class="ds-dlg-desc">{{ done.closeByUser ? "Rencana ini bertanda Close by user, jadi setelah ini menunggu konfirmasi pelapor." : "Rencana akan ditandai selesai dan rencana berikutnya mulai dikerjakan." }}</DialogDescription></div></div>
                    <DialogClose as-child><button type="button" class="ds-dlg-x" aria-label="Tutup"><X aria-hidden="true" /></button></DialogClose>
                    <div class="ds-dlg-field">
                        <Label for="tw-dn">Detail yang dikerjakan <span class="tk-req" aria-hidden="true">*</span><span class="sr-only">(wajib diisi)</span></Label>
                        <Textarea id="tw-dn" v-model="doneNote" rows="3" placeholder="Jelaskan perbaikan atau penggantian yang telah dilakukan" :aria-invalid="doneErr ? 'true' : undefined" :aria-describedby="doneErr ? 'tw-de' : undefined" />
                        <p v-if="doneErr" id="tw-de" class="ds-dlg-err">{{ doneErr }}</p>
                    </div>
                    <div class="ds-dlg-foot"><Button type="button" variant="outline" @click="done = null">Batal</Button><Button type="button" variant="default" @click="submitDone">Selesaikan</Button></div>
                </DialogContent>
            </DialogPortal>
        </DialogRoot>
    </div>
</template>
