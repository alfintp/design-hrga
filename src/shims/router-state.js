import { reactive } from "vue";

/*
 * Router hash kecil. Format alamat: #/jalur?w=A&f=B&t=gelap
 * Bagian sebelum "?" adalah halaman, bagian sesudahnya adalah pilihan tema
 * (disimpan di alamat supaya bisa dibagikan, sama seperti docs/preview.html).
 */
export const routerState = reactive({ path: "/", query: {} });

function parse() {
    const raw = window.location.hash.replace(/^#/, "");
    const [p, q = ""] = raw.split("?");
    routerState.path = p ? (p.startsWith("/") ? p : "/" + p) : "/";
    routerState.query = Object.fromEntries(new URLSearchParams(q));
}

function build(path, query) {
    const qs = new URLSearchParams(query).toString();
    return "#" + path + (qs ? "?" + qs : "");
}

export function hrefFor(path, query = routerState.query) {
    return build(path, query);
}

export function navigate(path, { replace = false, query = routerState.query } = {}) {
    const next = build(path, query);
    if (replace) window.history.replaceState(null, "", next);
    else window.history.pushState(null, "", next);
    parse();
}

export function setQuery(patch, { replace = true } = {}) {
    const query = { ...routerState.query, ...patch };
    navigate(routerState.path, { replace, query });
}

parse();
window.addEventListener("hashchange", parse);
window.addEventListener("popstate", parse);
