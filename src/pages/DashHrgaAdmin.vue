<script setup>
import { computed } from "vue";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import ChartGrouped from "@/components/app/ChartGrouped.vue";
import StatCard from "@/components/app/StatCard.vue";
import { hrefFor } from "@/shims/router-state.js";

/*
 * Panel "HRGA Admin Dashboard" di Dashboard Utama (Pages/Dashboard.vue aplikasi asli), khusus admin: ringkasan pemantauan sistem.
 * Isinya peringatan bila proses PHP hampir habis, empat kartu (kunjungan, pengunjung unik, user aktif, user login), lalu lalu
 * lintas harian dengan rata-rata, hari tertinggi dan terendah, halaman terpopuler, user paling aktif, dan rekap harian. Analisa
 * lengkapnya ada di halaman Server Analytics. Angka mengikuti periode yang dipilih di kepala halaman. Semua isi data contoh.
 */
const props = defineProps({ periode: { type: String, default: "6" }, pLabel: { type: String, required: true } });
const fmt = (n) => Number(n).toLocaleString("id-ID");
const f = computed(() => ({ 3: 0.5, 6: 1, 12: 1.95 })[props.periode]);
const N = computed(() => Math.min(14, Math.round(14 * f.value) || 7));
const harian = computed(() => Array.from({ length: N.value }, (_, i) => {
    const d = new Date(2026, 11, 16 - (N.value - 1 - i));
    const visits = 120 + ((i * 53) % 90);
    return { tgl: d, label: String(d.getDate()), visits, visitors: Math.round(visits * (0.55 + ((i * 7) % 5) / 40)) };
}));
const sum = (k) => harian.value.reduce((s, d) => s + d[k], 0);
const avg = computed(() => Math.round(sum("visits") / harian.value.length));
const hi = computed(() => Math.max(...harian.value.map((d) => d.visits)));
const lo = computed(() => Math.min(...harian.value.map((d) => d.visits)));
const chart = computed(() => harian.value.map((d) => ({ label: d.label, a: d.visits, b: d.visitors })));
const pages = [["dashboard", 0.28], ["approval-dokumen", 0.2], ["daily-activity", 0.17], ["booking", 0.12], ["kpi", 0.1]];
const topPages = computed(() => pages.map(([url, p]) => ({ url, visits: Math.round(sum("visits") * p) })));
const users = computed(() => ["Karyawan contoh A", "Karyawan contoh B", "Karyawan contoh C", "Karyawan contoh D"].map((name, i) => ({ name, division: ["HRGA", "Produksi", "QAQC", "Finance"][i], visits: Math.round(sum("visits") * [0.09, 0.07, 0.06, 0.05][i]) })));
const fmtDay = (d) => d.toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long" });
const procs = { used: 38, max: 40 };
const critical = procs.used >= procs.max - 2;
</script>

<template>
    <section class="ds-card dn" aria-labelledby="ha-h">
        <div class="mg-no-h">
            <div><h2 id="ha-h" class="da-h2">System Monitoring</h2><p class="tk-sub">Analitik infrastruktur dan keterlibatan pengguna, {{ pLabel }}. Hanya terlihat oleh admin.</p></div>
            <Badge variant="outline" class="ds-status" data-status="info">Admin Exclusive</Badge>
        </div>

        <div v-if="critical" class="ha-alert" role="alert">
            <p class="ha-alert-t">Kritis: proses PHP hampir habis</p>
            <p>Server memakai {{ procs.used }} dari {{ procs.max }} slot proses. Segera ditangani agar tidak muncul galat 503 Service Unavailable.</p>
        </div>

        <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard label="Total kunjungan" :value="fmt(sum('visits'))" />
            <StatCard label="Pengunjung unik" :value="fmt(sum('visitors'))" />
            <StatCard label="User aktif" :value="42" caption="dari 118 total" />
            <StatCard label="User login" :value="Math.round(31 * f)" />
        </div>

        <div>
            <h3 class="prf-h">Lalu lintas harian</h3>
            <ChartGrouped :data="chart" :names="['Kunjungan', 'Pengunjung unik']" :colors="[1, 3]" unit="" caption="Kunjungan dan pengunjung unik per hari" />
            <dl class="ha-sum">
                <div><dt>Rata-rata per hari</dt><dd>{{ fmt(avg) }}</dd></div>
                <div><dt>Hari tertinggi</dt><dd>{{ fmt(hi) }}</dd></div>
                <div><dt>Hari terendah</dt><dd>{{ fmt(lo) }}</dd></div>
            </dl>
        </div>

        <div class="grid gap-4 md:grid-cols-2">
            <div>
                <h3 class="prf-h">Halaman terpopuler</h3>
                <ol class="ha-rank">
                    <li v-for="(p, i) in topPages" :key="p.url"><span class="ha-n">{{ i + 1 }}</span><span class="ha-u">/{{ p.url }}</span><b>{{ fmt(p.visits) }}</b></li>
                </ol>
            </div>
            <div>
                <h3 class="prf-h">User paling aktif</h3>
                <ol class="ha-rank">
                    <li v-for="(u, i) in users" :key="u.name"><span class="ha-n">{{ i + 1 }}</span><span class="ha-u">{{ u.name }}<span class="tk-sub"> / {{ u.division }}</span></span><b>{{ fmt(u.visits) }}</b></li>
                </ol>
            </div>
        </div>

        <div class="mtct-tbl" role="region" aria-labelledby="ha-rk" tabindex="0">
            <h3 id="ha-rk" class="prf-h">Rekap harian</h3>
            <Table class="dn-t">
                <TableCaption class="sr-only">Rekap kunjungan harian pada periode terpilih. Data contoh.</TableCaption>
                <TableHeader><TableRow><TableHead scope="col">Tanggal</TableHead><TableHead scope="col" class="text-right">Kunjungan</TableHead><TableHead scope="col" class="text-right">Pengunjung unik</TableHead></TableRow></TableHeader>
                <TableBody>
                    <TableRow v-for="d in [...harian].reverse().slice(0, 7)" :key="d.label"><TableCell>{{ fmtDay(d.tgl) }}</TableCell><TableCell class="text-right">{{ fmt(d.visits) }}</TableCell><TableCell class="text-right">{{ fmt(d.visitors) }}</TableCell></TableRow>
                </TableBody>
            </Table>
        </div>

        <div><Button as="a" variant="outline" size="sm" :href="hrefFor('/halaman/server')">Buka Server Analytics</Button></div>
    </section>
</template>
