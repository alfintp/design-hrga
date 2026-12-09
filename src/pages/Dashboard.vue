<script setup>
import { computed, reactive, ref } from "vue";
import { DialogClose, DialogContent, DialogDescription, DialogOverlay, DialogPortal, DialogRoot, DialogTitle } from "reka-ui";
import { Bell, CalendarDays, ChevronDown, ClipboardList, MapPin, X } from "lucide-vue-next";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import AppSelect from "@/components/app/AppSelect.vue";
import AppTabs from "@/components/app/AppTabs.vue";
import ChartDonut from "@/components/app/ChartDonut.vue";
import ChartGrouped from "@/components/app/ChartGrouped.vue";
import PageHeader from "@/components/app/PageHeader.vue";
import StatCard from "@/components/app/StatCard.vue";
import { useToast } from "@/components/app/useToast.js";

/*
 * Management Dashboard (Pages/Dashboard.vue di aplikasi asli): dua tab. Dashboard Utama: undangan sosialisasi yang belum dibaca dan
 * ringkasan Leader HRGA untuk temuan NOT OK (total, sudah ditugaskan, berjalan, selesai, belum ditugaskan), kartu per tim, dan
 * daftar per kategori pengecekan. Dashboard Produksi: downtime, reject, waste, target dan aktual, capaian per minggu, dan analisa
 * per kategori. Filter Wilayah Kerja dan Periode Analisa mengubah angka. Semua angka adalah data contoh.
 */
const toast = useToast();
const tab = ref("utama");
const wilayah = ref("all");
const periode = ref("6");
const wilayahOpts = [{ value: "all", label: "Seluruh Lokasi" }, { value: "sby", label: "Surabaya" }, { value: "psn", label: "Pasuruan" }];
const periodeOpts = [{ value: "3", label: "3 Bulan Terakhir" }, { value: "6", label: "6 Bulan Terakhir" }, { value: "12", label: "12 Bulan Terakhir" }];
const wLabel = computed(() => wilayahOpts.find((o) => o.value === wilayah.value).label);
const pLabel = computed(() => periodeOpts.find((o) => o.value === periode.value).label);
const fmt = (n, d = 0) => Number(n).toLocaleString("id-ID", { minimumFractionDigits: d, maximumFractionDigits: d });

/* ===== undangan sosialisasi ===== */
const inv = reactive([
    { id: 1, judul: "Sosialisasi persiapan peluncuran paket hampers akhir tahun", tgl: "24 Sep 2026", lokasi: "Ruang meeting besar", isi: "Pembahasan jadwal produksi, standar kemasan, dan pembagian tugas antar divisi untuk peluncuran paket hampers." },
    { id: 2, judul: "Sosialisasi penetapan standar kondisi fisik produk cookies 500 gram dan toleransi kerusakan selama distribusi", tgl: "21 Sep 2026", lokasi: "Ruang meeting besar", isi: "Penjelasan standar kondisi fisik produk saat diterima, batas toleransi kerusakan, dan alur klaim distributor." },
    { id: 3, judul: "Sosialisasi peluncuran varian mie instan baru", tgl: "06 Agu 2026", lokasi: "Aula pabrik Pasuruan", isi: "Pengenalan varian baru, spesifikasi produk, dan target penjualan kuartal berikutnya." },
]);
const invOpen = ref(null);
function bacaUndangan(u) {
    inv.splice(inv.indexOf(u), 1);
    invOpen.value = null;
    toast.push({ kind: "ok", title: "Undangan ditandai sudah dibaca", description: "Data contoh, tidak tersimpan ke server." });
}

/* ===== NOT OK (Leader HRGA) ===== */
const CATS = [["Pengecekan AC", 14], ["Pengecekan Bangunan", 12], ["Pengecekan Kendaraan", 4], ["Pengecekan Listrik", 17], ["Pengecekan Kebersihan", 21], ["Pengecekan Peralatan Kantor", 15], ["Pengecekan Toilet dan Sanitasi", 12], ["Pengecekan Taman dan Eksterior", 8]];
const TEAMS = [{ id: "obs", nama: "Tim OB Surabaya", lok: "sby" }, { id: "obp", nama: "Tim OB Pasuruan", lok: "psn" }, { id: "mtc", nama: "Tim MTC", lok: "both" }];
const ITEMS = ["Unit tidak dingin", "Kondisi tidak sesuai standar", "Perlu perbaikan", "Perlu penggantian komponen", "Perlu dibersihkan", "Tidak berfungsi"];
const AREA = ["Ruang meeting", "Lantai produksi", "Kantin", "Lobi", "Gudang", "Parkiran", "Kantor lantai 2"];
// 103 temuan pada 6 bulan terakhir; 40 temuan tambahan (bulan ke-7 sampai 12) muncul bila periode 12 bulan
const notOk = (() => {
    const out = [];
    let n = 0;
    const team = (i) => (i < 52 ? "obs" : i < 73 ? "obp" : "mtc");
    CATS.forEach(([cat, c]) => {
        for (let k = 0; k < c; k++, n++) {
            const t = team(n);
            out.push({ id: n, cat, team: t, lok: t === "obs" ? "sby" : t === "obp" ? "psn" : n % 2 ? "sby" : "psn", item: ITEMS[n % 6], area: AREA[n % 7], bulan: n % 6, status: t === "mtc" && n < 100 ? "selesai" : "belum" });
        }
    });
    for (let k = 0; k < 40; k++) out.push({ id: 200 + k, cat: CATS[k % 8][0], team: ["obs", "obp", "mtc"][k % 3], lok: k % 2 ? "sby" : "psn", item: ITEMS[k % 6], area: AREA[k % 7], bulan: 6 + (k % 6), status: k % 3 === 2 ? "selesai" : "belum" });
    return reactive(out);
})();
const inScope = (x) => x.bulan < Number(periode.value) && (wilayah.value === "all" || x.lok === wilayah.value);
const scope = computed(() => notOk.filter(inScope));
const cnt = (arr) => ({ total: arr.length, selesai: arr.filter((x) => x.status === "selesai").length, jalan: arr.filter((x) => x.status === "jalan").length, belum: arr.filter((x) => x.status === "belum").length });
const sum = computed(() => cnt(scope.value));
const teamCards = computed(() => TEAMS.map((t) => ({ ...t, ...cnt(scope.value.filter((x) => x.team === t.id)) })).filter((t) => t.total > 0 || wilayah.value === "all"));
const catList = computed(() => CATS.map(([cat]) => ({ cat, items: scope.value.filter((x) => x.cat === cat) })).filter((c) => c.items.length));
const open = reactive({});
const teamName = (id) => TEAMS.find((t) => t.id === id).nama;
function tugaskan(x) {
    x.status = "jalan";
    toast.push({ kind: "ok", title: "Ditugaskan ke " + teamName(x.team), description: x.item + " (" + x.cat + "). Data contoh." });
}
const ST = { belum: { label: "Belum ditugaskan", tone: "bad" }, jalan: { label: "Tugas berjalan", tone: "wait" }, selesai: { label: "Selesai", tone: "ok" } };

/* ===== produksi ===== */
const faktorW = computed(() => ({ all: 1, sby: 0.56, psn: 0.44 })[wilayah.value]);
const faktorP = computed(() => ({ 3: 0.5, 6: 1, 12: 1.95 })[periode.value]);
const KAT = [["Cookies", 0.52, 0.968], ["Mie", 0.18, 0.944], ["Pasta", 0.12, 0.931], ["Tepung", 0.1, 0.962], ["Lainnya", 0.08, 0.915]];
const base = 118658.99;
const kategori = computed(() => KAT.map(([label, share, ach]) => { const t = base * share * faktorW.value * faktorP.value; return { label, target: t, aktual: t * ach }; }));
const tot = computed(() => ({ target: kategori.value.reduce((s, k) => s + k.target, 0), aktual: kategori.value.reduce((s, k) => s + k.aktual, 0) }));
const ach = computed(() => (tot.value.aktual / tot.value.target) * 100);
const minggu = computed(() => {
    const n = Math.round(26 * (Number(periode.value) / 6));
    const w = Array.from({ length: n }, (_, i) => 0.6 + ((i * 7) % 9) / 9 + (i % 5 === 0 ? 0.5 : 0));
    const sw = w.reduce((a, b) => a + b, 0);
    return w.map((x, i) => ({ label: "W" + (27 + i > 52 ? 27 + i - 52 : 27 + i), a: (tot.value.target * x) / sw, b: (tot.value.aktual * (x * (0.96 + ((i * 3) % 7) / 100))) / sw }));
});
const mingguFix = computed(() => {
    const s = minggu.value.reduce((a, d) => a + d.b, 0) || 1;
    return minggu.value.map((d) => ({ ...d, b: (d.b * tot.value.aktual) / s }));
});
const DT = [["Mesin macet", 0.34, 0.3], ["Menunggu bahan baku", 0.22, 0.25], ["Ganti produk", 0.2, 0.18], ["Perawatan terjadwal", 0.14, 0.17], ["Listrik padam", 0.1, 0.1]];
const RJ = [["Form reject cetak cookies", 0.31], ["Form reject packing", 0.24], ["Form reject mixing", 0.18], ["Form reject oven", 0.15], ["Form reject mie kering", 0.12]];
const WS = [["Waste mixer", 0.28], ["Waste cetakan", 0.24], ["Waste sapuan", 0.18], ["Waste kemasan", 0.17], ["Waste bahan baku", 0.13]];
const scale = computed(() => faktorW.value * faktorP.value);
const cards = computed(() => [
    { key: "dt", title: "Downtime", n: Math.round(197 * scale.value), unit: "kejadian", sub: fmt(11016 * scale.value) + " menit" },
    { key: "rj", title: "Summary Reject", n: Math.round(410 * scale.value), unit: "data", sub: "Reject QAQC" },
    { key: "ws", title: "Summary Waste", n: Math.max(1, Math.round(13 * scale.value)), unit: "group", sub: "Form waste" },
]);
const sel = ref("dt");
const detail = computed(() => {
    const c = cards.value.find((x) => x.key === sel.value);
    if (sel.value === "dt") return { title: "Downtime per kategori", head: ["Kategori", "Kejadian", "Menit"], rows: DT.map(([k, a, b]) => [k, fmt(197 * scale.value * a), fmt(11016 * scale.value * b)]) };
    if (sel.value === "rj") return { title: "Form dengan reject terbanyak", head: ["Form", "Data"], rows: RJ.map(([k, a]) => [k, fmt(410 * scale.value * a)]) };
    return { title: "Form waste per group", head: ["Group", "Form"], rows: WS.map(([k, a]) => [k, fmt(Math.max(1, 13 * scale.value * a))]) };
});
const donut = computed(() => [{ label: "Tercapai (aktual)", value: Math.round(tot.value.aktual), color: "hsl(var(--ok-ink))" }, { label: "Belum tercapai (gap)", value: Math.max(0, Math.round(tot.value.target - tot.value.aktual)), color: "hsl(var(--bad-ink))" }]);
</script>

<template>
    <div class="flex flex-col" :style="{ gap: 'calc(var(--gap) + 4px)' }">
        <PageHeader crumb="Utama / Dashboard" title="Management Dashboard" :description="wLabel + ' / ' + pLabel + '. Semua angka di halaman ini adalah data contoh.'">
            <template #actions>
                <div class="mg-filters">
                    <div class="tk-fld"><Label for="mg-w"><MapPin class="mg-ic" aria-hidden="true" />Wilayah kerja</Label><AppSelect id="mg-w" v-model="wilayah" :options="wilayahOpts" :allow-all="false" /></div>
                    <div class="tk-fld"><Label for="mg-p"><CalendarDays class="mg-ic" aria-hidden="true" />Periode analisa</Label><AppSelect id="mg-p" v-model="periode" :options="periodeOpts" :allow-all="false" /></div>
                </div>
            </template>
        </PageHeader>

        <AppTabs v-model="tab" :tabs="[{ value: 'utama', label: 'Dashboard Utama' }, { value: 'produksi', label: 'Dashboard Produksi' }]" label="Dashboard">
            <template #default="{ value }">
                <!-- ===== utama ===== -->
                <div v-if="value === 'utama'" class="flex flex-col gap-5 pt-1">
                    <section v-if="inv.length" class="ds-card mg-inv" aria-labelledby="mg-inv-h">
                        <div class="mg-inv-h"><span class="mg-inv-ic" aria-hidden="true"><Bell /></span><div><h2 id="mg-inv-h" class="da-h2">Undangan sosialisasi</h2><p class="tk-sub">Anda memiliki <b>{{ inv.length }}</b> undangan sosialisasi yang belum dibaca.</p></div></div>
                        <ul class="mg-inv-l">
                            <li v-for="u in inv" :key="u.id"><div class="min-w-0"><p class="mg-inv-t">{{ u.judul }}</p><p class="tk-sub">Anda diundang ke sosialisasi pada {{ u.tgl }}.</p></div><Button type="button" size="sm" variant="default" :aria-label="'Lihat undangan: ' + u.judul" @click="invOpen = u">Lihat</Button></li>
                        </ul>
                    </section>

                    <section aria-labelledby="mg-no-h" class="flex flex-col gap-4">
                        <div class="mg-no-h">
                            <div><h2 id="mg-no-h" class="da-h2">Dashboard Leader HRGA: ringkasan NOT OK</h2><p class="tk-sub">{{ pLabel }} / {{ wLabel }}</p></div>
                            <Badge variant="outline" class="ds-status" data-status="bad">{{ sum.total }} item NOT OK</Badge>
                        </div>
                        <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                            <StatCard label="Total NOT OK" :value="sum.total" tone="bad" />
                            <StatCard label="Sudah ditugaskan" :value="sum.jalan + sum.selesai" />
                            <StatCard label="Tugas berjalan" :value="sum.jalan" tone="wait" />
                            <StatCard label="Tugas selesai" :value="sum.selesai" tone="ok" />
                            <StatCard label="Belum ditugaskan" :value="sum.belum" tone="bad" />
                        </div>
                        <div class="grid gap-4 md:grid-cols-3">
                            <article v-for="t in teamCards" :key="t.id" class="ds-card mg-team">
                                <div class="mg-team-h"><h3 class="da-h2">{{ t.nama }}</h3><Badge variant="outline" class="ds-status" data-status="bad">{{ t.total }} NOT OK</Badge></div>
                                <dl class="mg-team-d">
                                    <div><dt>Sudah ditugaskan</dt><dd>{{ t.jalan + t.selesai }}</dd></div>
                                    <div><dt>Selesai</dt><dd>{{ t.selesai }}</dd></div>
                                    <div><dt>Belum ditugaskan</dt><dd class="mg-bad">{{ t.belum }}</dd></div>
                                </dl>
                                <div class="prf-prog"><span class="prf-bar" role="progressbar" :aria-valuenow="t.total ? Math.round((t.selesai / t.total) * 100) : 0" aria-valuemin="0" aria-valuemax="100" :aria-label="t.nama + ' selesai'"><i :data-full="t.total && t.selesai === t.total" :style="{ width: (t.total ? (t.selesai / t.total) * 100 : 0) + '%' }"></i></span><b class="tabular-nums">{{ t.total ? Math.round((t.selesai / t.total) * 100) : 0 }}%</b></div>
                                <p class="tk-sub">{{ t.total ? Math.round((t.selesai / t.total) * 100) : 0 }}% selesai</p>
                            </article>
                        </div>
                        <ul class="mg-cats">
                            <li v-for="c in catList" :key="c.cat" class="ds-card">
                                <button type="button" class="mg-cat" :aria-expanded="!!open[c.cat]" :aria-controls="'mg-c-' + c.cat" @click="open[c.cat] = !open[c.cat]">
                                    <span class="mg-cat-i" aria-hidden="true"><ClipboardList /></span><span class="mg-cat-t">{{ c.cat }}</span>
                                    <Badge variant="outline" class="ds-status" data-status="bad">{{ c.items.length }} NOT OK</Badge><ChevronDown class="mg-chev" aria-hidden="true" />
                                </button>
                                <div v-show="open[c.cat]" :id="'mg-c-' + c.cat" class="mg-cat-b">
                                    <Table class="min-w-[640px]">
                                        <TableCaption class="sr-only">Temuan NOT OK untuk {{ c.cat }}. Data contoh.</TableCaption>
                                        <TableHeader><TableRow><TableHead scope="col">Temuan</TableHead><TableHead scope="col">Area</TableHead><TableHead scope="col">Tim</TableHead><TableHead scope="col">Status</TableHead><TableHead scope="col" class="text-right">Aksi</TableHead></TableRow></TableHeader>
                                        <TableBody>
                                            <TableRow v-for="x in c.items.slice(0, 6)" :key="x.id"><TableCell class="font-semibold">{{ x.item }}</TableCell><TableCell>{{ x.area }}</TableCell><TableCell>{{ teamName(x.team) }}</TableCell><TableCell><Badge variant="outline" class="ds-status" :data-status="ST[x.status].tone">{{ ST[x.status].label }}</Badge></TableCell><TableCell class="text-right"><Button v-if="x.status === 'belum'" type="button" size="sm" variant="outline" :aria-label="'Tugaskan ' + x.item + ' ' + x.area" @click="tugaskan(x)">Tugaskan</Button></TableCell></TableRow>
                                        </TableBody>
                                    </Table>
                                    <p v-if="c.items.length > 6" class="tk-sub mg-more">dan {{ c.items.length - 6 }} temuan lain pada kategori ini.</p>
                                </div>
                            </li>
                        </ul>
                    </section>
                </div>

                <!-- ===== produksi ===== -->
                <div v-else class="flex flex-col gap-5 pt-1">
                    <div><h2 class="da-h2">Dashboard Produksi</h2><p class="tk-sub">Periode: {{ pLabel }} / {{ wLabel }}</p></div>
                    <div class="mg-sel" role="group" aria-label="Pilih ringkasan produksi">
                        <button v-for="c in cards" :key="c.key" type="button" class="ds-card mg-selc" :aria-pressed="sel === c.key" @click="sel = c.key">
                            <span class="mg-selc-t">{{ c.title }}</span><span class="mg-selc-n">{{ fmt(c.n) }} <small>{{ c.unit }}</small></span><span class="tk-sub">{{ c.sub }}</span>
                        </button>
                    </div>
                    <div class="ds-card mg-det">
                        <h3 class="prf-h">{{ detail.title }}</h3>
                        <div class="tk-tbl"><Table class="min-w-[420px]"><TableCaption class="sr-only">{{ detail.title }}. Data contoh.</TableCaption><TableHeader><TableRow><TableHead v-for="(h, i) in detail.head" :key="h" scope="col" :class="{ 'text-right': i > 0 }">{{ h }}</TableHead></TableRow></TableHeader><TableBody><TableRow v-for="r in detail.rows" :key="r[0]"><TableCell v-for="(c, i) in r" :key="i" :class="{ 'text-right tabular-nums': i > 0 }">{{ c }}</TableCell></TableRow></TableBody></Table></div>
                    </div>

                    <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        <StatCard label="Total target (pcs)" :value="fmt(tot.target, 2)" />
                        <StatCard label="Total aktual (pcs)" :value="fmt(tot.aktual)" />
                        <StatCard label="% Achievement" :value="fmt(ach, 1) + '%'" :tone="ach >= 95 ? 'ok' : ach >= 85 ? 'wait' : 'bad'" />
                        <StatCard label="Gap ke target (pcs)" :value="fmt(tot.target - tot.aktual, 2)" tone="bad" />
                    </div>

                    <div class="mg-charts">
                        <section class="ds-card mg-chart" aria-labelledby="mg-wk"><h3 id="mg-wk" class="prf-h">Pencapaian per minggu</h3><ChartGrouped :data="mingguFix" caption="Target dan aktual produksi per minggu" /></section>
                        <section class="ds-card mg-chart" aria-labelledby="mg-dn"><h3 id="mg-dn" class="prf-h">Capaian target</h3><ChartDonut :segments="donut" :total="Math.round(ach)" total-label="% tercapai" caption="Capaian target produksi" /></section>
                    </div>

                    <section class="ds-card mg-chart" aria-labelledby="mg-kt">
                        <h3 id="mg-kt" class="prf-h">Analisa per kategori</h3>
                        <div class="mg-kt">
                            <ChartGrouped :data="kategori.map((k) => ({ label: k.label, a: k.target, b: k.aktual }))" caption="Target dan aktual per kategori produk" />
                            <div class="tk-tbl">
                                <Table class="min-w-[420px]">
                                    <TableCaption class="sr-only">Analisa produksi per kategori. Data contoh.</TableCaption>
                                    <TableHeader><TableRow><TableHead scope="col">Kategori</TableHead><TableHead scope="col" class="text-right">Target</TableHead><TableHead scope="col" class="text-right">Aktual</TableHead><TableHead scope="col" class="text-right">Gap</TableHead><TableHead scope="col" class="text-right">% Achv</TableHead></TableRow></TableHeader>
                                    <TableBody>
                                        <TableRow v-for="k in kategori" :key="k.label"><TableCell class="font-semibold">{{ k.label }}</TableCell><TableCell class="text-right tabular-nums">{{ fmt(k.target, 2) }}</TableCell><TableCell class="text-right tabular-nums">{{ fmt(k.aktual) }}</TableCell><TableCell class="text-right tabular-nums mg-bad">{{ fmt(k.target - k.aktual, 2) }}</TableCell><TableCell class="text-right tabular-nums">{{ fmt((k.aktual / k.target) * 100, 2) }}%</TableCell></TableRow>
                                    </TableBody>
                                </Table>
                            </div>
                        </div>
                    </section>
                </div>
            </template>
        </AppTabs>

        <!-- detail undangan -->
        <DialogRoot :open="!!invOpen" @update:open="(v) => !v && (invOpen = null)">
            <DialogPortal>
                <DialogOverlay class="ds-dlg-overlay" />
                <DialogContent v-if="invOpen" class="ds-dlg ds-dlg--vA da-dlg" aria-describedby="mg-inv-d">
                    <div class="ds-dlg-head"><div><DialogTitle class="ds-dlg-title">Undangan sosialisasi</DialogTitle><DialogDescription id="mg-inv-d" class="ds-dlg-desc">{{ invOpen.judul }}</DialogDescription></div></div>
                    <DialogClose as-child><button type="button" class="ds-dlg-x" aria-label="Tutup"><X aria-hidden="true" /></button></DialogClose>
                    <dl class="da-dl"><div><dt><CalendarDays aria-hidden="true" />Tanggal</dt><dd>{{ invOpen.tgl }}</dd></div><div><dt><MapPin aria-hidden="true" />Lokasi</dt><dd>{{ invOpen.lokasi }}</dd></div></dl>
                    <p class="tk-pre">{{ invOpen.isi }}</p>
                    <div class="ds-dlg-foot"><Button type="button" variant="outline" @click="invOpen = null">Tutup</Button><Button type="button" variant="default" @click="bacaUndangan(invOpen)">Tandai sudah dibaca</Button></div>
                </DialogContent>
            </DialogPortal>
        </DialogRoot>
    </div>
</template>
