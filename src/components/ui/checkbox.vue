<template>
  <input
    type="checkbox"
    :id="id"
    :checked="checked"
    @change="$emit('update:checked', $event.target.checked)"
    class="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
  />
</template>

<script setup>
defineProps({
  id: String,
  checked: Boolean,
});

defineEmits(['update:checked']);
</script>
