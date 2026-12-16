<script setup>
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import AppDateInput from "./AppDateInput.vue";
import AppSelect from "./AppSelect.vue";

/*
 * Satu isian di form tambah ModulPage. type: teks (bawaan), number, email, password, date, textarea, select, multi (kotak centang
 * berkelompok atau berderet, nilainya larik), dan check (satu kotak centang). Dipakai form tambah satu bagian maupun yang bertab.
 */
const props = defineProps({ f: { type: Object, required: true }, modelValue: { default: "" }, error: { type: Object, default: null } });
const emit = defineEmits(["update:modelValue"]);
const id = "mc-" + props.f.k;
const opts = (list) => (list || []).map((o) => (typeof o === "string" ? { value: o, label: o } : o));
const groups = () => props.f.groups || [{ options: props.f.options }];
const has = (v) => (props.modelValue || []).includes(v);
const toggle = (v) => emit("update:modelValue", has(v) ? props.modelValue.filter((x) => x !== v) : [...props.modelValue, v]);
</script>

<template>
    <fieldset v-if="f.type === 'multi'" class="tk-fld tw-wide mf-multi">
        <legend class="mf-lg">{{ f.label }}</legend>
        <p v-if="f.desc" class="mf-desc">{{ f.desc }}</p>
        <div v-for="(g, gi) in groups()" :key="gi" class="mf-grp">
            <p v-if="g.label" class="mf-gt">{{ g.label }}<span v-if="g.desc" class="mf-gd">{{ g.desc }}</span></p>
            <div class="mf-opts" :class="{ 'mf-chips': f.chips }">
                <label v-for="(o, oi) in opts(g.options)" :key="o.value" class="mf-opt" :class="{ on: has(o.value) }">
                    <input :id="gi === 0 && oi === 0 ? id : undefined" type="checkbox" :checked="has(o.value)" @change="toggle(o.value)" />
                    <span>{{ o.label }}</span>
                </label>
            </div>
        </div>
    </fieldset>
    <div v-else-if="f.type === 'check'" class="tk-fld tw-wide">
        <label class="mf-opt mf-check" :class="{ on: modelValue }" :for="id">
            <input :id="id" type="checkbox" :checked="!!modelValue" @change="emit('update:modelValue', $event.target.checked)" />
            <span><b>{{ f.label }}</b><small v-if="f.desc">{{ f.desc }}</small></span>
        </label>
    </div>
    <div v-else class="tk-fld" :class="{ 'tw-wide': f.wide || f.type === 'textarea' }">
        <Label :for="id">{{ f.label }}<template v-if="f.req"> <span class="tk-req" aria-hidden="true">*</span><span class="sr-only">(wajib diisi)</span></template></Label>
        <AppSelect v-if="f.type === 'select'" :id="id" :model-value="modelValue" :options="opts(f.options)" :empty-label="f.ph || 'Pilih'" :invalid="!!error" @update:model-value="emit('update:modelValue', $event)" />
        <AppDateInput v-else-if="f.type === 'date'" :id="id" :model-value="modelValue" :aria-invalid="error ? 'true' : undefined" @update:model-value="emit('update:modelValue', $event)" />
        <Textarea v-else-if="f.type === 'textarea'" :id="id" :model-value="modelValue" rows="3" :placeholder="f.ph" :aria-invalid="error ? 'true' : undefined" @update:model-value="emit('update:modelValue', $event)" />
        <Input v-else :id="id" :model-value="modelValue" :type="f.type || 'text'" :placeholder="f.ph" :min="f.type === 'number' ? 0 : undefined" :autocomplete="f.type === 'password' ? 'new-password' : undefined" :aria-invalid="error ? 'true' : undefined" @update:model-value="emit('update:modelValue', $event)" />
        <p v-if="f.hint" class="fb-hint">{{ f.hint }}</p>
        <p v-if="error" class="tk-err">{{ error.msg }}</p>
    </div>
</template>
