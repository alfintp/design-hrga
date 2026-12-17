<script setup>
import { computed, reactive } from "vue";
import { ChevronDown } from "lucide-vue-next";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import StatCard from "@/components/app/StatCard.vue";

/*
 * Tab Summary Report di Production Approvals (aplikasi asli: summaryReport dari ProductionSummaryService). Isinya ringkasan form
 * enam bulan terakhir: jumlah form, disetujui, ditolak, dan approval rate, lalu laporan per bulan yang bisa dibuka (total waste
 * kemasan, total hasil produksi, dan daftar downtime). Total form diambil dari baris yang ada di halaman, bulan-bulan lainnya
 * adalah data contoh turunan, bukan dari aplikasi asli.
 */
const props = defineProps({ rows: { type: Array, required: true } });
const fmt = (n) => Number(n).toLocaleString("id-ID");
const BULAN = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
const now = new Date(2026, 11, 16);
const months = computed(() => {
    const done = props.rows.filter((r) => r.status === "approved" || r.status === "rejected");
    const base = Math.max(6, props.rows.length);
    return Array.from({ length: 6 }, (_, i) => {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const total = i === 0 ? props.rows.length : Math.round(base * (1.1 - i * 0.04) + ((i * 5) % 7));
        const rej = i === 0 ? done.filter((r) => r.status === "rejected").length : Math.max(1, Math.round(total * (0.08 + (i % 3) * 0.02)));
        const apr = i === 0 ? done.filter((r) => r.status === "approved").length : Math.round(total * 0.82);
        return { key: d.getFullYear() + "-" + d.getMonth(), month: BULAN[d.getMonth()] + " " + d.getFullYear(), total, apr, rej, waste: Math.round(140 + ((i * 37) % 90)), hasil: Math.round(18000 + ((i * 2911) % 6200)), dt: [["Mixer macet", 35 + i * 4], ["Ganti cetakan", 20 + i * 2], ["Menunggu bahan", 15 + i]].slice(0, 2 + (i % 2)) };
    });
});
const all = computed(() => months.value.reduce((s, m) => ({ total: s.total + m.total, apr: s.apr + m.apr, rej: s.rej + m.rej }), { total: 0, apr: 0, rej: 0 }));
const rate = computed(() => (all.value.total ? Math.round((all.value.apr / all.value.total) * 1000) / 10 : 0));
const open = reactive({});
const range = computed(() => months.value[months.value.length - 1].month + " s/d " + months.value[0].month);
</script>

<template>
    <div class="ps">
        <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard label="Total form" :value="fmt(all.total)" />
            <StatCard label="Disetujui" :value="fmt(all.apr)" tone="ok" />
            <StatCard label="Ditolak" :value="fmt(all.rej)" tone="bad" />
            <StatCard label="Approval rate" :value="rate + '%'" :tone="rate >= 80 ? 'ok' : 'wait'" />
        </div>
        <p class="tk-sub" role="status">Periode {{ range }} (6 bulan terakhir). Hanya bulan berjalan yang mengikuti data di halaman ini, bulan lain adalah data contoh.</p>

        <h2 class="da-h2">Laporan detail per bulan</h2>
        <p class="tk-sub">Buka satu bulan untuk melihat waste kemasan, hasil produksi, dan downtime.</p>
        <ul class="mg-cats">
            <li v-for="m in months" :key="m.key" class="ds-card">
                <button type="button" class="mg-cat" :aria-expanded="!!open[m.key]" :aria-controls="'ps-' + m.key" @click="open[m.key] = !open[m.key]">
                    <span class="mg-cat-t">{{ m.month }}</span>
                    <span class="ps-n">{{ m.total }} total</span>
                    <Badge variant="outline" class="ds-status" data-status="ok">{{ m.apr }} approved</Badge>
                    <Badge variant="outline" class="ds-status" data-status="bad">{{ m.rej }} rejected</Badge>
                    <ChevronDown class="mg-chev" aria-hidden="true" />
                </button>
                <div v-show="open[m.key]" :id="'ps-' + m.key" class="mg-cat-b" role="region" :aria-label="'Rincian ' + m.month" tabindex="0">
                    <dl class="ha-sum">
                        <div><dt>Total waste kemasan</dt><dd>{{ fmt(m.waste) }}</dd></div>
                        <div><dt>Total hasil produksi</dt><dd>{{ fmt(m.hasil) }}</dd></div>
                    </dl>
                    <Table class="min-w-[420px]">
                        <TableCaption class="sr-only">Downtime produksi {{ m.month }}. Data contoh.</TableCaption>
                        <TableHeader><TableRow><TableHead scope="col">Downtime produksi ({{ m.dt.length }})</TableHead><TableHead scope="col" class="text-right">Menit</TableHead></TableRow></TableHeader>
                        <TableBody><TableRow v-for="d in m.dt" :key="d[0]"><TableCell>{{ d[0] }}</TableCell><TableCell class="text-right">{{ d[1] }}</TableCell></TableRow></TableBody>
                    </Table>
                </div>
            </li>
        </ul>
    </div>
</template>
