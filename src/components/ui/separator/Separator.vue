<script setup>
import { computed } from 'vue';
import { cn } from '@/lib/utils';

const props = defineProps({
    orientation: { type: String, default: 'horizontal' },
    class: { type: String, default: '' },
});

const classes = computed(() =>
    cn(
        'shrink-0 bg-border',
        props.orientation === 'horizontal' ? 'h-[1px] w-full' : 'h-full w-[1px]',
        props.class
    )
);
</script>

<template>
    <div role="none" :class="classes" />
</template>
