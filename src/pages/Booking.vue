<script setup>
import { computed, ref } from "vue";
import { Car, ChevronLeft, ChevronRight, Presentation, Users } from "lucide-vue-next";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import AppTabs from "@/components/app/AppTabs.vue";
import PageHeader from "@/components/app/PageHeader.vue";
import { JAM_AKHIR, JAM_AWAL, RES, bookingMinggu, durasi, durasiTeks, jam } from "./booking.js";

/*
 * Booking: jadwal ruang meeting (besar dan kecil) dan mobil, dua tampilan.
 * Per minggu: kolom Senin sampai Sabtu, tiap booking diurutkan menurut jam. Jam paling besar, tempat berupa label berikon, pemesan dan
 * keperluan di bawahnya. Per ruang: satu hari, baris tiap ruang atau mobil, jam di sumbu mendatar, sehingga jam kosong dan bentrok
 * terlihat sekilas. Warna sumbu hanya penanda tambahan: nama tempat dan ikon selalu tertulis. Semua data adalah data contoh.
 */
const ICON = { besar: Presentation, kecil: Users, mobil: Car };
const resById = Object.fromEntries(RES.map((r) => [r.id, r]));
const rc = (id) => "hsl(var(--chart-" + resById[id].chart + "))";

const DAY = new Intl.DateTimeFormat("id-ID", { weekday: "long" });
const DAY_S = new Intl.DateTimeFormat("id-ID", { weekday: "short" });
const MON_S = new Intl.DateTimeFormat("id-ID", { month: "short" });
const MON_L = new Intl.DateTimeFormat("id-ID", { month: "long" });

const startOfWeek = (d) => {
    const x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    x.setDate(x.getDate() - ((x.getDay() + 6) % 7));
    return x;
};
const sameDay = (a, b) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

const today = new Date();
const thisMonday = startOfWeek(today);
const weekOffset = ref(0);
const view = ref("minggu");
const resFilter = ref("all");
const dayIdx = ref(Math.min((today.getDay() + 6) % 7, 5));

const monday = computed(() => {
    const d = new Date(thisMonday);
    d.setDate(d.getDate() + weekOffset.value * 7);
    return d;
});
const days = computed(() =>
    Array.from({ length: 6 }, (_, i) => {
        const d = new Date(monday.value);
        d.setDate(d.getDate() + i);
        return { i, date: d, name: DAY.format(d), short: DAY_S.format(d).replace(".", ""), num: d.getDate(), mon: MON_S.format(d).replace(".", ""), isToday: sameDay(d, today) };
    })
);
const rangeLabel = computed(() => {
    const a = days.value[0].date;
    const b = days.value[5].date;
    const mon = (d) => MON_S.format(d).replace(".", "");
    return a.getMonth() === b.getMonth() ? `${a.getDate()} - ${b.getDate()} ${mon(b)} ${b.getFullYear()}` : `${a.getDate()} ${mon(a)} - ${b.getDate()} ${mon(b)} ${b.getFullYear()}`;
});
const weekIsNow = computed(() => weekOffset.value === 0);

const all = computed(() => bookingMinggu(weekOffset.value));
const shown = computed(() => (resFilter.value === "all" ? all.value : all.value.filter((b) => b.res === resFilter.value)));
const byDay = (i) => shown.value.filter((b) => b.hari === i);
const countRes = (id) => all.value.filter((b) => b.res === id).length;
const waitCount = computed(() => shown.value.filter((b) => b.status === "wait").length);

function geser(n) {
    weekOffset.value += n;
}
function keHariIni() {
    weekOffset.value = 0;
    dayIdx.value = Math.min((today.getDay() + 6) % 7, 5);
}

/* ===== tampilan per ruang ===== */
const hari = computed(() => days.value[dayIdx.value]);
const jamTick = Array.from({ length: JAM_AKHIR - JAM_AWAL }, (_, i) => JAM_AWAL + i);
const lanes = computed(() =>
    RES.filter((r) => resFilter.value === "all" || r.id === resFilter.value).map((r) => {
        const items = all.value.filter((b) => b.res === r.id && b.hari === dayIdx.value);
        const used = items.reduce((a, b) => a + durasi(b), 0);
        return { ...r, items, used };
    })
);
const fmtJam = (n) => (Number.isInteger(n) ? n : n.toLocaleString("id-ID", { maximumFractionDigits: 1 }));
</script>

<template>
    <div class="bk flex flex-col" :style="{ gap: 'calc(var(--gap) + 4px)' }">
        <PageHeader crumb="Other / Booking Saya" title="Booking" description="Jadwal ruang meeting dan mobil. Semua data di halaman ini adalah data contoh." />

        <AppTabs v-model="view" :tabs="[{ value: 'minggu', label: 'Per minggu' }, { value: 'ruang', label: 'Per ruang (satu hari)' }]" label="Tampilan jadwal">
            <template #default="{ value }">
                <div class="bk-body">
                    <!-- Bagian bersama: pindah minggu dan pilihan tempat (sekaligus keterangan warna) -->
                    <div class="bk-bar">
                        <div class="bk-nav" role="group" aria-label="Pindah minggu">
                            <Button variant="outline" size="icon" aria-label="Minggu sebelumnya" @click="geser(-1)"><ChevronLeft aria-hidden="true" /></Button>
                            <Button variant="outline" :disabled="weekIsNow && value === 'minggu'" @click="keHariIni">Hari ini</Button>
                            <Button variant="outline" size="icon" aria-label="Minggu berikutnya" @click="geser(1)"><ChevronRight aria-hidden="true" /></Button>
                            <p class="bk-range" aria-live="polite">{{ rangeLabel }}</p>
                        </div>
                        <div class="bk-chips" role="group" aria-label="Tempat yang ditampilkan">
                            <button type="button" class="bk-chip" :aria-pressed="resFilter === 'all'" @click="resFilter = 'all'">
                                Semua<span class="bk-chip-n">{{ all.length }}</span>
                            </button>
                            <button v-for="r in RES" :key="r.id" type="button" class="bk-chip" :aria-pressed="resFilter === r.id" :style="{ '--rc': rc(r.id) }" @click="resFilter = r.id">
                                <component :is="ICON[r.id]" class="bk-chip-ic" aria-hidden="true" />{{ r.name }}<span class="bk-chip-n">{{ countRes(r.id) }}</span>
                            </button>
                        </div>
                    </div>
                    <p v-if="waitCount" class="bk-note">{{ waitCount }} booking masih menunggu persetujuan, ditandai garis putus-putus dan label Menunggu. Booking lain sudah disetujui.</p>
                    <p v-else class="bk-note">Semua booking yang tampil sudah disetujui.</p>

                    <!-- ===== Per minggu ===== -->
                    <div v-if="value === 'minggu'" class="bk-week">
                        <section v-for="d in days" :key="d.i" class="bk-day" :data-today="d.isToday" :aria-labelledby="'bk-d' + d.i">
                            <header class="bk-day-h">
                                <div>
                                    <p class="bk-day-n" :id="'bk-d' + d.i">{{ d.name }}<span v-if="d.isToday" class="bk-today">Hari ini</span></p>
                                    <p class="bk-day-d"><b>{{ d.num }}</b> {{ d.mon }}</p>
                                </div>
                                <p class="bk-day-c">{{ byDay(d.i).length }} booking</p>
                            </header>
                            <ul v-if="byDay(d.i).length" class="bk-list">
                                <li v-for="b in byDay(d.i)" :key="b.id" class="bk-card ds-card" :data-wait="b.status === 'wait'" :style="{ '--rc': rc(b.res) }">
                                    <p class="bk-time">
                                        <time>{{ b.mulai }}</time> - <time>{{ b.selesai }}</time>
                                        <span class="bk-dur">{{ durasiTeks(b) }}</span>
                                    </p>
                                    <p class="bk-res">
                                        <component :is="ICON[b.res]" class="bk-res-ic" aria-hidden="true" />{{ resById[b.res].name }}
                                        <Badge v-if="b.status === 'wait'" variant="outline" class="ds-status" data-status="wait">Menunggu</Badge>
                                    </p>
                                    <p class="bk-who">{{ b.nama }}<span class="bk-dept"> / {{ b.dept }}</span></p>
                                    <p class="bk-why">{{ b.keperluan }}</p>
                                </li>
                            </ul>
                            <p v-else class="bk-none">Tidak ada booking</p>
                        </section>
                    </div>

                    <!-- ===== Per ruang ===== -->
                    <div v-else class="bk-room">
                        <div class="bk-days" role="group" aria-label="Pilih hari">
                            <button v-for="d in days" :key="d.i" type="button" class="bk-dayb" :aria-pressed="dayIdx === d.i" :data-today="d.isToday" @click="dayIdx = d.i">
                                <span class="bk-dayb-s">{{ d.short }}</span>
                                <b class="bk-dayb-n">{{ d.num }}</b>
                                <span class="bk-dayb-c">{{ byDay(d.i).length }} booking</span>
                            </button>
                        </div>
                        <h2 class="bk-room-t">{{ hari.name }}, {{ hari.num }} {{ MON_L.format(hari.date) }} {{ hari.date.getFullYear() }}<span v-if="hari.isToday" class="bk-today">Hari ini</span></h2>

                        <div class="bk-tl ds-card" :style="{ '--n': jamTick.length }" tabindex="0" role="region" aria-label="Jalur waktu booking, geser mendatar bila terpotong">
                            <div class="bk-tl-row bk-tl-head" aria-hidden="true">
                                <div class="bk-tl-lab"></div>
                                <div class="bk-tl-track bk-tl-ticks">
                                    <span v-for="h in jamTick" :key="h" class="bk-tick">{{ String(h).padStart(2, "0") }}:00</span>
                                </div>
                            </div>
                            <div v-for="l in lanes" :key="l.id" class="bk-tl-row" :style="{ '--rc': rc(l.id) }">
                                <div class="bk-tl-lab">
                                    <p class="bk-tl-nm"><component :is="ICON[l.id]" class="bk-res-ic" aria-hidden="true" />{{ l.name }}</p>
                                    <p class="bk-tl-use">{{ l.items.length ? "Terpakai " + fmtJam(l.used) + " dari " + (JAM_AKHIR - JAM_AWAL) + " jam" : "Kosong sepanjang hari" }}</p>
                                </div>
                                <div class="bk-tl-track">
                                    <ul class="bk-tl-items" :aria-label="l.name">
                                        <li
                                            v-for="b in l.items"
                                            :key="b.id"
                                            class="bk-blk"
                                            :data-wait="b.status === 'wait'"
                                            :data-short="durasi(b) < 1.75"
                                            :style="{ '--s': jam(b.mulai) - JAM_AWAL, '--d': durasi(b) }"
                                            :title="b.mulai + ' - ' + b.selesai + ', ' + b.nama + ' (' + b.dept + '), ' + b.keperluan"
                                        >
                                            <p class="bk-blk-t"><time>{{ b.mulai }}</time> - <time>{{ b.selesai }}</time></p>
                                            <p class="bk-blk-n">{{ b.nama }}</p>
                                            <p class="bk-blk-w">{{ b.dept }}. {{ b.keperluan }}</p>
                                            <Badge v-if="b.status === 'wait'" variant="outline" class="ds-status bk-blk-b" data-status="wait">Menunggu</Badge>
                                        </li>
                                    </ul>
                                    <p v-if="!l.items.length" class="bk-tl-free">Tersedia, belum ada booking</p>
                                </div>
                            </div>
                        </div>
                        <p class="bk-hint">Jam kerja yang ditampilkan: {{ String(JAM_AWAL).padStart(2, "0") }}:00 sampai {{ String(JAM_AKHIR).padStart(2, "0") }}:00.</p>
                    </div>
                </div>
            </template>
        </AppTabs>
    </div>
</template>
