<script setup>
import { computed, ref } from "vue";
import { Download, Eye, Search } from "lucide-vue-next";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import AppSelect from "@/components/app/AppSelect.vue";
import ChartDonut from "@/components/app/ChartDonut.vue";
import { useToast } from "@/components/app/useToast.js";
import { hrefFor } from "@/shims/router-state.js";

/*
 * Bagian "Summary Downtime" di tab Dashboard Produksi (Pages/Dashboard.vue di aplikasi asli): filter Kategori, Form, dan
 * pencarian; total menit; donat per kategori; rincian per kategori dan per form; lalu detail per tanggal dengan kolom
 * Shift, Form, Operator, ON, DONE, Kategori, Keterangan, dan tombol Detail ke daftar laporan. Data contoh.
 */
const props = defineProps({
    wilayah: { type: String, default: "all" },
    periode: { type: String, default: "6" },
});
const toast = useToast();
const fmt = (n) => Number(n).toLocaleString("id-ID", { maximumFractionDigits: 0 });
const OPR = ["Operator contoh A", "Operator contoh B", "Operator contoh C", "Operator contoh D"];
const FORMS = [["Check Sheet Mixing Mie", "sby", "sbyapp"], ["Check Sheet Mixing Cookies Blackmond", "sby", "sbyapp"], ["Data Material Packing Noodle & Pasta", "psn", "psnapp"], ["Formulir Filling dan Packing Bumbu", "psn", "psnapp"]];
const KATS = ["Mesin macet", "Menunggu bahan baku", "Ganti produk", "Perawatan terjadwal", "Listrik padam"];
const KET = ["Roller tersangkut adonan", "Bahan baku terlambat datang", "Pergantian ke produk berikutnya", "Pelumasan dan pengecekan rutin", "Aliran listrik terputus sesaat", "Sensor suhu perlu dikalibrasi"];
const MENIT = [35, 20, 45, 25, 15, 55, 30, 40];
const clock = (h, m) => String(h).padStart(2, "0") + ":" + String(m).padStart(2, "0");
const ALL = Array.from({ length: 28 }, (_, i) => {
    const [form, lok, list] = FORMS[i % 4];
    const mnt = MENIT[i % 8];
    const h = 6 + ((i * 3) % 14), m = (i * 7) % 4 * 15;
    const end = h * 60 + m + mnt;
    const d = new Date(2026, 11, 7 - Math.floor(i / 3) * 6);
    return { id: i, tanggal: d.toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" }), ord: d.getTime(), bulan: Math.floor((Math.floor(i / 3) * 6) / 30), shift: (i % 3) + 1, form, lok, list, who: OPR[i % 4], on: clock(h, m), done: clock(Math.floor(end / 60) % 24, end % 60), kategori: KATS[(i * 2) % 5], ket: KET[i % 6], menit: mnt };
});

const cat = ref("");
const frm = ref("");
const q = ref("");
const scoped = computed(() => ALL.filter((r) => r.bulan < Number(props.periode) && (props.wilayah === "all" || r.lok === props.wilayah)));
const rows = computed(() => scoped.value.filter((r) => (!cat.value || r.kategori === cat.value) && (!frm.value || r.form === frm.value) && (!q.value.trim() || (r.who + " " + r.ket + " " + r.kategori).toLowerCase().includes(q.value.trim().toLowerCase()))));
const catOpts = computed(() => [...new Set(scoped.value.map((r) => r.kategori))].map((v) => ({ value: v, label: v })));
const frmOpts = computed(() => [...new Set(scoped.value.map((r) => r.form))].map((v) => ({ value: v, label: v })));
const totalMenit = computed(() => rows.value.reduce((s, r) => s + r.menit, 0));
const group = (key) => {
    const g = {};
    rows.value.forEach((r) => { g[r[key]] ||= { count: 0, minutes: 0 }; g[r[key]].count++; g[r[key]].minutes += r.menit; });
    return Object.entries(g).sort((a, b) => b[1].minutes - a[1].minutes);
};
const byKat = computed(() => group("kategori"));
const byForm = computed(() => group("form"));
const COLORS = ["hsl(var(--chart-1))", "hsl(var(--chart-2))", "hsl(var(--chart-3))", "hsl(var(--chart-4))", "hsl(var(--chart-5))"];
const donut = computed(() => byKat.value.map(([label, v], i) => ({ label, value: v.minutes, color: COLORS[i % COLORS.length] })));
const perTanggal = computed(() => {
    const g = {};
    [...rows.value].sort((a, b) => b.ord - a.ord || a.shift - b.shift).forEach((r) => { (g[r.tanggal] ||= []).push(r); });
    return Object.entries(g);
});
const reset = () => { cat.value = ""; frm.value = ""; q.value = ""; };
const exportXls = () => toast.push({ kind: "ok", title: "Export Excel disimulasikan", description: "Berkas tidak diunduh. Data contoh." });
</script>

<template>
    <div class="flex flex-col gap-4 pt-1">
        <section class="ds-card dd-flt" aria-labelledby="dd-ft">
            <div class="dd-flt-h"><h3 id="dd-ft" class="prf-h">Filter Downtime</h3><Button type="button" variant="outline" size="sm" @click="reset">Reset Filter</Button></div>
            <div class="dd-flt-g">
                <div class="tk-fld"><Label for="dd-c">Filter Kategori</Label><AppSelect id="dd-c" v-model="cat" :options="catOpts" empty-label="Semua Kategori" /></div>
                <div class="tk-fld"><Label for="dd-f">Filter Form</Label><AppSelect id="dd-f" v-model="frm" :options="frmOpts" empty-label="Semua Form" /></div>
                <div class="tk-fld"><Label for="dd-q">Pencarian Custom</Label><div class="ds-flt-search"><Search aria-hidden="true" /><Input id="dd-q" v-model="q" type="search" placeholder="Ketik operator, deskripsi..." /></div></div>
            </div>
        </section>

        <div class="dd-h"><h3 class="prf-h">Summary Downtime</h3><Badge variant="outline">{{ fmt(totalMenit) }} Min</Badge></div>

        <div v-if="!rows.length" class="ds-card tk-empty"><p class="tk-empty-t">Tidak ada data downtime</p><p class="tk-sub">Ubah filter atau periode analisa untuk melihat data lain.</p></div>
        <template v-else>
            <div class="dd-sum">
                <section class="ds-card mg-chart" aria-labelledby="dd-bc"><h3 id="dd-bc" class="prf-h">Breakdown by Category</h3><ChartDonut :segments="donut" :total="totalMenit" total-label="menit" caption="Downtime per kategori dalam menit" /></section>
                <div class="dd-lists">
                    <section class="ds-card" aria-labelledby="dd-bk">
                        <h3 id="dd-bk" class="prf-h">Berdasarkan Kategori</h3>
                        <ul class="dd-bars">
                            <li v-for="[k, v] in byKat" :key="k"><div class="dd-bars-r"><span>{{ k }}</span><span class="tabular-nums">{{ v.count }}x, {{ fmt(v.minutes) }} Menit</span></div><div class="dd-bars-t" aria-hidden="true"><div class="dd-bars-f" :style="{ width: Math.min((v.minutes / (totalMenit || 1)) * 100, 100) + '%' }" /></div></li>
                        </ul>
                    </section>
                    <section class="ds-card" aria-labelledby="dd-bf">
                        <h3 id="dd-bf" class="prf-h">Berdasarkan Form</h3>
                        <ul class="dd-bars">
                            <li v-for="[k, v] in byForm" :key="k"><div class="dd-bars-r"><span>{{ k }}</span><span class="tabular-nums">{{ v.count }} Kejadian, {{ fmt(v.minutes) }}m</span></div></li>
                        </ul>
                    </section>
                </div>
            </div>

            <div class="dd-h"><h3 class="prf-h">Detail Downtime per Tanggal</h3><Button type="button" variant="outline" size="sm" @click="exportXls"><Download aria-hidden="true" />Export Excel</Button></div>
            <section v-for="[tgl, items] in perTanggal" :key="tgl" class="ds-card dq-wg" :aria-label="'Downtime ' + tgl">
                <h4 class="dq-wg-t">{{ tgl }} ({{ items.length }} kejadian)</h4>
                <div class="tk-tbl">
                    <Table style="min-width: 860px">
                        <TableCaption class="sr-only">Downtime tanggal {{ tgl }}. Data contoh.</TableCaption>
                        <TableHeader><TableRow>
                            <TableHead scope="col">Shift</TableHead><TableHead scope="col">Form</TableHead><TableHead scope="col">Operator</TableHead><TableHead scope="col">ON</TableHead><TableHead scope="col">DONE</TableHead><TableHead scope="col">Kategori</TableHead><TableHead scope="col">Keterangan</TableHead><TableHead scope="col" class="text-center">Aksi</TableHead>
                        </TableRow></TableHeader>
                        <TableBody>
                            <TableRow v-for="r in items" :key="r.id">
                                <TableCell>{{ r.shift }}</TableCell><TableCell>{{ r.form }}</TableCell><TableCell>{{ r.who }}</TableCell><TableCell class="tabular-nums">{{ r.on }}</TableCell><TableCell class="tabular-nums">{{ r.done }}</TableCell><TableCell>{{ r.kategori }}</TableCell><TableCell>{{ r.ket }}</TableCell>
                                <TableCell class="text-center"><Button as="a" size="sm" variant="outline" :href="hrefFor('/halaman/' + r.list)" :aria-label="'Lihat detail downtime ' + r.form + ' ' + r.tanggal" title="Lihat detail"><Eye aria-hidden="true" />Detail</Button></TableCell>
                            </TableRow>
                        </TableBody>
                    </Table>
                </div>
            </section>
        </template>
    </div>
</template>
