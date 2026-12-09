import { reactive } from "vue";

/*
 * Antrean toast bersama. Satu <ToastHost> membaca antrean ini, komponen mana pun bisa memanggil push().
 * kind: ok (berhasil), bad (gagal), wait (perlu perhatian), info. Terbaru di depan.
 */
const state = reactive({ items: [] });
let seq = 0;

export function useToast() {
    function push({ kind = "info", title, description = "", action = null, duration = null }) {
        const id = ++seq;
        state.items.unshift({ id, kind, title, description, action, duration: duration ?? (action ? 8000 : 5000) });
        // paling banyak 4 toast di layar, yang paling lama dilepas
        while (state.items.length > 4) state.items.pop();
        return id;
    }
    function dismiss(id) {
        const i = state.items.findIndex((t) => t.id === id);
        if (i !== -1) state.items.splice(i, 1);
    }
    function clear() {
        state.items.splice(0, state.items.length);
    }
    return { items: state.items, push, dismiss, clear };
}
