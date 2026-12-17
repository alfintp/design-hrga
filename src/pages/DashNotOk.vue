<script setup>
import { computed, reactive, ref } from "vue";
import { ChevronDown } from "lucide-vue-next";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import AppTabs from "@/components/app/AppTabs.vue";
import StatCard from "@/components/app/StatCard.vue";

/*
 * Tiga ringkasan NOT OK di Dashboard Utama (Pages/Dashboard.vue aplikasi asli), dipisah per peran:
 * - MTC: butir NOT OK checksheet MTC, kartu per petugas dan tiga tab (Belum Ditugaskan, Sudah Ditugaskan, Selesai).
 * - Division Head: butir NOT OK dari laporan tim OB yang menunggu approval, kartu per petugas dan daftar per kategori
 *   yang bisa dibuka, tiap butir bertanda status penugasan.
 * - QAQC: parameter NOT OK per formulir untuk Surabaya dan Pasuruan, mengikuti filter Wilayah Kerja.
 * Semua isi adalah data contoh.
 */
const props = defineProps({ pLabel: { type: String, required: true }, wilayah: { type: String, default: "all" } });

const day = (n) => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + n); return d.toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" }); };

/* ===== MTC ===== */
const mtcTab = ref("belum");
const mtc = [
    { id: 1, comp: "Oli mesin genset", crit: "Level oli di antara batas minimum dan maksimum", notes: "Level di bawah batas minimum", loc: "Gedung utama", user: "Petugas MTC A", tgl: day(-2), st: "belum" },
    { id: 2, comp: "Tekanan pompa air", crit: "Tekanan stabil sesuai standar", notes: "Tekanan turun saat beban penuh", loc: "Rumah pompa", user: "Petugas MTC B", tgl: day(-3), st: "belum" },
    { id: 3, comp: "Kabel panel utama", crit: "Sambungan kencang, tanpa bekas panas", notes: "Bekas panas pada satu sambungan", loc: "Ruang panel", user: "Petugas MTC A", tgl: day(-4), st: "tugas", to: "Teknisi contoh", due: day(2) },
    { id: 4, comp: "Filter AC ruang kerja", crit: "Filter bersih dari debu", notes: "Filter kotor, aliran udara lemah", loc: "Kantor lantai 2", user: "Petugas MTC B", tgl: day(-6), st: "tugas", to: "Teknisi contoh", due: day(4) },
    { id: 5, comp: "Rem darurat lift barang", crit: "Rem menahan beban uji", notes: "Rem terasa longgar", loc: "Gudang", user: "Petugas MTC A", tgl: day(-9), st: "selesai", to: "Teknisi contoh", due: day(-3) },
    { id: 6, comp: "Terminal aki genset", crit: "Terminal bersih, tidak berkarat", notes: "Terminal berkarat", loc: "Gedung utama", user: "Petugas MTC B", tgl: day(-12), st: "selesai", to: "Teknisi contoh", due: day(-6) },
];
const mtcCount = (s) => mtc.filter((x) => x.st === s).length;
const mtcUsers = computed(() => ["Petugas MTC A", "Petugas MTC B"].map((u) => { const l = mtc.filter((x) => x.user === u); return { u, total: l.length, ass: l.filter((x) => x.st !== "belum").length, done: l.filter((x) => x.st === "selesai").length }; }));
const mtcTabs = computed(() => [{ value: "belum", label: "Belum Ditugaskan", count: mtcCount("belum") }, { value: "tugas", label: "Sudah Ditugaskan", count: mtcCount("tugas") }, { value: "selesai", label: "Selesai", count: mtcCount("selesai") }]);

/* ===== Division Head ===== */
const dhCat = [
    { n: "Pengecekan Toilet", items: [["Lantai toilet", "Lantai bersih dan kering", "Toilet lantai 1", "Petugas OB A", "belum"], ["Kloset", "Bersih tanpa noda", "Toilet lantai 2", "Petugas OB B", "tugas"]] },
    { n: "Pengecekan Ruangan", items: [["Meja kerja", "Bebas debu", "Kantor lantai 2", "Petugas OB A", "selesai"], ["Jendela", "Kaca bersih", "Ruang meeting", "Petugas OB C", "belum"], ["Tempat sampah", "Tidak penuh", "Lobi", "Petugas OB C", "tugas"]] },
    { n: "Pengecekan Wastafel", items: [["Keran", "Tidak bocor", "Kantin", "Petugas OB B", "selesai"]] },
];
const dhOpen = reactive({});
const dhAll = dhCat.flatMap((c) => c.items);
const dhNum = (s) => dhAll.filter((x) => x[4] === s).length;
const dhUsers = computed(() => ["Petugas OB A", "Petugas OB B", "Petugas OB C"].map((u) => ({ u, total: dhAll.filter((x) => x[3] === u).length })));
const ST = { belum: ["bad", "Belum ditugaskan"], tugas: ["wait", "Ditugaskan"], selesai: ["ok", "Selesai"] };

/* ===== QAQC ===== */
const qOpen = reactive({});
const qaqc = {
    sby: { nama: "QAQC Surabaya (SBY)", forms: [
        { label: "Checksheet Cookies", rows: [[day(-1), "Operator contoh A", "Line 1, batch C-2611", ["Berat di bawah standar"]], [day(-3), "Operator contoh B", "Line 2, batch C-2609", ["Warna terlalu gelap", "Retak di tepi"]]] },
        { label: "Cek Metal Detector", rows: [[day(-2), "Operator contoh C", "Mesin MD-02", ["Sensitivitas di bawah batas"]]] },
    ] },
    psn: { nama: "QAQC Pasuruan (PSN)", forms: [
        { label: "Checksheet Mie", rows: [[day(-1), "Operator contoh D", "Line 3, batch M-2604", ["Kadar air di atas standar"]], [day(-5), "Operator contoh E", "Line 3, batch M-2601", ["Panjang tidak seragam"]]] },
        { label: "Checksheet Pasta", rows: [] },
    ] },
};
const lokasi = computed(() => (props.wilayah === "all" ? ["sby", "psn"] : [props.wilayah]));
const total = (k) => qaqc[k].forms.reduce((s, f) => s + f.rows.length, 0);
const qTotal = computed(() => lokasi.value.reduce((s, k) => s + total(k), 0));
</script>

<template>
    <section class="ds-card dn" aria-labelledby="dn-mtc-h">
        <div class="mg-no-h">
            <div><h2 id="dn-mtc-h" class="da-h2">Summary Laporan NOT OK, MTC</h2><p class="tk-sub">{{ pLabel }}</p></div>
            <Badge variant="outline" class="ds-status" data-status="bad">{{ mtc.length }} item NOT OK</Badge>
        </div>
        <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard label="Total NOT OK" :value="mtc.length" tone="bad" />
            <StatCard label="Sudah ditugaskan" :value="mtcCount('tugas') + mtcCount('selesai')" />
            <StatCard label="Tugas selesai" :value="mtcCount('selesai')" tone="ok" />
            <StatCard label="Belum ditugaskan" :value="mtcCount('belum')" tone="bad" />
        </div>
        <ul class="dn-users">
            <li v-for="x in mtcUsers" :key="x.u" class="dn-user"><span class="dn-av" aria-hidden="true">{{ x.u.charAt(x.u.length - 1) }}</span><div><p class="dn-un">{{ x.u }}</p><p class="tk-sub">{{ x.total }} NOT OK. Ditugaskan {{ x.ass }}, selesai {{ x.done }}.</p></div></li>
        </ul>
        <AppTabs v-model="mtcTab" label="Status penugasan NOT OK MTC" :tabs="mtcTabs">
            <template #default="{ value }">
                <div class="mtct-tbl" role="region" aria-label="Daftar butir NOT OK MTC" tabindex="0">
                    <Table class="dn-t">
                        <TableCaption class="sr-only">Butir NOT OK MTC berstatus {{ mtcTabs.find((t) => t.value === value).label }}. Data contoh.</TableCaption>
                        <TableHeader><TableRow><TableHead scope="col">Komponen dan kriteria</TableHead><TableHead scope="col">Lokasi</TableHead><TableHead scope="col">Pengecek</TableHead><TableHead scope="col">Tanggal</TableHead><TableHead v-if="value !== 'belum'" scope="col">Ditugaskan ke</TableHead></TableRow></TableHeader>
                        <TableBody>
                            <TableRow v-for="x in mtc.filter((r) => r.st === value)" :key="x.id">
                                <TableCell><b>{{ x.comp }}</b><span class="tk-sub mg-sub">{{ x.crit }}</span><span class="tk-sub mg-sub">Catatan: {{ x.notes }}</span></TableCell>
                                <TableCell>{{ x.loc }}</TableCell><TableCell>{{ x.user }}</TableCell><TableCell class="whitespace-nowrap">{{ x.tgl }}</TableCell>
                                <TableCell v-if="value !== 'belum'">{{ x.to }}<span class="tk-sub mg-sub">Tenggat {{ x.due }}</span></TableCell>
                            </TableRow>
                            <TableRow v-if="!mtc.some((r) => r.st === value)"><TableCell :colspan="value === 'belum' ? 4 : 5" class="dn-empty">Tidak ada butir pada status ini.</TableCell></TableRow>
                        </TableBody>
                    </Table>
                </div>
            </template>
        </AppTabs>
    </section>

    <section class="ds-card dn" aria-labelledby="dn-dh-h">
        <div class="mg-no-h">
            <div><h2 id="dn-dh-h" class="da-h2">Summary Laporan NOT OK, Pending Approval</h2><p class="tk-sub">{{ pLabel }}. Dari laporan tim OB Anda.</p></div>
            <Badge variant="outline" class="ds-status" data-status="bad">{{ dhAll.length }} item NOT OK</Badge>
        </div>
        <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard label="Total NOT OK" :value="dhAll.length" tone="bad" />
            <StatCard label="Sudah ditugaskan" :value="dhNum('tugas') + dhNum('selesai')" />
            <StatCard label="Tugas selesai" :value="dhNum('selesai')" tone="ok" />
            <StatCard label="Belum ditugaskan" :value="dhNum('belum')" tone="bad" />
        </div>
        <ul class="dn-users">
            <li v-for="x in dhUsers" :key="x.u" class="dn-user"><span class="dn-av" aria-hidden="true">{{ x.u.charAt(x.u.length - 1) }}</span><div><p class="dn-un">{{ x.u }}</p><p class="tk-sub">{{ x.total }} NOT OK</p></div></li>
        </ul>
        <ul class="mg-cats">
            <li v-for="(c, i) in dhCat" :key="c.n" class="ds-card">
                <button type="button" class="mg-cat" :aria-expanded="!!dhOpen[i]" :aria-controls="'dn-dh-' + i" @click="dhOpen[i] = !dhOpen[i]">
                    <span class="mg-cat-t">{{ c.n }}</span><Badge variant="outline" class="ds-status" data-status="bad">{{ c.items.length }} NOT OK</Badge><ChevronDown class="mg-chev" aria-hidden="true" />
                </button>
                <div v-show="dhOpen[i]" :id="'dn-dh-' + i" class="mg-cat-b" role="region" :aria-label="'Butir ' + c.n" tabindex="0">
                    <Table class="min-w-[640px]">
                        <TableCaption class="sr-only">Butir NOT OK untuk {{ c.n }}. Data contoh.</TableCaption>
                        <TableHeader><TableRow><TableHead scope="col">Komponen dan kriteria</TableHead><TableHead scope="col">Lokasi</TableHead><TableHead scope="col">Pengecek</TableHead><TableHead scope="col">Status</TableHead></TableRow></TableHeader>
                        <TableBody>
                            <TableRow v-for="x in c.items" :key="x[0] + x[2]"><TableCell><b>{{ x[0] }}</b><span class="tk-sub mg-sub">{{ x[1] }}</span></TableCell><TableCell>{{ x[2] }}</TableCell><TableCell>{{ x[3] }}</TableCell><TableCell><Badge variant="outline" class="ds-status" :data-status="ST[x[4]][0]">{{ ST[x[4]][1] }}</Badge></TableCell></TableRow>
                        </TableBody>
                    </Table>
                </div>
            </li>
        </ul>
    </section>

    <section class="ds-card dn" aria-labelledby="dn-q-h">
        <div class="mg-no-h">
            <div><h2 id="dn-q-h" class="da-h2">Summary NOT OK, QAQC</h2><p class="tk-sub">Laporan dengan parameter NOT OK QAQC, {{ pLabel }}.</p></div>
            <Badge variant="outline" class="ds-status" :data-status="qTotal ? 'bad' : 'ok'">{{ qTotal }} NOT OK</Badge>
        </div>
        <div v-for="k in lokasi" :key="k" class="dn-loc">
            <div class="mg-team-h"><h3 class="da-h2">{{ qaqc[k].nama }}</h3><Badge variant="outline" class="ds-status" :data-status="total(k) ? 'bad' : 'ok'">{{ total(k) }} item ditemukan</Badge></div>
            <ul class="mg-cats">
                <li v-for="(f, i) in qaqc[k].forms" :key="f.label" class="ds-card">
                    <button type="button" class="mg-cat" :aria-expanded="!!qOpen[k + i]" :aria-controls="'dn-q-' + k + i" @click="qOpen[k + i] = !qOpen[k + i]">
                        <span class="mg-cat-t">{{ f.label }}</span><Badge variant="outline" class="ds-status" :data-status="f.rows.length ? 'bad' : 'ok'">{{ f.rows.length }} Item</Badge><ChevronDown class="mg-chev" aria-hidden="true" />
                    </button>
                    <div v-show="qOpen[k + i]" :id="'dn-q-' + k + i" class="mg-cat-b" role="region" :aria-label="'Temuan ' + f.label" tabindex="0">
                        <Table class="min-w-[640px]">
                            <TableCaption class="sr-only">Temuan NOT OK untuk {{ f.label }}. Data contoh.</TableCaption>
                            <TableHeader><TableRow><TableHead scope="col">Tanggal</TableHead><TableHead scope="col">Operator</TableHead><TableHead scope="col">Detail</TableHead><TableHead scope="col">Parameter Not OK</TableHead></TableRow></TableHeader>
                            <TableBody>
                                <TableRow v-for="r in f.rows" :key="r[0] + r[2]"><TableCell class="whitespace-nowrap">{{ r[0] }}</TableCell><TableCell>{{ r[1] }}</TableCell><TableCell>{{ r[2] }}</TableCell><TableCell><span v-for="p in r[3]" :key="p" class="dn-p"><Badge variant="outline" class="ds-status" data-status="bad">{{ p }}</Badge></span></TableCell></TableRow>
                                <TableRow v-if="!f.rows.length"><TableCell colspan="4" class="dn-empty">Tidak ada item NOT OK</TableCell></TableRow>
                            </TableBody>
                        </Table>
                    </div>
                </li>
            </ul>
        </div>
    </section>
</template>
