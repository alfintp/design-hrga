<script setup>
import { computed, ref } from "vue";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import ChartBars from "@/components/app/ChartBars.vue";
import ChartColumns from "@/components/app/ChartColumns.vue";
import ChartDonut from "@/components/app/ChartDonut.vue";
import PageHeader from "@/components/app/PageHeader.vue";
import StatCard from "@/components/app/StatCard.vue";

/*
 * Server Analytics (Pages/HRGA/ServerAnalytics.vue di aplikasi asli): kunjungan aplikasi per periode (kunjungan harian, halaman
 * terpopuler, sumber, jam sibuk, browser, perangkat, user paling aktif), kondisi server (disk, memori, beban, database), dan
 * aktivitas terkini. Angka mengikuti periode yang dipilih. Semua data contoh.
 */
const periode = ref("7");
const f = computed(() => ({ 7: 1, 30: 4.1, 90: 12.4 })[periode.value]);
const n = (v) => Math.round(v * f.value);
const fmt = (v) => Number(v).toLocaleString("id-ID");
const harian = computed(() => {
    const d = Math.min(14, Number(periode.value));
    return Array.from({ length: d }, (_, i) => ({ label: String(((7 + i - d + 31) % 31) + 1), value: n(120 + ((i * 53) % 90)) / (periode.value === "7" ? 1 : 4) | 0 }));
});
const halaman = computed(() => [["Dashboard", 0.28], ["Approval dokumen", 0.2], ["Daily Activity", 0.17], ["Booking", 0.12], ["KPI Saya", 0.1], ["Technical Work Request", 0.08]].map(([label, p]) => ({ label, value: n(1480 * p) })));
const sumber = computed(() => [["Langsung", 0.52], ["Tautan notifikasi", 0.31], ["Email", 0.17]].map(([label, p]) => ({ label, value: n(1480 * p) })));
const jam = [8, 9, 10, 11, 13, 14, 15, 16].map((h, i) => ({ label: String(h).padStart(2, "0"), value: [64, 118, 142, 96, 88, 126, 104, 58][i] }));
const browser = computed(() => [{ label: "Chrome", value: 68, color: "hsl(var(--chart-1))" }, { label: "Edge", value: 21, color: "hsl(var(--chart-3))" }, { label: "Safari", value: 7, color: "hsl(var(--chart-2))" }, { label: "Lainnya", value: 4, color: "hsl(var(--chart-7))" }]);
const device = [{ label: "Desktop", value: 74, color: "hsl(var(--chart-1))" }, { label: "Ponsel", value: 24, color: "hsl(var(--chart-4))" }, { label: "Tablet", value: 2, color: "hsl(var(--chart-7))" }];
const aktif = computed(() => ["Karyawan contoh A", "Karyawan contoh B", "Karyawan contoh C", "Karyawan contoh D", "Karyawan contoh E"].map((nama, i) => ({ nama, div: ["HRGA", "Produksi", "QAQC", "Finance", "Marketing"][i], k: n(96 - i * 14), last: ["Hari ini 14.20", "Hari ini 13.05", "Hari ini 11.48", "Kemarin 16.30", "Kemarin 09.12"][i] })));
const server = computed(() => [["Disk", 61], ["Memori PHP", 38], ["Beban server", 24], ["Database", 47]]);
const recent = [["Dashboard", "Karyawan contoh A", "Chrome / Desktop", "12 dtk"], ["Approval dokumen", "Karyawan contoh B", "Edge / Desktop", "48 dtk"], ["Daily Activity", "Karyawan contoh C", "Chrome / Ponsel", "2 mnt"], ["Booking", "Karyawan contoh D", "Chrome / Desktop", "35 dtk"], ["KPI Saya", "Karyawan contoh E", "Safari / Ponsel", "1 mnt"]];
</script>

<template>
    <div class="flex flex-col" :style="{ gap: 'calc(var(--gap) + 4px)' }">
        <PageHeader crumb="Human Resource / Server Analytics" title="Server Analytics" description="Pantau pemakaian aplikasi dan kondisi server. Semua data di halaman ini adalah data contoh.">
            <template #actions>
                <div class="prf-seg" role="group" aria-label="Periode"><button v-for="p in [['7', '7 hari'], ['30', '30 hari'], ['90', '90 hari']]" :key="p[0]" type="button" :aria-pressed="periode === p[0]" @click="periode = p[0]">{{ p[1] }}</button></div>
            </template>
        </PageHeader>

        <section class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-label="Ringkasan">
            <StatCard label="Total kunjungan" :value="fmt(n(1480))" caption="Semua halaman" />
            <StatCard label="Pengunjung unik" :value="fmt(n(212))" caption="Karyawan yang masuk" />
            <StatCard label="Rata-rata durasi" value="1 mnt 24 dtk" caption="Per kunjungan" />
            <StatCard label="Halaman per sesi" value="4,3" caption="Rata-rata" />
        </section>

        <div class="mg-charts">
            <section class="ds-card mg-chart" aria-labelledby="sa-1"><h2 id="sa-1" class="prf-h">Kunjungan harian</h2><ChartColumns :data="harian" caption="Kunjungan per hari" :color="1" /></section>
            <section class="ds-card mg-chart" aria-labelledby="sa-2"><h2 id="sa-2" class="prf-h">Halaman terpopuler</h2><ChartBars :data="halaman" caption="Halaman yang paling sering dibuka" unit="kali" /></section>
        </div>
        <div class="grid gap-4 md:grid-cols-3">
            <section class="ds-card mg-chart" aria-labelledby="sa-3"><h2 id="sa-3" class="prf-h">Browser</h2><ChartDonut :segments="browser" :total="100" total-label="persen" caption="Browser yang dipakai" /></section>
            <section class="ds-card mg-chart" aria-labelledby="sa-4"><h2 id="sa-4" class="prf-h">Perangkat</h2><ChartDonut :segments="device" :total="100" total-label="persen" caption="Jenis perangkat" /></section>
            <section class="ds-card mg-chart" aria-labelledby="sa-5"><h2 id="sa-5" class="prf-h">Sumber kunjungan</h2><ChartBars :data="sumber" caption="Sumber kunjungan" unit="kali" /></section>
        </div>
        <section class="ds-card mg-chart" aria-labelledby="sa-6"><h2 id="sa-6" class="prf-h">Jam sibuk</h2><ChartColumns :data="jam" caption="Kunjungan per jam kerja" :color="3" /></section>

        <div class="mg-charts">
            <section class="ds-card mg-chart" aria-labelledby="sa-7">
                <h2 id="sa-7" class="prf-h">User paling aktif</h2>
                <div class="tk-tbl"><Table class="min-w-[460px]"><TableCaption class="sr-only">User paling aktif. Data contoh.</TableCaption><TableHeader><TableRow><TableHead scope="col">#</TableHead><TableHead scope="col">Nama</TableHead><TableHead scope="col">Divisi</TableHead><TableHead scope="col" class="text-right">Kunjungan</TableHead><TableHead scope="col">Terakhir aktif</TableHead></TableRow></TableHeader><TableBody><TableRow v-for="(u, i) in aktif" :key="u.nama"><TableCell>{{ i + 1 }}</TableCell><TableCell class="font-semibold">{{ u.nama }}</TableCell><TableCell>{{ u.div }}</TableCell><TableCell class="text-right tabular-nums">{{ u.k }}</TableCell><TableCell>{{ u.last }}</TableCell></TableRow></TableBody></Table></div>
            </section>
            <section class="ds-card mg-chart" aria-labelledby="sa-8">
                <h2 id="sa-8" class="prf-h">Kondisi server</h2>
                <ul class="sa-srv"><li v-for="s in server" :key="s[0]"><span>{{ s[0] }}</span><span class="prf-bar" role="progressbar" :aria-valuenow="s[1]" aria-valuemin="0" aria-valuemax="100" :aria-label="s[0]"><i :data-full="s[1] >= 85" :style="{ width: s[1] + '%' }"></i></span><b class="tabular-nums">{{ s[1] }}%</b></li></ul>
            </section>
        </div>

        <section class="ds-card mg-chart" aria-labelledby="sa-9">
            <h2 id="sa-9" class="prf-h">Aktivitas terkini</h2>
            <div class="tk-tbl"><Table class="min-w-[560px]"><TableCaption class="sr-only">Aktivitas kunjungan terkini. Data contoh.</TableCaption><TableHeader><TableRow><TableHead scope="col">URL</TableHead><TableHead scope="col">User</TableHead><TableHead scope="col">Browser dan perangkat</TableHead><TableHead scope="col">Durasi</TableHead></TableRow></TableHeader><TableBody><TableRow v-for="r in recent" :key="r[1]"><TableCell class="font-semibold">{{ r[0] }}</TableCell><TableCell>{{ r[1] }}</TableCell><TableCell>{{ r[2] }}</TableCell><TableCell>{{ r[3] }}</TableCell></TableRow></TableBody></Table></div>
        </section>
    </div>
</template>
