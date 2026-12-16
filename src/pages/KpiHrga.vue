<script setup>
import { computed, reactive, ref, watch } from "vue";
import { DialogClose, DialogContent, DialogDescription, DialogOverlay, DialogPortal, DialogRoot, DialogTitle } from "reka-ui";
import { Pencil, Plus, Search, Trash2, Users, X } from "lucide-vue-next";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import AppPagination from "@/components/app/AppPagination.vue";
import AppSelect from "@/components/app/AppSelect.vue";
import AppTabs from "@/components/app/AppTabs.vue";
import PageHeader from "@/components/app/PageHeader.vue";
import StatCard from "@/components/app/StatCard.vue";
import { useToast } from "@/components/app/useToast.js";
import { sel as theme } from "@/design/theme.js";
import { hrefFor, routerState } from "@/shims/router-state.js";
import { fmt, gradeOf } from "./kpi.js";
import { PENILAI_KPI, komp, lkRows } from "./modul/hr.js";

/*
 * Laporan KPI & Master Komponen (Kpi/HrgaKpi.vue di aplikasi asli): tiga tab. Laporan KPI Divisi (ringkasan dan kartu per divisi),
 * Master Komponen KPI (daftar komponen, form tambah dan ubah ada di halaman sendiri) dan Semua Penilaian (tabel semua penilaian
 * tersubmit dengan filter). Klik kartu divisi membuka KPI Leader per divisi (Kpi/DivisionDetail.vue) di
 * #/halaman/kpimaster/<divisi>. Skor Leader, Rekan, nama penilai, dan jabatan adalah data contoh yang diturunkan, bukan dari aplikasi asli.
 */
/* Mode top: menu Laporan KPI (Kpi/TopManagement.vue), hanya ringkasan dan kartu divisi, tanpa tab. Kartu membuka #/halaman/kpilap/<divisi>. */
const props = defineProps({ top: { type: Boolean, default: false } });
const base = props.top ? "kpilap" : "kpimaster";
const crumbRoot = props.top ? "Human Resource / Laporan KPI" : "Human Resource / Laporan KPI & Master Komponen";
const toast = useToast();
const say = (title, description = "") => toast.push({ kind: "ok", title, description: description + " Data contoh, tidak tersimpan ke server." });

// tab aktif diingat, supaya kembali dari form komponen jatuh di tab Master Komponen
const TAB_KEY = "__kpiHrgaTab";
const tab = ref(window[TAB_KEY] || "reports");
watch(tab, (v) => (window[TAB_KEY] = v));

/* ===== data turunan ===== */
const JABATAN = ["Staff", "Supervisor", "Staff", "Leader"];
const PENILAI = [["Leader contoh P", "Rekan contoh Q"], ["Leader contoh R"], ["Leader contoh P", "Rekan contoh S", "Rekan contoh T"]];
const rows = computed(() => lkRows.map((k, i) => {
    const leader = k.status === "approved" ? Math.round(k.skor * 100) / 100 : null;
    const rekan = k.status === "approved" ? Math.round(k.skor * (0.94 + ((i * 7) % 9) / 100) * 100) / 100 : null;
    const total = leader === null ? null : Math.round(((leader + rekan) / 2) * 100) / 100;
    return { ...k, jabatan: JABATAN[i % JABATAN.length], penilai: PENILAI[i % PENILAI.length], leader, rekan, total };
}));
const submitted = computed(() => rows.value.filter((k) => k.status === "approved"));
const divisions = computed(() => [...new Set(rows.value.map((k) => k.divisi))].sort());
const statOf = (d) => {
    const mine = rows.value.filter((k) => k.divisi === d);
    const done = mine.filter((k) => k.total !== null);
    return { staff: new Set(mine.map((k) => k.nama)).size, kpis: mine.length, avg: done.length ? Math.round((done.reduce((s, k) => s + k.total, 0) / done.length) * 100) / 100 : null };
};
const totalStaff = computed(() => new Set(rows.value.map((k) => k.nama)).size);

/* ===== Master Komponen ===== */
const totalBobot = computed(() => komp.filter((k) => k.aktif).reduce((s, k) => s + k.bobot, 0));
const hapusKomp = ref(null);
function konfirmasiHapus() {
    const k = hapusKomp.value;
    komp.splice(komp.indexOf(k), 1);
    hapusKomp.value = null;
    say("Komponen KPI berhasil dihapus.", k.nama);
}

/* ===== Semua Penilaian ===== */
const q = ref("");
const fdiv = ref("");
const fper = ref("");
const page = ref(1);
const pageSize = ref(10);
const hidden = reactive(new Set());
const periodeOpts = computed(() => [...new Set(rows.value.map((k) => k.periode))].map((p) => ({ value: p, label: p })));
const divOpts = computed(() => divisions.value.map((d) => ({ value: d, label: d })));
const filtered = computed(() => submitted.value.filter((k) => !hidden.has(k.id) && (!q.value.trim() || k.nama.toLowerCase().includes(q.value.trim().toLowerCase())) && (!fdiv.value || k.divisi === fdiv.value) && (!fper.value || k.periode === fper.value)));
const paged = computed(() => filtered.value.slice((page.value - 1) * pageSize.value, page.value * pageSize.value));
watch([q, fdiv, fper, pageSize], () => (page.value = 1));
const sembunyikan = (k) => { hidden.add(k.id); say("Penilaian disembunyikan dari daftar", k.nama + ", " + k.periode); };

/* ===== KPI per divisi (halaman sendiri) ===== */
const divName = computed(() => decodeURIComponent(routerState.path.split("/")[3] || ""));
const dq = ref("");
const dper = ref("");
const dst = ref("");
const open = ref(null);
const divRows = computed(() => rows.value.filter((k) => k.divisi === divName.value && (!dper.value.trim() || k.periode.toLowerCase().includes(dper.value.trim().toLowerCase())) && (!dst.value || k.status === dst.value) && (!dq.value.trim() || k.nama.toLowerCase().includes(dq.value.trim().toLowerCase()))));
const divUsers = computed(() => [...new Set(divRows.value.map((k) => k.nama))].map((n) => ({ nama: n, jabatan: divRows.value.find((k) => k.nama === n).jabatan, kpis: divRows.value.filter((k) => k.nama === n) })));
const divAll = computed(() => rows.value.filter((k) => k.divisi === divName.value));
const statusOpts = [{ value: "draft", label: "Draft" }, { value: "approved", label: "Selesai" }];
const SK = (c) => Math.min(c.b, (c.b * c.h) / c.t);
</script>

<template>
    <div v-if="divName" class="flex flex-col" :style="{ gap: 'calc(var(--gap) + 4px)' }">
        <template v-if="divisions.includes(divName)">
            <PageHeader :crumb="crumbRoot" :back-href="hrefFor('/halaman/' + base)" back-label="Kembali ke Laporan KPI" :title="'KPI Leader ' + divName" :description="new Set(divAll.map((k) => k.nama)).size + ' karyawan · ' + divAll.length + ' data KPI · read-only. Semua data di halaman ini adalah data contoh.'" />
            <section class="ds-card kh-pad" aria-label="Filter">
                <div class="kh-flt">
                    <div class="tk-fld"><Label for="kd-q">Cari Karyawan</Label><div class="ds-flt-search"><Search aria-hidden="true" /><Input id="kd-q" v-model="dq" type="search" placeholder="Ketik nama karyawan..." /></div></div>
                    <div class="tk-fld"><Label for="kd-p">Periode</Label><Input id="kd-p" v-model="dper" type="text" placeholder="cth: Oktober 2026" /></div>
                    <div class="tk-fld"><Label for="kd-s">Status</Label><AppSelect id="kd-s" v-model="dst" :options="statusOpts" empty-label="Semua Status" /></div>
                </div>
            </section>
            <section v-for="u in divUsers" :key="u.nama" class="ds-card" :aria-label="u.nama">
                <div class="kh-user">
                    <span class="kh-av" aria-hidden="true">{{ u.nama.charAt(0) }}</span>
                    <div><h2 class="prf-h">{{ u.nama }}</h2><p class="tk-sub">{{ u.jabatan }}</p></div>
                    <Badge variant="outline" class="ds-status" data-status="info">{{ u.kpis.length }} KPI</Badge>
                </div>
                <div class="tk-tbl">
                    <Table style="min-width: 760px">
                        <TableCaption class="sr-only">KPI {{ u.nama }}. Data contoh, bukan data asli.</TableCaption>
                        <TableHeader><TableRow><TableHead scope="col">Periode</TableHead><TableHead scope="col" class="text-right">Leader</TableHead><TableHead scope="col" class="text-right">Rekan</TableHead><TableHead scope="col" class="text-right">Total</TableHead><TableHead scope="col">Grade</TableHead><TableHead scope="col">Status</TableHead><TableHead scope="col" class="text-right">Aksi</TableHead></TableRow></TableHeader>
                        <TableBody>
                            <template v-for="k in u.kpis" :key="k.id">
                                <TableRow>
                                    <TableCell class="whitespace-nowrap">{{ k.periode }}</TableCell>
                                    <TableCell class="text-right tabular-nums">{{ fmt(k.leader) }}</TableCell><TableCell class="text-right tabular-nums">{{ fmt(k.rekan) }}</TableCell><TableCell class="text-right tabular-nums font-semibold">{{ fmt(k.total) }}</TableCell>
                                    <TableCell><Badge v-if="k.total !== null" variant="outline" class="ds-status" :data-status="gradeOf(k.total).tone">{{ gradeOf(k.total).grade }} / {{ gradeOf(k.total).label }}</Badge><span v-else class="text-muted-foreground">-</span></TableCell>
                                    <TableCell><Badge variant="outline" class="ds-status" :data-status="k.status === 'approved' ? 'ok' : 'info'">{{ k.status === "approved" ? "Selesai" : "Draft" }}</Badge></TableCell>
                                    <TableCell class="text-right"><Button type="button" size="sm" variant="outline" :aria-expanded="open === k.id" @click="open = open === k.id ? null : k.id">{{ open === k.id ? "Tutup" : "Lihat" }}</Button></TableCell>
                                </TableRow>
                                <TableRow v-if="open === k.id" class="kh-sub">
                                    <TableCell colspan="7">
                                        <Table style="min-width: 520px">
                                            <TableHeader><TableRow><TableHead scope="col">Komponen</TableHead><TableHead scope="col" class="text-right">Bobot</TableHead><TableHead scope="col" class="text-right">Target</TableHead><TableHead scope="col" class="text-right">Hasil</TableHead><TableHead scope="col" class="text-right">Skor</TableHead></TableRow></TableHeader>
                                            <TableBody>
                                                <TableRow v-for="c in k.comps" :key="c.n"><TableCell>{{ c.n }}</TableCell><TableCell class="text-right tabular-nums">{{ c.b }}%</TableCell><TableCell class="text-right tabular-nums">{{ c.t }}</TableCell><TableCell class="text-right tabular-nums">{{ c.h }}</TableCell><TableCell class="text-right tabular-nums">{{ fmt(SK(c)) }}</TableCell></TableRow>
                                                <TableRow><TableCell colspan="4" class="font-semibold">TOTAL SKOR</TableCell><TableCell class="text-right tabular-nums font-semibold">{{ fmt(k.skor) }}</TableCell></TableRow>
                                            </TableBody>
                                        </Table>
                                    </TableCell>
                                </TableRow>
                            </template>
                        </TableBody>
                    </Table>
                </div>
            </section>
            <div v-if="!divUsers.length" class="tk-empty"><p class="tk-empty-t">Tidak ada yang cocok</p><p>Kata kunci atau filter terlalu sempit. Kosongkan filter untuk melihat semua.</p></div>
        </template>
        <div v-else class="tk-empty"><p class="tk-empty-t">Divisi tidak ditemukan</p><p>Divisi yang dicari tidak punya data KPI.</p><Button as="a" variant="outline" class="mt-3" :href="hrefFor('/halaman/' + base)">Kembali ke Laporan KPI</Button></div>
    </div>

    <div v-else-if="top" class="flex flex-col" :style="{ gap: 'calc(var(--gap) + 4px)' }">
        <PageHeader :crumb="crumbRoot" title="Laporan KPI (Top Management)" description="Pilih divisi untuk melihat KPI seluruh karyawan. Semua data di halaman ini adalah data contoh." />
        <section class="grid gap-4 sm:grid-cols-2" aria-label="Ringkasan"><StatCard label="Total Karyawan" :value="totalStaff" /><StatCard label="Total KPI" :value="rows.length" /></section>
                    <section class="ds-card kh-pad" aria-labelledby="kh-div">
                        <div class="kh-ttl"><h2 id="kh-div" class="prf-h">Data KPI Per Divisi</h2><p class="tk-sub">Klik divisi untuk melihat KPI seluruh karyawan</p></div>
                        <div v-if="!divisions.length" class="tk-empty"><p class="tk-empty-t">Belum ada data divisi</p><p>Data akan muncul di sini setelah ada penilaian.</p></div>
                        <ul v-else class="kh-divs">
                            <li v-for="d in divisions" :key="d">
                                <a class="kh-div" :href="hrefFor('/halaman/' + base + '/' + encodeURIComponent(d))">
                                    <span><b class="kh-dn">{{ d }}</b><span class="tk-sub"><b>{{ statOf(d).staff }}</b> staff · <b>{{ statOf(d).kpis }}</b> KPI</span></span>
                                    <span class="kh-avg"><span class="tk-sub">Rata-rata</span><template v-if="statOf(d).avg !== null"><b>{{ fmt(statOf(d).avg) }}</b><Badge variant="outline" class="ds-status" :data-status="gradeOf(statOf(d).avg).tone">{{ gradeOf(statOf(d).avg).label }}</Badge></template><span v-else class="text-muted-foreground">belum ada</span></span>
                                </a>
                            </li>
                        </ul>
                    </section>
    </div>

    <div v-else class="flex flex-col" :style="{ gap: 'calc(var(--gap) + 4px)' }">
        <PageHeader crumb="Human Resource / Laporan KPI & Master Komponen" title="Laporan KPI & Master Komponen" description="HRGA kelola komponen KPI dan monitoring pencapaian divisi. Semua data di halaman ini adalah data contoh." />

        <AppTabs v-model="tab" label="Laporan KPI" :tabs="[{ value: 'reports', label: 'Laporan KPI Divisi' }, { value: 'components', label: 'Master Komponen KPI' }, { value: 'all', label: 'Semua Penilaian' }]">
            <template #reports>
                <div class="flex flex-col gap-4 pt-1">
                    <section class="grid gap-4 sm:grid-cols-2" aria-label="Ringkasan"><StatCard label="Total Karyawan" :value="totalStaff" /><StatCard label="Total KPI" :value="rows.length" /></section>
                    <section class="ds-card kh-pad" aria-labelledby="kh-div">
                        <div class="kh-ttl"><h2 id="kh-div" class="prf-h">Data KPI Per Divisi</h2><p class="tk-sub">Klik divisi untuk melihat KPI seluruh karyawan</p></div>
                        <div v-if="!divisions.length" class="tk-empty"><p class="tk-empty-t">Belum ada data divisi</p><p>Data akan muncul di sini setelah ada penilaian.</p></div>
                        <ul v-else class="kh-divs">
                            <li v-for="d in divisions" :key="d">
                                <a class="kh-div" :href="hrefFor('/halaman/' + base + '/' + encodeURIComponent(d))">
                                    <span><b class="kh-dn">{{ d }}</b><span class="tk-sub"><b>{{ statOf(d).staff }}</b> staff · <b>{{ statOf(d).kpis }}</b> KPI</span></span>
                                    <span class="kh-avg"><span class="tk-sub">Rata-rata</span><template v-if="statOf(d).avg !== null"><b>{{ fmt(statOf(d).avg) }}</b><Badge variant="outline" class="ds-status" :data-status="gradeOf(statOf(d).avg).tone">{{ gradeOf(statOf(d).avg).label }}</Badge></template><span v-else class="text-muted-foreground">belum ada</span></span>
                                </a>
                            </li>
                        </ul>
                    </section>
                </div>
            </template>

            <template #components>
                <div class="flex flex-col gap-4 pt-1">
                    <section class="ds-card kh-pad kh-guide" aria-label="Panduan">
                        <p class="kh-gt">Panduan Pengelolaan Master Komponen KPI:</p>
                        <ul>
                            <li>Gunakan tombol <b>Tambah Komponen</b> untuk membuat indikator penilaian baru.</li>
                            <li>Komponen yang ditandai <b>Aktif</b> akan otomatis muncul di form pengisian KPI milik karyawan.</li>
                            <li><b>Bobot:</b> pastikan total akumulasi bobot dari seluruh komponen yang aktif adalah tepat <b>100%</b>.</li>
                            <li><b>Rumus Pencapaian:</b> pilih <i>Actual / Target</i> jika semakin besar nilai hasil semakin baik. Pilih <i>Target / Actual</i> jika semakin kecil nilai hasil semakin baik (contoh: reject, downtime).</li>
                        </ul>
                    </section>
                    <div class="kh-bar">
                        <p class="mp-note" :data-tone="totalBobot === 100 ? 'ok' : 'bad'" role="status">Total Bobot Aktif: {{ totalBobot }}% (Harus 100%)</p>
                        <Button as="a" variant="outline" :href="hrefFor('/halaman/peer')"><Users aria-hidden="true" />Penugasan Rekan</Button>
                        <Button as="a" variant="default" :href="hrefFor('/halaman/kpimaster-baru')"><Plus aria-hidden="true" />Tambah Komponen</Button>
                    </div>
                    <div class="ds-card">
                        <div v-if="!komp.length" class="tk-empty"><p class="tk-empty-t">Belum ada komponen KPI</p><p>Klik Tambah Komponen untuk membuat yang pertama.</p></div>
                        <div v-else class="tk-tbl">
                            <Table style="min-width: 760px">
                                <TableCaption class="sr-only">Master Komponen KPI. Data contoh, bukan data asli.</TableCaption>
                                <TableHeader><TableRow><TableHead scope="col">Nama Komponen</TableHead><TableHead scope="col" class="text-center">Bobot</TableHead><TableHead scope="col" class="text-center">Target</TableHead><TableHead scope="col" class="text-center">Dinilai Oleh</TableHead><TableHead scope="col" class="text-center">Status</TableHead><TableHead scope="col" class="text-right">Aksi</TableHead></TableRow></TableHeader>
                                <TableBody>
                                    <TableRow v-for="k in komp" :key="k.id">
                                        <TableCell><span class="font-semibold">{{ k.nama }}</span><p class="tk-sub">{{ k.deskripsi }}</p><p class="tk-sub">{{ k.divisi.length ? k.divisi.join(", ") : "Semua Divisi" }}</p></TableCell>
                                        <TableCell class="text-center">{{ k.bobot }}%</TableCell>
                                        <TableCell class="text-center">{{ k.target }} {{ k.satuan }}</TableCell>
                                        <TableCell class="text-center">{{ k.penilai.map((p) => PENILAI_KPI[p]).join(", ") }}</TableCell>
                                        <TableCell class="text-center"><Badge variant="outline" class="ds-status" :data-status="k.aktif ? 'ok' : 'info'">{{ k.aktif ? "Aktif" : "Non-Aktif" }}</Badge></TableCell>
                                        <TableCell class="text-right"><div class="mp-rowact"><Button as="a" size="sm" variant="outline" :aria-label="'Edit ' + k.nama" :href="hrefFor('/halaman/kpimaster-edit/' + k.id)"><Pencil aria-hidden="true" />Edit</Button><Button type="button" size="sm" variant="destructive" :aria-label="'Hapus ' + k.nama" @click="hapusKomp = k"><Trash2 aria-hidden="true" />Hapus</Button></div></TableCell>
                                    </TableRow>
                                </TableBody>
                            </Table>
                        </div>
                    </div>
                </div>
            </template>

            <template #all>
                <div class="flex flex-col gap-4 pt-1">
                    <section class="ds-card kh-pad" aria-labelledby="kh-all">
                        <div class="kh-ttl"><h2 id="kh-all" class="prf-h">Keseluruhan Penilaian Tersubmit</h2><p class="tk-sub" role="status">{{ filtered.length }} dari {{ submitted.length }} penilaian</p></div>
                        <div class="kh-flt">
                            <div class="tk-fld"><Label for="ka-q">Cari Karyawan</Label><div class="ds-flt-search"><Search aria-hidden="true" /><Input id="ka-q" v-model="q" type="search" placeholder="Ketik nama karyawan..." /></div></div>
                            <div class="tk-fld"><Label for="ka-d">Divisi</Label><AppSelect id="ka-d" v-model="fdiv" :options="divOpts" empty-label="Semua Divisi" /></div>
                            <div class="tk-fld"><Label for="ka-p">Periode</Label><AppSelect id="ka-p" v-model="fper" :options="periodeOpts" empty-label="Semua Periode" /></div>
                        </div>
                        <Button v-if="hidden.size" type="button" variant="outline" size="sm" class="mt-3" @click="hidden.clear()">Tampilkan {{ hidden.size }} tersembunyi</Button>
                    </section>
                    <div class="ds-card">
                        <div v-if="!filtered.length" class="tk-empty"><p class="tk-empty-t">{{ submitted.length ? "Tidak ada yang cocok" : "Belum ada penilaian" }}</p><p>{{ submitted.length ? "Kata kunci atau filter terlalu sempit. Kosongkan filter untuk melihat semua." : "Belum ada penilaian yang disubmit." }}</p></div>
                        <template v-else>
                            <div class="tk-tbl">
                                <Table style="min-width: 980px">
                                    <TableCaption class="sr-only">Semua penilaian KPI tersubmit. Data contoh, bukan data asli.</TableCaption>
                                    <TableHeader><TableRow><TableHead scope="col" class="text-center">No</TableHead><TableHead scope="col">Penilai</TableHead><TableHead scope="col">Karyawan</TableHead><TableHead scope="col">Divisi</TableHead><TableHead scope="col">Periode</TableHead><TableHead scope="col" class="text-center">Leader</TableHead><TableHead scope="col" class="text-center">Rekan</TableHead><TableHead scope="col" class="text-center">Total</TableHead><TableHead scope="col" class="text-center">Grade</TableHead><TableHead scope="col" class="text-center">Aksi</TableHead></TableRow></TableHeader>
                                    <TableBody>
                                        <TableRow v-for="(k, i) in paged" :key="k.id">
                                            <TableCell class="text-center">{{ (page - 1) * pageSize + i + 1 }}</TableCell>
                                            <TableCell><p v-for="a in k.penilai" :key="a" class="kh-pn">{{ a }}</p></TableCell>
                                            <TableCell><span class="font-semibold">{{ k.nama }}</span><p class="tk-sub">{{ k.jabatan }}</p></TableCell>
                                            <TableCell>{{ k.divisi }}</TableCell><TableCell class="whitespace-nowrap">{{ k.periode }}</TableCell>
                                            <TableCell class="text-center tabular-nums">{{ fmt(k.leader) }}</TableCell><TableCell class="text-center tabular-nums">{{ fmt(k.rekan) }}</TableCell><TableCell class="text-center tabular-nums font-semibold">{{ fmt(k.total) }}</TableCell>
                                            <TableCell class="text-center"><Badge v-if="k.total !== null" variant="outline" class="ds-status" :data-status="gradeOf(k.total).tone">{{ gradeOf(k.total).label }}</Badge><span v-else class="text-muted-foreground">-</span></TableCell>
                                            <TableCell class="text-center"><div class="mp-rowact"><Button as="a" size="sm" variant="outline" :aria-label="'Lihat laporan ' + k.nama + ' ' + k.periode" :href="hrefFor('/halaman/kpidetail/' + k.id)">Lihat</Button><Button type="button" size="sm" variant="ghost" :aria-label="'Hapus dari daftar ' + k.nama + ' ' + k.periode" @click="sembunyikan(k)"><Trash2 aria-hidden="true" />Hapus</Button></div></TableCell>
                                        </TableRow>
                                    </TableBody>
                                </Table>
                            </div>
                            <AppPagination v-model="page" v-model:page-size="pageSize" :total="filtered.length" :variant="theme.pgn" class="border-t" />
                        </template>
                    </div>
                </div>
            </template>
        </AppTabs>

        <DialogRoot :open="!!hapusKomp" @update:open="(o) => !o && (hapusKomp = null)">
            <DialogPortal>
                <DialogOverlay class="ds-dlg-ov" />
                <DialogContent v-if="hapusKomp" class="ds-dlg ds-dlg--vA" aria-describedby="kh-hd">
                    <div class="ds-dlg-head"><div><DialogTitle class="ds-dlg-title">Hapus komponen?</DialogTitle><DialogDescription id="kh-hd" class="ds-dlg-desc">Hapus komponen "{{ hapusKomp.nama }}"?</DialogDescription></div></div>
                    <DialogClose as-child><button type="button" class="ds-dlg-x" aria-label="Tutup"><X aria-hidden="true" /></button></DialogClose>
                    <div class="ds-dlg-foot"><Button type="button" variant="outline" @click="hapusKomp = null">Batal</Button><Button type="button" variant="destructive" @click="konfirmasiHapus">Ya, hapus</Button></div>
                </DialogContent>
            </DialogPortal>
        </DialogRoot>
    </div>
</template>
