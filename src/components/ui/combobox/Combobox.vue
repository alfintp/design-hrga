<script setup>
import { ref, computed, watch } from "vue";
import {
    ComboboxRoot,
    ComboboxAnchor,
    ComboboxInput,
    ComboboxTrigger,
    ComboboxContent,
    ComboboxViewport,
    ComboboxItem,
    ComboboxItemIndicator,
    ComboboxGroup,
    ComboboxLabel,
} from "reka-ui";
import { Check, ChevronsUpDown } from "lucide-vue-next";
import { cn } from "@/lib/utils";

/**
 * Combobox searchable (shadcn-style) di atas reka-ui.
 *
 * Mode value:
 * - Default: modelValue = LABEL terpilih (value = teks). Cocok utk list teks
 *   & bebas ketik (allowCustom), spt periode / nama sampel.
 * - optionValue di-set: modelValue = VALUE (mis. id numerik), tampilan tetap
 *   pakai label. Cocok utk <select :value="item.id"> yang dikonversi.
 *
 * Filtering dilakukan MANUAL di komponen (ignore-filter reka) berdasarkan
 * label — supaya bekerja utk value tipe apa pun (string/number/id).
 *
 * Mendukung 2 bentuk options:
 * 1. Flat:    ['A','B'] atau [{name:'A'}, {name:'B'}]
 * 2. Grouped: [{label:'Grup 1', items:[...]}, {label:'Grup 2', items:[...]}]
 *
 * @select mengirim option object mentah (atau null utk custom).
 */
const props = defineProps({
    modelValue: { type: [String, Number], default: "" },
    options: { type: Array, default: () => [] },
    optionLabel: { type: String, default: "name" }, // key label pada option
    optionValue: { type: String, default: "" }, // key value; kosong = pakai label
    // Key yang dicari saat mengetik (mis. ['item_name','budget_code']).
    // Kosong = berpatokan pada label. Tiap kata dalam query dicocokkan
    // substring ke salah satu key (mendukung multi-kata, spt "komp angin").
    searchKeys: { type: Array, default: () => [] },
    placeholder: { type: String, default: "Ketik atau pilih..." },
    allowCustom: { type: Boolean, default: true },
    disabled: { type: Boolean, default: false },
    class: { type: String, default: "" },
});
const emit = defineEmits(["update:modelValue", "select"]);

// reka-ui ≥2.9 tidak lagi mengekspos searchTerm di ComboboxRoot — teks ketikan
// ditangkap langsung dari ComboboxInput (v-model), lalu difilter manual.
const open = ref(false);
const search = ref("");

const label = (opt) =>
    opt == null
        ? ""
        : typeof opt === "string"
          ? opt
          : (opt[props.optionLabel] ?? "");

const value = (opt) => {
    if (opt == null) return "";
    if (typeof opt === "string") return opt;
    return props.optionValue ? opt[props.optionValue] : label(opt);
};

// Detect grouped vs flat
const isGrouped = computed(
    () => props.options.length > 0 && props.options[0]?.items !== undefined,
);

// Flatten all options (search/custom/display lookup)
const flatOptions = computed(() => {
    if (!isGrouped.value) return props.options;
    return props.options.flatMap((g) => g.items);
});

// --- Filtering manual berdasarkan label / searchKeys ---
function matches(opt) {
    const term = search.value.trim().toLowerCase();
    if (!term) return true;
    if (props.searchKeys.length && opt && typeof opt === "object") {
        const words = term.split(/\s+/);
        return words.every((w) =>
            props.searchKeys.some((k) =>
                String(opt[k] ?? "").toLowerCase().includes(w),
            ),
        );
    }
    return String(label(opt)).toLowerCase().includes(term);
}
const filteredGroups = computed(() =>
    isGrouped.value
        ? props.options
              .map((g) => ({ label: g.label, items: g.items.filter(matches) }))
              .filter((g) => g.items.length)
        : [],
);
const filteredFlat = computed(() =>
    isGrouped.value ? [] : props.options.filter(matches),
);
const hasResults = computed(() =>
    isGrouped.value
        ? filteredGroups.value.length > 0
        : filteredFlat.value.length > 0,
);

// Tampilkan label dari value terpilih (reka memanggil display-value dgn value)
const displayLabel = (v) => {
    const opt = flatOptions.value.find((o) => value(o) === v);
    return opt ? label(opt) : (v ?? "");
};

watch(
    open,
    (isOpen) => {
        // Buka: kosongkan supaya semua opsi tampil — KECUALI user sedang
        // mengetik (karakter pertama membuka dropdown, jangan sampai terhapus).
        if (isOpen && search.value === displayLabel(props.modelValue)) {
            search.value = "";
        }
        // Tutup: tampilkan kembali label opsi terpilih.
        if (!isOpen) {
            search.value = displayLabel(props.modelValue);
        }
    },
    // immediate: label value awal (mis. edit page) langsung tampil di input.
    { immediate: true },
);

const showCustom = computed(() => {
    const term = search.value.trim();
    if (!props.allowCustom || props.optionValue || !term) return false;
    return !flatOptions.value.some(
        (o) => label(o).toLowerCase() === term.toLowerCase(),
    );
});

function onSelectValue(val) {
    const opt = flatOptions.value.find((o) => value(o) === val) ?? null;
    emit("update:modelValue", val ?? "");
    emit("select", opt);
    open.value = false;
}

function commitCustom() {
    const term = search.value.trim();
    if (!term) return;
    emit("update:modelValue", term);
    emit("select", null);
    open.value = false;
}

// Enter: hanya intercept saat commit custom. Kalau tidak, biarkan reka-ui
// memilih item highlight (jangan preventDefault → reka bail kalau defaultPrevented).
function onEnter(e) {
    if (showCustom.value) {
        e.preventDefault();
        commitCustom();
    }
}
</script>

<template>
    <ComboboxRoot
        :model-value="modelValue"
        v-model:open="open"
        :disabled="disabled"
        :ignore-filter="true"
        @update:model-value="onSelectValue"
    >
        <ComboboxAnchor
            :class="
                cn(
                    'flex h-9 w-full items-center justify-between rounded-md border border-input bg-transparent px-3 text-sm shadow-sm focus-within:ring-1 focus-within:ring-ring',
                    props.class,
                )
            "
        >
            <ComboboxInput
                v-model="search"
                :placeholder="placeholder"
                :display-value="displayLabel"
                class="flex-1 border-0 bg-transparent p-0 shadow-none outline-none focus:ring-0 placeholder:text-muted-foreground disabled:cursor-not-allowed"
                @keydown.enter="onEnter"
            />
            <ComboboxTrigger>
                <ChevronsUpDown class="h-4 w-4 shrink-0 opacity-50" />
            </ComboboxTrigger>
        </ComboboxAnchor>

        <ComboboxContent
            position="popper"
            :side-offset="4"
            class="z-50 w-[--reka-combobox-trigger-width] min-w-[8rem] overflow-hidden rounded-md border bg-popover text-popover-foreground shadow-md data-[state=open]:animate-in data-[state=closed]:animate-out"
        >
            <ComboboxViewport class="max-h-60 overflow-y-auto p-1">
                <!-- Grouped options -->
                <template v-if="isGrouped">
                    <ComboboxGroup
                        v-for="group in filteredGroups"
                        :key="group.label"
                    >
                        <ComboboxLabel
                            class="px-2 py-1.5 text-xs font-semibold text-muted-foreground"
                        >
                            {{ group.label }}
                        </ComboboxLabel>
                        <ComboboxItem
                            v-for="opt in group.items"
                            :key="value(opt) ?? label(opt)"
                            :value="value(opt)"
                            class="relative flex cursor-pointer select-none items-center rounded-sm py-1.5 pl-8 pr-2 text-sm outline-none data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground"
                        >
                            <ComboboxItemIndicator
                                class="absolute left-2 flex items-center"
                            >
                                <Check class="h-4 w-4" />
                            </ComboboxItemIndicator>
                            <span>{{ label(opt) }}</span>
                            <slot name="meta" :option="opt" />
                        </ComboboxItem>
                    </ComboboxGroup>
                </template>

                <!-- Flat options -->
                <template v-else>
                    <ComboboxItem
                        v-for="opt in filteredFlat"
                        :key="value(opt) ?? label(opt)"
                        :value="value(opt)"
                        class="relative flex cursor-pointer select-none items-center rounded-sm py-1.5 pl-8 pr-2 text-sm outline-none data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground"
                    >
                        <ComboboxItemIndicator
                            class="absolute left-2 flex items-center"
                        >
                            <Check class="h-4 w-4" />
                        </ComboboxItemIndicator>
                        <span>{{ label(opt) }}</span>
                        <slot name="meta" :option="opt" />
                    </ComboboxItem>
                </template>

                <!-- Custom entry (bebas ketik) -->
                <div
                    v-if="showCustom"
                    class="cursor-pointer rounded-sm px-2 py-1.5 text-sm text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                    @click="commitCustom"
                >
                    Gunakan:
                    <span class="font-medium">"{{ search.trim() }}"</span>
                </div>

                <!-- Empty state -->
                <div
                    v-if="!hasResults && !showCustom"
                    class="px-2 py-4 text-center text-sm text-muted-foreground"
                >
                    Tidak ada data.
                </div>
            </ComboboxViewport>
        </ComboboxContent>
    </ComboboxRoot>
</template>
