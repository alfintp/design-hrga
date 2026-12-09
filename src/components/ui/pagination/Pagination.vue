<script setup>
import { computed } from "vue";
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-vue-next";

const props = defineProps({
    currentPage: { type: Number, required: true },
    totalItems: { type: Number, required: true },
    pageSize: { type: Number, default: 10 },
    siblingCount: { type: Number, default: 1 },
});

const emit = defineEmits(["update:currentPage"]);

const totalPages = computed(() =>
    Math.max(1, Math.ceil(props.totalItems / props.pageSize)),
);

const range = (start, end) => {
    const out = [];
    for (let i = start; i <= end; i++) out.push(i);
    return out;
};

// Build page items with ellipsis (DOTS = '...')
const pageItems = computed(() => {
    const total = totalPages.value;
    const current = props.currentPage;
    const sibling = props.siblingCount;
    const totalNumbersShown = sibling * 2 + 5; // first, last, current, 2 dots, siblings

    if (total <= totalNumbersShown) {
        return range(1, total);
    }

    const leftSibling = Math.max(current - sibling, 1);
    const rightSibling = Math.min(current + sibling, total);

    const showLeftDots = leftSibling > 2;
    const showRightDots = rightSibling < total - 1;

    if (!showLeftDots && showRightDots) {
        const leftCount = 3 + 2 * sibling;
        return [...range(1, leftCount), "DOTS", total];
    }
    if (showLeftDots && !showRightDots) {
        const rightCount = 3 + 2 * sibling;
        return [1, "DOTS", ...range(total - rightCount + 1, total)];
    }
    return [1, "DOTS", ...range(leftSibling, rightSibling), "DOTS", total];
});

const fromItem = computed(() =>
    props.totalItems === 0 ? 0 : (props.currentPage - 1) * props.pageSize + 1,
);
const toItem = computed(() =>
    Math.min(props.currentPage * props.pageSize, props.totalItems),
);

function goTo(page) {
    if (page < 1 || page > totalPages.value || page === props.currentPage) return;
    emit("update:currentPage", page);
}
</script>

<template>
    <div
        class="flex flex-col items-center justify-between gap-3 px-2 py-3 sm:flex-row"
    >
        <p class="text-xs text-muted-foreground">
            Menampilkan
            <span class="font-medium text-foreground">{{ fromItem }}</span>
            sampai
            <span class="font-medium text-foreground">{{ toItem }}</span>
            dari
            <span class="font-medium text-foreground">{{ totalItems }}</span>
            data
        </p>

        <nav class="flex items-center gap-1" aria-label="Pagination">
            <button
                type="button"
                @click="goTo(1)"
                :disabled="currentPage === 1"
                class="inline-flex items-center justify-center w-8 h-8 text-sm font-medium transition-colors border rounded-md border-input bg-background ring-offset-background hover:bg-accent hover:text-accent-foreground disabled:pointer-events-none disabled:opacity-50"
                aria-label="Halaman pertama"
            >
                <ChevronsLeft class="w-4 h-4" />
            </button>
            <button
                type="button"
                @click="goTo(currentPage - 1)"
                :disabled="currentPage === 1"
                class="inline-flex items-center justify-center w-8 h-8 text-sm font-medium transition-colors border rounded-md border-input bg-background ring-offset-background hover:bg-accent hover:text-accent-foreground disabled:pointer-events-none disabled:opacity-50"
                aria-label="Halaman sebelumnya"
            >
                <ChevronLeft class="w-4 h-4" />
            </button>

            <template v-for="(item, idx) in pageItems" :key="idx">
                <span
                    v-if="item === 'DOTS'"
                    class="inline-flex items-center justify-center w-8 h-8 text-sm text-muted-foreground"
                    >…</span
                >
                <button
                    v-else
                    type="button"
                    @click="goTo(item)"
                    :class="[
                        'inline-flex h-8 min-w-8 items-center justify-center rounded-md px-3 text-sm font-medium ring-offset-background transition-colors',
                        item === currentPage
                            ? 'bg-primary text-primary-foreground hover:bg-primary/90'
                            : 'border border-input bg-background hover:bg-accent hover:text-accent-foreground',
                    ]"
                >
                    {{ item }}
                </button>
            </template>

            <button
                type="button"
                @click="goTo(currentPage + 1)"
                :disabled="currentPage === totalPages"
                class="inline-flex items-center justify-center w-8 h-8 text-sm font-medium transition-colors border rounded-md border-input bg-background ring-offset-background hover:bg-accent hover:text-accent-foreground disabled:pointer-events-none disabled:opacity-50"
                aria-label="Halaman berikutnya"
            >
                <ChevronRight class="w-4 h-4" />
            </button>
            <button
                type="button"
                @click="goTo(totalPages)"
                :disabled="currentPage === totalPages"
                class="inline-flex items-center justify-center w-8 h-8 text-sm font-medium transition-colors border rounded-md border-input bg-background ring-offset-background hover:bg-accent hover:text-accent-foreground disabled:pointer-events-none disabled:opacity-50"
                aria-label="Halaman terakhir"
            >
                <ChevronsRight class="w-4 h-4" />
            </button>
        </nav>
    </div>
</template>
