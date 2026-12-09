<script setup>
import { computed, ref } from "vue";
import { ChevronLeft, ChevronRight } from "lucide-vue-next";
import { Button } from "@/components/ui/button";
import { fromYmd, typeOf, ymd } from "@/pages/daily.js";

/*
 * Kalender bulanan aktivitas (tanpa pustaka). Satu tombol per tanggal; tanggal berisi menampilkan jumlah aktivitas dan ringkasan
 * jenisnya. Memilih tanggal memancarkan select (daftar aktivitas hari itu tampil di luar kalender). Senin sebagai hari pertama.
 */
const props = defineProps({
    activities: { type: Array, required: true },
    selected: { type: String, default: "" },
    today: { type: String, required: true },
});
const emit = defineEmits(["select"]);

const cursor = ref(fromYmd(props.selected || props.today));
const monthLabel = computed(() => cursor.value.toLocaleDateString("id-ID", { month: "long", year: "numeric" }));
const shift = (n) => (cursor.value = new Date(cursor.value.getFullYear(), cursor.value.getMonth() + n, 1));
const DOW = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];

const cells = computed(() => {
    const y = cursor.value.getFullYear();
    const m = cursor.value.getMonth();
    const lead = (new Date(y, m, 1).getDay() + 6) % 7;
    const n = new Date(y, m + 1, 0).getDate();
    return Array.from({ length: Math.ceil((lead + n) / 7) * 7 }, (_, i) => {
        const day = i - lead + 1;
        if (day < 1 || day > n) return null;
        const key = ymd(new Date(y, m, day));
        return { key, day, items: props.activities.filter((a) => a.date === key) };
    });
});
const total = (c) => c.items.reduce((s, a) => s + a.minutes, 0);
</script>

<template>
    <div class="da-cal">
        <div class="da-cal-h">
            <Button type="button" variant="outline" size="icon" aria-label="Bulan sebelumnya" @click="shift(-1)"><ChevronLeft aria-hidden="true" /></Button>
            <p class="da-cal-m" aria-live="polite">{{ monthLabel }}</p>
            <Button type="button" variant="outline" size="icon" aria-label="Bulan berikutnya" @click="shift(1)"><ChevronRight aria-hidden="true" /></Button>
        </div>
        <div class="da-grid" role="grid" :aria-label="'Kalender aktivitas ' + monthLabel">
            <div class="da-row" role="row"><span v-for="d in DOW" :key="d" class="da-dow" role="columnheader">{{ d }}</span></div>
            <div v-for="w in cells.length / 7" :key="w" class="da-row" role="row">
                <template v-for="(c, ci) in cells.slice((w - 1) * 7, w * 7)" :key="w + '-' + ci">
                    <span v-if="!c" class="da-cell da-cell--x" role="gridcell"></span>
                    <button
                        v-else
                        type="button"
                        class="da-cell"
                        role="gridcell"
                        :data-today="c.key === today"
                        :data-sel="c.key === selected"
                        :aria-pressed="c.key === selected"
                        :aria-label="c.day + ', ' + (c.items.length ? c.items.length + ' aktivitas, ' + total(c) + ' menit' : 'tidak ada aktivitas')"
                        @click="emit('select', c.key)"
                    >
                        <span class="da-day">{{ c.day }}</span>
                        <span v-if="c.items.length" class="da-n">{{ c.items.length }}</span>
                        <span v-for="a in c.items.slice(0, 2)" :key="a.id" class="da-chip" :data-t="a.type">{{ typeOf(a.type).short }}</span>
                        <span v-if="c.items.length > 2" class="da-more">+{{ c.items.length - 2 }}</span>
                    </button>
                </template>
            </div>
        </div>
    </div>
</template>
