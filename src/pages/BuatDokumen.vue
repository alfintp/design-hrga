<script setup>
import { computed, nextTick, ref, watch } from "vue";
import { ArrowRight, BriefcaseBusiness, CalendarDays, CircleAlert, ClipboardCheck, Clock3, DoorOpen, ExternalLink, FileSearch, FileText, HardHat, LogOut, Plane, Plus, Users, X } from "lucide-vue-next";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import AppDateInput from "@/components/app/AppDateInput.vue";
import AppPagination from "@/components/app/AppPagination.vue";
import AppSelect from "@/components/app/AppSelect.vue";
import AppTabs from "@/components/app/AppTabs.vue";
import PageHeader from "@/components/app/PageHeader.vue";
import { useToast } from "@/components/app/useToast.js";
import { sel } from "@/design/theme.js";
import { DOC_STATUS, DOC_TYPES, RIWAYAT_AWAL, typeLabel } from "./dokumen.js";

/*
 * Buat Dokumen, mengikuti alur halaman asli (Pages/EmploymentDocuments): daftar jenis dokumen berupa kartu pilihan, riwayat
 * pengajuan dengan tab Menunggu, Diproses, Semua, lalu form khusus jenis yang dipilih. Tiga jenis (Pengunduran Diri, Kecelakaan
 * Kerja, Penilaian Kinerja) di aplikasi asli membuka modul sendiri, di lab hanya diberi keterangan. Semua data adalah data contoh.
 */
const toast = useToast();
const ICON = { Plane, FileText, Clock3, CalendarDays, BriefcaseBusiness, Users, DoorOpen, LogOut, HardHat, ClipboardCheck };

/* ===== riwayat ===== */
const rows = ref(RIWAYAT_AWAL.map((r) => ({ ...r })));
const tab = ref("wait");
const page = ref(1);
const pageSize = ref(10);
const final = (r) => DOC_STATUS[r.st].final;
const tabs = computed(() => [
    { value: "wait", label: "Menunggu", count: rows.value.filter((r) => !final(r)).length },
    { value: "done", label: "Diproses", count: rows.value.filter(final).length },
    { value: "all", label: "Semua", count: rows.value.length },
]);
const filtered = computed(() => rows.value.filter((r) => (tab.value === "all" ? true : tab.value === "wait" ? !final(r) : final(r))));
const visible = computed(() => filtered.value.slice((page.value - 1) * pageSize.value, page.value * pageSize.value));
watch([tab, pageSize], () => (page.value = 1));
const fmtTgl = (d) => d.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });

function batalkan(r) {
    const idx = rows.value.findIndex((x) => x.id === r.id);
    rows.value = rows.value.filter((x) => x.id !== r.id);
    toast.push({
        kind: "info",
        title: r.id + " dibatalkan",
        description: typeLabel(r.type),
        action: { label: "Urungkan", onClick: () => { const a = [...rows.value]; a.splice(Math.min(idx, a.length), 0, r); rows.value = a; } },
    });
}

/* ===== pilih jenis, lalu form ===== */
const cur = ref(null);
const vals = ref({});
const errors = ref([]);
const summary = ref(null);
const sending = ref(false);

async function toTitle() {
    await nextTick();
    document.getElementById("judul-halaman")?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
}
function pilih(t) {
    if (t.modul) {
        toast.push({ kind: "info", title: "Membuka modul " + t.modul, description: "Di aplikasi asli ini membuka halaman tersendiri. Halamannya belum dibuat di lab desain." });
        return;
    }
    cur.value = t;
    vals.value = {};
    errors.value = [];
    toTitle();
}
function kembali() {
    cur.value = null;
    errors.value = [];
    toTitle();
}

const bad = (k) => errors.value.find((e) => e.key === k);
function validate() {
    const out = [];
    for (const f of cur.value.fields) {
        const v = String(vals.value[f.k] ?? "").trim();
        if (f.req && !v) out.push({ id: "f-" + f.k, key: f.k, msg: f.label + (f.type === "select" ? " belum dipilih." : " belum diisi.") });
    }
    for (const f of cur.value.fields) {
        const a = f.after && vals.value[f.after];
        const v = vals.value[f.k];
        if (a && v && v < a && !bad(f.k) && !out.some((e) => e.key === f.k)) out.push({ id: "f-" + f.k, key: f.k, msg: f.label + " tidak boleh sebelum tanggal sebelumnya." });
    }
    errors.value = out;
    return out.length === 0;
}
async function kirim() {
    if (!validate()) {
        await nextTick();
        summary.value?.$el?.focus?.();
        return;
    }
    sending.value = true;
    setTimeout(() => {
        sending.value = false;
        const no = "EMP-2026-" + String(rows.value.length + 1).padStart(4, "0");
        rows.value = [{ id: no, type: cur.value.id, tgl: new Date(), st: "leader" }, ...rows.value];
        tab.value = "wait";
        toast.push({ kind: "ok", title: "Dokumen " + no + " terkirim", description: "Data contoh: tidak ada yang dikirim ke server. Status Menunggu Leader." });
        kembali();
    }, 600);
}
const fokus = (id) => document.getElementById(id)?.focus();
const heading = computed(() => errors.value.length + " isian perlu diperbaiki");
const optionsOf = (f) => f.options.map((o) => ({ value: o, label: o }));
</script>

<template>
    <div class="flex flex-col" :style="{ gap: 'calc(var(--gap) + 4px)' }">
        <!-- ===== langkah 1: pilih jenis dan riwayat ===== -->
        <template v-if="!cur">
            <PageHeader crumb="Human Resource / Buat Dokumen" title="Buat Dokumen" description="Pilih jenis dokumen yang ingin diajukan. Riwayat pengajuan Anda ada di bawah. Semua data di halaman ini adalah data contoh." />

            <section aria-labelledby="dk-baru" class="flex flex-col gap-3">
                <h2 id="dk-baru" class="dk-h"><Plus class="dk-h-ic" aria-hidden="true" />Buat pengajuan baru</h2>
                <ul class="dk-grid">
                    <li v-for="t in DOC_TYPES" :key="t.id">
                        <button type="button" class="dk-type ds-card" @click="pilih(t)">
                            <span class="dk-tile" aria-hidden="true"><component :is="ICON[t.icon]" /></span>
                            <span class="dk-t">{{ t.short }}</span>
                            <span class="dk-d">{{ t.desc }}</span>
                            <span class="dk-go">{{ t.modul ? "Buka modul" : "Buat" }}<component :is="t.modul ? ExternalLink : ArrowRight" aria-hidden="true" /></span>
                        </button>
                    </li>
                </ul>
            </section>

            <Card class="ds-card">
                <CardHeader class="pb-0">
                    <CardTitle class="dk-h"><FileSearch class="dk-h-ic" aria-hidden="true" />Riwayat pengajuan</CardTitle>
                </CardHeader>
                <CardContent>
                    <AppTabs v-model="tab" :tabs="tabs" label="Status pengajuan">
                        <template #default>
                            <div v-if="!filtered.length" class="dk-empty">
                                <FileSearch aria-hidden="true" />
                                <p class="dk-empty-t">Belum ada dokumen</p>
                                <p>{{ tab === "wait" ? "Tidak ada pengajuan yang sedang menunggu. Pilih salah satu jenis dokumen di atas untuk mulai." : "Pengajuan yang sudah diputuskan akan tercatat di sini." }}</p>
                            </div>
                            <div v-else class="dk-tbl">
                                <Table class="min-w-[700px]">
                                    <TableCaption class="sr-only">Riwayat pengajuan dokumen. Data contoh, bukan data asli.</TableCaption>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead scope="col">No. Dokumen</TableHead>
                                            <TableHead scope="col">Jenis dokumen</TableHead>
                                            <TableHead scope="col">Tanggal</TableHead>
                                            <TableHead scope="col">Status</TableHead>
                                            <TableHead scope="col" class="text-right">Aksi</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        <TableRow v-for="r in visible" :key="r.id">
                                            <TableCell class="font-semibold tabular-nums">{{ r.id }}</TableCell>
                                            <TableCell>{{ typeLabel(r.type) }}</TableCell>
                                            <TableCell class="tabular-nums">{{ fmtTgl(r.tgl) }}</TableCell>
                                            <TableCell><Badge variant="outline" class="ds-status" :data-status="DOC_STATUS[r.st].tone">{{ DOC_STATUS[r.st].label }}</Badge></TableCell>
                                            <TableCell class="text-right">
                                                <Button v-if="r.st === 'leader'" size="sm" variant="destructive" :aria-label="'Batalkan ' + r.id" @click="batalkan(r)"><X aria-hidden="true" />Batalkan</Button>
                                                <span v-else class="text-sm text-muted-foreground">Tidak ada aksi</span>
                                            </TableCell>
                                        </TableRow>
                                    </TableBody>
                                </Table>
                            </div>
                            <AppPagination v-if="filtered.length" v-model="page" v-model:page-size="pageSize" :total="filtered.length" :variant="sel.pgn" class="dk-pg" />
                        </template>
                    </AppTabs>
                </CardContent>
            </Card>
        </template>

        <!-- ===== langkah 2: form jenis yang dipilih ===== -->
        <template v-else>
            <div class="flex flex-col gap-1">
                <button type="button" class="ds-ph-back" @click="kembali"><ArrowRight style="transform: rotate(180deg)" aria-hidden="true" />Kembali ke pilihan dokumen</button>
                <PageHeader :title="cur.label" description="Kolom bertanda bintang wajib diisi. Data diri diambil dari akun Anda." />
            </div>

            <form novalidate class="flex max-w-3xl flex-col gap-4" @submit.prevent="kirim">
                <Alert v-if="errors.length" ref="summary" variant="destructive" class="ds-alert" data-status="bad" tabindex="-1">
                    <CircleAlert class="h-4 w-4" aria-hidden="true" />
                    <AlertTitle>{{ heading }}</AlertTitle>
                    <AlertDescription>
                        <ul class="mt-1 list-disc pl-5">
                            <li v-for="e in errors" :key="e.key"><button type="button" class="font-semibold underline underline-offset-2" @click="fokus(e.id)">{{ e.msg }}</button></li>
                        </ul>
                    </AlertDescription>
                </Alert>

                <Card class="ds-card">
                    <CardHeader><CardTitle>Data pemohon</CardTitle></CardHeader>
                    <CardContent class="grid gap-4 sm:grid-cols-3">
                        <div class="flex flex-col gap-1.5"><Label for="p-nama">Nama</Label><Input id="p-nama" model-value="Pemohon contoh A" readonly /></div>
                        <div class="flex flex-col gap-1.5"><Label for="p-div">Divisi</Label><Input id="p-div" model-value="HRGA" readonly /></div>
                        <div class="flex flex-col gap-1.5"><Label for="p-jab">Jabatan</Label><Input id="p-jab" model-value="Staff contoh" readonly /></div>
                    </CardContent>
                </Card>

                <Card class="ds-card">
                    <CardHeader><CardTitle>Detail pengajuan</CardTitle></CardHeader>
                    <CardContent class="grid gap-4 sm:grid-cols-2">
                        <div v-for="f in cur.fields" :key="f.k" class="flex flex-col gap-1.5" :class="{ 'sm:col-span-2': f.type === 'textarea' }">
                            <Label :for="'f-' + f.k">{{ f.label }}<template v-if="f.req"> <span style="color: hsl(var(--bad-ink))" aria-hidden="true">*</span><span class="sr-only">(wajib diisi)</span></template></Label>
                            <AppSelect v-if="f.type === 'select'" :id="'f-' + f.k" v-model="vals[f.k]" :options="optionsOf(f)" empty-label="Pilih" :allow-all="false" :invalid="!!bad(f.k)" :describedby="bad(f.k) ? 'f-' + f.k + '-err' : undefined" />
                            <AppDateInput v-else-if="f.type === 'date'" :id="'f-' + f.k" v-model="vals[f.k]" :required="f.req" :aria-invalid="bad(f.k) ? 'true' : undefined" :aria-describedby="bad(f.k) ? 'f-' + f.k + '-err' : undefined" />
                            <Textarea v-else-if="f.type === 'textarea'" :id="'f-' + f.k" v-model="vals[f.k]" :required="f.req" :aria-invalid="bad(f.k) ? 'true' : undefined" :aria-describedby="bad(f.k) ? 'f-' + f.k + '-err' : undefined" />
                            <Input v-else :id="'f-' + f.k" v-model="vals[f.k]" :type="f.type" :placeholder="f.ph" :required="f.req" :min="f.type === 'number' ? 1 : undefined" :aria-invalid="bad(f.k) ? 'true' : undefined" :aria-describedby="bad(f.k) ? 'f-' + f.k + '-err' : undefined" />
                            <p v-if="bad(f.k)" :id="'f-' + f.k + '-err'" class="text-sm font-semibold" style="color: hsl(var(--bad-ink))">{{ bad(f.k).msg }}</p>
                        </div>
                    </CardContent>
                    <CardFooter class="flex flex-wrap justify-end gap-3">
                        <Button type="button" variant="ghost" @click="kembali">Batal</Button>
                        <Button type="submit" variant="default" :disabled="sending">{{ sending ? "Mengirim..." : "Kirim dokumen" }}</Button>
                    </CardFooter>
                </Card>
            </form>
        </template>
    </div>
</template>
