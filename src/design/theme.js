import { reactive, watch } from "vue";
import { routerState, setQuery } from "@/shims/router-state.js";
import { BASIC, COMP, DARK_THEME, DEFAULT_SEL, OPT } from "./options.js";

/*
 * Pilihan tema disimpan di alamat halaman (hash): #/komponen/tombol?th=B&f=B&...
 * dan diterapkan sebagai atribut data-* di elemen akar (<html>), satu atribut per dimensi.
 * Tema awal: pilihan yang tersimpan di alamat, kalau tidak ada ikut pengaturan perangkat (prefers-color-scheme).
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

function readQuery(q) {
    let changed = false;
    Object.keys(DEFAULT_SEL).forEach((k) => {
        const v = q[k];
        if (v !== undefined && OPT[k].some((o) => o.k === v) && sel[k] !== v) {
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
    const had = routerState.query.th !== undefined;
    readQuery(routerState.query);
    if (!had && window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) sel.th = DARK_THEME;
    applyToDocument();
    writeQuery();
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
