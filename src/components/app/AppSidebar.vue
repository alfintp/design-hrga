<script setup>
import { computed, reactive, watch } from "vue";
import { ChevronDown, X } from "lucide-vue-next";
import { NAV, groupOf } from "./nav.js";
import BrandLogo from "./BrandLogo.vue";
import Logo4Pro from "./Logo4Pro.vue";

/*
 * Sidebar. variant (grup menu): A lipat bebas awal terbuka, B akordeon, C tanpa lipat.
 * rail: hanya ikon (nama tetap terbaca lewat aria-label, penanda aktif tetap ada).
 * Logo di atas sidebar adalah tautan ke Dashboard (menu "dash"): tautan nyata bila linkFor ada, tombol bila tidak.
 * filter: teks pencarian menu. Grup yang cocok dibuka. Warna dan penanda aktif dari variabel --s-* dan --mk-*.
 */
const props = defineProps({
    active: { type: String, required: true },
    variant: { type: String, default: "A" },
    rail: { type: Boolean, default: false },
    filter: { type: String, default: "" },
    idPrefix: { type: String, default: "sb" },
    closable: { type: Boolean, default: false },
    // bila diisi, menu berupa tautan (<a href>) ke alamat nyata; bila tidak, berupa tombol yang memancarkan select
    linkFor: { type: Function, default: null },
});
const emit = defineEmits(["select", "close"]);

const open = reactive({});
function init() {
    const act = groupOf(props.active);
    NAV.forEach((g, i) => {
        if (!g.label) return;
        open[g.label] = props.variant === "B" ? (act ? g.label === act : i === 1) : true;
    });
}
init();
watch(() => props.variant, init);
watch(
    () => props.active,
    () => {
        const act = groupOf(props.active);
        if (!act) return;
        if (props.variant === "B") Object.keys(open).forEach((k) => (open[k] = k === act));
        else open[act] = true;
    }
);
function toggle(label) {
    if (props.variant === "B") {
        const was = open[label];
        Object.keys(open).forEach((k) => (open[k] = false));
        open[label] = !was;
    } else open[label] = !open[label];
}

const q = computed(() => props.filter.trim().toLowerCase());
const groups = computed(() =>
    NAV.map((g, gi) => ({ ...g, gi, items: g.items.filter((it) => it.t.toLowerCase().includes(q.value)) })).filter((g) => g.items.length)
);
</script>

<template>
    <aside class="ds-sb" :data-rail="rail" aria-label="Menu utama">
        <div class="ds-sb-top">
            <component
                :is="linkFor ? 'a' : 'button'"
                :type="linkFor ? undefined : 'button'"
                :href="linkFor ? linkFor('dash') : undefined"
                class="ds-sb-home"
                aria-label="Ke Dashboard"
                title="Ke Dashboard"
                @click="emit('select', 'dash')"
            >
                <BrandLogo class="ds-sb-logo" :mark="rail" color />
            </component>
            <button v-if="closable" type="button" class="ds-icon-btn ds-sb-close" aria-label="Tutup menu" @click="emit('close')">
                <X aria-hidden="true" />
            </button>
        </div>
        <nav class="ds-sb-nav" aria-label="Menu">
            <div v-for="g in groups" :key="g.gi" class="ds-grp">
                <template v-if="g.label">
                    <button
                        v-if="variant !== 'C' && !rail"
                        type="button"
                        class="ds-grp-btn"
                        :aria-expanded="!!q || open[g.label]"
                        :aria-controls="idPrefix + '-g' + g.gi"
                        :data-active="g.items.some((it) => it.id === active)"
                        @click="toggle(g.label)"
                    >
                        <span class="ds-grp-title">{{ g.label }}</span>
                        <span class="ds-grp-count" aria-hidden="true">{{ g.items.length }}</span>
                        <ChevronDown class="ds-grp-chev" aria-hidden="true" />
                    </button>
                    <div v-else-if="rail" class="ds-grp-sep" aria-hidden="true"></div>
                    <p v-else class="ds-grp-label">{{ g.label }}</p>
                </template>
                <div :id="g.label ? idPrefix + '-g' + g.gi : undefined" class="ds-grp-items" :hidden="!!g.label && variant !== 'C' && !rail && !q && !open[g.label]">
                    <component
                        :is="linkFor ? 'a' : 'button'"
                        v-for="it in g.items"
                        :key="it.id"
                        :type="linkFor ? undefined : 'button'"
                        :href="linkFor ? linkFor(it.id) : undefined"
                        class="ds-item"
                        :aria-current="it.id === active ? 'page' : undefined"
                        :aria-label="rail ? it.t : undefined"
                        :title="rail ? it.t : undefined"
                        @click="emit('select', it.id)"
                    >
                        <component :is="it.icon" class="ds-item-ic" aria-hidden="true" />
                        <span class="ds-item-t">{{ it.t }}</span>
                        <span v-if="it.soon" class="ds-item-soon">Segera</span>
                    </component>
                </div>
            </div>
            <p v-if="!groups.length" class="ds-grp-label">Tidak ada menu bernama "{{ filter }}".</p>
        </nav>
        <div class="ds-sb-4pro">
            <Logo4Pro />
            <p class="ds-sb-4t"><span>Profesional, Proactive</span><span>Productive, Progressive</span></p>
        </div>
    </aside>
</template>
