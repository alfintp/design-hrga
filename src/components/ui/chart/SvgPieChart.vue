<template>
  <div class="svg-pie-root" ref="rootRef">

    <!-- Empty state -->
    <div v-if="!slices.length" class="flex-1 flex flex-col items-center justify-center text-gray-300 gap-2">
      <svg class="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"
          d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z"/>
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"
          d="M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z"/>
      </svg>
      <p class="text-sm">Tidak ada data</p>
    </div>

    <!-- SVG -->
    <svg
      v-else
      :viewBox="`0 0 ${size} ${size}`"
      :width="size"
      :height="size"
      class="pie-svg"
      @mouseleave="tooltip.visible = false"
    >
      <defs>
        <filter id="pie-shadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="2" stdDeviation="3" flood-color="rgba(0,0,0,0.12)"/>
        </filter>
      </defs>

      <!-- Donut segments -->
      <g :transform="`translate(${cx}, ${cy})`">
        <path
          v-for="(s, i) in animatedSlices"
          :key="'seg-' + i"
          :d="segPath(s.startAngle, s.endAngle, outerR, innerR)"
          :fill="PALETTE[i % PALETTE.length]"
          filter="url(#pie-shadow)"
          class="seg"
          :class="{ 'seg-active': hovered === i }"
          @mouseenter="onEnter($event, i)"
          @mousemove="onMove"
          @mouseleave="hovered = null; tooltip.visible = false"
        />

        <!-- Center label -->
        <text x="0" y="-6" text-anchor="middle" class="center-total">{{ total }}</text>
        <text x="0" y="13" text-anchor="middle" class="center-label">Total</text>
      </g>
    </svg>

    <!-- Legend grid -->
    <div class="legend-grid">
      <div
        v-for="(s, i) in slices"
        :key="'leg-' + i"
        class="leg-item"
        :class="{ 'leg-active': hovered === i }"
        @mouseenter="hovered = i"
        @mouseleave="hovered = null"
      >
        <span class="leg-dot" :style="{ background: PALETTE[i % PALETTE.length] }"></span>
        <span class="leg-name">{{ truncate(s.label, 18) }}</span>
        <span class="leg-val">{{ s.value }}</span>
        <span class="leg-pct">{{ pct(s.value) }}%</span>
      </div>
    </div>

    <!-- Tooltip -->
    <Teleport to="body">
      <Transition name="tip">
        <div v-if="tooltip.visible" :style="{ left: tooltip.x + 'px', top: tooltip.y + 'px' }" class="pie-tip">
          <div class="flex items-center gap-2 mb-1">
            <span class="w-2.5 h-2.5 rounded-full flex-shrink-0" :style="{ background: tooltip.color }"></span>
            <p class="tip-label">{{ tooltip.label }}</p>
          </div>
          <div class="tip-row">
            <span class="tip-name">Total Aktivitas</span>
            <span class="tip-val">{{ tooltip.value }}</span>
          </div>
          <div class="tip-row">
            <span class="tip-name">Proporsi</span>
            <span class="tip-val">{{ tooltip.pct }}%</span>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount, nextTick } from 'vue'

const colors = ["#73c051", "#7a6f66", "#f7941d", "#60241E"];

const props = defineProps({
  labels:   { type: Array, required: true },   // ['Divisi A', ...]
  datasets: { type: Array, required: true },   // [{ data: [n1, n2, ...] }]
})

const rootRef = ref(null)
const hovered = ref(null)
const animReady = ref(false)

// Layout
const size   = 220
const cx     = size / 2
const cy     = size / 2
const outerR = 92
const innerR = 54   // donut hole

// Flatten first dataset values
const slices = computed(() => {
  const data = props.datasets?.[0]?.data ?? []
  return props.labels.map((label, i) => ({ label, value: Number(data[i] ?? 0) }))
    .filter(s => s.value > 0)
})

const total = computed(() => slices.value.reduce((s, x) => s + x.value, 0) || 1)

function pct(v) {
  return Math.round((v / total.value) * 100)
}

// Compute cumulative angles
const computedSlices = computed(() => {
  let angle = -Math.PI / 2   // start at top
  return slices.value.map(s => {
    const sweep = (s.value / total.value) * Math.PI * 2
    const result = { ...s, startAngle: angle, endAngle: angle + sweep }
    angle += sweep
    return result
  })
})

// Animated slices (grow from 0 on mount)
const animatedSlices = ref([])

function initAnim() {
  animatedSlices.value = computedSlices.value.map(s => ({
    ...s,
    startAngle: -Math.PI / 2,
    endAngle: -Math.PI / 2,
  }))
  nextTick(() => {
    animatedSlices.value = computedSlices.value
  })
}

onMounted(() => {
  nextTick(() => { initAnim(); animReady.value = true })
})

watch(() => props.datasets, () => { initAnim() }, { deep: true })
watch(() => props.labels,   () => { initAnim() }, { deep: true })

// SVG arc path (donut segment)
function segPath(startA, endA, rOuter, rInner) {
  // Hover pop
  let oR = rOuter
  if (hovered.value !== null) {
    // handled via CSS scale transform
  }
  const x1o = Math.cos(startA) * oR,  y1o = Math.sin(startA) * oR
  const x2o = Math.cos(endA) * oR,    y2o = Math.sin(endA) * oR
  const x1i = Math.cos(endA) * rInner, y1i = Math.sin(endA) * rInner
  const x2i = Math.cos(startA) * rInner, y2i = Math.sin(startA) * rInner
  const large = (endA - startA > Math.PI) ? 1 : 0
  return [
    `M ${x1o} ${y1o}`,
    `A ${oR} ${oR} 0 ${large} 1 ${x2o} ${y2o}`,
    `L ${x1i} ${y1i}`,
    `A ${rInner} ${rInner} 0 ${large} 0 ${x2i} ${y2i}`,
    'Z'
  ].join(' ')
}

// Tooltip
const tooltip = ref({ visible: false, x: 0, y: 0, label: '', value: 0, pct: 0, color: '' })

function onEnter(evt, i) {
  hovered.value = i
  const s = slices.value[i]
  tooltip.value = {
    visible: true,
    x: evt.clientX + 14,
    y: evt.clientY - 14,
    label: s.label,
    value: s.value,
    pct: pct(s.value),
    color: PALETTE[i % PALETTE.length],
  }
}
function onMove(evt) {
  tooltip.value.x = evt.clientX + 14
  tooltip.value.y = evt.clientY - 14
}

function truncate(str, max) {
  str = String(str)
  return str.length > max ? str.slice(0, max - 1) + '…' : str
}
</script>

<style scoped>
.svg-pie-root {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
}

.pie-svg {
  flex-shrink: 0;
  overflow: visible;
}

/* Segment transitions */
.seg {
  cursor: pointer;
  transform-origin: center;
  transform-box: fill-box;
  transition: transform 0.2s cubic-bezier(0.34,1.56,0.64,1), opacity 0.15s;
}
.seg-active {
  transform: scale(1.07);
  opacity: 0.92;
}

/* Center text */
.center-total {
  font-size: 22px;
  font-weight: 700;
  fill: #111827;
  font-family: 'Inter', system-ui, sans-serif;
}
.center-label {
  font-size: 11px;
  font-weight: 500;
  fill: #9CA3AF;
  font-family: 'Inter', system-ui, sans-serif;
}

/* Legend */
.legend-grid {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 4px;
  overflow-y: auto;
  max-height: 180px;
  padding-right: 4px;
}

.legend-grid::-webkit-scrollbar { width: 4px; }
.legend-grid::-webkit-scrollbar-track { background: #F9FAFB; border-radius: 4px; }
.legend-grid::-webkit-scrollbar-thumb { background: #E5E7EB; border-radius: 4px; }

.leg-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 4px 8px;
  border-radius: 8px;
  cursor: pointer;
  transition: background 0.12s;
}
.leg-item:hover, .leg-active {
  background: #F9FAFB;
}
.leg-dot {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  flex-shrink: 0;
}
.leg-name {
  font-size: 11.5px;
  color: #374151;
  font-weight: 500;
  font-family: 'Inter', system-ui, sans-serif;
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.leg-val {
  font-size: 11px;
  font-weight: 700;
  color: #111827;
  font-family: 'Inter', system-ui, sans-serif;
}
.leg-pct {
  font-size: 10.5px;
  color: #9CA3AF;
  font-family: 'Inter', system-ui, sans-serif;
  min-width: 34px;
  text-align: right;
}

/* Tooltip */
.pie-tip {
  position: fixed;
  z-index: 9999;
  background: rgba(15, 23, 42, 0.96);
  border: 1px solid rgba(255,255,255,0.07);
  border-radius: 10px;
  padding: 9px 13px;
  pointer-events: none;
  box-shadow: 0 8px 32px rgba(0,0,0,0.3);
  backdrop-filter: blur(6px);
  min-width: 150px;
}
.tip-label {
  font-size: 11px;
  font-weight: 700;
  color: #fff;
  font-family: 'Inter', system-ui, sans-serif;
}
.tip-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-top: 3px;
}
.tip-name { font-size: 10.5px; color: #94A3B8; font-family: 'Inter', system-ui, sans-serif; }
.tip-val  { font-size: 11px; color: #fff; font-weight: 700; font-family: 'Inter', system-ui, sans-serif; }

.tip-enter-active, .tip-leave-active { transition: opacity 0.12s, transform 0.12s; }
.tip-enter-from, .tip-leave-to { opacity: 0; transform: scale(0.95) translateY(4px); }
</style>
