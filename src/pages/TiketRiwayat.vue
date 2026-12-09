<script setup>
import { computed, ref, watch } from "vue";
import { Globe, Inbox, KeyRound, Monitor, Plus, Search, Wifi } from "lucide-vue-next";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import AppPagination from "@/components/app/AppPagination.vue";
import AppTabs from "@/components/app/AppTabs.vue";
import PageHeader from "@/components/app/PageHeader.vue";
import TiketNav from "@/components/app/TiketNav.vue";
import TiketStatus from "@/components/app/TiketStatus.vue";
import UrgencyBars from "@/components/app/UrgencyBars.vue";
import { sel } from "@/design/theme.js";
import { hrefFor, navigate } from "@/shims/router-state.js";
import { catOf, clockOf, dateTime, dayOf, hitung, tiket } from "./tiket.js";

/*
 * Riwayat Laporan (Ticketing IT), mengikuti Pages/Ticketing/MyTickets.vue: ringkasan di atas, tab Aktif, Perlu konfirmasi,
 * Selesai, Semua, kolom cari, tabel (Dibuat, Laporan, Urgensi, Status, Diproses oleh, Aksi), lalu pagination.
 * Titik pada judul tiket berarti ada pembaruan baru dari IT. Semua data adalah data contoh.
 */
const ICON = { web_sistem: Globe, hardware: Monitor, jaringan: Wifi, akses_akun: KeyRound };
const tab = ref("aktif");
const q = ref("");
const page = ref(1);
const pageSize = ref(10);

const counts = computed(() => hitung());
const tabs = computed(() => [
    { value: "aktif", label: "Aktif", count: counts.value.aktif },
    { value: "konfirmasi", label: "Perlu konfirmasi", count: counts.value.konfirmasi },
    { value: "selesai", label: "Selesai", count: counts.value.selesai },
    { value: "semua", label: "Semua", count: counts.value.semua },
]);
const hero = computed(() => {
    const n = counts.value.aktif;
    const c = counts.value.konfirmasi;
    const base = n > 0 ? `${n} laporan sedang berjalan.` : "Tidak ada laporan yang sedang berjalan.";
    return c > 0 ? `${base} ${c} laporan menunggu konfirmasi Anda.` : base;
});
const inTab = (t) => ({ aktif: ["baru", "diproses", "pending"].includes(t.status), konfirmasi: t.status === "konfirmasi", selesai: t.status === "selesai", semua: true })[tab.value];
const filtered = computed(() => {
    const s = q.value.trim().toLowerCase();
    return tiket.list
        .filter((t) => inTab(t) && (!s || (t.id + " " + t.title + " " + t.description).toLowerCase().includes(s)))
        .sort((a, b) => b.created - a.created);
});
const visible = computed(() => filtered.value.slice((page.value - 1) * pageSize.value, page.value * pageSize.value));
watch([tab, q, pageSize], () => (page.value = 1));
const open = (t) => navigate("/halaman/tiket-detail/" + t.id);
const detailHref = (t) => hrefFor("/halaman/tiket-detail/" + t.id);
</script>

<template>
    <div class="flex flex-col" :style="{ gap: 'calc(var(--gap) + 4px)' }">
        <PageHeader crumb="Hubungi IT / Riwayat Laporan" title="Riwayat Laporan" :description="hero + ' Semua data di halaman ini adalah data contoh.'">
            <template #actions>
                <Button as="a" variant="default" :href="hrefFor('/halaman/tiket-buat')"><Plus aria-hidden="true" />Buat laporan</Button>
            </template>
        </PageHeader>
        <TiketNav />

        <AppTabs v-model="tab" :tabs="tabs" label="Status laporan">
            <template #default>
                <div class="flex flex-col gap-4 pt-1">
                    <div class="tk-find" role="search" aria-label="Cari laporan">
                        <Label for="tk-q" class="sr-only">Cari nomor tiket, judul, atau deskripsi</Label>
                        <div class="tk-find-f">
                            <Search class="tk-find-ic" aria-hidden="true" />
                            <Input id="tk-q" v-model="q" type="search" placeholder="Cari nomor tiket, judul, atau deskripsi" class="tk-find-i" />
                        </div>
                        <Button v-if="q" type="button" variant="ghost" @click="q = ''">Setel ulang</Button>
                        <p class="tk-find-n" role="status">{{ filtered.length }} laporan</p>
                    </div>

                    <div class="ds-card overflow-hidden">
                        <div v-if="!filtered.length" class="tk-empty">
                            <Inbox aria-hidden="true" />
                            <p class="tk-empty-t">
                                {{ q ? "Tiket tidak ditemukan" : tab === "aktif" ? "Tidak ada laporan yang sedang berjalan" : tab === "konfirmasi" ? "Tidak ada laporan yang perlu dikonfirmasi" : "Belum ada laporan" }}
                            </p>
                            <p v-if="q">Tidak ada hasil untuk "{{ q }}". Klik Setel ulang untuk melihat semua.</p>
                            <p v-else><a class="underline underline-offset-4" :href="hrefFor('/halaman/tiket-buat')">Buat laporan</a></p>
                        </div>
                        <template v-else>
                            <div class="tk-tbl">
                                <Table class="min-w-[860px]">
                                    <TableCaption class="sr-only">Daftar laporan ke IT. Data contoh, bukan data asli.</TableCaption>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead scope="col">Dibuat</TableHead>
                                            <TableHead scope="col">Laporan</TableHead>
                                            <TableHead scope="col">Urgensi</TableHead>
                                            <TableHead scope="col">Status</TableHead>
                                            <TableHead scope="col">Diproses oleh</TableHead>
                                            <TableHead scope="col" class="text-right">Aksi</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        <TableRow v-for="t in visible" :key="t.id" class="tk-row" :data-confirm="t.status === 'konfirmasi'" @click="open(t)">
                                            <TableCell class="whitespace-nowrap">
                                                <p class="font-semibold">{{ dayOf(t.created) }}</p>
                                                <p class="tk-sub">{{ clockOf(t.created) }}</p>
                                            </TableCell>
                                            <TableCell>
                                                <div class="tk-lap">
                                                    <span class="tk-bub tk-bub--s" :style="{ '--rc': 'hsl(var(--chart-' + catOf(t.category).chart + '))' }"><component :is="ICON[t.category]" aria-hidden="true" /></span>
                                                    <div class="min-w-0">
                                                        <p class="tk-lap-t">
                                                            <a :href="detailHref(t)" class="tk-link" @click.stop>{{ t.title }}</a>
                                                            <template v-if="t.unread"><span class="tk-dot" aria-hidden="true"></span><span class="sr-only">(ada pembaruan baru dari IT)</span></template>
                                                        </p>
                                                        <p class="tk-sub">{{ t.id }} / {{ catOf(t.category).label }}</p>
                                                    </div>
                                                </div>
                                            </TableCell>
                                            <TableCell class="whitespace-nowrap"><UrgencyBars :urgency="t.urgency" /></TableCell>
                                            <TableCell>
                                                <TiketStatus :status="t.status" />
                                                <p v-if="t.status === 'konfirmasi' && t.confirmDue" class="tk-sub tk-due">Konfirmasi sebelum {{ dateTime(t.confirmDue) }}</p>
                                            </TableCell>
                                            <TableCell>
                                                <span v-if="t.assignee" class="text-sm">{{ t.assignee }}</span>
                                                <span v-else class="tk-sub">Belum diproses</span>
                                            </TableCell>
                                            <TableCell class="text-right"><a :href="detailHref(t)" class="tk-link text-sm font-semibold" :aria-label="'Buka ' + t.id" @click.stop>Buka</a></TableCell>
                                        </TableRow>
                                    </TableBody>
                                </Table>
                            </div>
                            <AppPagination v-model="page" v-model:page-size="pageSize" :total="filtered.length" :variant="sel.pgn" class="border-t" />
                        </template>
                    </div>
                </div>
            </template>
        </AppTabs>
    </div>
</template>
