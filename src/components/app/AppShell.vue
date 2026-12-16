<script setup>
import { onBeforeUnmount, onMounted, ref } from "vue";
import { DialogContent, DialogDescription, DialogOverlay, DialogPortal, DialogRoot, DialogTitle } from "reka-ui";
import AppHeader from "./AppHeader.vue";
import AppSidebar from "./AppSidebar.vue";

/*
 * Kerangka halaman: sidebar, header, area isi. Layar lebar: sidebar di kiri, bisa diciutkan jadi ikon.
 * Layar sempit (lebar kontainer di bawah 760px): sidebar jadi panel geser dengan tombol Buka menu, Escape menutup,
 * fokus kembali ke tombol. Memakai container query supaya benar juga di dalam kotak pratinjau.
 * Pintasan Ctrl B: layar lebar menciutkan atau membuka sidebar, layar sempit membuka atau menutup panel menu.
 */
const props = defineProps({
    active: { type: String, required: true },
    groupVariant: { type: String, default: "A" },
    linkFor: { type: Function, default: null },
    fullscreen: { type: Boolean, default: false },
});
const emit = defineEmits(["update:active"]);

const rail = ref(false);
const sheet = ref(false);
const wrap = ref(null);
// Pintasan Ctrl B. Dialog lain yang sedang terbuka tidak diganggu, kecuali panel menu sendiri yang justru ditutup.
function onKey(e) {
    if (!(e.ctrlKey || e.metaKey) || e.altKey || e.shiftKey || e.key.toLowerCase() !== "b") return;
    if (!sheet.value && document.querySelector('[role="dialog"][data-state="open"], [role="alertdialog"][data-state="open"]')) return;
    e.preventDefault();
    if (sheet.value) sheet.value = false;
    else if (wrap.value && wrap.value.offsetWidth < 760) sheet.value = true;
    else rail.value = !rail.value;
}
onMounted(() => document.addEventListener("keydown", onKey));
onBeforeUnmount(() => document.removeEventListener("keydown", onKey));
// Dari pencarian menu (Ctrl+K): buka menu. Mode tautan memindahkan alamat, mode pratinjau mengganti menu aktif.
function goMenu(id) {
    if (props.linkFor) window.location.hash = props.linkFor(id).replace(/^#/, "");
    else emit("update:active", id);
    sheet.value = false;
}
function pick(id) {
    emit("update:active", id);
    sheet.value = false;
}
</script>

<template>
    <div ref="wrap" class="ds-shell-wrap">
    <div class="ds-shell" :class="{ 'ds-shell--full': fullscreen }" :data-rail="rail">
        <div class="ds-sb-wrap ds-shell-sb" :data-rail="rail">
            <AppSidebar id-prefix="sbw" :active="active" :variant="groupVariant" :rail="rail" :link-for="linkFor" @select="pick" />
        </div>
        <div class="ds-shell-main">
            <AppHeader
                @go="goMenu"
                :rail="rail"
                @toggle-rail="rail = !rail"
                @open-menu="sheet = true"
            />
            <div class="ds-shell-page">
                <slot />
            </div>
        </div>

        <DialogRoot v-model:open="sheet">
            <DialogPortal>
                <DialogOverlay class="ds-sheet-bg" />
                <DialogContent class="ds-sheet" aria-describedby="sheet-desc">
                    <DialogTitle class="sr-only">Menu utama</DialogTitle>
                    <DialogDescription id="sheet-desc" class="sr-only">Daftar menu aplikasi. Tekan Escape untuk menutup.</DialogDescription>
                    <AppSidebar id-prefix="sbs" :active="active" :variant="groupVariant" :link-for="linkFor" closable @select="pick" @close="sheet = false" />
                </DialogContent>
            </DialogPortal>
        </DialogRoot>
    </div>
    </div>
</template>
