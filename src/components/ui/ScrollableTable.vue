<script setup>
/**
 * Wrapper tabel lebar: satu viewport scroll (vertikal + horizontal).
 * Horizontal scrollbar selalu di tepi bawah viewport (bukan dasar halaman),
 * thead sticky supaya header tetap terlihat saat scroll turun.
 */
defineProps({
    maxHeightClass: { type: String, default: "max-h-[70vh]" },
});
</script>

<template>
    <div class="overflow-auto rounded-md border border-border/50" :class="maxHeightClass">
        <slot />
    </div>
</template>
