<template>
  <div class="svg-chart-root" ref="rootRef">

    <!-- Legend (multi-dataset) -->
    <div v-if="showLegend && datasets.length > 1" class="flex flex-wrap gap-x-5 gap-y-1.5 mb-4 px-1">
      <div v-for="(ds, i) in datasets" :key="i" class="flex items-center gap-2 text-xs text-gray-500 font-medium">
        <span class="inline-block w-3 h-3 rounded-sm flex-shrink-0" :style="{ background: ds.backgroundColor }"></span>
        {{ ds.label }}
      </div>
    </div>

    <!-- Empty state -->
    <div v-if="!labels.length" class="flex-1 flex flex-col items-center justify-center text-gray-300 gap-2">
      <svg class="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
      </svg>
      <p class="text-sm">Tidak ada data</p>
    </div>

    <svg
      v-if="width > 0 && svgH > 0 && labels.length"
      :viewBox="`0 0 ${width} ${svgHeight}`"
      :width="width"
      :height="svgHeight"
      style="overflow: visible; display: block;"
      @mouseleave="tooltip.visible = false"
    >
      <defs>
        <!-- Gradient per dataset -->
        <linearGradient
          v-for="(ds, i) in datasets"
          :key="'grad-' + i"
          :id="gradId(i)"
          x1="0" y1="0"
          :x2="horizontal ? '1' : '0'"
          :y2="horizontal ? '0' : '1'"
        >
          <stop offset="0%" :stop-color="gradStart(ds, i)" stop-opacity="1"/>
          <stop offset="100%" :stop-color="gradEnd(ds, i)" stop-opacity="0.75"/>
        </linearGradient>
      </defs>

      <!-- ── VERTICAL CHART ── -->
      <template v-if="!horizontal">
        <!-- Grid lines -->
        <g class="grid-lines">
          <line
            v-for="(tick, i) in yTicks"
            :key="'yg-' + i"
            :x1="ML" :y1="yScale(tick)"
            :x2="width - MR" :y2="yScale(tick)"
            :stroke="i === 0 ? '#E5E7EB' : '#F3F4F6'"
            stroke-width="1"
          />
        </g>
        <!-- Y axis labels -->
        <g class="y-labels">
          <text
            v-for="(tick, i) in yTicks"
            :key="'yl-' + i"
            :x="ML - 10" :y="yScale(tick) + 4"
            text-anchor="end"
            class="ct"
          >{{ tick }}</text>
        </g>
        <!-- Bars + X labels -->
        <g v-for="(label, li) in labels" :key="'vg-' + li">
          <rect
            v-for="(ds, di) in datasets"
            :key="'vb-' + di"
            :x="barX(li, di)"
            :y="animReady ? yScale(getVal(ds, li)) : yScale(0)"
            :width="sbw"
            :height="animReady ? Math.max(0, chartH - (yScale(getVal(ds, li)) - MT)) : 0"
            :rx="BR"
            :fill="`url(#${gradId(di)})`"
            class="bar-rect"
            @mouseenter="onEnter($event, label, li)"
            @mousemove="onMove"
            @mouseleave="tooltip.visible = false"
          />
          <!-- Value label on bar top -->
          <template v-for="(ds, di) in datasets" :key="'vv-' + di">
            <text
              v-if="animReady && getVal(ds, li) > 0"
              :x="barX(li, di) + sbw / 2"
              :y="yScale(getVal(ds, li)) - 4"
              text-anchor="middle"
              class="cv"
            >{{ getVal(ds, li) }}</text>
          </template>
          <!-- X axis label -->
          <text
            :x="groupCenterX(li)"
            :y="svgHeight - MB + 16"
            text-anchor="middle"
            class="ct xl"
          >{{ truncate(label, xLabelMax) }}</text>
        </g>
      </template>

      <!-- ── HORIZONTAL CHART ── -->
      <template v-else>
        <!-- Grid lines -->
        <g class="grid-lines">
          <line
            v-for="(tick, i) in xTicks"
            :key="'xg-' + i"
            :x1="xScaleH(tick)" :y1="MT"
            :x2="xScaleH(tick)" :y2="svgHeight - MB"
            :stroke="i === 0 ? '#E5E7EB' : '#F3F4F6'"
            stroke-width="1"
          />
        </g>
        <!-- X axis labels -->
        <g>
          <text
            v-for="(tick, i) in xTicks"
            :key="'xl-' + i"
            :x="xScaleH(tick)" :y="svgHeight - MB + 16"
            text-anchor="middle"
            class="ct"
          >{{ tick }}</text>
        </g>
        <!-- Rank badge + bar + name -->
        <g v-for="(label, li) in labels" :key="'hg-' + li">
          <!-- Rank circle -->
          <circle
            :cx="ML - 14" :cy="hGroupCenterY(li)"
            r="9"
            :fill="rankFill(li)"
          />
          <text
            :x="ML - 14" :y="hGroupCenterY(li) + 4"
            text-anchor="middle"
            class="cr"
          >{{ li + 1 }}</text>

          <!-- Bar -->
          <rect
            v-for="(ds, di) in datasets"
            :key="'hb-' + di"
            :x="ML" :y="hBarY(li, di)"
            :width="animReady ? Math.max(0, xScaleH(getVal(ds, li)) - ML) : 0"
            :height="sbw"
            :rx="BR"
            :fill="`url(#${gradId(di)})`"
            class="bar-rect"
            @mouseenter="onEnter($event, label, li)"
            @mousemove="onMove"
            @mouseleave="tooltip.visible = false"
          />

          <!-- Bar background track -->
          <rect
            :x="ML" :y="hBarY(li, 0)"
            :width="chartW" :height="sbw"
            :rx="BR"
            fill="#F9FAFB"
            style="pointer-events: none;"
            class="bar-track"
          />

          <!-- Re-render bar on top of track -->
          <rect
            v-for="(ds, di) in datasets"
            :key="'hb2-' + di"
            :x="ML" :y="hBarY(li, di)"
            :width="animReady ? Math.max(0, xScaleH(getVal(ds, li)) - ML) : 0"
            :height="sbw"
            :rx="BR"
            :fill="`url(#${gradId(di)})`"
            class="bar-rect"
            @mouseenter="onEnter($event, label, li)"
            @mousemove="onMove"
            @mouseleave="tooltip.visible = false"
          />

          <!-- Value label -->
          <template v-for="(ds, di) in datasets" :key="'hv-' + di">
            <text
              v-if="animReady"
              :x="xScaleH(getVal(ds, li)) + 8"
              :y="hBarY(li, di) + sbw / 2 + 4"
              class="cv"
            >{{ getVal(ds, li) }}</text>
          </template>

          <!-- Name label -->
          <text
            :x="ML - 28"
            :y="hGroupCenterY(li) + 4"
            text-anchor="end"
            class="ct hn"
          >{{ truncate(label, hLabelMax) }}</text>
        </g>
      </template>
    </svg>

    <!-- Tooltip -->
    <Teleport to="body">
      <Transition name="tip">
        <div
          v-if="tooltip.visible"
          :style="{ left: tooltip.x + 'px', top: tooltip.y + 'px' }"
          class="chart-tip"
        >
          <p class="tip-label">{{ tooltip.label }}</p>
          <div v-for="(item, i) in tooltip.items" :key="i" class="tip-row">
            <span class="tip-dot" :style="{ background: item.bg }"></span>
            <span class="tip-name">{{ item.name }}</span>
            <span class="tip-val">{{ item.value }}</span>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount, nextTick, watch } from 'vue'

/* ── Palette ── */
const PALETTE_BG  = ['rgba(115,192,81,.9)','rgba(122,111,102,.9)','rgba(247,148,29,.9)','rgba(239,68,68,.9)','rgba(148,219,110,.9)','rgba(91,160,63,.9)']
const PALETTE_START = ['#94db6e','#968a80','#f4b54d','#F87171','#b8e699','#82d055']
const PALETTE_END   = ['#5ba03f','#655c54','#d97a0f','#DC2626','#94db6e','#73c051']
const RANK_COLORS   = ['#f7941d','#9CA3AF','#b0620a','#6B7280','#6B7280']

/* ── Props ── */
const props = defineProps({
  labels:     { type: Array,   required: true },
  datasets:   { type: Array,   required: true },
  horizontal: { type: Boolean, default: false },
  showLegend: { type: Boolean, default: true },
})

/* ── Refs ── */
const rootRef  = ref(null)
const width    = ref(0)
const svgH     = ref(300)
const animReady = ref(false)

/* ── Margins ── */
const MT = 12   // top
const MR = 20   // right
const MB = 30   // bottom
const ML = computed(() => {
  if (!props.horizontal) return 38
  const maxLen = Math.max(0, ...props.labels.map(l => String(l).length))
  return Math.min(Math.max(maxLen * 7 + 30, 100), 200)
})
const BR = 5    // border-radius for bars

/* ── Drawing area ── */
const svgHeight = computed(() => svgH.value || 300)
const chartW = computed(() => width.value - ML.value - MR)
const chartH = computed(() => svgHeight.value - MT - MB)

/* ── Data helpers ── */
function getVal(ds, li) { return Number(ds.data?.[li] ?? 0) }

const maxVal = computed(() => {
  let m = 0
  props.datasets.forEach(ds => ds.data?.forEach(v => { if (Number(v) > m) m = Number(v) }))
  return m || 1
})

/* ── Tick generation ── */
const yTicks = computed(() => niceLinearTicks(0, maxVal.value, 5))
const xTicks = computed(() => niceLinearTicks(0, maxVal.value, Math.min(maxVal.value, 6)))

function niceLinearTicks(min, max, count) {
  if (max === 0) return [0]
  const range = max - min
  const rawStep = range / count
  const magnitude = Math.pow(10, Math.floor(Math.log10(rawStep)))
  const nicesteps = [1, 2, 2.5, 5, 10]
  const step = nicesteps.map(s => s * magnitude).find(s => s >= rawStep) || magnitude * 10
  const ticks = []
  for (let t = 0; t <= max + step; t += step) {
    ticks.push(Math.round(t))
    if (ticks.length > count + 2) break
  }
  return ticks
}

/* ── Scales ── */
const yMax = computed(() => yTicks.value[yTicks.value.length - 1] || 1)
const xMax = computed(() => xTicks.value[xTicks.value.length - 1] || 1)

function yScale(val) {
  return MT + chartH.value - (val / yMax.value) * chartH.value
}
function xScaleH(val) {
  return ML.value + (val / xMax.value) * chartW.value
}

/* ── Bar sizing ── */
const dsCount  = computed(() => props.datasets.length)
const grpCount = computed(() => props.labels.length)

const groupWidth = computed(() => {
  if (props.horizontal) return chartH.value / (grpCount.value || 1)
  return chartW.value / (grpCount.value || 1)
})

const sbw = computed(() => {
  // single bar width
  const pad = props.horizontal ? 14 : 10
  const max = props.horizontal ? 28 : 36
  const raw = (groupWidth.value - pad) / dsCount.value
  return Math.min(Math.max(raw, 6), max)
})

/* ── Vertical positioning ── */
function barX(li, di) {
  const totalW = sbw.value * dsCount.value
  const gStart = ML.value + li * groupWidth.value + (groupWidth.value - totalW) / 2
  return gStart + di * sbw.value
}
function groupCenterX(li) {
  return ML.value + li * groupWidth.value + groupWidth.value / 2
}

/* ── Horizontal positioning ── */
function hBarY(li, di) {
  const totalH = sbw.value * dsCount.value
  const gStart = MT + li * groupWidth.value + (groupWidth.value - totalH) / 2
  return gStart + di * sbw.value
}
function hGroupCenterY(li) {
  return MT + li * groupWidth.value + groupWidth.value / 2
}

/* ── Gradient helpers ── */
function gradId(di) { return `gchart-${di}-${_uid}` }
function gradStart(ds, di) { return ds.backgroundColor?.replace?.(/,[\d.]+\)$/, ',1)') || PALETTE_START[di % PALETTE_START.length] }
function gradEnd(ds, di)   { return PALETTE_END[di % PALETTE_END.length] }

/* ── Rank badge color ── */
function rankFill(li) { return RANK_COLORS[li] || '#E5E7EB' }

/* ── Label truncation ── */
const xLabelMax = computed(() => {
  const perSlot = groupWidth.value / 6.5
  return Math.max(4, Math.min(Math.floor(perSlot), 14))
})
const hLabelMax = computed(() => Math.floor((ML.value - 32) / 7) )

function truncate(str, max) {
  str = String(str)
  return str.length > max ? str.slice(0, max - 1) + '…' : str
}

/* ── Unique ID for gradient isolation ── */
let _uid = Math.random().toString(36).slice(2, 7)

/* ── Tooltip ── */
const tooltip = ref({ visible: false, x: 0, y: 0, label: '', items: [] })

function onEnter(evt, label, li) {
  tooltip.value = {
    visible: true,
    x: evt.clientX + 14,
    y: evt.clientY - 14,
    label,
    items: props.datasets.map((ds, di) => ({
      name: ds.label || 'Aktivitas',
      value: getVal(ds, li),
      bg: ds.backgroundColor || PALETTE_BG[di % PALETTE_BG.length],
    })),
  }
}
function onMove(evt) {
  tooltip.value.x = evt.clientX + 14
  tooltip.value.y = evt.clientY - 14
}

/* ── Measure container ── */
let ro = null
function measure() {
  if (!rootRef.value) return
  width.value = rootRef.value.clientWidth || rootRef.value.parentElement?.clientWidth || 400
  const h = rootRef.value.clientHeight || rootRef.value.parentElement?.clientHeight || 0
  svgH.value = h > 20 ? h : 300
}

onMounted(() => {
  measure()
  nextTick(() => { animReady.value = true })
  if (typeof ResizeObserver !== 'undefined') {
    ro = new ResizeObserver(measure)
    ro.observe(rootRef.value)
  }
})

onBeforeUnmount(() => { if (ro) ro.disconnect() })

watch([() => props.labels, () => props.datasets], () => {
  animReady.value = false
  nextTick(() => { animReady.value = true })
}, { deep: true })
</script>

<style scoped>
.svg-chart-root {
  width: 100%;
  height: 100%;
  position: relative;
  display: flex;
  flex-direction: column;
  min-height: 0;
}

/* ticks */
.ct { font-size: 11px; fill: #9CA3AF; font-family: 'Inter', system-ui, sans-serif; font-weight: 500; }
.xl { font-size: 10.5px; }
.hn { font-size: 11.5px; fill: #374151; font-weight: 600; }
.cv { font-size: 10px; fill: #6B7280; font-family: 'Inter', system-ui, sans-serif; font-weight: 700; }
.cr { font-size: 9px; fill: #fff; font-family: 'Inter', system-ui, sans-serif; font-weight: 700; }

/* bar track (background) */
.bar-track { pointer-events: none; }

/* bar */
.bar-rect {
  cursor: pointer;
  transition:
    width  0.55s cubic-bezier(0.34,1.3,0.64,1),
    height 0.55s cubic-bezier(0.34,1.3,0.64,1),
    y      0.55s cubic-bezier(0.34,1.3,0.64,1),
    opacity 0.15s;
}
.bar-rect:hover { opacity: 0.82; }

/* tooltip */
.chart-tip {
  position: fixed;
  z-index: 9999;
  background: rgba(15, 23, 42, 0.96);
  border: 1px solid rgba(255,255,255,0.07);
  border-radius: 10px;
  padding: 9px 13px;
  pointer-events: none;
  box-shadow: 0 8px 32px rgba(0,0,0,0.3);
  backdrop-filter: blur(6px);
  min-width: 130px;
}
.tip-label { font-size: 11px; font-weight: 700; color: #fff; margin-bottom: 5px; font-family: 'Inter', system-ui, sans-serif; }
.tip-row   { display: flex; align-items: center; gap: 6px; margin-top: 2px; }
.tip-dot   { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; }
.tip-name  { font-size: 10.5px; color: #94A3B8; font-family: 'Inter', system-ui, sans-serif; flex: 1; }
.tip-val   { font-size: 11px; color: #fff; font-weight: 700; font-family: 'Inter', system-ui, sans-serif; }

/* tooltip transition */
.tip-enter-active, .tip-leave-active { transition: opacity 0.12s, transform 0.12s; }
.tip-enter-from, .tip-leave-to { opacity: 0; transform: scale(0.95) translateY(4px); }
</style>
