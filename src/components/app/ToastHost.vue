<script setup>
import { useToast } from "./useToast.js";
import ToastItem from "./ToastItem.vue";

/*
 * Tempat toast. variant: A gelap solid, B warna status lembut, C kartu dengan judul.
 * position: A kanan atas, B tengah atas, C kanan bawah, D tengah bawah, E kiri bawah.
 * contained: dipasang di dalam kotak pratinjau (absolute) alih-alih menempel ke jendela.
 */
defineProps({
    variant: { type: String, default: "A" },
    position: { type: String, default: "C" },
    contained: { type: Boolean, default: false },
});
const { items, dismiss } = useToast();
</script>

<template>
    <section
        class="ds-toasts"
        :class="['ds-toasts--v' + variant, 'ds-toasts--p' + position, { 'ds-toasts--contained': contained }]"
        aria-label="Pemberitahuan"
    >
        <TransitionGroup name="ds-toast-t" tag="div" class="ds-toasts-list">
            <ToastItem v-for="t in items" :key="t.id" :toast="t" @dismiss="dismiss" />
        </TransitionGroup>
    </section>
</template>
