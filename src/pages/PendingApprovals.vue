<script setup>
import { computed, ref, watch } from "vue";
import { Check, RefreshCw, ThumbsDown, ThumbsUp, X } from "lucide-vue-next";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import ScrollableTable from "@/components/ui/ScrollableTable.vue";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import AppDialog from "@/components/app/AppDialog.vue";
import AppFilterBar from "@/components/app/AppFilterBar.vue";
import AppPagination from "@/components/app/AppPagination.vue";
import AppTabs from "@/components/app/AppTabs.vue";
import PageHeader from "@/components/app/PageHeader.vue";
import StatCard from "@/components/app/StatCard.vue";
import { useToast } from "@/components/app/useToast.js";
import { sel } from "@/design/theme.js";
import { JENIS_OPTIONS, ROWS_LONG, STATUS_LABEL } from "./sample.js";

/*
 * Pending Approvals: daftar dokumen yang menunggu keputusan. Semua data adalah data contoh yang disimpan di memori halaman.
 * Setujui dan Tolak (alasan wajib) lewat dialog konfirmasi, hasilnya lewat toast dengan Urungkan.
 */
const toast = useToast();
const rows = ref(ROWS_LONG.map((r) => ({ ...r, alasan: "" })));
const tab = ref("wait");
const filter = ref({ q: "", jenis: "", status: "" });
const page = ref(1);
const pageSize = ref(10);
const picked = ref([]);
const loading = ref(false);

const count = (st) => rows.value.filter((r) => (Array.isArray(st) ? st.includes(r.status) : r.status === st)).length;
const tabs = computed(() => [
    { value: "wait", label: "Menunggu", count: count("wait") },
    { value: "done", label: "Selesai", count: count(["ok", "bad"]) },
]);
const statusOptions = computed(() => (tab.value === "wait" ? [] : [{ value: "ok", label: "Disetujui" }, { value: "bad", label: "Ditolak" }]));

const filtered = computed(() =>
    rows.value.filter(
        (r) =>
            (tab.value === "wait" ? r.status === "wait" : r.status !== "wait") &&
            (!filter.value.jenis || r.jenis === filter.value.jenis) &&
            (!filter.value.status || r.status === filter.value.status) &&
            (!filter.value.q || (r.no + " " + r.pemohon).toLowerCase().includes(filter.value.q.toLowerCase()))
    )
);
const visible = computed(() => filtered.value.slice((page.value - 1) * pageSize.value, page.value * pageSize.value));
const hasFilter = computed(() => filter.value.q || filter.value.jenis || filter.value.status);

watch([tab, filter, pageSize], () => {
    page.value = 1;
    picked.value = picked.value.filter((no) => visible.value.some((r) => r.no === no));
}, { deep: true });
watch(visible, (v) => (picked.value = picked.value.filter((no) => v.some((r) => r.no === no))));

const allOnPage = computed(() => visible.value.length > 0 && visible.value.every((r) => picked.value.includes(r.no)));
const someOnPage = computed(() => picked.value.length > 0 && !allOnPage.value);
function toggleAll(on) {
    picked.value = on ? [...new Set([...picked.value, ...visible.value.map((r) => r.no)])] : picked.value.filter((no) => !visible.value.some((r) => r.no === no));
}
function togglePick(no, on) {
    picked.value = on ? [...new Set([...picked.value, no])] : picked.value.filter((n) => n !== no);
}

/* ===== keputusan ===== */
const dlgOpen = ref(false);
const dlgKind = ref("setuju");
const dlgIds = ref([]);
const dlgTarget = computed(() => (dlgIds.value.length === 1 ? "dokumen " + dlgIds.value[0] : dlgIds.value.length + " dokumen terpilih"));
function decide(kind, ids) {
    dlgKind.value = kind;
    dlgIds.value = ids;
    dlgOpen.value = true;
}
function onConfirm({ kind, reason }) {
    const ids = [...dlgIds.value];
    const before = rows.value.filter((r) => ids.includes(r.no)).map((r) => ({ no: r.no, status: r.status, alasan: r.alasan }));
    rows.value = rows.value.map((r) => (ids.includes(r.no) ? { ...r, status: kind === "setuju" ? "ok" : "bad", alasan: kind === "tolak" ? reason : "" } : r));
    picked.value = picked.value.filter((no) => !ids.includes(no));
    const who = ids.length === 1 ? "Dokumen " + ids[0] : ids.length + " dokumen";
    toast.push({
        kind: kind === "setuju" ? "ok" : "info",
        title: who + (kind === "setuju" ? " disetujui" : " ditolak"),
        description: kind === "tolak" ? "Alasan: " + reason : "Pemohon akan menerima pemberitahuan.",
        action: {
            label: "Urungkan",
            onClick: () => {
                rows.value = rows.value.map((r) => {
                    const b = before.find((x) => x.no === r.no);
                    return b ? { ...r, status: b.status, alasan: b.alasan } : r;
                });
                toast.push({ kind: "ok", title: who + " dikembalikan ke Menunggu" });
            },
        },
    });
}

/* ===== muat ulang (simulasi) ===== */
function muat() {
    loading.value = true;
    setTimeout(() => {
        loading.value = false;
        toast.push({ kind: "info", title: "Daftar diperbarui", description: "Data contoh, tidak terhubung ke server." });
    }, 700);
}
function resetFilter() {
    filter.value = { q: "", jenis: "", status: "" };
}
</script>

<template>
    <div class="flex flex-col" :style="{ gap: 'calc(var(--gap) + 4px)' }">
        <PageHeader crumb="General Affairs / Pending Approvals" title="Pending Approvals" description="Dokumen yang menunggu keputusan Anda. Semua data di halaman ini adalah data contoh.">
            <template #actions>
                <Button variant="outline" :disabled="loading" @click="muat"><RefreshCw aria-hidden="true" />Muat ulang</Button>
            </template>
        </PageHeader>

        <section class="grid gap-4 sm:grid-cols-3" aria-label="Ringkasan">
            <StatCard label="Menunggu keputusan" tone="wait" :value="count('wait')" unit="dokumen" caption="Data contoh" />
            <StatCard label="Disetujui" tone="ok" :value="count('ok')" unit="dokumen" caption="Data contoh" />
            <StatCard label="Ditolak" tone="bad" :value="count('bad')" unit="dokumen" caption="Data contoh" />
        </section>

        <AppTabs v-model="tab" :tabs="tabs" label="Status dokumen">
            <template #default>
                <div class="flex flex-col gap-4 pt-1">
                    <AppFilterBar v-model="filter" :jenis-options="JENIS_OPTIONS" :status-options="statusOptions" :result-count="filtered.length" />

                    <div v-if="picked.length" class="ds-bulk" role="region" aria-label="Aksi untuk dokumen terpilih">
                        <p class="ds-bulk-t" role="status">{{ picked.length }} dokumen dipilih</p>
                        <div class="ds-bulk-a">
                            <Button variant="default" @click="decide('setuju', [...picked])"><ThumbsUp aria-hidden="true" />Setujui terpilih</Button>
                            <Button variant="destructive" @click="decide('tolak', [...picked])"><ThumbsDown aria-hidden="true" />Tolak terpilih</Button>
                            <Button variant="ghost" @click="picked = []"><X aria-hidden="true" />Batal pilih</Button>
                        </div>
                    </div>

                    <div class="ds-card overflow-hidden">
                        <div v-if="loading" class="flex flex-col gap-3 px-5 py-6" aria-busy="true">
                            <p role="status" class="text-sm text-muted-foreground">Memuat daftar dokumen.</p>
                            <span v-for="n in 5" :key="n" class="block h-3 rounded-sm bg-border" :style="{ width: 100 - n * 9 + '%' }" aria-hidden="true"></span>
                        </div>

                        <div v-else-if="!filtered.length" class="px-5 py-10 text-center">
                            <h2 class="mb-1.5 text-base">{{ hasFilter ? "Tidak ada dokumen yang cocok" : tab === "wait" ? "Semua dokumen sudah diputuskan" : "Belum ada dokumen yang selesai" }}</h2>
                            <p class="mx-auto mb-4 max-w-md text-muted-foreground">
                                {{ hasFilter ? "Kata kunci atau filter terlalu sempit. Hapus salah satu filter untuk melihat lebih banyak dokumen." : tab === "wait" ? "Tidak ada dokumen yang menunggu keputusan Anda. Dokumen baru akan muncul di sini setelah pemohon mengirimnya." : "Dokumen yang sudah Anda setujui atau tolak akan tercatat di sini." }}
                            </p>
                            <Button v-if="hasFilter" variant="outline" @click="resetFilter">Setel ulang filter</Button>
                        </div>

                        <template v-else>
                            <ScrollableTable max-height-class="max-h-none">
                                <Table class="min-w-[760px]">
                                    <TableCaption class="sr-only">Daftar dokumen {{ tab === "wait" ? "yang menunggu" : "yang selesai" }}. Data contoh, bukan data asli.</TableCaption>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead v-if="tab === 'wait'" class="w-11">
                                                <label class="inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center">
                                                    <input type="checkbox" class="h-4 w-4 rounded text-primary" :checked="allOnPage" :indeterminate.prop="someOnPage" aria-label="Pilih semua dokumen di halaman ini" @change="toggleAll($event.target.checked)" />
                                                </label>
                                            </TableHead>
                                            <TableHead scope="col">Status</TableHead>
                                            <TableHead scope="col">Nomor</TableHead>
                                            <TableHead scope="col">Jenis</TableHead>
                                            <TableHead scope="col">Pemohon (contoh)</TableHead>
                                            <TableHead scope="col" class="text-right">Hari</TableHead>
                                            <TableHead scope="col">{{ tab === "wait" ? "Keputusan" : "Catatan" }}</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        <TableRow v-for="r in visible" :key="r.no" :aria-selected="picked.includes(r.no)">
                                            <TableCell v-if="tab === 'wait'">
                                                <label class="inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center">
                                                    <input type="checkbox" class="h-4 w-4 rounded text-primary" :checked="picked.includes(r.no)" :aria-label="'Pilih ' + r.no" @change="togglePick(r.no, $event.target.checked)" />
                                                </label>
                                            </TableCell>
                                            <TableCell><Badge variant="outline" class="ds-status" :data-status="r.status">{{ STATUS_LABEL[r.status] }}</Badge></TableCell>
                                            <TableCell class="font-semibold tabular-nums">{{ r.no }}</TableCell>
                                            <TableCell>{{ r.jenis }}</TableCell>
                                            <TableCell>{{ r.pemohon }}</TableCell>
                                            <TableCell class="text-right tabular-nums">{{ r.hari }}</TableCell>
                                            <TableCell>
                                                <div v-if="tab === 'wait'" class="flex flex-wrap gap-2">
                                                    <Button size="sm" variant="outline" :aria-label="'Setujui ' + r.no" @click="decide('setuju', [r.no])"><Check aria-hidden="true" />Setujui</Button>
                                                    <Button size="sm" variant="destructive" :aria-label="'Tolak ' + r.no" @click="decide('tolak', [r.no])"><X aria-hidden="true" />Tolak</Button>
                                                </div>
                                                <span v-else-if="r.alasan" class="text-sm">Alasan: {{ r.alasan }}</span>
                                                <span v-else class="text-sm text-muted-foreground">Tanpa catatan</span>
                                            </TableCell>
                                        </TableRow>
                                    </TableBody>
                                </Table>
                            </ScrollableTable>
                            <AppPagination v-model="page" v-model:page-size="pageSize" :total="filtered.length" :variant="sel.pgn" class="border-t" />
                        </template>
                    </div>
                </div>
            </template>
        </AppTabs>

        <AppDialog v-model="dlgOpen" :kind="dlgKind" :variant="sel.dlg" :target="dlgTarget" @confirm="onConfirm" />
    </div>
</template>

<style scoped>
.ds-bulk { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px 16px; padding: 10px 14px; border: 1px solid hsl(var(--accent-fill)); border-radius: var(--r-card); background: color-mix(in srgb, hsl(var(--primary)) 8%, hsl(var(--card))); }
.ds-bulk-t { margin: 0; font-weight: 600; font-variant-numeric: tabular-nums; }
.ds-bulk-a { display: flex; flex-wrap: wrap; gap: 8px; }
</style>
