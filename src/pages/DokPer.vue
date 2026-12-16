<script setup>
import { computed, ref } from "vue";
import { ArrowLeft, ChevronRight, Download, Eye, FileText, Folder, Search } from "lucide-vue-next";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import AppSelect from "@/components/app/AppSelect.vue";
import PageHeader from "@/components/app/PageHeader.vue";
import { useToast } from "@/components/app/useToast.js";
import { KAT, docRows } from "@/pages/modul/dokumen.js";
import { dayOf } from "@/pages/modul/util.js";
import { hrefFor, navigate, routerState } from "@/shims/router-state.js";

/*
 * Dokumen Perusahaan (Pages/CompanyDocuments/Index.vue dan View.vue di aplikasi asli): akses SOP dan instruksi kerja resmi.
 * Alurnya tiga langkah di satu halaman: folder kategori (nama dan jumlah dokumen), daftar dokumen satu kategori dengan filter
 * Departemen dan pencarian, lalu halaman baca dokumen dengan watermark nama pengguna dan waktu akses. Tombol Unduh hanya aktif
 * untuk kategori Formulir. Hanya dokumen berstatus Aktif yang tampil. Data contoh, berkas PDF tidak ada.
 */
const toast = useToast();
const docs = computed(() => docRows.filter((d) => d.status === "active"));
const folders = computed(() => KAT.map((name) => ({ name, count: docs.value.filter((d) => d.kat === name).length })).filter((f) => f.count));
const kat = ref(null);
const dept = ref("");
const q = ref("");
const depts = computed(() => [...new Set(docs.value.filter((d) => d.kat === kat.value).map((d) => d.div))].sort());
const list = computed(() => docs.value.filter((d) => d.kat === kat.value && (!dept.value || d.div === dept.value) && (!q.value.trim() || (d.no + " " + d.nama).toLowerCase().includes(q.value.trim().toLowerCase()))));
const openId = computed(() => routerState.path.split("/")[3]);
const doc = computed(() => (openId.value ? docRows.find((d) => d.id === openId.value) || null : null));
const pick = (name) => { kat.value = name; dept.value = ""; q.value = ""; };
const wm = "Nama Pengguna | 15 Des 2026 14.50";
const unduh = (d) => toast.push({ kind: "info", title: "Unduhan " + d.no + " disimulasikan", description: "Tidak ada berkas yang dibuat. Data contoh." });
</script>

<template>
    <div v-if="openId" class="flex flex-col" :style="{ gap: 'calc(var(--gap) + 4px)' }">
        <template v-if="doc">
            <div class="dp-bar">
                <Button as="a" variant="outline" :href="hrefFor('/halaman/dokper')"><ArrowLeft aria-hidden="true" />Kembali</Button>
                <div class="dp-bar-t"><h1 id="judul-halaman" tabindex="-1">{{ doc.nama }}</h1><p>{{ doc.no }} - Versi {{ doc.rev }}</p></div>
            </div>
            <div class="ds-card dp-view" role="img" :aria-label="'Pratinjau dokumen ' + doc.no + '. Berkas PDF tidak ada di lab.'">
                <div class="dp-wm" aria-hidden="true"><span v-for="i in 18" :key="i">{{ wm }}</span></div>
                <div class="dp-page">
                    <FileText aria-hidden="true" />
                    <p class="dp-page-t">{{ doc.no }}</p>
                    <p>{{ doc.nama }}</p>
                    <p class="dp-page-n">Pratinjau dokumen. Di aplikasi asli bagian ini memuat berkas PDF, dan tiap halamannya diberi watermark nama pengguna dan waktu akses. Berkas tidak ada di lab desain.</p>
                </div>
            </div>
            <div><Button as="a" variant="outline" :href="hrefFor('/halaman/dokper')"><ArrowLeft aria-hidden="true" />Kembali</Button></div>
        </template>
        <div v-else class="ds-card tk-empty" role="alert"><p class="tk-empty-t">Dokumen tidak ditemukan</p><p><a class="underline underline-offset-4" :href="hrefFor('/halaman/dokper')">Kembali ke Dokumen Perusahaan</a></p></div>
    </div>

    <div v-else class="flex flex-col" :style="{ gap: 'calc(var(--gap) + 4px)' }">
        <PageHeader crumb="Utama / Dokumen Perusahaan" title="Dokumen Perusahaan" description="Akses SOP dan instruksi kerja resmi perusahaan. Semua data di halaman ini adalah data contoh." />
        <p class="dp-div"><span>Divisi Anda:</span> Divisi contoh</p>

        <div v-if="kat" class="flex flex-col gap-4">
            <div><Button type="button" variant="outline" @click="kat = null"><ArrowLeft aria-hidden="true" />Kembali ke Kategori</Button></div>
            <div class="ds-card dp-head">
                <h2>{{ kat }}</h2>
                <div class="dp-dept"><Label for="dp-dept">Departemen:</Label><AppSelect id="dp-dept" v-model="dept" :options="depts.map((d) => ({ value: d, label: d }))" empty-label="Semua" /></div>
            </div>
            <div class="ds-flt" role="search" aria-label="Cari dokumen"><div class="ds-flt-row"><div class="ds-flt-field ds-flt-q"><Label for="dp-q" class="sr-only">Cari berdasarkan nomor atau nama dokumen</Label><div class="ds-flt-search"><Search aria-hidden="true" /><Input id="dp-q" v-model="q" type="search" placeholder="Cari berdasarkan nomor atau nama dokumen..." /></div></div></div></div>
            <p class="dp-count" role="status">{{ list.length }} dokumen{{ dept ? " untuk departemen " + dept : "" }}.</p>
            <div v-if="list.length" class="ds-card tk-tbl">
                <Table style="min-width: 860px">
                    <TableCaption class="sr-only">Daftar dokumen kategori {{ kat }}. Data contoh.</TableCaption>
                    <TableHeader><TableRow>
                        <TableHead scope="col">No</TableHead><TableHead scope="col">No. Dokumen</TableHead><TableHead scope="col">Nama Dokumen</TableHead><TableHead scope="col">Kepemilikan</TableHead><TableHead scope="col" class="text-center">Versi</TableHead><TableHead scope="col" class="text-center">Hal</TableHead><TableHead scope="col">Tgl Efektif</TableHead><TableHead scope="col" class="text-center">Aksi</TableHead>
                    </TableRow></TableHeader>
                    <TableBody>
                        <TableRow v-for="(d, i) in list" :key="d.id">
                            <TableCell class="tabular-nums">{{ i + 1 }}</TableCell>
                            <TableCell class="whitespace-nowrap font-semibold">{{ d.no }}</TableCell>
                            <TableCell>{{ d.nama }}</TableCell>
                            <TableCell>{{ d.div || "-" }}</TableCell>
                            <TableCell class="text-center font-semibold">{{ d.rev }}</TableCell>
                            <TableCell class="text-center tabular-nums">{{ d.hal || "-" }}</TableCell>
                            <TableCell class="whitespace-nowrap">{{ dayOf(d.at) }}</TableCell>
                            <TableCell>
                                <div class="mp-rowact">
                                    <Button as="a" size="sm" variant="outline" :href="hrefFor('/halaman/dokper/' + d.id)" :aria-label="'Lihat ' + d.nama"><Eye aria-hidden="true" />Lihat</Button>
                                    <Button v-if="kat === 'Formulir'" type="button" size="sm" variant="outline" :aria-label="'Unduh ' + d.nama" title="Unduh formulir" @click="unduh(d)"><Download aria-hidden="true" />Unduh</Button>
                                    <Button v-else type="button" size="sm" variant="outline" disabled title="Download hanya tersedia untuk Formulir" :aria-label="'Unduh ' + d.nama + ' (hanya tersedia untuk Formulir)'"><Download aria-hidden="true" />Unduh</Button>
                                </div>
                            </TableCell>
                        </TableRow>
                    </TableBody>
                </Table>
            </div>
            <div v-else class="ds-card tk-empty"><p class="tk-empty-t">Tidak ada dokumen</p><p>Tidak ada dokumen yang cocok{{ q ? ' dengan "' + q + '"' : "" }}{{ dept ? " untuk departemen " + dept : "" }}.</p></div>
        </div>

        <div v-else-if="!folders.length" class="ds-card tk-empty"><p class="tk-empty-t">Tidak ada dokumen</p><p>Belum ada dokumen yang tersedia untuk divisi Anda saat ini.</p></div>
        <ul v-else class="dp-folders" aria-label="Kategori dokumen">
            <li v-for="f in folders" :key="f.name">
                <button type="button" class="ds-card dp-folder" @click="pick(f.name)">
                    <span class="dp-folder-ic" aria-hidden="true"><Folder /></span>
                    <span class="dp-folder-t"><span class="dp-folder-n">{{ f.name }}</span><span class="dp-folder-c">{{ f.count }} dokumen</span></span>
                    <ChevronRight class="dp-folder-go" aria-hidden="true" />
                </button>
            </li>
        </ul>
    </div>
</template>
