<script setup>
import { computed } from "vue";
import { RotateCcw, Search } from "lucide-vue-next";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import AppSelect from "./AppSelect.vue";

/*
 * Filter daftar: bar sebaris (kolom cari dan pilihan filter selalu terlihat di atas tabel). modelValue: { q, jenis, status }.
 * statusOptions kosong = kolom Status disembunyikan.
 */
const props = defineProps({
    modelValue: { type: Object, required: true },
    jenisOptions: { type: Array, required: true },
    statusOptions: { type: Array, required: true },
    resultCount: { type: Number, default: 0 },
});
const emit = defineEmits(["update:modelValue"]);

const patch = (k, v) => emit("update:modelValue", { ...props.modelValue, [k]: v });
const anyActive = computed(() => !!(props.modelValue.q || props.modelValue.jenis || (props.statusOptions.length && props.modelValue.status)));
const reset = () => emit("update:modelValue", { q: "", jenis: "", status: "" });
</script>

<template>
    <div class="ds-flt" role="search" aria-label="Filter daftar dokumen">
        <div class="ds-flt-row">
            <div class="ds-flt-field ds-flt-q">
                <Label for="flt-q">Cari nomor atau pemohon</Label>
                <div class="ds-flt-search">
                    <Search aria-hidden="true" />
                    <Input id="flt-q" type="search" :model-value="modelValue.q" placeholder="Contoh: DOK-0003" @update:model-value="patch('q', $event)" />
                </div>
            </div>
            <div class="ds-flt-field">
                <Label for="flt-jenis">Jenis dokumen</Label>
                <AppSelect id="flt-jenis" :model-value="modelValue.jenis" :options="jenisOptions" empty-label="Semua jenis" @update:model-value="patch('jenis', $event)" />
            </div>
            <div v-if="statusOptions.length" class="ds-flt-field">
                <Label for="flt-status">Status</Label>
                <AppSelect id="flt-status" :model-value="modelValue.status" :options="statusOptions" empty-label="Semua status" @update:model-value="patch('status', $event)" />
            </div>
            <Button type="button" variant="outline" class="ds-flt-reset" :disabled="!anyActive" @click="reset"><RotateCcw aria-hidden="true" />Setel ulang</Button>
        </div>
        <p class="ds-flt-sum" role="status">{{ resultCount }} dokumen cocok dengan pencarian (data contoh)</p>
    </div>
</template>
