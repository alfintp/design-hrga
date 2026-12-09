<script setup>
import { TabsContent, TabsList, TabsRoot, TabsTrigger } from "reka-ui";

/*
 * Tab. Pola tablist: role=tab, aria-selected, panah kiri dan kanan berpindah, hanya tab aktif yang bisa difokus.
 * tabs: [{ value, label, count? }]. Isi panel lewat slot bernama sesuai value, atau satu slot default (menerima value) bila isinya sama.
 * Gaya (garis bawah, kapsul, garis dan latar) dari variabel --tab-* di src/design/themes/tab.css.
 */
defineProps({
    modelValue: { type: String, required: true },
    tabs: { type: Array, required: true },
    label: { type: String, default: "Tab" },
});
const emit = defineEmits(["update:modelValue"]);
</script>

<template>
    <TabsRoot class="ds-tabs" :model-value="modelValue" activation-mode="automatic" @update:model-value="emit('update:modelValue', $event)">
        <TabsList class="ds-tablist" :aria-label="label">
            <TabsTrigger v-for="t in tabs" :key="t.value" :value="t.value" class="ds-tab">
                {{ t.label }}<span v-if="t.count !== undefined" class="ds-tab-n">{{ t.count }}</span>
            </TabsTrigger>
        </TabsList>
        <TabsContent v-for="t in tabs" :key="t.value" :value="t.value" class="ds-tabpanel">
            <slot :name="t.value" :value="t.value"><slot :value="t.value" /></slot>
        </TabsContent>
    </TabsRoot>
</template>
