<template>
  <div class="space-y-2">
    <div class="flex items-center justify-between text-xs">
      <span class="font-medium text-gray-700">{{ label }}</span>
      <span class="font-semibold text-gray-900">{{ value }} / {{ max }}</span>
    </div>
    <div class="relative w-full h-3 bg-gray-100 rounded-full overflow-hidden">
      <div 
        class="absolute top-0 left-0 h-full rounded-full transition-all duration-500 ease-out"
        :class="barColorClass"
        :style="{ width: percentage + '%' }"
      >
        <div class="absolute inset-0 bg-gradient-to-r from-transparent to-white/20"></div>
      </div>
    </div>
    <div class="flex items-center justify-between text-[10px]">
      <span class="text-gray-500">{{ percentage.toFixed(1) }}% tercapai</span>
      <span v-if="remaining > 0" class="text-amber-600 font-medium">{{ remaining }} tersisa</span>
      <span v-else class="text-emerald-600 font-medium">✓ Target tercapai</span>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  label: {
    type: String,
    required: true
  },
  value: {
    type: Number,
    required: true
  },
  max: {
    type: Number,
    required: true
  },
  color: {
    type: String,
    default: 'blue',
    validator: (value) => ['blue', 'green', 'amber', 'red', 'purple', 'indigo'].includes(value)
  }
})

const percentage = computed(() => {
  if (props.max === 0) return 0
  return Math.min((props.value / props.max) * 100, 100)
})

const remaining = computed(() => {
  return Math.max(props.max - props.value, 0)
})

const barColorClass = computed(() => {
  const colorMap = {
    blue: 'bg-gradient-to-r from-blue-500 to-blue-600',
    green: 'bg-gradient-to-r from-emerald-500 to-emerald-600',
    amber: 'bg-gradient-to-r from-amber-500 to-amber-600',
    red: 'bg-gradient-to-r from-red-500 to-red-600',
    purple: 'bg-gradient-to-r from-purple-500 to-purple-600',
    indigo: 'bg-gradient-to-r from-indigo-500 to-indigo-600'
  }
  return colorMap[props.color] || colorMap.blue
})
</script>
