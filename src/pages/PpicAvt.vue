<script setup>
import { computed, ref } from "vue";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import AppDateInput from "@/components/app/AppDateInput.vue";
import AppSelect from "@/components/app/AppSelect.vue";
import ChartDonut from "@/components/app/ChartDonut.vue";
import ChartGrouped from "@/components/app/ChartGrouped.vue";
import PageHeader from "@/components/app/PageHeader.vue";
import StatCard from "@/components/app/StatCard.vue";
import { routerState } from "@/shims/router-state.js";

/*
 * Actual vs Target (Production/PpicDashboard/Index.vue di aplikasi asli): pencapaian produksi terhadap target PPIC. Bagian dan
 * kolom mengikuti halaman asli: Pencapaian per Minggu, Capaian Target, Analisa per Kategori (Kategori, Target, Aktual, Gap,
 * % Achv), Matriks % Achievement per Kategori x Minggu, dan Pencapaian Semua SKU (SKU / Produk, Target, Aktual, Gap, % Achv,
 * Status). Filter Plant, Dari Tanggal, Sampai Tanggal. Menu PPIC memilih plant, menu Produksi SBY dan PSN mengunci plant.
 */
const id = computed(() => routerState.path.split("/")[2]);
const fixed = computed(() => ({ sbyavt: "SBY", psnavt: "PSN" })[id.value] || "");
const plant = ref(fixed.value);
const dari = ref("2026-11-01");
const sampai = ref("2026-12-07");
const applied = ref({ plant: fixed.value, dari: dari.value, sampai: sampai.value });
const plantOpts = [{ value: "SBY", label: "Surabaya (SBY)" }, { value: "PSN", label: "Pasuruan (PSN)" }];
const SKU = [["Cookies cokelat 500 gram", "Cookies", "SBY", 18400, 17920], ["Cookies keju 250 gram", "Cookies", "SBY", 14200, 12880], ["Cookies matcha 250 gram", "Cookies", "SBY", 9800, 9760], ["Rice crunch 100 gram", "Premix", "SBY", 7600, 6910], ["Mie kering 200 gram", "Noodle", "PSN", 21600, 20840], ["Mie kuah instan", "Noodle", "PSN", 12400, 10980], ["Pasta spaghetti 500 gram", "Pasta", "PSN", 11200, 10360], ["Tepung mocaf 1 kg", "Cassava Flour", "PSN", 13800, 13590]];
const f = computed(() => 1 + 0 * applied.value.dari.length);
const rows = computed(() => SKU.filter((s) => !applied.value.plant || s[2] === applied.value.plant).map(([nama, kat, pl, t, a]) => ({ nama, kat, pl, target: t, aktual: a })));
const sum = (arr, k) => arr.reduce((s, r) => s + r[k], 0);
const kategori = computed(() => [...new Set(rows.value.map((r) => r.kat))].map((k) => { const m = rows.value.filter((r) => r.kat === k); return { label: k, target: sum(m, "target"), aktual: sum(m, "aktual") }; }));
const total = computed(() => ({ target: sum(rows.value, "target"), aktual: sum(rows.value, "aktual") }));
const ach = (a, t) => (t ? (a / t) * 100 : 0);
const fmt = (n, d = 0) => Number(n).toLocaleString("id-ID", { minimumFractionDigits: d, maximumFractionDigits: d });
const MINGGU = ["W45", "W46", "W47", "W48", "W49", "W50"];
const mingguan = computed(() => MINGGU.map((label, i) => ({ label, a: (total.value.target / 6) * (0.9 + ((i * 3) % 5) / 25), b: (total.value.aktual / 6) * (0.88 + ((i * 7) % 6) / 28) })));
const matriks = computed(() => kategori.value.map((k, ki) => ({ label: k.label, w: MINGGU.map((_, i) => Math.round(ach(k.aktual, k.target) + (((ki + 1) * (i + 2)) % 9) - 4)) })));
const tone = (p) => (p >= 95 ? "ok" : p >= 85 ? "wait" : "bad");
const donut = computed(() => [{ label: "Tercapai (aktual)", value: Math.round(total.value.aktual), color: "hsl(var(--ok-ink))" }, { label: "Belum tercapai (gap)", value: Math.max(0, Math.round(total.value.target - total.value.aktual)), color: "hsl(var(--bad-ink))" }]);
const terapkan = () => (applied.value = { plant: plant.value || fixed.value, dari: dari.value, sampai: sampai.value });
const crumb = computed(() => (fixed.value === "SBY" ? "Produksi SBY" : fixed.value === "PSN" ? "Produksi PSN" : "PPIC") + " / Actual vs Target");
</script>

<template>
    <div class="flex flex-col" :style="{ gap: 'calc(var(--gap) + 4px)' }">
        <PageHeader :crumb="crumb" title="Dashboard Produksi: Actual vs Target" description="Perbandingan target produksi (PPIC) dengan aktual (Produktivitas & Efisiensi), per minggu, kategori, dan SKU. Semua data di halaman ini adalah data contoh." />
        <section class="ds-card erp-f" aria-label="Filter">
            <div class="erp-f-r">
                <div v-if="!fixed" class="tk-fld"><Label for="av-p">Plant</Label><AppSelect id="av-p" v-model="plant" :options="plantOpts" empty-label="Semua Plant" /></div>
                <div class="tk-fld"><Label for="av-d">Dari Tanggal</Label><AppDateInput id="av-d" v-model="dari" /></div>
                <div class="tk-fld"><Label for="av-s">Sampai Tanggal</Label><AppDateInput id="av-s" v-model="sampai" /></div>
                <Button type="button" variant="default" @click="terapkan">Terapkan</Button>
            </div>
            <p class="tk-sub" role="status">{{ applied.plant ? plantOpts.find((o) => o.value === applied.plant).label : "Semua Plant" }} / {{ applied.dari }} sampai {{ applied.sampai }}</p>
        </section>
        <section class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-label="Ringkasan">
            <StatCard label="Total target (pcs)" :value="fmt(total.target)" />
            <StatCard label="Total aktual (pcs)" :value="fmt(total.aktual)" />
            <StatCard label="% Achievement" :value="fmt(ach(total.aktual, total.target), 1) + '%'" :tone="tone(ach(total.aktual, total.target))" />
            <StatCard label="Gap ke target (pcs)" :value="fmt(total.target - total.aktual)" tone="bad" />
        </section>
        <div class="mg-charts">
            <section class="ds-card mg-chart" aria-labelledby="av-1"><h2 id="av-1" class="prf-h">Pencapaian per Minggu</h2><ChartGrouped :data="mingguan" caption="Target dan aktual produksi per minggu" /></section>
            <section class="ds-card mg-chart" aria-labelledby="av-2"><h2 id="av-2" class="prf-h">Capaian Target</h2><ChartDonut :segments="donut" :total="Math.round(ach(total.aktual, total.target))" total-label="% tercapai" caption="Capaian target produksi" /></section>
        </div>
        <section class="ds-card mg-chart" aria-labelledby="av-3">
            <h2 id="av-3" class="prf-h">Analisa per Kategori</h2>
            <div class="tk-tbl"><Table class="min-w-[480px]"><TableCaption class="sr-only">Analisa produksi per kategori. Data contoh.</TableCaption><TableHeader><TableRow><TableHead scope="col">Kategori</TableHead><TableHead scope="col" class="text-right">Target</TableHead><TableHead scope="col" class="text-right">Aktual</TableHead><TableHead scope="col" class="text-right">Gap</TableHead><TableHead scope="col" class="text-right">% Achv</TableHead></TableRow></TableHeader><TableBody><TableRow v-for="k in kategori" :key="k.label"><TableCell class="font-semibold">{{ k.label }}</TableCell><TableCell class="text-right tabular-nums">{{ fmt(k.target) }}</TableCell><TableCell class="text-right tabular-nums">{{ fmt(k.aktual) }}</TableCell><TableCell class="text-right tabular-nums mg-bad">{{ fmt(k.target - k.aktual) }}</TableCell><TableCell class="text-right tabular-nums">{{ fmt(ach(k.aktual, k.target), 2) }}%</TableCell></TableRow></TableBody></Table></div>
        </section>
        <section class="ds-card mg-chart" aria-labelledby="av-4">
            <h2 id="av-4" class="prf-h">Matriks % Achievement per Kategori x Minggu</h2>
            <div class="tk-tbl"><Table class="min-w-[560px]"><TableCaption class="sr-only">Persentase pencapaian per kategori dan minggu. Data contoh.</TableCaption><TableHeader><TableRow><TableHead scope="col">Kategori</TableHead><TableHead v-for="w in MINGGU" :key="w" scope="col" class="text-right">{{ w }}</TableHead></TableRow></TableHeader><TableBody><TableRow v-for="r in matriks" :key="r.label"><TableCell class="font-semibold">{{ r.label }}</TableCell><TableCell v-for="(p, i) in r.w" :key="i" class="text-right"><Badge variant="outline" class="ds-status" :data-status="tone(p)">{{ p }}%</Badge></TableCell></TableRow></TableBody></Table></div>
        </section>
        <section class="ds-card mg-chart" aria-labelledby="av-5">
            <h2 id="av-5" class="prf-h">Pencapaian Semua SKU</h2>
            <div class="tk-tbl"><Table class="min-w-[640px]"><TableCaption class="sr-only">Pencapaian semua SKU. Data contoh.</TableCaption><TableHeader><TableRow><TableHead scope="col">SKU / Produk</TableHead><TableHead scope="col" class="text-right">Target</TableHead><TableHead scope="col" class="text-right">Aktual</TableHead><TableHead scope="col" class="text-right">Gap</TableHead><TableHead scope="col" class="text-right">% Achv</TableHead><TableHead scope="col">Status</TableHead></TableRow></TableHeader><TableBody><TableRow v-for="r in rows" :key="r.nama"><TableCell class="font-semibold">{{ r.nama }}<p class="tk-sub">{{ r.pl }}</p></TableCell><TableCell class="text-right tabular-nums">{{ fmt(r.target) }}</TableCell><TableCell class="text-right tabular-nums">{{ fmt(r.aktual) }}</TableCell><TableCell class="text-right tabular-nums mg-bad">{{ fmt(r.target - r.aktual) }}</TableCell><TableCell class="text-right tabular-nums">{{ fmt(ach(r.aktual, r.target), 1) }}%</TableCell><TableCell><Badge variant="outline" class="ds-status" :data-status="tone(ach(r.aktual, r.target))">{{ ach(r.aktual, r.target) >= 95 ? "Tercapai" : ach(r.aktual, r.target) >= 85 ? "Mendekati target" : "Di bawah target" }}</Badge></TableCell></TableRow></TableBody></Table></div>
        </section>
    </div>
</template>
