<script setup>
import { computed, ref } from "vue";
import { ArrowLeft, Calendar, CalendarDays, ClipboardCheck, Clock, History, ShieldCheck, Truck } from "lucide-vue-next";
import { Button } from "@/components/ui/button";
import PageHeader from "@/components/app/PageHeader.vue";
import { hrefFor } from "@/shims/router-state.js";
import { DC_CATS } from "./modul/dcdata.js";

/*
 * Menu Digital Checklist (DigitalChecklist/Index.vue di aplikasi asli). Urutannya: pilih folder (OB, MTC, Driver, Security),
 * khusus MTC pilih periode (Harian, Mingguan, 2 Mingguan), lalu pilih form dan masuk ke halaman isian. Pilihan folder dan periode
 * disimpan di halaman ini saja, seperti aslinya. Folder dan kode form disalin dari aplikasi asli. Banner target OB per pengguna
 * belum dibuat. Halaman Personal Hygiene milik folder Security belum dibuat di lab.
 */
const FOLDERS = [
    { id: "ob", label: "OB", description: "Office Boy - Pengecekan kebersihan dan fasilitas", icon: ClipboardCheck, tone: "ok", forms: ["pengecekan_ruangan", "pengecekan_tandon", "pengecekan_wastafel", "pengecekan_toilet"] },
    { id: "mtc", label: "MTC", description: "Maintenance - Pengecekan perawatan dan pemeliharaan", icon: ClipboardCheck, tone: "wait", periods: true },
    { id: "driver", label: "Driver", description: "Driver - Pengecekan kendaraan yang dibawa driver", icon: Truck, tone: "cool", forms: ["pengecekan_kendaraan"] },
    { id: "security", label: "Security", description: "Security - Pemeriksaan kebersihan dan kerapian operator", icon: ShieldCheck, tone: "plum", forms: ["personal_hygiene"] },
];
const PERIODS = [
    { id: "harian", label: "Harian", description: "Pengecekan yang dilakukan setiap hari", icon: Clock, tone: "ok", codes: ["pengecekan_ac", "pengecekan_kendaraan"] },
    { id: "mingguan", label: "Mingguan", description: "Pengecekan yang dilakukan setiap minggu", icon: Calendar, tone: "wait", codes: ["pengecekan_apar", "pengecekan_filter_air", "pengecekan_bangunan", "pengecekan_exhaust"] },
    { id: "2_mingguan", label: "2 Mingguan", description: "Pengecekan yang dilakukan setiap 2 minggu", icon: CalendarDays, tone: "cool", codes: ["pengecekan_ahu"] },
];
const folder = ref(null);
const period = ref(null);
const fo = computed(() => FOLDERS.find((f) => f.id === folder.value));
const pe = computed(() => PERIODS.find((p) => p.id === period.value));
const cats = (codes) => codes.map((c) => DC_CATS.find((x) => x.code === c)).filter(Boolean);
const forms = computed(() => (fo.value?.periods ? (pe.value ? cats(pe.value.codes) : []) : fo.value ? cats(fo.value.forms) : []));
const level = computed(() => (!folder.value ? "folder" : fo.value.periods && !period.value ? "period" : fo.value.id === "security" ? "security" : "form"));
const heading = computed(() => ({ folder: "Pilih folder checklist", period: "MTC: pilih periode", security: "Security", form: (fo.value?.label || "") + (pe.value ? " " + pe.value.label : "") + ": pilih form" })[level.value]);
const back = () => { if (period.value) period.value = null; else folder.value = null; };
</script>

<template>
    <div class="flex flex-col" :style="{ gap: 'calc(var(--gap) + 4px)' }">
        <PageHeader crumb="General Affairs / Digital Checklist" title="Digital Checklist" description="Pilih folder dan form pengecekan, lalu isi hasilnya. Semua data di halaman ini adalah data contoh." />

        <div class="dm-bar">
            <Button v-if="folder" type="button" variant="outline" @click="back"><ArrowLeft aria-hidden="true" />Kembali</Button>
            <span v-else></span>
            <Button as="a" variant="outline" :href="hrefFor('/halaman/dchist')"><History aria-hidden="true" />Riwayat Checklist</Button>
        </div>

        <section aria-labelledby="dm-h" class="flex flex-col gap-3">
            <h2 id="dm-h" class="da-h2">{{ heading }}</h2>

            <ul v-if="level === 'folder'" class="dm-g">
                <li v-for="f in FOLDERS" :key="f.id"><button type="button" class="ds-card dm-c" :data-tone="f.tone" @click="folder = f.id"><span class="dm-ic" aria-hidden="true"><component :is="f.icon" /></span><span class="dm-t">{{ f.label }}</span><span class="dm-d">{{ f.description }}</span><span class="dm-n">{{ f.periods ? PERIODS.length + " periode tersedia" : f.forms.length + " form tersedia" }}</span></button></li>
            </ul>

            <ul v-else-if="level === 'period'" class="dm-g">
                <li v-for="p in PERIODS" :key="p.id"><button type="button" class="ds-card dm-c" :data-tone="p.tone" @click="period = p.id"><span class="dm-ic" aria-hidden="true"><component :is="p.icon" /></span><span class="dm-t">{{ p.label }}</span><span class="dm-d">{{ p.description }}</span><span class="dm-n">{{ p.codes.length }} form tersedia</span></button></li>
            </ul>

            <ul v-else-if="level === 'security'" class="dm-g">
                <li><div class="ds-card dm-c dm-off" data-tone="plum"><span class="dm-ic" aria-hidden="true"><ShieldCheck /></span><span class="dm-t">Personal Hygiene</span><span class="dm-d">Pemeriksaan harian sepatu, pakaian, kuku, rambut, dan kumis operator.</span><span class="dm-n">Halaman ini belum dibuat di lab</span></div></li>
            </ul>

            <ul v-else-if="forms.length" class="dm-g">
                <li v-for="c in forms" :key="c.code"><a class="ds-card dm-c" :data-tone="fo.tone" :href="hrefFor('/halaman/dc-baru/' + c.code)"><span class="dm-ic" aria-hidden="true"><ClipboardCheck /></span><span class="dm-t">{{ c.name }}</span><span class="dm-d">{{ c.description }}</span><span class="dm-n">{{ c.sections.reduce((n, s) => n + s.items.length, 0) }} butir pengecekan</span></a></li>
            </ul>

            <div v-else class="tk-empty"><p class="tk-empty-t">Belum Ada Form</p><p>Form checklist untuk kategori ini belum tersedia.</p><Button type="button" variant="outline" class="mt-3" @click="back">Kembali</Button></div>
        </section>
    </div>
</template>
