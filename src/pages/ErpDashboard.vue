<script setup>
import { computed, ref } from "vue";
import { RefreshCw } from "lucide-vue-next";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import AppDateInput from "@/components/app/AppDateInput.vue";
import ChartColumns from "@/components/app/ChartColumns.vue";
import PageHeader from "@/components/app/PageHeader.vue";
import StatCard from "@/components/app/StatCard.vue";
import { useToast } from "@/components/app/useToast.js";
import { hrefFor } from "@/shims/router-state.js";

/*
 * Modul Sales dan Distribution di ERP (Pages/Erp/Sales/Dashboard.vue di aplikasi asli), dibuka dari kartu Sales di halaman ERP Dashboard: ringkasan penjualan dari faktur
 * Accurate untuk satu periode. Pilihan periode cepat dan rentang tanggal, kartu ringkasan (penjualan, transaksi, SO belum ditutup,
 * faktur belum lunas), tren bulanan atau mingguan, dan faktur terbesar. Angka mengikuti periode yang dipilih. Data contoh.
 */
const toast = useToast();
const PRESET = [{ k: "bulan", l: "Bulan ini", f: 0.22 }, { k: "kuartal", l: "Kuartal ini", f: 0.62 }, { k: "tahun", l: "Tahun ini", f: 1 }, { k: "30", l: "30 hari terakhir", f: 0.26 }];
const preset = ref("tahun");
const from = ref("2026-01-01");
const to = ref("2026-12-07");
const trend = ref("bulan");
const f = computed(() => PRESET.find((p) => p.k === preset.value).f);
const rp = (n) => "Rp " + Math.round(n).toLocaleString("id-ID");
const juta = (n) => Math.round(n / 1e6);
const BULAN = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
const BASE = [412, 389, 455, 431, 478, 502, 466, 521, 497, 534, 548, 301];
const RANGE = { tahun: [0, 12], kuartal: [9, 12], bulan: [11, 12], 30: [10, 12] };
const bulanan = computed(() => {
    const [a, b] = RANGE[preset.value];
    return BASE.slice(a, b).map((v, i) => ({ label: BULAN[a + i], value: v }));
});
const mingguan = computed(() => Array.from({ length: preset.value === "bulan" ? 5 : 12 }, (_, i) => ({ label: "M" + (i + 1), value: 80 + ((i * 37) % 60) })));
const total = computed(() => 5534 * 1e6 * f.value);
const INV = [["INV/2026/11/0412", "30 Nov 2026", "PT Contoh Retail Nusantara", "Surabaya", 186500000], ["INV/2026/11/0398", "26 Nov 2026", "CV Contoh Makmur Jaya", "Pasuruan", 142300000], ["INV/2026/11/0377", "21 Nov 2026", "Toko Contoh Sentosa", "Surabaya", 118900000], ["INV/2026/11/0352", "17 Nov 2026", "Distributor Contoh Abadi", "Surabaya", 97400000], ["INV/2026/11/0341", "14 Nov 2026", "PT Contoh Retail Nusantara", "Pasuruan", 88200000], ["INV/2026/11/0319", "10 Nov 2026", "Minimarket Contoh Sejahtera", "Surabaya", 73600000]];
const stats = computed(() => [
    { label: "Total penjualan", value: rp(total.value), caption: "Dari faktur penjualan periode ini" },
    { label: "Transaksi", value: Math.round(1284 * f.value), unit: "faktur", caption: "Jumlah faktur terbit" },
    { label: "SO belum ditutup", value: Math.round(46 * Math.max(f.value, 0.4)), unit: "pesanan", tone: "wait", caption: "Pesanan penjualan masih terbuka" },
    { label: "Faktur belum lunas", value: Math.round(112 * Math.max(f.value, 0.4)), unit: "faktur", tone: "bad", caption: rp(total.value * 0.18) + " piutang" },
]);
const chart = computed(() => (trend.value === "bulan" ? bulanan.value : mingguan.value));
const apply = () => toast.push({ kind: "info", title: "Periode diterapkan", description: from.value + " sampai " + to.value + ". Data contoh." });
function setPreset(k) {
    preset.value = k;
    const t = new Date(2026, 11, 7);
    const s = { bulan: new Date(2026, 11, 1), kuartal: new Date(2026, 9, 1), tahun: new Date(2026, 0, 1), 30: new Date(2026, 10, 7) }[k];
    const y = (d) => d.toISOString().slice(0, 10);
    from.value = y(new Date(s.getTime() - s.getTimezoneOffset() * 60000));
    to.value = y(new Date(t.getTime() - t.getTimezoneOffset() * 60000));
}
</script>

<template>
    <div class="flex flex-col" :style="{ gap: 'calc(var(--gap) + 4px)' }">
        <PageHeader crumb="Utama / ERP Dashboard / Sales dan Distribution" :back-href="hrefFor('/halaman/erp')" back-label="Kembali ke ERP Dashboard" title="Sales dan Distribution" description="Ringkasan penjualan dari faktur Accurate untuk periode yang dipilih. Semua data di halaman ini adalah data contoh.">
            <template #actions><Button type="button" variant="outline" @click="toast.push({ kind: 'info', title: 'Sinkronisasi disimulasikan', description: 'Data contoh, tidak terhubung ke Accurate.' })"><RefreshCw aria-hidden="true" />Sync dan log sync</Button></template>
        </PageHeader>

        <section class="ds-card erp-f" aria-label="Periode">
            <div class="prf-seg" role="group" aria-label="Periode cepat"><button v-for="p in PRESET" :key="p.k" type="button" :aria-pressed="preset === p.k" @click="setPreset(p.k)">{{ p.l }}</button></div>
            <div class="erp-f-r">
                <div class="tk-fld"><Label for="erp-from">Dari tanggal</Label><AppDateInput id="erp-from" v-model="from" /></div>
                <div class="tk-fld"><Label for="erp-to">Sampai tanggal</Label><AppDateInput id="erp-to" v-model="to" /></div>
                <Button type="button" variant="default" @click="apply">Terapkan</Button>
                <Button type="button" variant="outline" @click="setPreset('tahun')">Reset</Button>
            </div>
        </section>

        <section class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-label="Ringkasan penjualan">
            <StatCard v-for="s in stats" :key="s.label" :label="s.label" :value="s.value" :unit="s.unit" :caption="s.caption" :tone="s.tone" />
        </section>

        <section class="ds-card erp-c" aria-labelledby="erp-tr">
            <div class="erp-c-h"><h2 id="erp-tr" class="da-h2">Tren penjualan</h2><div class="prf-seg" role="group" aria-label="Jenis tren"><button type="button" :aria-pressed="trend === 'bulan'" @click="trend = 'bulan'">Bulanan</button><button type="button" :aria-pressed="trend === 'minggu'" @click="trend = 'minggu'">Mingguan</button></div></div>
            <ChartColumns :data="chart" :caption="'Penjualan ' + (trend === 'bulan' ? 'bulanan' : 'mingguan') + ' dalam juta rupiah'" unit="jt" :color="1" />
        </section>

        <section class="ds-card erp-c" aria-labelledby="erp-in">
            <div class="erp-c-h"><h2 id="erp-in" class="da-h2">Faktur penjualan terbesar</h2><Badge variant="outline" class="ds-status" data-status="info">{{ INV.length }} faktur</Badge></div>
            <div class="tk-tbl">
                <Table class="min-w-[640px]">
                    <TableCaption class="sr-only">Faktur penjualan terbesar pada periode. Data contoh.</TableCaption>
                    <TableHeader><TableRow><TableHead scope="col">#</TableHead><TableHead scope="col">No Faktur</TableHead><TableHead scope="col">Tanggal</TableHead><TableHead scope="col">Customer</TableHead><TableHead scope="col">Cabang</TableHead><TableHead scope="col" class="text-right">Nominal</TableHead></TableRow></TableHeader>
                    <TableBody>
                        <TableRow v-for="(r, i) in INV" :key="r[0]"><TableCell>{{ i + 1 }}</TableCell><TableCell class="font-semibold whitespace-nowrap">{{ r[0] }}</TableCell><TableCell class="whitespace-nowrap">{{ r[1] }}</TableCell><TableCell>{{ r[2] }}</TableCell><TableCell>{{ r[3] }}</TableCell><TableCell class="text-right tabular-nums whitespace-nowrap">{{ rp(r[4] * Math.max(f, 0.5)) }}</TableCell></TableRow>
                    </TableBody>
                </Table>
            </div>
        </section>
    </div>
</template>
