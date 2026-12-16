<script setup>
import { computed, nextTick, reactive, ref, watch } from "vue";
import { CircleAlert, Plus, Trash2 } from "lucide-vue-next";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import AppDateInput from "@/components/app/AppDateInput.vue";
import AppSelect from "@/components/app/AppSelect.vue";
import ModulField from "@/components/app/ModulField.vue";
import PageHeader from "@/components/app/PageHeader.vue";
import { useToast } from "@/components/app/useToast.js";
import { hrefFor, navigate, routerState } from "@/shims/router-state.js";
import { FORM_BARU } from "./modul/formbaru.js";

/*
 * Halaman "Buat ..." berbasis konfigurasi (#/halaman/<menu>-baru), pengganti dialog tambah untuk dokumen yang di aplikasi asli punya
 * halaman Create sendiri dan memuat daftar barang. Konfigurasinya ada di pages/modul/formbaru.js. Disimpan sebagai draft ke daftar
 * di memori saja.
 */
const toast = useToast();
/* Rute "<menu>-baru" membuat dokumen. "<menu>-edit/<id>" memakai konfigurasi yang sama untuk mengubah dokumen yang sudah ada (cfg.edit). */
const menu = computed(() => routerState.path.split("/")[2] || "");
const editing = computed(() => menu.value.endsWith("-edit"));
const cfg = computed(() => FORM_BARU[menu.value.replace(/-edit$/, "-baru")]);
const row = computed(() => (editing.value ? cfg.value?.rows.find((r) => String(r.id) === routerState.path.split("/")[3]) : null));
const ready = computed(() => !!cfg.value && (!editing.value || (!!row.value && !!cfg.value.edit)));
const title = computed(() => (editing.value ? cfg.value.edit.title(row.value) : cfg.value.title));
const descr = computed(() => (editing.value ? cfg.value.edit.desc : cfg.value.description));
const v = reactive({});
const items = reactive([]);
const errors = ref([]);
const summary = ref(null);

const layout = computed(() => {
    const c = cfg.value;
    const parts = c.sections ? c.sections.map((x) => (x.items ? { items: true } : { sec: x })) : [{ sec: { title: c.infoTitle || "Informasi dokumen", desc: "Kolom bertanda bintang wajib diisi.", fields: c.fields } }];
    if (c.items && !parts.some((x) => x.items)) parts.push({ items: true });
    return parts;
});
const allFields = computed(() => layout.value.flatMap((x) => x.sec?.fields || []));
/* isian bersyarat: f.show(v) menyembunyikan isian yang belum relevan, dan isian tersembunyi tidak divalidasi */
const shown = (list) => (list || []).filter((f) => !f.show || f.show(v));
const maxItems = computed(() => cfg.value?.items?.max?.(v) ?? Infinity);
watch(maxItems, (m) => { if (items.length > m) items.splice(m); });

function reset() {
    Object.keys(v).forEach((k) => delete v[k]);
    if (!ready.value) return;
    allFields.value.forEach((f) => (v[f.k] = f.def ?? (f.type === "multi" ? [] : f.type === "check" ? false : "")));
    items.splice(0, items.length, ...(cfg.value?.items ? [cfg.value.items.blank()] : []));
    if (editing.value) {
        const l = cfg.value.edit.load(row.value);
        Object.assign(v, l.v);
        if (cfg.value.items) items.splice(0, items.length, ...l.items);
    }
    errors.value = [];
}
watch([cfg, row], reset, { immediate: true });

const backPath = computed(() => "/halaman/" + cfg.value.back + (editing.value && cfg.value.edit.detailPage ? "/" + row.value.id : ""));
const back = computed(() => hrefFor(backPath.value));
const opts = (f) => (typeof f.options === "function" ? f.options(v) : f.options || []).map((o) => (typeof o === "string" ? { value: o, label: o } : o));
const bad = (id) => errors.value.find((e) => e.id === id);
const total = computed(() => (cfg.value?.items?.total ? cfg.value.items.total(items) : null));

function validate() {
    const out = [];
    for (const f of shown(allFields.value)) if (f.req && !String(v[f.k]).trim()) out.push({ id: (f.type === "multi" ? "mc-" : "fb-") + f.k, msg: `${f.label} ${["select", "choice", "multi"].includes(f.type) ? "belum dipilih" : "belum diisi"}.` });
    for (const f of allFields.value) if (f.min && String(v[f.k]).trim() && String(v[f.k]).trim().length < f.min) out.push({ id: "fb-" + f.k, msg: `${f.label} minimal ${f.min} karakter.` });
    const it = cfg.value.items;
    if (it) {
        items.forEach((r, i) => {
            for (const c of it.cols) {
                if (c.req && !String(r[c.k]).trim()) out.push({ id: `fb-${i}-${c.k}`, msg: `${c.label} baris ${i + 1} belum ${c.type === "select" ? "dipilih" : "diisi"}.` });
                else if (typeof c.options === "function" && String(r[c.k]).trim() && !opts(c).some((o) => o.value === r[c.k])) out.push({ id: `fb-${i}-${c.k}`, msg: `${c.label} baris ${i + 1} tidak tersedia untuk pilihan di atas, pilih ulang.` });
            }
        });
        if (!out.length && it.check) out.push(...it.check(items));
    }
    return out;
}

async function save() {
    errors.value = validate();
    if (errors.value.length) {
        await nextTick();
        summary.value?.$el?.focus?.();
        return;
    }
    if (editing.value) {
        cfg.value.edit.save(row.value, { ...v }, items.map((r) => ({ ...r })));
        const t = cfg.value.edit.toast?.(row.value) || {};
        toast.push({ kind: "ok", title: t.title || "Perubahan disimpan", description: (t.desc || "") + " Data contoh, tidak tersimpan ke server." });
        navigate(backPath.value);
        return;
    }
    const rec = cfg.value.make({ ...v }, items.map((r) => ({ ...r })));
    cfg.value.rows.unshift(...[].concat(rec));
    const t = cfg.value.toast?.(rec) || {};
    toast.push({ kind: "ok", title: t.title || "Draft disimpan", description: (t.desc || "") + " Data contoh, tidak tersimpan ke server." });
    navigate("/halaman/" + cfg.value.back);
}
watch([v, items], () => { if (errors.value.length) errors.value = validate(); }, { deep: true });
const fokus = (id) => document.getElementById(id)?.focus();
const addItem = () => items.push(cfg.value.items.blank());
const pickFile = (k, e) => (v[k] = [...(e.target.files || [])].map((f) => f.name).join(", "));
</script>

<template>
    <div v-if="ready" class="flex flex-col" :style="{ gap: 'calc(var(--gap) + 4px)' }">
        <PageHeader :back-href="back" :back-label="'Kembali ke ' + cfg.backLabel" :title="title" :description="descr + ' Semua data di halaman ini adalah data contoh.'" />

        <form novalidate class="fb" @submit.prevent="save">
            <Alert v-if="errors.length" ref="summary" variant="destructive" class="ds-alert" data-status="bad" tabindex="-1">
                <CircleAlert class="h-4 w-4" aria-hidden="true" />
                <AlertTitle>{{ errors.length }} isian perlu diperbaiki</AlertTitle>
                <AlertDescription><ul class="mt-1 list-disc pl-5"><li v-for="e in errors" :key="e.id"><button type="button" class="font-semibold underline underline-offset-2" @click="fokus(e.id)">{{ e.msg }}</button></li></ul></AlertDescription>
            </Alert>

            <template v-for="(part, pi) in layout" :key="pi">
            <Card v-if="part.sec" class="ds-card">
                <CardHeader><CardTitle>{{ part.sec.title }}</CardTitle><CardDescription v-if="part.sec.desc">{{ part.sec.desc }}</CardDescription></CardHeader>
                <CardContent class="tk-form">
                    <div class="fb-grid">
                        <template v-for="f in shown(part.sec.fields)" :key="f.k">
                            <div v-if="f.type === 'multi' || f.type === 'check'" class="fb-wide"><ModulField v-model="v[f.k]" :f="f" :error="bad('mc-' + f.k)" /></div>
                            <fieldset v-else-if="f.type === 'choice'" class="fb-choice fb-wide">
                                <legend>{{ f.label }}<template v-if="f.req"> <span class="tk-req" aria-hidden="true">*</span><span class="sr-only">(wajib diisi)</span></template></legend>
                                <div class="fb-opts" :class="{ 'fb-opts-sm': !f.options.some((o) => o.desc) }">
                                    <label v-for="(o, oi) in f.options" :key="o.value" class="fb-opt" :class="{ on: v[f.k] === o.value }">
                                        <input :id="oi === 0 ? 'fb-' + f.k : undefined" v-model="v[f.k]" type="radio" :name="'fb-' + f.k" :value="o.value" :aria-invalid="bad('fb-' + f.k) ? 'true' : undefined" />
                                        <span><b>{{ o.label }}</b><small v-if="o.desc">{{ o.desc }}</small></span>
                                    </label>
                                </div>
                                <p v-if="bad('fb-' + f.k)" class="tk-err">{{ bad("fb-" + f.k).msg }}</p>
                            </fieldset>
                            <div v-else class="tk-fld" :class="{ 'fb-wide': f.wide || f.type === 'textarea' || f.type === 'file' }">
                                <Label :for="'fb-' + f.k">{{ f.label }}<template v-if="f.req"> <span class="tk-req" aria-hidden="true">*</span><span class="sr-only">(wajib diisi)</span></template></Label>
                                <AppSelect v-if="f.type === 'select'" :id="'fb-' + f.k" v-model="v[f.k]" :options="opts(f)" :empty-label="f.ph || 'Pilih'" :invalid="!!bad('fb-' + f.k)" />
                                <AppDateInput v-else-if="f.type === 'date'" :id="'fb-' + f.k" v-model="v[f.k]" :aria-invalid="bad('fb-' + f.k) ? 'true' : undefined" />
                                <Textarea v-else-if="f.type === 'textarea'" :id="'fb-' + f.k" v-model="v[f.k]" rows="3" :placeholder="f.ph" :aria-invalid="bad('fb-' + f.k) ? 'true' : undefined" />
                                <template v-else-if="f.type === 'file'">
                                    <input :id="'fb-' + f.k" type="file" multiple class="fb-file" @change="pickFile(f.k, $event)" />
                                    <p class="fb-hint">{{ v[f.k] ? "Dipilih: " + v[f.k] + "." : "Belum ada berkas." }} Berkas hanya contoh dan tidak diunggah.</p>
                                </template>
                                <Input v-else :id="'fb-' + f.k" v-model="v[f.k]" :type="f.type || 'text'" :placeholder="f.ph" :min="f.type === 'number' ? 0 : undefined" :aria-invalid="bad('fb-' + f.k) ? 'true' : undefined" />
                                <p v-if="f.hint" class="fb-hint">{{ f.hint }}</p>
                                <p v-if="bad('fb-' + f.k)" class="tk-err">{{ bad("fb-" + f.k).msg }}</p>
                            </div>
                        </template>
                    </div>
                </CardContent>
            </Card>
            <Card v-else class="ds-card">
                <CardHeader><CardTitle>{{ cfg.items.title }}</CardTitle><CardDescription>{{ cfg.items.desc }}</CardDescription></CardHeader>
                <CardContent class="fb-items">
                    <fieldset v-for="(r, i) in items" :key="i" class="fb-item">
                        <legend>{{ cfg.items.noun }} {{ i + 1 }}</legend>
                        <div class="fb-grid">
                            <div v-for="c in cfg.items.cols" :key="c.k" class="tk-fld" :class="{ 'fb-wide': c.wide }">
                                <Label :for="`fb-${i}-${c.k}`">{{ c.label }}<template v-if="c.req"> <span class="tk-req" aria-hidden="true">*</span><span class="sr-only">(wajib diisi)</span></template></Label>
                                <AppSelect v-if="c.type === 'select'" :id="`fb-${i}-${c.k}`" v-model="r[c.k]" :options="opts(c)" :empty-label="c.ph || 'Pilih'" :invalid="!!bad(`fb-${i}-${c.k}`)" />
                                <Input v-else :id="`fb-${i}-${c.k}`" v-model="r[c.k]" :type="c.type || 'text'" :placeholder="c.ph" :min="c.type === 'number' ? 0 : undefined" :aria-invalid="bad(`fb-${i}-${c.k}`) ? 'true' : undefined" />
                                <p v-if="bad(`fb-${i}-${c.k}`)" class="tk-err">{{ bad(`fb-${i}-${c.k}`).msg }}</p>
                            </div>
                        </div>
                        <p v-if="cfg.items.note && cfg.items.note(r)" class="fb-note">{{ cfg.items.note(r) }}</p>
                        <Button type="button" variant="ghost" class="fb-del" :disabled="items.length === 1" :aria-label="'Hapus ' + cfg.items.noun.toLowerCase() + ' ' + (i + 1)" @click="items.splice(i, 1)"><Trash2 aria-hidden="true" />Hapus</Button>
                    </fieldset>
                    <div class="fb-foot">
                        <Button v-if="items.length < maxItems" type="button" variant="outline" @click="addItem"><Plus aria-hidden="true" />{{ cfg.items.addLabel }}</Button>
                        <p v-if="total" class="fb-total" role="status"><span>{{ total.label }}</span><b>{{ total.value }}</b></p>
                    </div>
                </CardContent>
            </Card>
            </template>

            <Card class="ds-card">
                <CardFooter class="flex flex-wrap justify-end gap-3 pt-6">
                    <Button type="button" variant="ghost" as="a" :href="back">Batal</Button>
                    <Button type="submit" variant="default">{{ editing ? "Simpan perubahan" : cfg.submit || "Simpan sebagai draft" }}</Button>
                </CardFooter>
            </Card>
        </form>
    </div>
    <div v-else class="flex flex-col" :style="{ gap: 'calc(var(--gap) + 4px)' }">
        <PageHeader :back-href="cfg ? hrefFor('/halaman/' + cfg.back) : hrefFor('/')" :back-label="cfg ? 'Kembali ke ' + cfg.backLabel : 'Kembali'" title="Dokumen tidak ditemukan" description="Dokumen ini tidak ada di data contoh, atau halaman edit untuknya belum tersedia." />
    </div>
</template>
