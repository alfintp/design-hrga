<script setup>
import { inject, computed } from 'vue';
import { cn } from '@/lib/utils';

const props = defineProps({
    class: { type: String, default: '' },
});

const { isOpen } = inject('collapsible');

const classes = computed(() => cn('overflow-hidden transition-all data-[state=closed]:animate-collapsible-up data-[state=open]:animate-collapsible-down', props.class));
</script>

<template>
    <div v-if="isOpen" :class="classes" :data-state="isOpen ? 'open' : 'closed'">
        <slot />
    </div>
</template>
