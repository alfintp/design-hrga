<script setup>
import { computed, nextTick, reactive, ref, watch } from "vue";
import { CircleAlert, Eye, Search } from "lucide-vue-next";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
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
import { AREA, DEST, JENIS_KERUSAKAN, KATEGORI, PELAPOR, PLANT, STATUS, konfirmasiPelapor, planCount, statusOf, tambah, twrStore, ymd } from "./twr.js";

/*
 * Technical Work Request (Pages/FacilityDamageReport/Index.vue di aplikasi asli): pelapor mengisi laporan kerusakan fasilitas yang
 * ditujukan ke HRGA atau PROTECH (menu PROTECH membuka form dengan tujuan PROTECH), lalu memantau laporan, rencana kerja, dan
 * menutup rencana "Close by user". Tab Buat laporan dan Daftar laporan. Data contoh di memori halaman.
 */
const toast = useToast();
const defaultDest = computed(() => (routerState.path.split("/")[2] === "ptwr" ? "PROTECH" : "GA"));
const tab = ref("buat");
const opt = (a) => a.map((v) => ({ value: v, label: v }));
const destOpts = Object.entries(DEST).map(([value, label]) => ({ value, label }));
const statusOpts = Object.entries(STATUS).map(([value, v]) => ({ value, label: v.label }));

const f = reactive({ fasilitas: "", tanggal: ymd(new Date()), dest: defaultDest.value, kategori: "", plant: "", area: "", jenis: "", keterangan: "", catatan: "" });
const errors = ref([]);
const summary = ref(null);
const sending = ref(false);
const bad = (k) => errors.value.find((e) => e.key === k);
const FIELDS = [
    ["fasilitas", "Nama fasilitas belum diisi."], ["dest", "Tujuan laporan belum dipilih."], ["kategori", "Kategori kerusakan belum dipilih."], ["plant", "Lokasi atau plant belum dipilih."],
    ["area", "Area belum dipilih."], ["jenis", "Jenis kerusakan belum dipilih."], ["keterangan", "Keterangan kerusakan belum diisi."],
];
async function kirim() {
    errors.value = FIELDS.filter(([k]) => !String(f[k]).trim()).map(([k, msg]) => ({ key: k, id: "tw-" + k, msg }));
    if (errors.value.length) {
        await nextTick();
        summary.value?.$el?.focus?.();
        return;
    }
    sending.value = true;
    setTimeout(() => {
        const r = tambah(f, f.dest);
        sending.value = false;
        Object.assign(f, { fasilitas: "", tanggal: ymd(new Date()), kategori: "", plant: "", area: "", jenis: "", keterangan: "", catatan: "" });
        toast.push({ kind: "ok", title: "Laporan " + r.id + " terkirim", description: "Tujuan " + DEST[r.dest] + ". Data contoh, tidak dikirim ke server." });
        tab.value = "daftar";
    }, 500);
}
const fokus = (id) => document.getElementById(id)?.focus();

/* ===== daftar ===== */
const q = ref("");
const fd = ref("");
const fs = ref("");
const page = ref(1);
const pageSize = ref(10);
const detail = ref(null);
const rows = computed(() => twrStore.list.filter((r) => (!fd.value || r.dest === fd.value) && (!fs.value || statusOf(r) === fs.value) && (!q.value.trim() || (r.fasilitas + " " + r.id).toLowerCase().includes(q.value.trim().toLowerCase()))));
const visible = computed(() => rows.value.slice((page.value - 1) * pageSize.value, page.value * pageSize.value));
watch([q, fd, fs, pageSize], () => (page.value = 1));
const tabs = computed(() => [{ value: "buat", label: "Buat laporan" }, { value: "daftar", label: "Daftar laporan", count: twrStore.list.length }]);
function konfirmasi(p) {
    konfirmasiPelapor(detail.value, p);
    toast.push({ kind: "ok", title: "Rencana ditutup", description: p.jenis + " dikonfirmasi selesai. Data contoh." });
}
</script>

<template>
    <div class="flex flex-col" :style="{ gap: 'calc(var(--gap) + 4px)' }">
        <PageHeader :crumb="(defaultDest === 'PROTECH' ? 'PROTECH' : 'General Affairs') + ' / Technical Work Request'" title="Technical Work Request" description="Laporkan kerusakan fasilitas dan pantau penanganannya. Semua data di halaman ini adalah data contoh." />

        <AppTabs v-model="tab" :tabs="tabs" label="Laporan kerusakan">
            <template #default="{ value }">
                <!-- form -->
                <form v-if="value === 'buat'" novalidate class="flex max-w-4xl flex-col gap-4 pt-1" @submit.prevent="kirim">
                    <Alert v-if="errors.length" ref="summary" variant="destructive" class="ds-alert" data-status="bad" tabindex="-1">
                        <CircleAlert class="h-4 w-4" aria-hidden="true" />
                        <AlertTitle>{{ errors.length }} isian perlu diperbaiki</AlertTitle>
                        <AlertDescription><ul class="mt-1 list-disc pl-5"><li v-for="e in errors" :key="e.key"><button type="button" class="font-semibold underline underline-offset-2" @click="fokus(e.id)">{{ e.msg }}</button></li></ul></AlertDescription>
                    </Alert>
                    <Card class="ds-card">
                        <CardContent class="tw-form">
                            <div class="tk-fld tw-wide"><Label for="tw-fasilitas">Nama fasilitas <span class="tk-req" aria-hidden="true">*</span><span class="sr-only">(wajib diisi)</span></Label><Input id="tw-fasilitas" v-model="f.fasilitas" placeholder="Contoh: AC Ruang Meeting Lt.2" :aria-invalid="bad('fasilitas') ? 'true' : undefined" /><p v-if="bad('fasilitas')" class="tk-err">{{ bad("fasilitas").msg }}</p></div>
                            <div class="tk-fld"><Label for="tw-tanggal">Tanggal</Label><AppDateInput id="tw-tanggal" v-model="f.tanggal" /></div>
                            <div class="tk-fld"><Label for="tw-dest">Tujuan laporan <span class="tk-req" aria-hidden="true">*</span><span class="sr-only">(wajib diisi)</span></Label><AppSelect id="tw-dest" v-model="f.dest" :options="destOpts" empty-label="Pilih tujuan" :allow-all="false" :invalid="!!bad('dest')" /></div>
                            <div class="tk-fld"><Label for="tw-kategori">Kategori kerusakan <span class="tk-req" aria-hidden="true">*</span><span class="sr-only">(wajib diisi)</span></Label><AppSelect id="tw-kategori" v-model="f.kategori" :options="opt(KATEGORI)" empty-label="Pilih kategori" :invalid="!!bad('kategori')" /><p v-if="bad('kategori')" class="tk-err">{{ bad("kategori").msg }}</p></div>
                            <div class="tk-fld"><Label for="tw-plant">Lokasi / plant <span class="tk-req" aria-hidden="true">*</span><span class="sr-only">(wajib diisi)</span></Label><AppSelect id="tw-plant" v-model="f.plant" :options="opt(PLANT)" empty-label="Pilih lokasi" :invalid="!!bad('plant')" /><p v-if="bad('plant')" class="tk-err">{{ bad("plant").msg }}</p></div>
                            <div class="tk-fld"><Label for="tw-area">Area <span class="tk-req" aria-hidden="true">*</span><span class="sr-only">(wajib diisi)</span></Label><AppSelect id="tw-area" v-model="f.area" :options="opt(AREA)" empty-label="Pilih area" :invalid="!!bad('area')" /><p v-if="bad('area')" class="tk-err">{{ bad("area").msg }}</p></div>
                            <div class="tk-fld"><Label for="tw-jenis">Jenis kerusakan <span class="tk-req" aria-hidden="true">*</span><span class="sr-only">(wajib diisi)</span></Label><AppSelect id="tw-jenis" v-model="f.jenis" :options="opt(JENIS_KERUSAKAN)" empty-label="Pilih jenis" :invalid="!!bad('jenis')" /><p v-if="bad('jenis')" class="tk-err">{{ bad("jenis").msg }}</p></div>
                            <div class="tk-fld tw-wide"><Label for="tw-keterangan">Keterangan kerusakan <span class="tk-req" aria-hidden="true">*</span><span class="sr-only">(wajib diisi)</span></Label><Textarea id="tw-keterangan" v-model="f.keterangan" rows="4" placeholder="Jelaskan detail kerusakan" :aria-invalid="bad('keterangan') ? 'true' : undefined" /><p v-if="bad('keterangan')" class="tk-err">{{ bad("keterangan").msg }}</p></div>
                            <div class="tk-fld tw-wide"><Label for="tw-catatan">Catatan tambahan (boleh dikosongkan)</Label><Textarea id="tw-catatan" v-model="f.catatan" rows="2" /></div>
                        </CardContent>
                        <CardFooter class="flex flex-wrap justify-end gap-3">
                            <Button type="button" variant="ghost" @click="tab = 'daftar'">Lihat daftar laporan</Button>
                            <Button type="submit" variant="default" :disabled="sending">{{ sending ? "Mengirim..." : "Kirim laporan" }}</Button>
                        </CardFooter>
                    </Card>
                </form>

                <!-- daftar -->
                <div v-else class="flex flex-col gap-4 pt-1">
                    <div class="ds-flt" role="search" aria-label="Filter laporan">
                        <div class="ds-flt-row">
                            <div class="ds-flt-field ds-flt-q"><Label for="tw-q">Cari fasilitas atau nomor</Label><div class="ds-flt-search"><Search aria-hidden="true" /><Input id="tw-q" v-model="q" type="search" placeholder="Contoh: AC ruang meeting" /></div></div>
                            <div class="ds-flt-field"><Label for="tw-fd">Tujuan</Label><AppSelect id="tw-fd" v-model="fd" :options="destOpts" empty-label="Semua tujuan" /></div>
                            <div class="ds-flt-field"><Label for="tw-fs">Status</Label><AppSelect id="tw-fs" v-model="fs" :options="statusOpts" empty-label="Semua status" /></div>
                            <Button v-if="q || fd || fs" type="button" variant="outline" class="ds-flt-reset" @click="(q = ''), (fd = ''), (fs = '')">Setel ulang</Button>
                        </div>
                        <p class="ds-flt-sum" role="status">{{ rows.length }} laporan cocok (data contoh)</p>
                    </div>
                    <div class="ds-card overflow-hidden">
                        <div v-if="!rows.length" class="tk-empty"><p class="tk-empty-t">Belum ada data TWR</p><p>Ubah filter, atau buat laporan baru di tab Buat laporan.</p></div>
                        <template v-else>
                            <div class="tk-tbl">
                                <Table class="min-w-[820px]">
                                    <TableCaption class="sr-only">Daftar laporan kerusakan. Data contoh.</TableCaption>
                                    <TableHeader><TableRow><TableHead scope="col">Fasilitas</TableHead><TableHead scope="col">Tujuan</TableHead><TableHead scope="col">Lokasi</TableHead><TableHead scope="col">Status</TableHead><TableHead scope="col">Rencana kerja</TableHead><TableHead scope="col" class="text-right">Aksi</TableHead></TableRow></TableHeader>
                                    <TableBody>
                                        <TableRow v-for="r in visible" :key="r.id">
                                            <TableCell><p class="font-semibold">{{ r.fasilitas }} <Badge v-if="r.reporter === PELAPOR" variant="outline" class="ds-status" data-status="info">Saya</Badge></p><p class="tk-sub">{{ r.id }} / {{ r.at.toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" }) }}</p></TableCell>
                                            <TableCell>{{ DEST[r.dest] }}</TableCell>
                                            <TableCell>{{ r.plant }}<p class="tk-sub">{{ r.area }}</p></TableCell>
                                            <TableCell><Badge variant="outline" class="ds-status" :data-status="STATUS[statusOf(r)].tone">{{ STATUS[statusOf(r)].label }}</Badge></TableCell>
                                            <TableCell class="tabular-nums">{{ planCount(r).total ? planCount(r).done + " dari " + planCount(r).total + " selesai" : "Belum ada" }}</TableCell>
                                            <TableCell class="text-right"><Button type="button" size="sm" variant="outline" :aria-label="'Lihat detail ' + r.fasilitas" @click="detail = r"><Eye aria-hidden="true" />Detail</Button></TableCell>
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

        <TwrDetailDialog :report="detail" @close="detail = null" @confirm="konfirmasi" />
    </div>
</template>
