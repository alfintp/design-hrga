import { routerState } from "./router-state.js";

/*
 * Pengganti route() milik Ziggy. Nama route diubah menjadi jalur hash:
 * route('ticketing.create') => '/ticketing/create'.
 * Parameter route diabaikan: alamat hash dipakai untuk pilihan tema, bukan untuk query halaman.
 */
export function pathForRoute(name) {
    if (!name) return "/dashboard";
    return "/" + String(name).replace(/\./g, "/");
}

function currentName() {
    return routerState.path.slice(1).replace(/\//g, ".");
}

function wildcardTest(pattern, value) {
    const re = new RegExp(
        "^" + String(pattern).split("*").map((s) => s.replace(/[.+?^${}()|[\]\\]/g, "\\$&")).join(".*") + "$"
    );
    return re.test(value);
}

export function route(name) {
    if (name === undefined) {
        return {
            current(pattern) {
                if (pattern === undefined) return currentName();
                return wildcardTest(pattern, currentName());
            },
            params: {},
        };
    }
    return pathForRoute(name);
}
