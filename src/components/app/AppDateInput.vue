<script setup>
import { Input } from "@/components/ui/input";

/*
 * Kolom tanggal: klik di mana pun pada kolom langsung membuka kalender (tidak perlu menekan ikon kecilnya). Alt+Panah bawah juga
 * membuka kalender dari keyboard. Mengetik angka langsung tetap bisa.
 */
defineProps({ modelValue: { type: String, default: "" } });
const emit = defineEmits(["update:modelValue"]);

function open(e) {
    try {
        e.target.showPicker?.();
    } catch {
        // showPicker menolak bila bukan dari gerakan pengguna atau sudah terbuka: abaikan
    }
}
</script>

<template>
    <Input type="date" :model-value="modelValue" @update:model-value="emit('update:modelValue', $event)" @click="open" @keydown.alt.down.prevent="open" />
</template>
