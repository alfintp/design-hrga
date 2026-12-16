<script setup>
import { computed, ref } from "vue";
import { Building2, Car, ChevronLeft, ChevronRight, Presentation, Plus, Users } from "lucide-vue-next";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import AppTabs from "@/components/app/AppTabs.vue";
import PageHeader from "@/components/app/PageHeader.vue";
import { useToast } from "@/components/app/useToast.js";
import { hrefFor } from "@/shims/router-state.js";
import { JAM_AKHIR, JAM_AWAL, PRIORITAS, RES, batalkanBooking, bookingMinggu, durasi, durasiTeks, jam, mine } from "./booking.js";

/*
 * Booking Saya: tiga tampilan. Booking saya (daftar yang Anda ajukan, dikelompokkan Akan datang dan Riwayat, dengan filter status, rincian,
 * dan Batalkan untuk yang masih menunggu), lalu jadwal semua orang untuk ruang meeting dan mobil dalam dua bentuk.
 * Per minggu: kolom Senin sampai Sabtu, tiap booking diurutkan menurut jam. Jam paling besar, tempat berupa label berikon, pemesan dan
 * keperluan di bawahnya. Per ruang: satu hari, baris tiap ruang atau mobil, jam di sumbu mendatar, sehingga jam kosong dan bentrok
 * terlihat sekilas. Warna sumbu hanya penanda tambahan: nama tempat dan ikon selalu tertulis. Semua data adalah data contoh.
 */
const toast = useToast();
const ICON = { besar: Presentation, kecil: Users, pasuruan: Building2, mobil: Car };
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
const view = ref("saya");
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
/* ===== tampilan Booking saya ===== */
const STATUS = { wait: { label: "Menunggu persetujuan", tone: "wait" }, ok: { label: "Disetujui", tone: "ok" }, no: { label: "Ditolak", tone: "bad" } };
const stFilter = ref("all");
const stOpsi = [{ v: "all", l: "Semua" }, { v: "wait", l: "Menunggu" }, { v: "ok", l: "Disetujui" }, { v: "no", l: "Ditolak" }];
const countSt = (v) => (v === "all" ? mine.length : mine.filter((m) => m.status === v).length);
const awalHariIni = new Date(today.getFullYear(), today.getMonth(), today.getDate());
const akhirTgl = (m) => m.tglAkhir || m.tgl;
const aktif = (m) => m.status !== "no" && akhirTgl(m) >= awalHariIni;
const cocok = (m) => stFilter.value === "all" || m.status === stFilter.value;
const grup = computed(() =>
    [
        { id: "akan", judul: "Akan datang", items: mine.filter((m) => cocok(m) && aktif(m)).sort((a, b) => a.tgl - b.tgl) },
        { id: "riwayat", judul: "Riwayat", items: mine.filter((m) => cocok(m) && !aktif(m)).sort((a, b) => b.tgl - a.tgl) },
    ].filter((g) => g.items.length)
);
const FULL = new Intl.DateTimeFormat("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
const tglBlok = (m) => ({ h: DAY_S.format(m.tgl).replace(".", ""), n: m.tgl.getDate(), b: MON_S.format(m.tgl).replace(".", "") });
const tglTeks = (m) => (m.tglAkhir ? FULL.format(m.tgl) + " sampai " + FULL.format(m.tglAkhir) : FULL.format(m.tgl));
const jamTeks = (m) => (m.tglAkhir ? "Per hari, " + m.mulai + " - " + m.selesai : m.mulai + " - " + m.selesai + ", " + durasiTeks(m));
const rincian = (m) => [
    ["Tempat", resById[m.res].name],
    ["Tanggal", m.tglAkhir ? FULL.format(m.tgl) + " sampai " + FULL.format(m.tglAkhir) : FULL.format(m.tgl)],
    ["Jam", m.mulai + " - " + m.selesai],
    ["Keperluan", m.keperluan],
    ...(m.prioritas ? [["Prioritas", PRIORITAS[m.prioritas]]] : []),
    ...(m.jenis ? [["Jenis pertemuan", m.jenis === "internal" ? "Internal kantor" : "Eksternal / terima tamu"]] : []),
    ...m.detail,
    ["Diajukan", FULL.format(m.dibuat)],
];
const bukaId = ref(null);
const batalId = ref(null);
const toggle = (id) => {
    bukaId.value = bukaId.value === id ? null : id;
};
function batalkan(m) {
    batalkanBooking(m.id);
    batalId.value = null;
    toast.push({ kind: "ok", title: "Booking dibatalkan", description: resById[m.res].name + ", " + FULL.format(m.tgl) + ". Data contoh, tidak ada yang dikirim ke server." });
}

const fmtJam = (n) => (Number.isInteger(n) ? n : n.toLocaleString("id-ID", { maximumFractionDigits: 1 }));
</script>

<template>
    <div class="bk flex flex-col" :style="{ gap: 'calc(var(--gap) + 4px)' }">
        <PageHeader crumb="Other / Booking Saya" title="Booking Saya" description="Booking ruang dan mobil yang Anda ajukan, beserta jadwal semua orang. Semua data di halaman ini adalah data contoh.">
            <template #actions><Button as="a" variant="default" :href="hrefFor('/halaman/book-baru')"><Plus aria-hidden="true" />Tambah booking</Button></template>
        </PageHeader>

        <AppTabs v-model="view" :tabs="[{ value: 'saya', label: 'Booking saya', count: mine.length }, { value: 'minggu', label: 'Jadwal per minggu' }, { value: 'ruang', label: 'Jadwal per ruang' }]" label="Tampilan booking">
            <template #default="{ value }">
                <div class="bk-body">
                    <!-- ===== Booking saya ===== -->
                    <section v-if="value === 'saya'" class="bs" aria-labelledby="bs-h">
                        <div class="bs-top">
                            <h2 id="bs-h" class="bs-h">Booking yang Anda ajukan</h2>
                            <div class="bk-chips" role="group" aria-label="Filter status booking">
                                <button v-for="o in stOpsi" :key="o.v" type="button" class="bk-chip" :aria-pressed="stFilter === o.v" @click="stFilter = o.v">{{ o.l }}<span class="bk-chip-n">{{ countSt(o.v) }}</span></button>
                            </div>
                        </div>

                        <template v-if="grup.length">
                            <section v-for="g in grup" :key="g.id" class="bs-grp" :aria-labelledby="'bs-g-' + g.id">
                                <h3 :id="'bs-g-' + g.id" class="bs-gh">{{ g.judul }}<span>{{ g.items.length }}</span></h3>
                                <ul class="bs-list">
                                    <li v-for="m in g.items" :key="m.id" class="bs-item ds-card" :style="{ '--rc': rc(m.res) }">
                                        <div class="bs-date" aria-hidden="true"><span>{{ tglBlok(m).h }}</span><b>{{ tglBlok(m).n }}</b><span>{{ tglBlok(m).b }}</span></div>
                                        <div class="bs-main">
                                            <p class="bs-res"><component :is="ICON[m.res]" class="bk-res-ic" aria-hidden="true" />{{ resById[m.res].name }}<Badge variant="outline" class="ds-status" :data-status="STATUS[m.status].tone">{{ STATUS[m.status].label }}</Badge></p>
                                            <p class="bs-when">{{ tglTeks(m) }}<span class="bs-jam">{{ jamTeks(m) }}</span></p>
                                            <p class="bs-why">{{ m.keperluan }}</p>
                                            <p v-if="m.alasan" class="bs-no"><b>Alasan ditolak:</b> {{ m.alasan }}</p>
                                        </div>
                                        <div class="bs-act">
                                            <Button type="button" variant="outline" :aria-expanded="bukaId === m.id" :aria-controls="'bs-d-' + m.id" @click="toggle(m.id)">{{ bukaId === m.id ? "Tutup rincian" : "Lihat rincian" }}</Button>
                                            <Button v-if="m.status === 'wait'" type="button" variant="ghost" :aria-label="'Batalkan booking ' + resById[m.res].name + ' ' + m.keperluan" @click="batalId = m.id">Batalkan</Button>
                                        </div>
                                        <div v-if="batalId === m.id" class="bs-conf" role="alert">
                                            <p>Batalkan booking ini? Permintaan yang dibatalkan hilang dari daftar dan jadwal.</p>
                                            <div><Button type="button" variant="destructive" @click="batalkan(m)">Ya, batalkan booking</Button><Button type="button" variant="outline" @click="batalId = null">Tidak jadi</Button></div>
                                        </div>
                                        <dl v-if="bukaId === m.id" :id="'bs-d-' + m.id" class="bs-det"><template v-for="[k, v] in rincian(m)" :key="k"><dt>{{ k }}</dt><dd>{{ v }}</dd></template></dl>
                                    </li>
                                </ul>
                            </section>
                        </template>
                        <div v-else class="bs-empty">
                            <p v-if="mine.length" class="bs-empty-t">Tidak ada booking berstatus {{ stOpsi.find((o) => o.v === stFilter).l.toLowerCase() }}.</p>
                            <p v-else class="bs-empty-t">Anda belum mengajukan booking.</p>
                            <p class="bs-empty-d">{{ mine.length ? "Pilih Semua untuk melihat seluruh booking Anda." : "Tambah booking untuk memesan ruang meeting, ruang rapat kecil, atau mobil." }}</p>
                            <Button v-if="mine.length" type="button" variant="outline" @click="stFilter = 'all'">Tampilkan semua</Button>
                            <Button v-else as="a" variant="default" :href="hrefFor('/halaman/book-baru')"><Plus aria-hidden="true" />Tambah booking</Button>
                        </div>
                    </section>

                    <template v-else>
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
                                    <p class="bk-who">{{ b.nama }}<span class="bk-dept"> / {{ b.dept }}</span><span v-if="b.mine" class="bk-me">Booking Anda</span></p>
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
                                            <p class="bk-blk-n">{{ b.nama }}<span v-if="b.mine" class="bk-me">Anda</span></p>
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
                    </template>
                </div>
            </template>
        </AppTabs>
    </div>
</template>
