<script setup>
import { computed } from "vue";
import { ChevronLeft, ChevronRight } from "lucide-vue-next";
import { Select } from "@/components/ui/select";

/*
 * Pagination. variant: A nomor lengkap (Sebelumnya, nomor, Berikutnya, jumlah baris), B ringkas (Halaman x dari y).
 * Halaman aktif memakai aria-current.
 */
const props = defineProps({
    modelValue: { type: Number, required: true },
    total: { type: Number, required: true },
    pageSize: { type: Number, default: 10 },
    variant: { type: String, default: "A" },
    sizes: { type: Array, default: () => [10, 25, 50] },
});
const emit = defineEmits(["update:modelValue", "update:pageSize"]);

const pages = computed(() => Math.max(1, Math.ceil(props.total / props.pageSize)));
const from = computed(() => (props.total === 0 ? 0 : (props.modelValue - 1) * props.pageSize + 1));
const to = computed(() => Math.min(props.modelValue * props.pageSize, props.total));

const items = computed(() => {
    const n = pages.value;
    const c = props.modelValue;
    if (n <= 7) return Array.from({ length: n }, (_, i) => i + 1);
    if (c <= 4) return [1, 2, 3, 4, 5, "gap-r", n];
    if (c >= n - 3) return [1, "gap-l", n - 4, n - 3, n - 2, n - 1, n];
    return [1, "gap-l", c - 1, c, c + 1, "gap-r", n];
});

function go(p) {
    if (p < 1 || p > pages.value || p === props.modelValue) return;
    emit("update:modelValue", p);
}
function setSize(v) {
    emit("update:pageSize", Number(v));
    emit("update:modelValue", 1);
}
</script>

<template>
    <div class="ds-pg" :class="'ds-pg--v' + variant">
        <p class="ds-pg-info" aria-live="polite">
            <template v-if="variant === 'B'">Halaman {{ modelValue }} dari {{ pages }}</template>
            <template v-else>Menampilkan {{ from }} sampai {{ to }} dari {{ total }} data</template>
        </p>

        <div class="ds-pg-right">
            <label class="ds-pg-size">
                <span>Baris per halaman</span>
                <Select :model-value="String(pageSize)" @update:model-value="setSize">
                    <option v-for="s in sizes" :key="s" :value="String(s)">{{ s }}</option>
                </Select>
            </label>
            <nav aria-label="Halaman daftar">
                <ul class="ds-pg-list">
                    <li>
                        <button type="button" class="ds-pg-btn ds-pg-nav" :disabled="modelValue === 1" @click="go(modelValue - 1)">
                            <ChevronLeft aria-hidden="true" />
                            <span>Sebelumnya</span>
                        </button>
                    </li>
                    <template v-if="variant === 'A'">
                        <li v-for="it in items" :key="it">
                            <span v-if="typeof it === 'string'" class="ds-pg-gap" aria-hidden="true">…</span>
                            <button
                                v-else
                                type="button"
                                class="ds-pg-btn ds-pg-num"
                                :aria-current="it === modelValue ? 'page' : undefined"
                                :aria-label="'Halaman ' + it"
                                @click="go(it)"
                            >
                                {{ it }}
                            </button>
                        </li>
                    </template>
                    <li>
                        <button type="button" class="ds-pg-btn ds-pg-nav" :disabled="modelValue === pages" @click="go(modelValue + 1)">
                            <span>Berikutnya</span>
                            <ChevronRight aria-hidden="true" />
                        </button>
                    </li>
                </ul>
            </nav>
        </div>
    </div>
</template>
