<script setup>
import { computed, nextTick, ref, watch } from "vue";
import { SlidersHorizontal, X } from "lucide-vue-next";
import { hrefFor, routerState } from "@/shims/router-state.js";
import { resetComponents, resetTheme, sel } from "@/design/theme.js";
import { COMPONENTS } from "./registry.js";
import LabPicker from "./LabPicker.vue";
import ThemePicker from "./ThemePicker.vue";

/*
 * Kerangka lab, mode Komponen: bar tema di atas, daftar komponen di kiri, pratinjau di tengah, panel opsi di kanan.
 * Panel menempel dan bisa disembunyikan, jadi mengganti opsi langsung terlihat tanpa menggulir. Di layar sempit panel
 * menjadi lembar dari bawah, pratinjau tetap terlihat di atasnya. Bagian ini netral (warna tetap), pratinjau memakai tema.
 */
const current = computed(() => COMPONENTS.find((c) => "/komponen/" + c.id === routerState.path) || COMPONENTS[0]);
const panelOpen = ref(typeof window === "undefined" || window.innerWidth >= 1000);

// Berpindah komponen: fokus ke judul supaya pembaca layar tahu halaman berganti.
const title = ref(null);
watch(
    () => current.value.id,
    async () => {
        await nextTick();
        title.value?.focus({ preventScroll: true });
    }
);

// Kilasan singkat pada pratinjau setiap kali pilihan berubah (mati bila pengguna memilih kurangi gerak).
const flash = ref(false);
let timer = null;
watch(
    () => ({ ...sel }),
    () => {
        flash.value = false;
        clearTimeout(timer);
        requestAnimationFrame(() => {
            flash.value = true;
            timer = setTimeout(() => (flash.value = false), 700);
        });
    }
);
</script>

<template>
    <div class="lab-app" :data-panel="panelOpen">
        <header class="lab-top">
            <p class="lab-name"><strong>Lab desain HRGA</strong><span>Dashboard kantor bergaya ERP</span></p>
            <nav class="lab-mode" aria-label="Mode lab">
                <a :href="hrefFor('/komponen/' + current.id)" aria-current="page">Komponen</a>
                <a :href="hrefFor('/halaman/dash')">Halaman penuh</a>
                <a :href="hrefFor('/login')">Halaman masuk</a>
            </nav>
            <ThemePicker />
            <button type="button" class="lab-btn lab-opsi" :aria-expanded="panelOpen" aria-controls="lab-panel" @click="panelOpen = !panelOpen">
                <SlidersHorizontal class="lab-ic" aria-hidden="true" />Opsi
            </button>
        </header>

        <div class="lab-body">
            <nav class="lab-nav" aria-label="Daftar komponen">
                <ul>
                    <li v-for="c in COMPONENTS" :key="c.id">
                        <a :href="hrefFor('/komponen/' + c.id)" :aria-current="c.id === current.id ? 'page' : undefined">{{ c.title }}</a>
                    </li>
                </ul>
            </nav>

            <main class="lab-canvas">
                <header class="lab-canvas-h">
                    <h1 id="judul-halaman" ref="title" tabindex="-1">{{ current.title }}</h1>
                    <p>{{ current.intro }} Semua nama, nomor, dan angka adalah data contoh.</p>
                </header>
                <div class="lab-stage" :class="{ 'lab-stage--flush': current.flush, 'lab-flash': flash }">
                    <component :is="current.preview" :key="current.id" />
                </div>
            </main>

            <aside v-show="panelOpen" id="lab-panel" class="lab-panel" aria-label="Opsi">
                <div class="lab-panel-h">
                    <h2>Opsi: {{ current.title }}</h2>
                    <button type="button" class="lab-x" aria-label="Sembunyikan opsi" @click="panelOpen = false"><X aria-hidden="true" /></button>
                </div>
                <LabPicker v-if="current.dims.length" :dims="current.dims" />
                <p v-else class="lab-none">Komponen ini sudah dikunci ke satu gaya, jadi tidak ada pilihan. Ia mengikuti tema, bentuk, dan ukuran teks.</p>
                <details class="lab-det">
                    <summary>Dasar: font dan bentuk</summary>
                    <LabPicker :dims="['f', 's']" />
                </details>
                <div class="lab-reset">
                    <button type="button" class="lab-btn" @click="resetComponents">Setel ulang komponen</button>
                    <button type="button" class="lab-btn" @click="resetTheme">Setel ulang semua</button>
                </div>
            </aside>
        </div>
    </div>
</template>

<style scoped>
.lab-app {
    --lab-bg: #f2f3f5; --lab-ink: #1b1f24; --lab-mute: #4b535e; --lab-line: #cfd3d9; --focus-c: 207 89% 34%;
    display: grid; grid-template-columns: minmax(0, 1fr); grid-template-rows: auto minmax(0, 1fr); height: 100dvh; background: var(--lab-bg); color: var(--lab-ink);
    font-family: system-ui, -apple-system, "Segoe UI", sans-serif; font-weight: 400; font-size: 15px; line-height: 1.5;
}
.lab-top { display: flex; flex-wrap: wrap; align-items: center; gap: 10px 20px; padding: 8px 16px; border-bottom: 1px solid var(--lab-line); background: #fff; }
.lab-name { margin: 0; display: flex; flex-direction: column; font-size: 12.5px; color: var(--lab-mute); line-height: 1.25; }
.lab-name strong { font-size: 16px; color: var(--lab-ink); }
.lab-opsi { margin-left: auto; }
.lab-mode { display: inline-flex; border: 1px solid #1b1f24; border-radius: 6px; overflow: hidden; }
.lab-mode a { display: inline-flex; align-items: center; min-height: 42px; padding: 0 14px; color: #1b1f24; background: #fff; text-decoration: none; font-weight: 500; font-size: 14.5px; }
.lab-mode a + a { border-left: 1px solid #1b1f24; }
.lab-mode a:hover { background: #e4e7eb; }
.lab-mode a[aria-current="page"] { background: #1b1f24; color: #fff; }
.lab-btn {
    min-height: 44px; padding: 0 14px; border: 1px solid #1b1f24; background: #fff; color: #1b1f24; border-radius: 6px; font: inherit; font-weight: 500;
    display: inline-flex; align-items: center; gap: 8px; cursor: pointer;
}
.lab-btn:hover { background: #e4e7eb; }
.lab-btn[aria-expanded="true"] { background: #1b1f24; color: #fff; }
.lab-ic { width: 18px; height: 18px; }

.lab-body { min-height: 0; display: grid; grid-template-columns: 208px minmax(0, 1fr); }
.lab-app[data-panel="true"] .lab-body { grid-template-columns: 208px minmax(0, 1fr) 348px; }
.lab-nav { overflow-y: auto; padding: 10px 8px; border-right: 1px solid var(--lab-line); background: #fff; }
.lab-nav ul { margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 2px; }
.lab-nav a { display: flex; align-items: center; min-height: 44px; padding: 0 12px; border-radius: 6px; color: var(--lab-ink); text-decoration: none; font-size: 14.5px; }
.lab-nav a:hover { background: #e9ebef; }
.lab-nav a[aria-current="page"] { background: #1b1f24; color: #fff; font-weight: 600; }

.lab-canvas { min-width: 0; overflow: auto; padding: 18px 22px 28px; background: hsl(var(--background)); color: hsl(var(--foreground)); font-family: var(--body); font-weight: var(--body-w); }
.lab-canvas-h { max-width: 78ch; margin-bottom: 14px; }
.lab-canvas-h h1 { margin: 0 0 2px; font-size: var(--title); font-weight: var(--title-w); line-height: 1.25; }
.lab-canvas-h p { margin: 0; font-size: 14px; color: hsl(var(--muted-foreground)); }
.lab-stage { position: relative; min-width: 0; }
.lab-stage--flush { margin: 0 -22px -28px; }
.lab-stage--flush > :deep(*) { border-top: 1px solid hsl(var(--border)); }

.lab-panel { overflow-y: auto; padding: 14px 16px 0; border-left: 1px solid var(--lab-line); background: #fff; display: flex; flex-direction: column; gap: 16px; }
/* Judul dan tombol sembunyikan menempel di atas saat panel digulir, jadi menutup opsi tidak perlu menggulir ke atas. */
.lab-panel-h { position: sticky; top: -14px; z-index: 3; display: flex; align-items: center; justify-content: space-between; gap: 8px; margin: -14px -16px 0; padding: 14px 16px 6px; background: #fff; border-bottom: 1px solid var(--lab-line); }
.lab-panel-h h2 { margin: 0; font-family: system-ui, -apple-system, "Segoe UI", sans-serif; font-size: 16px; font-weight: 700; color: var(--lab-ink); }
.lab-x { display: inline-grid; place-items: center; width: 44px; height: 44px; border: 0; border-radius: 6px; background: transparent; color: var(--lab-ink); cursor: pointer; }
.lab-x:hover { background: #e4e7eb; }
.lab-x svg { width: 20px; height: 20px; }
.lab-none { margin: 0; font-size: 14px; color: var(--lab-mute); }
.lab-det { border-top: 1px solid var(--lab-line); padding-top: 4px; }
.lab-det summary { min-height: 44px; display: flex; align-items: center; font-weight: 600; font-size: 14px; cursor: pointer; }
.lab-det summary::after { content: "Buka"; margin-left: auto; font-weight: 400; font-size: 13px; color: var(--lab-mute); }
.lab-det[open] summary::after { content: "Tutup"; }
.lab-reset { position: sticky; bottom: 0; display: flex; flex-wrap: wrap; gap: 8px; margin-top: auto; padding: 10px 0 14px; background: #fff; border-top: 1px solid var(--lab-line); }

@media (prefers-reduced-motion: no-preference) {
    .lab-flash::after {
        content: ""; position: absolute; inset: -6px; border-radius: 10px; pointer-events: none;
        box-shadow: 0 0 0 3px hsl(var(--primary) / 0.5); animation: lab-flash 0.7s ease-out forwards;
    }
    @keyframes lab-flash { from { opacity: 1; } to { opacity: 0; } }
}

@media (max-width: 999px) {
    .lab-body, .lab-app[data-panel="true"] .lab-body { grid-template-columns: minmax(0, 1fr); grid-template-rows: auto minmax(0, 1fr); }
    .lab-nav { border-right: 0; border-bottom: 1px solid var(--lab-line); padding: 6px 8px; overflow-x: auto; overflow-y: hidden; }
    .lab-nav ul { flex-direction: row; gap: 4px; }
    .lab-nav a { white-space: nowrap; }
    .lab-panel { position: fixed; left: 0; right: 0; bottom: 0; z-index: 30; height: 42dvh; border-left: 0; border-top: 1px solid var(--lab-line); box-shadow: 0 -8px 24px rgb(0 0 0 / 0.14); }
    .lab-app[data-panel="true"] .lab-canvas { padding-bottom: calc(42dvh + 16px); }
}
@media (max-width: 760px) {
    .lab-top { padding: 6px 12px; gap: 4px 12px; }
    .lab-name { order: 1; }
    .lab-name span { display: none; }
    .lab-mode { order: 2; }
    .lab-opsi { order: 2; margin-left: 0; }
    .lab-top > .tp { order: 3; }
}
@media (max-width: 520px) {
    .lab-canvas { padding: 14px 12px 24px; }
    .lab-stage--flush { margin: 0 -12px -24px; }
}
</style>
