<script setup>
import { computed, ref, watch } from "vue";
import { Check, ChevronDown, X } from "lucide-vue-next";
import {
    ComboboxAnchor,
    ComboboxContent,
    ComboboxEmpty,
    ComboboxInput,
    ComboboxItem,
    ComboboxItemIndicator,
    ComboboxRoot,
    ComboboxTrigger,
    ComboboxViewport,
} from "reka-ui";

/*
 * Kolom "Cari dan pilih": ketik untuk menyaring daftar, panah dan Enter untuk memilih. Dibangun dari primitif reka-ui
 * (menggantikan ui/combobox asli di dropdown), supaya fokus, galat, dan daftarnya mengikuti token tema dan satu bingkai fokus.
 * Nilai "" berarti semua (emptyLabel).
 * Tombol x (clearable): muncul hanya saat pilihan bukan nilai default, mengembalikan kolom ini saja ke default ("" atau semua)
 * tanpa menyentuh filter lain. Tidak ada bila allowAll false (tidak ada nilai default untuk kembali).
 */
const props = defineProps({
    modelValue: { type: String, default: "" },
    options: { type: Array, required: true },
    id: { type: String, required: true },
    emptyLabel: { type: String, default: "Semua" },
    allowAll: { type: Boolean, default: true },
    clearable: { type: Boolean, default: true },
    placeholder: { type: String, default: "Ketik untuk mencari" },
    invalid: { type: Boolean, default: false },
    describedby: { type: String, default: undefined },
});
const emit = defineEmits(["update:modelValue"]);

const ALL = "__all";
const open = ref(false);
const all = computed(() => (props.allowAll ? [{ value: ALL, label: props.emptyLabel }, ...props.options] : props.options));
const current = computed(() => (props.allowAll && props.modelValue === "" ? ALL : props.modelValue));
const labelOf = (v) => all.value.find((o) => o.value === v)?.label ?? "";
const search = ref(labelOf(current.value));

const shown = computed(() => {
    const q = search.value.trim().toLowerCase();
    // teks yang sama dengan pilihan sekarang bukan pencarian: tampilkan semua
    if (!q || search.value === labelOf(current.value)) return all.value;
    return all.value.filter((o) => o.label.toLowerCase().includes(q));
});

watch(open, (o) => {
    if (!o) search.value = labelOf(current.value);
});
watch(current, () => {
    if (!open.value) search.value = labelOf(current.value);
});

const canClear = computed(() => props.clearable && props.allowAll && props.modelValue !== "");
const input = ref(null);
function clear() {
    emit("update:modelValue", "");
    search.value = props.emptyLabel;
    open.value = false;
    // fokus kembali ke kolom supaya pengguna keyboard tidak kehilangan posisi
    input.value?.$el?.focus?.();
}

function onSelect(v) {
    emit("update:modelValue", v === ALL ? "" : v);
    open.value = false;
}
</script>

<template>
    <ComboboxRoot :model-value="current" v-model:open="open" :ignore-filter="true" open-on-click @update:model-value="onSelect">
        <ComboboxAnchor class="ds-cb" :data-invalid="invalid || undefined">
            <ComboboxInput
                :id="id"
                ref="input"
                v-model="search"
                class="ds-cb-input"
                :placeholder="placeholder"
                :display-value="labelOf"
                autocomplete="off"
                spellcheck="false"
                :aria-invalid="invalid ? 'true' : undefined"
                :aria-describedby="describedby"
                @focus="$event.target.select()"
            />
            <button v-if="canClear" type="button" class="ds-cb-x" :aria-label="'Hapus pilihan ' + labelOf(current) + ', kembali ke ' + emptyLabel.toLowerCase()" @mousedown.prevent @click="clear">
                <X aria-hidden="true" />
            </button>
            <ComboboxTrigger class="ds-cb-btn" aria-label="Buka daftar pilihan"><ChevronDown aria-hidden="true" /></ComboboxTrigger>
        </ComboboxAnchor>
        <ComboboxContent class="ds-dd-pop" position="popper" :side-offset="4">
            <ComboboxViewport class="ds-dd-vp">
                <ComboboxEmpty class="ds-dd-empty">Tidak ada pilihan yang cocok.</ComboboxEmpty>
                <ComboboxItem v-for="o in shown" :key="o.value" :value="o.value" class="ds-dd-item">
                    <span>{{ o.label }}</span>
                    <ComboboxItemIndicator class="ds-dd-check"><Check aria-hidden="true" /></ComboboxItemIndicator>
                </ComboboxItem>
            </ComboboxViewport>
        </ComboboxContent>
    </ComboboxRoot>
</template>
