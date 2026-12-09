import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import { fileURLToPath } from "node:url";

const src = (p) => fileURLToPath(new URL(`./src/${p}`, import.meta.url));

export default defineConfig({
    // Alamat dasar. Lokal "/", di GitHub Pages diisi workflow dengan "/nama-repo/" lewat BASE_PATH.
    base: process.env.BASE_PATH || "/",
    plugins: [
        vue({
            template: {
                transformAssetUrls: {
                    base: null,
                    includeAbsolute: false,
                },
            },
        }),
    ],
    resolve: {
        alias: [
            // File asli dari aplikasi menulis "@/Components/...", folder di proyek ini huruf kecil.
            { find: /^@\/Components\//, replacement: src("components/") },
            // Komponen asli memakai Inertia; di lab ini diganti shim supaya file asli tidak perlu diubah.
            { find: /^@inertiajs\/vue3$/, replacement: src("shims/inertia.js") },
            { find: /^@\//, replacement: src("") },
        ],
    },
    server: {
        port: 5200,
        strictPort: true,
    },
    build: {
        chunkSizeWarningLimit: 1600,
    },
});
