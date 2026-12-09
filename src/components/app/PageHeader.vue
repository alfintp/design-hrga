<script setup>
import { computed } from "vue";
import { ArrowLeft } from "lucide-vue-next";
import { routerState } from "@/shims/router-state.js";
import { PAGE_INFO } from "@/pages/info/index.js";
import PageInfo from "./PageInfo.vue";

/*
 * Judul halaman: satu h1 per halaman, urutan jejak kecil, judul, satu kalimat penjelas. Tombol Kembali hanya di halaman
 * detail dan form (backHref). Aksi halaman di slot actions. Fokus pindah ke judul saat berpindah halaman (id judul-halaman).
 */
const props = defineProps({
    title: { type: String, required: true },
    description: { type: String, default: "" },
    crumb: { type: String, default: "" },
    backHref: { type: String, default: "" },
    backLabel: { type: String, default: "Kembali" },
});

// Tombol "i" muncul bila menu yang sedang dibuka punya penjelasan, dan hanya di halaman utama menu (bukan halaman detail atau form).
const info = computed(() => (props.backHref ? null : PAGE_INFO[routerState.path.split("/")[2]] || null));
</script>

<template>
    <header class="ds-ph">
        <a v-if="backHref" class="ds-ph-back" :href="backHref"><ArrowLeft aria-hidden="true" />{{ backLabel }}</a>
        <p v-else-if="crumb" class="ds-ph-crumb">{{ crumb }}</p>
        <div class="ds-ph-row">
            <div class="ds-ph-t">
                <div class="ds-ph-ttl">
                    <h1 id="judul-halaman" tabindex="-1">{{ title }}</h1>
                    <PageInfo v-if="info" :info="info" :title="title" />
                </div>
                <p v-if="description">{{ description }}</p>
            </div>
            <div v-if="$slots.actions" class="ds-ph-actions"><slot name="actions" /></div>
        </div>
    </header>
</template>
