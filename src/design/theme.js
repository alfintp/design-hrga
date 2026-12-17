import { reactive, watch } from "vue";
import { routerState, setQuery } from "@/shims/router-state.js";
import { BASIC, COMP, DARK_THEME, DEFAULT_SEL, OPT } from "./options.js";

/*
 * Pilihan tema disimpan di alamat halaman (hash): #/komponen/tombol?th=B&f=B&...
 * dan diterapkan sebagai atribut data-* di elemen akar (<html>), satu atribut per dimensi.
 * Tema awal: pilihan yang tersimpan di alamat, kalau tidak ada Light (tidak mengikuti pengaturan gelap perangkat).
 */
export const sel = reactive({ ...DEFAULT_SEL });

function effective() {
    return {
        sbt: { A: "light", B: "dark" }[sel.sb],
        tb: { A: "lines", B: "zebra", C: "grid" }[sel.tb],
    };
}

export function applyToDocument() {
    const el = document.documentElement;
    const e = effective();
    BASIC.forEach((k) => el.setAttribute("data-" + k, sel[k]));
    COMP.forEach((k) => el.setAttribute("data-o" + k, sel[k]));
    el.setAttribute("data-sbt", e.sbt);
    el.setAttribute("data-tb", e.tb);
    el.setAttribute("data-t", sel.th === DARK_THEME ? "dark" : "light");
}

/*
 * Beralih ke tema Dark otomatis memilih sidebar Terang, dan keluar dari Dark mengembalikan sidebar ke nilai awal (Gelap). Pengguna tetap bisa mengubahnya sesudahnya.
 * Perubahan yang berasal dari alamat halaman ditandai (queryTheme) supaya sidebar yang tertulis di alamat tidak ditimpa.
 */
let queryTheme = false;
const SIDEBAR_DI_DARK = "A";

function readQuery(q) {
    let changed = false;
    Object.keys(DEFAULT_SEL).forEach((k) => {
        const v = q[k];
        if (v !== undefined && OPT[k].some((o) => o.k === v) && sel[k] !== v) {
            if (k === "th") {
                queryTheme = true;
                if (q.sb === undefined && v === DARK_THEME && sel.th !== DARK_THEME) sel.sb = SIDEBAR_DI_DARK;
                if (q.sb === undefined && v !== DARK_THEME && sel.th === DARK_THEME) sel.sb = DEFAULT_SEL.sb;
            }
            sel[k] = v;
            changed = true;
        }
    });
    return changed;
}

function writeQuery() {
    const q = {};
    Object.keys(DEFAULT_SEL).forEach((k) => (q[k] = sel[k]));
    const same = Object.keys(q).every((k) => routerState.query[k] === q[k]);
    if (!same) setQuery(q, { replace: true });
}

export function initTheme() {
    readQuery(routerState.query);
    applyToDocument();
    writeQuery();
    watch(
        () => sel.th,
        (th, lama) => {
            if (queryTheme) {
                queryTheme = false;
                return;
            }
            if (th === DARK_THEME && lama !== DARK_THEME) sel.sb = SIDEBAR_DI_DARK;
            else if (th !== DARK_THEME && lama === DARK_THEME) sel.sb = DEFAULT_SEL.sb;
        }
    );
    watch(
        () => ({ ...sel }),
        () => {
            applyToDocument();
            writeQuery();
        }
    );
    // alamat diubah dari luar (tombol kembali, sunting manual): ikuti.
    watch(
        () => ({ ...routerState.query }),
        (q) => {
            if (readQuery(q)) applyToDocument();
        }
    );
}

export function resetTheme() {
    Object.assign(sel, DEFAULT_SEL);
}

export function resetComponents() {
    COMP.forEach((k) => (sel[k] = DEFAULT_SEL[k]));
}
