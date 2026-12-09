import { computed, defineComponent, h, reactive } from "vue";
import { hrefFor, navigate, routerState } from "./router-state.js";

/*
 * Pengganti @inertiajs/vue3 untuk lab desain. Dipetakan lewat alias Vite
 * sehingga komponen asli (PageHeader, NavLink, SidebarNavLink, AuthenticatedLayout)
 * bisa disalin tanpa diubah. Tidak ada permintaan jaringan: semuanya lokal.
 */

function toPath(url) {
    if (typeof url !== "string") return "/";
    if (/^[a-z][a-z0-9+.-]*:/i.test(url)) return null;
    return url.split("?")[0] || "/";
}

export const Link = defineComponent({
    name: "Link",
    inheritAttrs: false,
    props: {
        href: { type: String, default: "#" },
        method: { type: String, default: "get" },
        as: { type: String, default: "a" },
    },
    setup(props, { slots, attrs }) {
        return () => {
            const path = toPath(props.href);
            const href = path === null ? props.href : hrefFor(path);
            const isGet = props.method.toLowerCase() === "get";
            return h(
                props.as === "button" ? "button" : "a",
                {
                    ...attrs,
                    href: props.as === "button" ? undefined : href,
                    type: props.as === "button" ? "button" : undefined,
                    onClick(event) {
                        if (typeof attrs.onClick === "function") attrs.onClick(event);
                        if (event.defaultPrevented || path === null) return;
                        if (event.metaKey || event.ctrlKey || event.shiftKey || event.button > 0) return;
                        event.preventDefault();
                        if (isGet) router.visit(props.href);
                    },
                },
                slots.default ? slots.default() : []
            );
        };
    },
});

export const Head = defineComponent({
    name: "Head",
    setup() {
        return () => null;
    },
});

function finish(options) {
    if (options && typeof options.onFinish === "function") options.onFinish();
}

export const router = {
    visit(url, options = {}) {
        const path = toPath(url);
        if (path === null) {
            window.location.assign(url);
            return;
        }
        if ((options.method || "get").toLowerCase() === "get") {
            navigate(path, { replace: !!options.replace });
        }
        finish(options);
    },
    get(url, _data, options = {}) {
        router.visit(url, { ...options, method: "get" });
    },
    // Tidak ada backend: permintaan tulis tidak mengirim apa pun.
    post(_url, _data, options = {}) {
        finish(options);
    },
    put(_url, _data, options = {}) {
        finish(options);
    },
    patch(_url, _data, options = {}) {
        finish(options);
    },
    delete(_url, options = {}) {
        finish(options);
    },
    reload(options = {}) {
        finish(options);
    },
    replace(url) {
        router.visit(url, { replace: true });
    },
    on() {
        return () => {};
    },
};

const fakeProps = reactive({
    auth: { user: { name: "Nama Pengguna", email: "pengguna@contoh.test", role: "Karyawan (data contoh)" } },
    flash: {},
    errors: {},
});

export function usePage() {
    return reactive({
        props: fakeProps,
        component: "",
        url: computed(() => routerState.path),
    });
}
