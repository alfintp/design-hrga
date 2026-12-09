<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import { Search } from "lucide-vue-next";
import {
    ComboboxAnchor,
    ComboboxContent,
    ComboboxEmpty,
    ComboboxGroup,
    ComboboxInput,
    ComboboxItem,
    ComboboxLabel,
    ComboboxRoot,
    ComboboxViewport,
} from "reka-ui";
import { NAV } from "./nav.js";

/*
 * Cari menu tanpa mouse. Ctrl+K (atau Cmd+K) memfokuskan kolom dan langsung membuka daftar menu tepat di bawahnya,
 * ketik untuk menyaring, panah untuk memilih, Enter untuk membuka, Escape untuk menutup. Bila belum ada yang disorot
 * saat Enter, menu pertama yang cocok dibuka.
 */
const emit = defineEmits(["go"]);

const open = ref(false);
const search = ref("");
const input = ref(null);

const groups = computed(() => {
    const q = search.value.trim().toLowerCase();
    return NAV.map((g, gi) => ({ label: g.label || "Utama", gi, items: g.items.filter((it) => !q || it.t.toLowerCase().includes(q)) })).filter((g) => g.items.length);
});
const flat = computed(() => groups.value.flatMap((g) => g.items));

function go(id) {
    if (!id) return;
    emit("go", id);
    open.value = false;
    search.value = "";
    input.value?.$el?.blur?.();
}
function onEnter() {
    // Enter tanpa sorotan: buka menu pertama yang cocok. Bila reka-ui sudah memilih item sorotan, daftar sudah tertutup.
    if (open.value && flat.value.length && !document.querySelector(".ds-ms-pop [data-highlighted]")) go(flat.value[0].id);
}
function focusSearch() {
    const el = input.value?.$el;
    if (!el) return;
    el.focus();
    el.select?.();
    open.value = true;
}
function onKey(e) {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        focusSearch();
    }
}
onMounted(() => document.addEventListener("keydown", onKey));
onBeforeUnmount(() => document.removeEventListener("keydown", onKey));
defineExpose({ focusSearch });
</script>

<template>
    <ComboboxRoot :model-value="''" v-model:open="open" :ignore-filter="true" open-on-focus open-on-click @update:model-value="go">
        <ComboboxAnchor class="ds-ms">
            <Search class="ds-ms-ic" aria-hidden="true" />
            <ComboboxInput
                id="menu-search"
                ref="input"
                v-model="search"
                class="ds-ms-input"
                aria-label="Cari menu"
                placeholder="Cari menu"
                autocomplete="off"
                spellcheck="false"
                @keydown.enter="onEnter"
            />
            <kbd class="ds-ms-kbd" aria-hidden="true">Ctrl K</kbd>
        </ComboboxAnchor>
        <ComboboxContent class="ds-dd-pop ds-ms-pop" position="popper" align="start" :side-offset="6">
            <ComboboxViewport class="ds-dd-vp">
                <ComboboxEmpty class="ds-dd-empty">Tidak ada menu bernama "{{ search }}".</ComboboxEmpty>
                <ComboboxGroup v-for="g in groups" :key="g.gi" class="ds-ms-grp">
                    <ComboboxLabel class="ds-ms-gl">{{ g.label }}</ComboboxLabel>
                    <ComboboxItem v-for="it in g.items" :key="it.id" :value="it.id" class="ds-dd-item ds-ms-item">
                        <component :is="it.icon" class="ds-ms-itic" aria-hidden="true" />
                        <span>{{ it.t }}</span>
                        <span v-if="it.soon" class="ds-item-soon">Segera</span>
                    </ComboboxItem>
                </ComboboxGroup>
                <p class="ds-ms-hint" aria-hidden="true">Panah untuk memilih, Enter untuk membuka, Esc untuk menutup</p>
            </ComboboxViewport>
        </ComboboxContent>
    </ComboboxRoot>
</template>
