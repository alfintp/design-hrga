<script setup>
import { onBeforeUnmount, onMounted, ref } from "vue";
import { CircleAlert, CircleCheck, Clock, Info, X } from "lucide-vue-next";

const props = defineProps({
    toast: { type: Object, required: true },
});
const emit = defineEmits(["dismiss"]);

const icons = { ok: CircleCheck, bad: CircleAlert, wait: Clock, info: Info };
const remaining = ref(props.toast.duration);
let timer = null;
let startedAt = 0;

function start() {
    stop();
    startedAt = Date.now();
    timer = setTimeout(() => emit("dismiss", props.toast.id), remaining.value);
}
function stop() {
    if (timer) {
        clearTimeout(timer);
        timer = null;
        remaining.value = Math.max(1000, remaining.value - (Date.now() - startedAt));
    }
}
onMounted(start);
onBeforeUnmount(() => {
    if (timer) clearTimeout(timer);
});

function runAction() {
    props.toast.action?.onClick?.();
    emit("dismiss", props.toast.id);
}
</script>

<template>
    <div
        class="ds-toast"
        :data-kind="toast.kind"
        :role="toast.kind === 'bad' ? 'alert' : 'status'"
        @mouseenter="stop"
        @mouseleave="start"
        @focusin="stop"
        @focusout="start"
    >
        <component :is="icons[toast.kind] || Info" class="ds-toast-ic" aria-hidden="true" />
        <div class="ds-toast-body">
            <p class="ds-toast-title">{{ toast.title }}</p>
            <p v-if="toast.description" class="ds-toast-desc">{{ toast.description }}</p>
        </div>
        <button v-if="toast.action" type="button" class="ds-toast-act" @click="runAction">{{ toast.action.label }}</button>
        <button type="button" class="ds-toast-x" aria-label="Tutup pemberitahuan" @click="emit('dismiss', toast.id)">
            <X aria-hidden="true" />
        </button>
    </div>
</template>
