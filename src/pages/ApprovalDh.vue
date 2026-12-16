<script setup>
import { computed, reactive, ref, watch } from "vue";
import { DialogClose, DialogContent, DialogDescription, DialogOverlay, DialogPortal, DialogRoot, DialogTitle } from "reka-ui";
import { ChevronDown, ChevronRight, X } from "lucide-vue-next";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import AppDateInput from "@/components/app/AppDateInput.vue";
import AppSelect from "@/components/app/AppSelect.vue";
import AppTabs from "@/components/app/AppTabs.vue";
import PageHeader from "@/components/app/PageHeader.vue";
import StatCard from "@/components/app/StatCard.vue";
import { useToast } from "@/components/app/useToast.js";
import { hrefFor, routerState } from "@/shims/router-state.js";
import { CAT, DC_ITEMS, DC_LOK, JENIS_MOBIL } from "@/pages/modul/ga.js";
import { dayOf } from "@/pages/modul/util.js";

/*
 * Persetujuan Laporan (Head Dept): DivisionHeadApproval/Index.vue dan Detail.vue di aplikasi asli. Head Dept menyetujui laporan
 * Digital Checklist yang sudah disetujui tier 1. Tiga tab: Laporan Pending (dikelompokkan per tanggal, ada Select All Approve),
 * Summary Not OK (per kategori), dan Riwayat Laporan. Lihat Detail membuka halaman sendiri (#/halaman/appdh/<id>), Approve dan
 * Reject berupa dialog catatan. Data contoh di memori halaman, butir pengecekan diturunkan dari kategori.
 */
const toast = useToast();
const say = (title, description = "") => toast.push({ kind: "ok", title, description: description + " Data contoh, tidak tersimpan ke server." });
const MIN_REASON = 10;
const PER_PAGE = 3;
const PERIODE = "Desember 2026";

const dayAgo = (n, h = 9, m = 15) => new Date(2026, 11, 15 - n, h, m);
const isoOf = (d) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
const plantOf = (i) => (i % 2 ? "Pasuruan" : "Surabaya SIER");
const lokOf = (i) => DC_LOK[plantOf(i)][i % 5];
const NOK_KET = ["Perlu perbaikan segera.", "Ada kerusakan ringan.", "Tidak berfungsi normal.", "Perlu penggantian komponen."];
const NAMA_IN = ["Petugas contoh A", "Petugas contoh B", "Petugas contoh C"];
const NAMA_T1 = ["Leader contoh A", "Leader contoh B"];

const mk = (i, daysAgo, dh, o = {}) => {
    const kat = CAT[i % CAT.length], ok = i % 4 !== 0;
    const daftar = DC_ITEMS[kat], gagal = ok ? -1 : i % daftar.length;
    return {
        id: "dh" + i, no: i, kat, shift: (i % 3) + 1, plant: plantOf(i), lokasi: lokOf(i), by: NAMA_IN[i % 3], t1: NAMA_T1[i % 2],
        at: dayAgo(daysAgo), t1At: dayAgo(daysAgo, 13, 40), ok, nokIdx: gagal, ket: ok ? "" : NOK_KET[i % 4], mobil: kat === "Pengecekan Kendaraan" ? JENIS_MOBIL[i % JENIS_MOBIL.length] : "",
        dh, dhBy: dh === "pending" ? "" : "Head Dept contoh", dhAt: dh === "pending" ? null : dayAgo(Math.max(daysAgo - 1, 0), 15, 5), dhNote: o.note || "", expired: !!o.expired,
    };
};
/* Pending: 22 laporan di 6 tanggal, satu laporan sudah kedaluwarsa. Riwayat: 8 disetujui dan 4 ditolak. */
const DAYS = [0, 0, 0, 0, 1, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 4, 4, 4, 5, 5, 5];
const store = reactive([
    ...DAYS.map((d, k) => mk(k + 1, d, "pending")),
    mk(40, 24, "pending", { expired: true }),
    ...Array.from({ length: 8 }, (_, k) => mk(50 + k, 6 + k, "approved", { note: k % 2 ? "" : "Lanjutkan." })),
    ...Array.from({ length: 4 }, (_, k) => mk(70 + k, 9 + k, "rejected", { note: "Data lokasi kurang jelas, mohon ulangi pengecekan." })),
]);
const butir = (r) => DC_ITEMS[r.kat].map(([n, krit], k) => [k + 1, n, krit, r.nokIdx === k ? "NOT OK" : "OK", r.nokIdx === k ? r.ket : "-"]);
const nokText = (r) => (r.nokIdx < 0 ? "" : DC_ITEMS[r.kat][r.nokIdx][0]);
const DH = { pending: { label: "Menunggu Approval", tone: "wait" }, approved: { label: "Approved", tone: "ok" }, rejected: { label: "Rejected", tone: "bad" } };

const pendingAll = computed(() => store.filter((r) => r.dh === "pending"));
const histAll = computed(() => store.filter((r) => r.dh !== "pending"));
const nokAll = computed(() => pendingAll.value.filter((r) => r.nokIdx >= 0));

/* ===== filter ===== */
const draft = reactive({ kat: "", from: "", to: "" });
const applied = reactive({ kat: "", from: "", to: "" });
const katOpts = CAT.map((c) => ({ value: c, label: c.replace("Pengecekan ", "") }));
const inFilter = (r) => (!applied.kat || r.kat === applied.kat) && (!applied.from || isoOf(r.at) >= applied.from) && (!applied.to || isoOf(r.at) <= applied.to);
const terapkan = () => { Object.assign(applied, draft); page.value = 1; };
const reset = () => { Object.assign(draft, { kat: "", from: "", to: "" }); terapkan(); };

const tab = ref("pending");
const histPill = ref("all");
const tabs = computed(() => [{ value: "pending", label: "Laporan Pending", count: pendingAll.value.filter(inFilter).length }, { value: "notok", label: "Summary Not OK", count: nokAll.value.filter(inFilter).length }, { value: "hist", label: "Riwayat Laporan", count: histAll.value.filter(inFilter).length }]);

/* ===== tab pending: kelompok per tanggal ===== */
const page = ref(1);
const groups = computed(() => {
    const m = new Map();
    for (const r of pendingAll.value.filter(inFilter).sort((a, b) => b.at - a.at || a.no - b.no)) {
        const k = isoOf(r.at);
        if (!m.has(k)) m.set(k, { key: k, date: r.at, rows: [] });
        m.get(k).rows.push(r);
    }
    return [...m.values()];
});
const pageCount = computed(() => Math.max(1, Math.ceil(groups.value.length / PER_PAGE)));
const pageGroups = computed(() => groups.value.slice((page.value - 1) * PER_PAGE, page.value * PER_PAGE));
const closed = reactive({});
const shiftCount = (g, s) => g.rows.filter((r) => r.shift === s).length;
const bulkable = (g) => g.rows.filter((r) => r.nokIdx < 0 && !r.expired);

/* ===== tab not ok ===== */
const nokGroups = computed(() => CAT.map((c) => ({ kat: c, rows: nokAll.value.filter((r) => r.kat === c && inFilter(r)).sort((a, b) => b.at - a.at) })).filter((g) => g.rows.length));
const nokClosed = reactive({});

/* ===== tab riwayat ===== */
const histRows = computed(() => histAll.value.filter(inFilter).filter((r) => histPill.value === "all" || r.dh === histPill.value).sort((a, b) => b.dhAt - a.dhAt));
const histCount = (s) => histAll.value.filter(inFilter).filter((r) => s === "all" || r.dh === s).length;

/* ===== ringkasan ===== */
const stats = computed(() => [
    { label: "Pending Approval", value: pendingAll.value.length, tone: "wait" },
    { label: "Approved (Bulan Ini)", value: histAll.value.filter((r) => r.dh === "approved").length, tone: "ok" },
    { label: "Total Aksi (All Time)", value: histAll.value.length },
]);

/* ===== keputusan ===== */
const dlg = ref(null); // { type: "approve" | "reject" | "bulk", row, group }
const note = ref("");
const err = ref("");
const open = (type, row, group = null) => { dlg.value = { type, row, group }; note.value = ""; err.value = ""; };
const close = () => { dlg.value = null; };
const tglText = (d) => dayOf(d) + ", " + String(d.getHours()).padStart(2, "0") + "." + String(d.getMinutes()).padStart(2, "0");

function submit() {
    const { type, row, group } = dlg.value;
    if (type === "reject") {
        const n = note.value.trim();
        if (!n) return void (err.value = "Alasan reject harus diisi!");
        if (n.length < MIN_REASON) return void (err.value = "Alasan reject minimal " + MIN_REASON + " karakter!");
    }
    const when = new Date(2026, 11, 15, 10, 30);
    if (type === "bulk") {
        const list = bulkable(group);
        list.forEach((r) => Object.assign(r, { dh: "approved", dhBy: "Head Dept contoh", dhAt: when, dhNote: note.value.trim() }));
        say(list.length + " laporan disetujui", "Tanggal " + dayOf(group.date) + ".");
    } else {
        Object.assign(row, { dh: type === "approve" ? "approved" : "rejected", dhBy: "Head Dept contoh", dhAt: when, dhNote: note.value.trim() });
        say(type === "approve" ? "Laporan disetujui" : "Laporan ditolak", row.kat + ", " + dayOf(row.at) + ".");
    }
    close();
}
watch(tab, () => { page.value = 1; });

/* ===== detail ===== */
const detailId = computed(() => routerState.path.split("/")[3] || "");
const detail = computed(() => (detailId.value ? store.find((r) => r.id === detailId.value) : null));
const back = hrefFor("/halaman/appdh");
</script>

<template>
    <div v-if="detailId && !detail" class="tk-empty"><p class="tk-empty-t">Laporan tidak ditemukan</p><p>Laporan yang dicari tidak ada atau sudah dihapus.</p><Button as="a" variant="outline" class="mt-3" :href="back">Kembali ke Daftar Approval</Button></div>

    <div v-else-if="detail" class="flex flex-col" :style="{ gap: 'calc(var(--gap) + 4px)' }">
        <PageHeader :back-href="back" back-label="Kembali ke Daftar Approval" crumb="General Affairs / Approval Division Head" title="Detail Persetujuan Laporan" :description="detail.kat + ', ' + dayOf(detail.at) + '. Data contoh, bukan data asli.'" />

        <article class="ck-sheet" :aria-label="'Lembar ' + detail.kat">
            <header class="ck-top"><p class="ck-doc">Checksheet {{ detail.kat.replace("Pengecekan ", "") }}</p><p class="tk-sub">HRGA Division</p></header>
            <dl class="dh-meta">
                <div><dt>Tanggal</dt><dd>{{ dayOf(detail.at) }}</dd></div>
                <div><dt>Periode</dt><dd>{{ dayOf(detail.at).slice(3) }}</dd></div>
                <div><dt>Sub Kategori</dt><dd>{{ detail.kat.replace("Pengecekan ", "") }}</dd></div>
                <div><dt>Plant</dt><dd>{{ detail.plant }}</dd></div>
                <div><dt>Lokasi</dt><dd>{{ detail.lokasi }}</dd></div>
                <template v-if="detail.mobil"><div><dt>Jenis Mobil</dt><dd>{{ detail.mobil }}</dd></div><div><dt>Bensin</dt><dd>50%</dd></div></template>
                <div><dt>Shift</dt><dd>Shift {{ detail.shift }}</dd></div>
            </dl>
            <section class="ck-sec" aria-labelledby="dh-bt">
                <h2 id="dh-bt">Butir pengecekan</h2>
                <div class="tk-tbl">
                    <Table style="min-width: 640px">
                        <TableCaption class="sr-only">Butir pengecekan {{ detail.kat }}. Data contoh.</TableCaption>
                        <TableHeader><TableRow><TableHead scope="col">No</TableHead><TableHead scope="col">Komponen Pengecekan</TableHead><TableHead scope="col">Kriteria Pemeriksaan</TableHead><TableHead scope="col">Hasil</TableHead><TableHead scope="col">Catatan</TableHead></TableRow></TableHeader>
                        <TableBody>
                            <TableRow v-for="b in butir(detail)" :key="b[0]"><TableCell>{{ b[0] }}</TableCell><TableCell class="font-medium">{{ b[1] }}</TableCell><TableCell>{{ b[2] }}</TableCell><TableCell><Badge variant="outline" class="ds-status" :data-status="b[3] === 'OK' ? 'ok' : 'bad'">{{ b[3] }}</Badge></TableCell><TableCell>{{ b[4] }}</TableCell></TableRow>
                        </TableBody>
                    </Table>
                </div>
            </section>
            <dl class="dh-sign">
                <div><dt>Dibuat oleh</dt><dd>{{ detail.by }}</dd><dd class="tk-sub">{{ tglText(detail.at) }}</dd></div>
                <div><dt>Mengetahui (Tier 1)</dt><dd>{{ detail.t1 }}</dd><dd class="tk-sub">{{ tglText(detail.t1At) }}</dd></div>
            </dl>
        </article>

        <section class="ds-card dh-pad" aria-labelledby="dh-rw">
            <h2 id="dh-rw" class="prf-h">Riwayat Approval</h2>
            <ol class="dh-hist">
                <li><Badge variant="outline" class="ds-status" data-status="ok">Tier 1: Approved</Badge><span>{{ detail.t1 }}</span><span class="tk-sub">{{ tglText(detail.t1At) }}</span></li>
                <li v-if="detail.dh !== 'pending'">
                    <Badge variant="outline" class="ds-status" :data-status="DH[detail.dh].tone">Division Head: {{ DH[detail.dh].label }}</Badge><span>{{ detail.dhBy }}</span><span class="tk-sub">{{ tglText(detail.dhAt) }}</span>
                    <p v-if="detail.dhNote" class="dh-note">{{ detail.dh === "rejected" ? "Alasan" : "Catatan" }}: {{ detail.dhNote }}</p>
                </li>
                <li v-else><Badge variant="outline" class="ds-status" data-status="wait">Menunggu Approval Division Head</Badge></li>
            </ol>
        </section>

        <section v-if="detail.dh === 'pending'" class="ds-card dh-pad" aria-labelledby="dh-aksi">
            <h2 id="dh-aksi" class="prf-h">Aksi Division Head</h2>
            <p v-if="detail.expired" class="tk-sub" role="status">Expired Laporan Silhakan Menghubungi Admin IT. Anda hanya bisa Lihat detail.</p>
            <div v-else class="dh-btns"><Button type="button" variant="outline" @click="open('reject', detail)">Reject</Button><Button type="button" variant="default" @click="open('approve', detail)">Approve</Button></div>
        </section>
    </div>

    <div v-else class="flex flex-col" :style="{ gap: 'calc(var(--gap) + 4px)' }">
        <PageHeader crumb="General Affairs / Approval Division Head" title="Persetujuan Laporan (Head Dept)" description="Tinjau laporan Digital Checklist yang sudah disetujui tier 1, lalu setujui atau tolak. Semua data di halaman ini adalah data contoh." />

        <section class="ds-card dh-pad" aria-labelledby="dh-rs">
            <h2 id="dh-rs" class="prf-h">Ringkasan Aksi Approval Anda</h2>
            <p class="tk-sub">Periode {{ PERIODE }}</p>
            <div class="dh-stats"><StatCard v-for="s in stats" :key="s.label" :label="s.label" :value="s.value" :tone="s.tone" /></div>
        </section>

        <section class="ds-card dh-pad" aria-labelledby="dh-fl">
            <h2 id="dh-fl" class="prf-h">Filter Laporan</h2>
            <form class="dh-flt" @submit.prevent="terapkan">
                <div class="tk-fld"><Label for="dh-kat">Kategori</Label><AppSelect id="dh-kat" v-model="draft.kat" :options="katOpts" empty-label="Semua Kategori" /></div>
                <div class="tk-fld"><Label for="dh-dari">Tanggal Mulai</Label><AppDateInput id="dh-dari" v-model="draft.from" /></div>
                <div class="tk-fld"><Label for="dh-sampai">Tanggal Berakhir</Label><AppDateInput id="dh-sampai" v-model="draft.to" /></div>
                <div class="dh-btns"><Button type="submit" variant="default">Terapkan</Button><Button type="button" variant="outline" @click="reset">Reset</Button></div>
            </form>
        </section>

        <AppTabs v-model="tab" :tabs="tabs" label="Daftar laporan">
            <template #pending>
                <p v-if="!groups.length" class="tk-empty"><span class="tk-empty-t">Tidak ada laporan yang perlu di-review.</span></p>
                <div v-else class="flex flex-col" :style="{ gap: 'var(--gap)' }">
                    <section v-for="g in pageGroups" :key="g.key" class="ds-card dh-grp" :aria-label="'Laporan tanggal ' + dayOf(g.date)">
                        <div class="dh-gh">
                            <button type="button" class="dh-tgl" :aria-expanded="!closed[g.key]" @click="closed[g.key] = !closed[g.key]"><component :is="closed[g.key] ? ChevronRight : ChevronDown" aria-hidden="true" />{{ dayOf(g.date) }}</button>
                            <span class="dh-chips"><span v-for="s in [1, 2, 3]" :key="s" class="dh-chip">Shift {{ s }}: {{ shiftCount(g, s) }}</span><span class="dh-chip dh-chip-t">Total: {{ g.rows.length }} form</span></span>
                            <Button type="button" variant="outline" size="sm" :disabled="!bulkable(g).length" title="Approve semua laporan tanpa NOT OK di tanggal ini" @click="open('bulk', null, g)">Select All Approve</Button>
                        </div>
                        <div v-show="!closed[g.key]" class="tk-tbl">
                            <Table style="min-width: 940px">
                                <TableCaption class="sr-only">Laporan pending tanggal {{ dayOf(g.date) }}. Data contoh.</TableCaption>
                                <TableHeader><TableRow><TableHead scope="col">No</TableHead><TableHead scope="col">Kategori</TableHead><TableHead scope="col">Shift</TableHead><TableHead scope="col">Lokasi</TableHead><TableHead scope="col">Diinput Oleh</TableHead><TableHead scope="col">Approved Oleh</TableHead><TableHead scope="col">Waktu Approve</TableHead><TableHead scope="col" class="text-right">Aksi</TableHead></TableRow></TableHeader>
                                <TableBody>
                                    <TableRow v-for="(r, i) in g.rows" :key="r.id">
                                        <TableCell>{{ i + 1 }}</TableCell>
                                        <TableCell class="font-medium">{{ r.kat }}<Badge v-if="r.nokIdx >= 0" variant="outline" class="ds-status dh-nok" data-status="bad">NOT OK</Badge></TableCell>
                                        <TableCell class="whitespace-nowrap">Shift {{ r.shift }}</TableCell>
                                        <TableCell>{{ r.plant }}<span class="tk-sub block">{{ r.lokasi }}</span></TableCell>
                                        <TableCell>{{ r.by }}</TableCell>
                                        <TableCell>{{ r.t1 }}</TableCell>
                                        <TableCell class="whitespace-nowrap">{{ tglText(r.t1At) }}</TableCell>
                                        <TableCell class="text-right">
                                            <div class="dh-acts">
                                                <Button as="a" size="sm" variant="outline" :href="hrefFor('/halaman/appdh/' + r.id)">Lihat Detail</Button>
                                                <template v-if="!r.expired">
                                                    <Button v-if="r.nokIdx >= 0" as="a" size="sm" variant="outline" :href="hrefFor('/halaman/appdh/' + r.id)">Revisi</Button>
                                                    <Button type="button" size="sm" variant="outline" @click="open('reject', r)">Reject</Button>
                                                    <Button type="button" size="sm" variant="default" @click="open('approve', r)">Approve</Button>
                                                </template>
                                                <span v-else class="tk-sub dh-exp">Expired Laporan Silhakan Menghubungi Admin IT<br />Anda hanya bisa Lihat detail</span>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                </TableBody>
                            </Table>
                        </div>
                    </section>
                    <nav class="dh-pg" aria-label="Halaman tanggal">
                        <p class="tk-sub" role="status">Menampilkan tanggal {{ (page - 1) * PER_PAGE + 1 }} - {{ Math.min(page * PER_PAGE, groups.length) }} dari {{ groups.length }} tanggal ({{ groups.reduce((t, g) => t + g.rows.length, 0) }} total laporan)</p>
                        <div class="dh-btns"><Button type="button" variant="outline" size="sm" :disabled="page <= 1" @click="page--">Sebelumnya</Button><Button type="button" variant="outline" size="sm" :disabled="page >= pageCount" @click="page++">Berikutnya</Button></div>
                    </nav>
                </div>
            </template>

            <template #notok>
                <p v-if="!nokGroups.length" class="tk-empty"><span class="tk-empty-t">Tidak ada parameter NOT OK yang ditemukan.</span></p>
                <div v-else class="flex flex-col" :style="{ gap: 'var(--gap)' }">
                    <section v-for="g in nokGroups" :key="g.kat" class="ds-card dh-grp" :aria-label="'Not OK ' + g.kat">
                        <div class="dh-gh">
                            <button type="button" class="dh-tgl" :aria-expanded="!nokClosed[g.kat]" @click="nokClosed[g.kat] = !nokClosed[g.kat]"><component :is="nokClosed[g.kat] ? ChevronRight : ChevronDown" aria-hidden="true" />CHECKSHEET {{ g.kat.replace("Pengecekan ", "").toUpperCase() }}</button>
                            <Badge variant="outline" class="ds-status" data-status="bad">{{ g.rows.length }} NOT OK</Badge>
                        </div>
                        <div v-show="!nokClosed[g.kat]" class="tk-tbl">
                            <Table style="min-width: 820px">
                                <TableCaption class="sr-only">Parameter NOT OK {{ g.kat }}. Data contoh.</TableCaption>
                                <TableHeader><TableRow><TableHead scope="col">No</TableHead><TableHead scope="col">Tanggal</TableHead><TableHead scope="col">Nama User</TableHead><TableHead scope="col">Nama Parameter Not OK</TableHead><TableHead scope="col">Lokasi</TableHead><TableHead scope="col">Catatan Not OK</TableHead><TableHead scope="col" class="text-right">Aksi</TableHead></TableRow></TableHeader>
                                <TableBody>
                                    <TableRow v-for="(r, i) in g.rows" :key="r.id"><TableCell>{{ i + 1 }}</TableCell><TableCell class="whitespace-nowrap">{{ dayOf(r.at) }}</TableCell><TableCell>{{ r.by }}</TableCell><TableCell class="font-medium">{{ nokText(r) }}</TableCell><TableCell>{{ r.plant }}<span class="tk-sub block">{{ r.lokasi }}</span></TableCell><TableCell>{{ r.ket }}</TableCell><TableCell class="text-right"><Button as="a" size="sm" variant="outline" :href="hrefFor('/halaman/appdh/' + r.id)">Lihat Detail</Button></TableCell></TableRow>
                                </TableBody>
                            </Table>
                        </div>
                    </section>
                </div>
            </template>

            <template #hist>
                <div class="dh-pills" role="group" aria-label="Filter status riwayat">
                    <button v-for="p in [['all', 'Semua'], ['approved', 'Approved'], ['rejected', 'Rejected']]" :key="p[0]" type="button" class="dh-pill" :class="{ on: histPill === p[0] }" :aria-pressed="histPill === p[0]" @click="histPill = p[0]">{{ p[1] }} ({{ histCount(p[0]) }})</button>
                </div>
                <p v-if="!histRows.length" class="tk-empty"><span class="tk-empty-t">Belum ada riwayat laporan.</span></p>
                <section v-else class="ds-card" aria-label="Riwayat laporan">
                    <div class="tk-tbl">
                        <Table style="min-width: 1000px">
                            <TableCaption class="sr-only">Riwayat laporan. Data contoh.</TableCaption>
                            <TableHeader><TableRow><TableHead scope="col">No</TableHead><TableHead scope="col">Kategori</TableHead><TableHead scope="col">Tanggal</TableHead><TableHead scope="col">Diinput Oleh</TableHead><TableHead scope="col">Approved Tier 1</TableHead><TableHead scope="col">Status Div. Head</TableHead><TableHead scope="col">Catatan / Alasan</TableHead><TableHead scope="col">Oleh</TableHead><TableHead scope="col">Waktu</TableHead><TableHead scope="col" class="text-right">Aksi</TableHead></TableRow></TableHeader>
                            <TableBody>
                                <TableRow v-for="(r, i) in histRows" :key="r.id">
                                    <TableCell>{{ i + 1 }}</TableCell><TableCell class="font-medium">{{ r.kat }}</TableCell><TableCell class="whitespace-nowrap">{{ dayOf(r.at) }}</TableCell><TableCell>{{ r.by }}</TableCell><TableCell>{{ r.t1 }}</TableCell>
                                    <TableCell><Badge variant="outline" class="ds-status" :data-status="DH[r.dh].tone">{{ DH[r.dh].label }}</Badge></TableCell>
                                    <TableCell>{{ r.dhNote || "-" }}</TableCell><TableCell>{{ r.dhBy }}</TableCell><TableCell class="whitespace-nowrap">{{ tglText(r.dhAt) }}</TableCell>
                                    <TableCell class="text-right"><Button as="a" size="sm" variant="outline" :href="hrefFor('/halaman/appdh/' + r.id)">Lihat Detail</Button></TableCell>
                                </TableRow>
                            </TableBody>
                        </Table>
                    </div>
                </section>
            </template>
        </AppTabs>
    </div>

    <DialogRoot :open="!!dlg" @update:open="(o) => !o && close()">
        <DialogPortal>
            <DialogOverlay class="ds-dlg-ov" />
            <DialogContent v-if="dlg" class="ds-dlg ds-dlg--vA" aria-describedby="dh-ad">
                <div class="ds-dlg-head"><div>
                    <DialogTitle class="ds-dlg-title">{{ dlg.type === "reject" ? "Reject Laporan?" : dlg.type === "bulk" ? "Approve Semua Laporan?" : "Approve Laporan?" }}</DialogTitle>
                    <DialogDescription id="dh-ad" class="ds-dlg-desc">
                        <template v-if="dlg.type === 'bulk'">Approve {{ bulkable(dlg.group).length }} laporan tanpa NOT OK pada tanggal {{ dayOf(dlg.group.date) }}?</template>
                        <template v-else>{{ dlg.type === "reject" ? "Reject" : "Approve" }} laporan "{{ dlg.row.kat }}" tanggal {{ dayOf(dlg.row.at) }}?</template>
                    </DialogDescription>
                </div></div>
                <DialogClose as-child><button type="button" class="ds-dlg-x" aria-label="Tutup"><X aria-hidden="true" /></button></DialogClose>
                <div class="ds-dlg-field">
                    <Label for="dh-cat">{{ dlg.type === "reject" ? "Alasan reject (minimal " + MIN_REASON + " karakter)" : "Catatan approval (opsional)" }}</Label>
                    <Textarea id="dh-cat" v-model="note" rows="3" :placeholder="dlg.type === 'reject' ? 'Tuliskan alasan reject...' : 'Masukkan catatan jika ada...'" :aria-invalid="!!err" aria-describedby="dh-err" @input="err = ''" />
                    <p v-if="err" id="dh-err" class="ds-dlg-err" role="alert">{{ err }}</p>
                </div>
                <div class="ds-dlg-foot"><Button type="button" variant="outline" @click="close">Batal</Button><Button type="button" :variant="dlg.type === 'reject' ? 'destructive' : 'default'" @click="submit">{{ dlg.type === "reject" ? "Ya, Reject" : dlg.type === "bulk" ? "Ya, Approve Semua" : "Ya, Approve" }}</Button></div>
            </DialogContent>
        </DialogPortal>
    </DialogRoot>
</template>
