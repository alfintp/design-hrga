<script setup>
import AppCombobox from "./AppCombobox.vue";

/*
 * Dropdown pilihan: satu gaya tetap, cari dan pilih (ketik untuk menyaring, panah dan Enter untuk memilih).
 * Nilai kosong ("") berarti semua (emptyLabel). options: [{ value, label }]. allowAll false: tanpa pilihan "semua".
 */
defineProps({
    modelValue: { type: String, default: "" },
    options: { type: Array, required: true },
    id: { type: String, required: true },
    emptyLabel: { type: String, default: "Semua" },
    allowAll: { type: Boolean, default: true },
    clearable: { type: Boolean, default: true },
    invalid: { type: Boolean, default: false },
    describedby: { type: String, default: undefined },
});
const emit = defineEmits(["update:modelValue"]);
</script>

<template>
    <AppCombobox
        :id="id"
        :model-value="modelValue"
        :options="options"
        :empty-label="emptyLabel"
        :allow-all="allowAll"
        :clearable="clearable"
        :invalid="invalid"
        :describedby="describedby"
        @update:model-value="emit('update:modelValue', $event)"
    />
</template>
