import { computed, watch } from "vue";
import { Moon, Sun, Sunset } from "lucide-vue-next";
import { sel } from "./theme.js";

/*
 * Pilihan tema untuk pengguna (bukan untuk lab): tiga mode Light, Dark, Warm. Warm punya dua warna (Custom, ladangsehat.id).
 * Dipakai oleh ThemeChoices (isi pilihan) dan ThemeSwitch (ikon tema aktif). Memakai sel.th yang sama dengan panel Opsi.
 */
export const MODES = [
    { m: "light", n: "Light", icon: Sun },
    { m: "dark", n: "Dark", icon: Moon },
    { m: "warm", n: "Warm", icon: Sunset },
];
export const WARM = [
    { k: "D", n: "Custom" },
    { k: "E", n: "ladangsehat.id" },
];
export const mode = computed(() => (sel.th === "C" ? "dark" : sel.th === "D" || sel.th === "E" ? "warm" : "light"));
export const currentMode = computed(() => MODES.find((x) => x.m === mode.value));

// pilihan Warm terakhir diingat, supaya berpindah Light lalu Warm kembali ke warna yang sama
let lastWarm = "E";
watch(
    () => sel.th,
    (v) => {
        if (v === "D" || v === "E") lastWarm = v;
    },
    { immediate: true }
);
export function pickMode(m) {
    sel.th = m === "light" ? "B" : m === "dark" ? "C" : lastWarm;
}
