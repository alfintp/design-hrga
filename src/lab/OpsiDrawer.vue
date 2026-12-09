<script setup>
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { PanelLeft, PanelRight, SlidersHorizontal, X } from "lucide-vue-next";
import { hrefFor } from "@/shims/router-state.js";
import { resetComponents, resetTheme } from "@/design/theme.js";
import { dataState } from "@/components/app/useDataState.js";
import { COMPONENTS } from "./registry.js";
import LabPicker from "./LabPicker.vue";
import ThemePicker from "./ThemePicker.vue";
import UjiDialogToast from "./UjiDialogToast.vue";

/*
 * Tombol melayang "Opsi" untuk mode Halaman penuh. Membuka semua pilihan di atas halaman, jadi hasilnya terlihat langsung
 * pada halaman utuh. Tidak memblokir halaman (bukan modal): Escape menutup dan fokus kembali ke tombol. Netral (warna tetap).
 * Bagian Dialog dan Toast punya tombol uji (UjiDialogToast) untuk memunculkan dialog dan toast langsung dari panel.
 */
const STATES = [{ k: "ready", n: "Normal" }, { k: "loading", n: "Memuat" }, { k: "error", n: "Gagal" }];
const open = ref(false);
const btn = ref(null);
const head = ref(null);

// Sisi tempat tombol dan panel menempel: kiri atau kanan. Pilihan diingat di peramban dan ikut dipakai saat panel dibuka lagi.
const KEY = "lab-opsi-side";
const readSide = () => {
    try { return localStorage.getItem(KEY) === "left" ? "left" : "right"; } catch { return "right"; }
};
const side = ref(readSide());
watch(side, (v) => {
    document.documentElement.setAttribute("data-opsi-side", v);
    try { localStorage.setItem(KEY, v); } catch { /* penyimpanan diblokir: pilihan berlaku sampai halaman ditutup */ }
}, { immediate: true });

// Dimensi dikelompokkan per komponen, tiap dimensi hanya muncul sekali.
const seen = new Set(["f", "s", "fs"]); // fs ikut disaring: ukuran teks dipilih pengguna lewat menu akun, bukan panel ini
const sections = COMPONENTS.map((c) => ({ id: c.id, title: c.title, dims: c.dims.filter((d) => !seen.has(d) && seen.add(d)) })).filter((s) => s.dims.length);

async function toggle(v) {
    open.value = v;
    document.documentElement.toggleAttribute("data-opsi", v);
    await nextTick();
    if (v) head.value?.focus();
    else btn.value?.focus();
}
function onKey(e) {
    if (e.key === "Escape" && open.value) toggle(false);
}
onMounted(() => document.addEventListener("keydown", onKey));
onBeforeUnmount(() => {
    document.removeEventListener("keydown", onKey);
    document.documentElement.removeAttribute("data-opsi");
    document.documentElement.removeAttribute("data-opsi-side");
});
</script>

<template>
    <button v-show="!open" ref="btn" type="button" class="od-tab" :data-side="side" :aria-expanded="open" aria-controls="od-panel" @click="toggle(true)">
        <SlidersHorizontal class="od-ic" aria-hidden="true" />Opsi
    </button>
    <aside v-show="open" id="od-panel" class="od" :data-side="side" aria-label="Opsi tampilan">
        <div class="od-h">
            <h2 ref="head" tabindex="-1">Opsi tampilan</h2>
            <div class="od-side" role="group" aria-label="Letak panel Opsi">
                <button type="button" class="od-sb" :aria-pressed="side === 'left'" aria-label="Taruh panel di kiri" title="Taruh di kiri" @click="side = 'left'"><PanelLeft aria-hidden="true" /></button>
                <button type="button" class="od-sb" :aria-pressed="side === 'right'" aria-label="Taruh panel di kanan" title="Taruh di kanan" @click="side = 'right'"><PanelRight aria-hidden="true" /></button>
            </div>
            <button type="button" class="od-x" aria-label="Tutup opsi" @click="toggle(false)"><X aria-hidden="true" /></button>
        </div>
        <nav class="od-modes" aria-label="Tampilan lab">
            <a :href="hrefFor('/komponen/tombol')">Komponen</a>
            <a :href="hrefFor('/halaman/dash')">Halaman penuh</a>
            <a :href="hrefFor('/login')">Halaman masuk</a>
        </nav>
        <section class="od-sec" aria-label="Tema">
            <p class="od-st">Tema</p>
            <ThemePicker class="od-tp" />
        </section>
        <LabPicker :dims="['f', 's']" />
        <details v-for="s in sections" :key="s.id" class="od-det">
            <summary>{{ s.title }}</summary>
            <LabPicker :dims="s.dims" />
            <UjiDialogToast v-if="s.id === 'dialog'" mode="dialog" @buka="toggle(false)" />
            <UjiDialogToast v-else-if="s.id === 'toast'" mode="toast" />
        </details>
        <section class="od-sec" aria-label="Uji state data">
            <p class="od-st">Uji state data (halaman berdaftar)</p>
            <div class="od-seg" role="group" aria-label="Kondisi data">
                <button v-for="s in STATES" :key="s.k" type="button" class="od-btn" :aria-pressed="dataState.v === s.k" @click="dataState.v = s.k">{{ s.n }}</button>
            </div>
        </section>
        <div class="od-reset">
            <button type="button" class="od-btn" @click="resetComponents">Setel ulang komponen</button>
            <button type="button" class="od-btn" @click="resetTheme">Setel ulang semua</button>
        </div>
    </aside>
</template>

<style scoped>
.od-tab, .od, .od-btn { --focus-c: 207 89% 34%; font-family: system-ui, -apple-system, "Segoe UI", sans-serif; font-weight: 400; font-size: 15px; line-height: 1.5; }
.od-tab {
    position: fixed; right: 0; top: 50%; z-index: 55; transform: translateY(-50%); display: inline-flex; flex-direction: column; align-items: center; gap: 8px; min-width: 44px; padding: 14px 6px; writing-mode: vertical-rl;
    border: 1px solid #1b1f24; border-right: 0; border-radius: 10px 0 0 10px; background: #1b1f24; color: #fff; font-weight: 600; cursor: pointer; box-shadow: 0 4px 16px rgb(0 0 0 / 0.25);
}
.od-tab:hover { background: #333a43; }
.od-tab[data-side="left"] { right: auto; left: 0; border-right: 1px solid #1b1f24; border-left: 0; border-radius: 0 10px 10px 0; }
.od-ic { width: 18px; height: 18px; writing-mode: horizontal-tb; }
.od {
    position: fixed; right: 0; top: 0; bottom: 0; z-index: 55; width: min(380px, 100%); overflow-y: auto; display: flex; flex-direction: column; gap: 14px; padding: 12px 16px 16px;
    background: #fff; color: #1b1f24; border-left: 1px solid #cfd3d9; box-shadow: -8px 0 28px rgb(0 0 0 / 0.16);
}
.od[data-side="left"] { right: auto; left: 0; border-left: 0; border-right: 1px solid #cfd3d9; box-shadow: 8px 0 28px rgb(0 0 0 / 0.16); }
/* Judul dan tombol tutup menempel di atas saat panel digulir, jadi menutup opsi tidak perlu menggulir ke atas. */
.od-h { position: sticky; top: -12px; z-index: 3; display: flex; align-items: center; justify-content: space-between; margin: -12px -16px 0; padding: 12px 16px 6px; background: #fff; border-bottom: 1px solid #cfd3d9; }
.od-h h2 { margin: 0; font-family: system-ui, -apple-system, "Segoe UI", sans-serif; font-size: 16px; font-weight: 700; color: #1b1f24; outline-offset: 4px; }
.od-h h2 { margin-right: auto; }
.od-side { display: flex; gap: 2px; margin-right: 4px; padding: 2px; border: 1px solid #cfd3d9; border-radius: 8px; background: #f1f3f5; }
.od-sb { display: inline-grid; place-items: center; width: 44px; height: 44px; border: 0; border-radius: 6px; background: transparent; color: #4b535e; cursor: pointer; }
.od-sb svg { width: 20px; height: 20px; }
.od-sb:hover { background: #e4e7eb; color: #1b1f24; }
.od-sb[aria-pressed="true"] { background: #1b1f24; color: #fff; }
.od-x { display: inline-grid; place-items: center; width: 44px; height: 44px; border: 0; border-radius: 6px; background: transparent; color: #1b1f24; cursor: pointer; }
.od-x:hover { background: #e4e7eb; }
.od-x svg { width: 20px; height: 20px; }
.od-modes { display: flex; flex-wrap: wrap; gap: 6px; }
.od-modes a { display: inline-flex; align-items: center; min-height: 44px; padding: 0 12px; border: 1px solid #6b7480; border-radius: 6px; color: #1b1f24; background: #fff; text-decoration: none; font-size: 14px; font-weight: 500; }
.od-modes a:hover { background: #e4e7eb; border-color: #1b1f24; }
.od-st { margin: 0 0 6px; font-size: 13px; font-weight: 600; color: #4b535e; }
.od-tp { overflow: visible; flex-wrap: wrap; }
.od-det { border-top: 1px solid #cfd3d9; padding-top: 2px; }
.od-det summary { min-height: 44px; display: flex; align-items: center; font-weight: 600; font-size: 14px; cursor: pointer; }
.od-det[open] > summary { margin-bottom: 4px; }
.od-reset { display: flex; flex-wrap: wrap; gap: 8px; margin-top: auto; padding-top: 10px; border-top: 1px solid #cfd3d9; }
.od-btn { min-height: 44px; padding: 0 14px; border: 1px solid #1b1f24; background: #fff; color: #1b1f24; border-radius: 6px; font-weight: 500; cursor: pointer; }
.od-btn:hover { background: #e4e7eb; }
.od-seg { display: flex; flex-wrap: wrap; gap: 6px; }
.od-btn[aria-pressed="true"] { background: #1b1f24; color: #fff; }
</style>
