<script setup>
import { computed, provide, ref } from 'vue';
import { cn } from '@/lib/utils';

const props = defineProps({
    open: { type: Boolean, default: undefined },
    class: { type: String, default: '' },
});

const emit = defineEmits(['update:open']);

const internalOpen = ref(false);

const isOpen = computed({
    get: () => props.open !== undefined ? props.open : internalOpen.value,
    set: (val) => {
        if (props.open !== undefined) {
            emit('update:open', val);
        } else {
            internalOpen.value = val;
        }
    },
});

function toggle() {
    isOpen.value = !isOpen.value;
}

provide('collapsible', { isOpen, toggle });

const classes = computed(() => cn('', props.class));
</script>

<template>
    <div :class="classes">
        <slot :open="isOpen" />
    </div>
</template>
