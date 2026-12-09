<script setup>
import { inject } from 'vue';

const { toggle } = inject('collapsible');
</script>

<template>
    <button type="button" @click="toggle">
        <slot />
    </button>
</template>
