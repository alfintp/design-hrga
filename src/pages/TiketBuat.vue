<script setup>
import { computed, nextTick, onBeforeUnmount, reactive, ref } from "vue";
import { DialogClose, DialogContent, DialogDescription, DialogOverlay, DialogPortal, DialogRoot, DialogTitle } from "reka-ui";
import { CircleAlert, Globe, ImagePlus, KeyRound, Monitor, Wifi, X } from "lucide-vue-next";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import PageHeader from "@/components/app/PageHeader.vue";
import TiketNav from "@/components/app/TiketNav.vue";
import UrgencyBars from "@/components/app/UrgencyBars.vue";
import { useToast } from "@/components/app/useToast.js";
import { hrefFor, navigate } from "@/shims/router-state.js";
import { CATEGORIES, EXAMPLES, MIN_LETTERS, PELAPOR, URGENCIES, catOf, letterCount, tambahTiket } from "./tiket.js";

/*
 * Buat Laporan ke IT, mengikuti halaman asli (Pages/Ticketing/Create.vue): pelapor otomatis, kategori berupa kartu pilihan,
 * isian menyesuaikan kategori, deskripsi minimal 30 huruf, urgensi berupa kartu, gambar opsional (maksimal 3), lalu
 * ringkasan "Periksa laporan Anda" sebelum kirim. Kirim hanya simulasi (tanpa backend).
 */
const toast = useToast();
const ICON = { web_sistem: Globe, hardware: Monitor, jaringan: Wifi, akses_akun: KeyRound };
const MAX_FILES = 3;

const f = reactive({ category: "", title: "", app_name: "", module_feature: "", page_url: "", item_type: "", location: "", account_system: "", description: "", urgency: "" });
const errors = ref([]);
const summary = ref(null);
const showSummary = ref(false);
const sending = ref(false);

const needsModule = computed(() => f.category === "web_sistem");
const needsItem = computed(() => f.category === "hardware");
const needsLocation = computed(() => ["hardware", "jaringan"].includes(f.category));
const needsAccount = computed(() => f.category === "akses_akun");
const letters = computed(() => letterCount(f.description));
const ex = (k) => EXAMPLES[k][f.category] ?? EXAMPLES[k].default;
const locationPh = computed(() => (f.category === "hardware" ? EXAMPLES.location_hardware : EXAMPLES.location_jaringan));
const bad = (k) => errors.value.find((e) => e.key === k);

/* ===== gambar ===== */
const images = ref([]);
const fileInput = ref(null);
const fileMsg = ref("");
function onFiles(e) {
    fileMsg.value = "";
    const picked = Array.from(e.target.files ?? []);
    e.target.value = "";
    const room = MAX_FILES - images.value.length;
    if (!picked.length) return;
    if (room <= 0) return void (fileMsg.value = `Maksimal ${MAX_FILES} gambar.`);
    if (picked.length > room) fileMsg.value = `Maksimal ${MAX_FILES} gambar, sebagian tidak ditambahkan.`;
    for (const file of picked.slice(0, room)) {
        if (!file.type.startsWith("image/")) fileMsg.value = "Hanya file gambar yang diperbolehkan.";
        else if (file.size > 5 * 1024 * 1024) fileMsg.value = `Gambar "${file.name}" lebih dari 5 MB.`;
        else images.value.push({ name: file.name, size: file.size, url: URL.createObjectURL(file) });
    }
}
function hapusGambar(i) {
    const [r] = images.value.splice(i, 1);
    if (r) URL.revokeObjectURL(r.url);
    fileMsg.value = "";
}
onBeforeUnmount(() => images.value.forEach((i) => URL.revokeObjectURL(i.url)));
const sizeText = (b) => (b < 1024 * 1024 ? Math.round(b / 1024) + " KB" : (b / 1048576).toFixed(1) + " MB");

/* ===== validasi dan kirim ===== */
function validate() {
    const out = [];
    const add = (key, id, msg) => out.push({ key, id, msg });
    if (!f.category) add("category", "tk-category-0", "Pilih kategori masalah.");
    if (!f.title.trim()) add("title", "tk-title", "Judul wajib diisi.");
    if ((needsModule.value || needsAccount.value) && !f.app_name.trim()) add("app_name", "tk-app_name", "Nama aplikasi wajib diisi.");
    if (needsModule.value && !f.module_feature.trim()) add("module_feature", "tk-module_feature", "Modul atau fitur wajib diisi.");
    if (needsItem.value && !f.item_type.trim()) add("item_type", "tk-item_type", "Jenis barang wajib diisi.");
    if (needsLocation.value && !f.location.trim()) add("location", "tk-location", "Lokasi wajib diisi.");
    if (needsAccount.value && !f.account_system.trim()) add("account_system", "tk-account_system", "Akun yang bermasalah wajib diisi.");
    if (letters.value < MIN_LETTERS) add("description", "tk-description", `Deskripsi minimal ${MIN_LETTERS} huruf (saat ini ${letters.value} huruf).`);
    if (!f.urgency) add("urgency", "tk-urgency-0", "Pilih tingkat urgensi.");
    errors.value = out;
    return !out.length;
}
async function periksa() {
    if (!validate()) {
        await nextTick();
        summary.value?.$el?.focus?.();
        return;
    }
    showSummary.value = true;
}
function kirim() {
    sending.value = true;
    setTimeout(() => {
        const t = tambahTiket({ ...f, images: images.value.map((i) => ({ name: i.name })) });
        sending.value = false;
        showSummary.value = false;
        toast.push({ kind: "ok", title: "Laporan " + t.id + " terkirim", description: "Data contoh: tidak ada yang dikirim ke server. Status Baru, tim IT akan memprosesnya." });
        navigate("/halaman/tiket-saya");
    }, 600);
}
const fokus = (id) => document.getElementById(id)?.focus();

const rows = computed(() => {
    const r = [["Pelapor", PELAPOR.nama], ["Divisi", PELAPOR.divisi], ["Kategori", catOf(f.category)?.label ?? "-"]];
    if (needsModule.value) {
        r.push(["Aplikasi", f.app_name], ["Modul/Fitur", f.module_feature]);
        if (f.page_url.trim()) r.push(["Link", f.page_url]);
    }
    if (needsItem.value) r.push(["Jenis barang", f.item_type]);
    if (needsLocation.value) r.push(["Lokasi", f.location]);
    if (needsAccount.value) r.push(["Aplikasi", f.app_name], ["Akun", f.account_system]);
    r.push(["Judul", f.title]);
    return r;
});
</script>

<template>
    <div class="flex flex-col" :style="{ gap: 'calc(var(--gap) + 4px)' }">
        <PageHeader crumb="Hubungi IT / Buat Laporan" title="Buat Laporan ke IT" description="Data bertanda * wajib diisi. Contoh isian menyesuaikan kategori yang dipilih. Semua data di halaman ini adalah data contoh." />
        <TiketNav />

        <form novalidate class="flex max-w-4xl flex-col gap-4" @submit.prevent="periksa">
            <Alert v-if="errors.length" ref="summary" variant="destructive" class="ds-alert" data-status="bad" tabindex="-1">
                <CircleAlert class="h-4 w-4" aria-hidden="true" />
                <AlertTitle>{{ errors.length }} isian perlu diperbaiki</AlertTitle>
                <AlertDescription>
                    <ul class="mt-1 list-disc pl-5">
                        <li v-for="e in errors" :key="e.key"><button type="button" class="font-semibold underline underline-offset-2" @click="fokus(e.id)">{{ e.msg }}</button></li>
                    </ul>
                </AlertDescription>
            </Alert>

            <Card class="ds-card">
                <CardContent class="tk-form pt-6">
                    <!-- Pelapor (otomatis) -->
                    <div class="tk-2">
                        <div class="tk-ro"><p class="tk-cap">Nama pelapor</p><p class="tk-ro-v">{{ PELAPOR.nama }}</p></div>
                        <div class="tk-ro"><p class="tk-cap">Divisi</p><p class="tk-ro-v">{{ PELAPOR.divisi }}</p></div>
                    </div>

                    <!-- Kategori -->
                    <fieldset class="tk-fs">
                        <legend class="tk-lg">Kategori <span class="tk-req" aria-hidden="true">*</span><span class="sr-only">(wajib diisi)</span></legend>
                        <div class="tk-opts tk-opts--2">
                            <label v-for="(c, i) in CATEGORIES" :key="c.value" class="tk-opt" :data-checked="f.category === c.value">
                                <input :id="'tk-category-' + i" v-model="f.category" type="radio" name="category" :value="c.value" class="sr-only" :aria-describedby="bad('category') ? 'tk-category-err' : undefined" />
                                <span class="tk-bub" :style="{ '--rc': 'hsl(var(--chart-' + c.chart + '))' }"><component :is="ICON[c.value]" aria-hidden="true" /></span>
                                <span><span class="tk-opt-t">{{ c.label }}</span><span class="tk-opt-h">{{ c.hint }}</span></span>
                            </label>
                        </div>
                        <p v-if="bad('category')" id="tk-category-err" class="tk-err">{{ bad("category").msg }}</p>
                    </fieldset>

                    <!-- Isian menurut kategori -->
                    <div v-if="needsModule" class="tk-2">
                        <div class="tk-fld">
                            <Label for="tk-app_name">Nama aplikasi <span class="tk-req" aria-hidden="true">*</span><span class="sr-only">(wajib diisi)</span></Label>
                            <Input id="tk-app_name" v-model="f.app_name" maxlength="150" :placeholder="EXAMPLES.app_name" :aria-invalid="bad('app_name') ? 'true' : undefined" :aria-describedby="bad('app_name') ? 'tk-app_name-err' : undefined" />
                            <p v-if="bad('app_name')" id="tk-app_name-err" class="tk-err">{{ bad("app_name").msg }}</p>
                        </div>
                        <div class="tk-fld">
                            <Label for="tk-module_feature">Modul / Fitur <span class="tk-req" aria-hidden="true">*</span><span class="sr-only">(wajib diisi)</span></Label>
                            <Input id="tk-module_feature" v-model="f.module_feature" maxlength="150" :placeholder="EXAMPLES.module_feature" :aria-invalid="bad('module_feature') ? 'true' : undefined" :aria-describedby="bad('module_feature') ? 'tk-module_feature-err' : undefined" />
                            <p v-if="bad('module_feature')" id="tk-module_feature-err" class="tk-err">{{ bad("module_feature").msg }}</p>
                        </div>
                        <div class="tk-fld tk-wide">
                            <Label for="tk-page_url">Link halaman (boleh dikosongkan)</Label>
                            <Input id="tk-page_url" v-model="f.page_url" maxlength="500" :placeholder="EXAMPLES.page_url" />
                        </div>
                    </div>
                    <div v-if="needsItem || needsLocation || needsAccount" class="tk-2">
                        <div v-if="needsItem" class="tk-fld">
                            <Label for="tk-item_type">Jenis barang <span class="tk-req" aria-hidden="true">*</span><span class="sr-only">(wajib diisi)</span></Label>
                            <Input id="tk-item_type" v-model="f.item_type" maxlength="100" :placeholder="EXAMPLES.item_type" :aria-invalid="bad('item_type') ? 'true' : undefined" :aria-describedby="bad('item_type') ? 'tk-item_type-err' : undefined" />
                            <p v-if="bad('item_type')" id="tk-item_type-err" class="tk-err">{{ bad("item_type").msg }}</p>
                        </div>
                        <div v-if="needsLocation" class="tk-fld">
                            <Label for="tk-location">Lokasi <span class="tk-req" aria-hidden="true">*</span><span class="sr-only">(wajib diisi)</span></Label>
                            <Input id="tk-location" v-model="f.location" maxlength="150" :placeholder="locationPh" :aria-invalid="bad('location') ? 'true' : undefined" :aria-describedby="bad('location') ? 'tk-location-err' : undefined" />
                            <p v-if="bad('location')" id="tk-location-err" class="tk-err">{{ bad("location").msg }}</p>
                        </div>
                        <div v-if="needsAccount" class="tk-fld">
                            <Label for="tk-app_name">Nama aplikasi <span class="tk-req" aria-hidden="true">*</span><span class="sr-only">(wajib diisi)</span></Label>
                            <Input id="tk-app_name" v-model="f.app_name" maxlength="150" :placeholder="EXAMPLES.app_name" :aria-invalid="bad('app_name') ? 'true' : undefined" :aria-describedby="bad('app_name') ? 'tk-app_name-err' : undefined" />
                            <p v-if="bad('app_name')" id="tk-app_name-err" class="tk-err">{{ bad("app_name").msg }}</p>
                        </div>
                        <div v-if="needsAccount" class="tk-fld">
                            <Label for="tk-account_system">Akun yang bermasalah <span class="tk-req" aria-hidden="true">*</span><span class="sr-only">(wajib diisi)</span></Label>
                            <Input id="tk-account_system" v-model="f.account_system" maxlength="150" :placeholder="EXAMPLES.account_system" :aria-invalid="bad('account_system') ? 'true' : undefined" :aria-describedby="bad('account_system') ? 'tk-account_system-err' : undefined" />
                            <p v-if="bad('account_system')" id="tk-account_system-err" class="tk-err">{{ bad("account_system").msg }}</p>
                        </div>
                    </div>

                    <!-- Judul -->
                    <div class="tk-fld">
                        <Label for="tk-title">Judul singkat <span class="tk-req" aria-hidden="true">*</span><span class="sr-only">(wajib diisi)</span></Label>
                        <Input id="tk-title" v-model="f.title" maxlength="150" :placeholder="ex('title')" :aria-invalid="bad('title') ? 'true' : undefined" :aria-describedby="bad('title') ? 'tk-title-err' : undefined" />
                        <p v-if="bad('title')" id="tk-title-err" class="tk-err">{{ bad("title").msg }}</p>
                    </div>

                    <!-- Masalah -->
                    <div class="tk-fld">
                        <Label for="tk-description">Masalah (deskripsi) <span class="tk-req" aria-hidden="true">*</span><span class="sr-only">(wajib diisi)</span></Label>
                        <Textarea id="tk-description" v-model="f.description" rows="4" maxlength="2000" :placeholder="ex('description')" :aria-invalid="bad('description') ? 'true' : undefined" :aria-describedby="'tk-description-n' + (bad('description') ? ' tk-description-err' : '')" />
                        <p id="tk-description-n" class="tk-count" :data-ok="letters >= MIN_LETTERS">{{ letters }} / {{ MIN_LETTERS }} huruf minimal</p>
                        <p v-if="bad('description')" id="tk-description-err" class="tk-err">{{ bad("description").msg }}</p>
                    </div>

                    <!-- Urgensi -->
                    <fieldset class="tk-fs">
                        <legend class="tk-lg">Urgensi <span class="tk-req" aria-hidden="true">*</span><span class="sr-only">(wajib diisi)</span></legend>
                        <div class="tk-opts tk-opts--3">
                            <label v-for="(u, i) in URGENCIES" :key="u.value" class="tk-opt" :data-checked="f.urgency === u.value">
                                <input :id="'tk-urgency-' + i" v-model="f.urgency" type="radio" name="urgency" :value="u.value" class="sr-only" :aria-describedby="bad('urgency') ? 'tk-urgency-err' : undefined" />
                                <UrgencyBars :urgency="u.value" :show-label="false" />
                                <span><span class="tk-opt-t">{{ u.label }}</span><span class="tk-opt-h">{{ u.hint }}</span></span>
                            </label>
                        </div>
                        <p v-if="bad('urgency')" id="tk-urgency-err" class="tk-err">{{ bad("urgency").msg }}</p>
                    </fieldset>

                    <!-- Gambar -->
                    <div class="tk-fld">
                        <p class="tk-lg">Gambar <span class="tk-opt-h">(opsional, maksimal {{ MAX_FILES }})</span></p>
                        <p id="tk-img-h" class="tk-opt-h">{{ EXAMPLES.image[f.category] ?? EXAMPLES.image.default }}</p>
                        <ul v-if="images.length" class="tk-imgs">
                            <li v-for="(img, i) in images" :key="img.url" class="tk-img">
                                <img :src="img.url" :alt="'Pratinjau ' + img.name" />
                                <span class="tk-img-n">{{ sizeText(img.size) }}</span>
                                <button type="button" class="tk-img-x" :aria-label="'Hapus gambar ' + img.name" @click="hapusGambar(i)"><X aria-hidden="true" /></button>
                            </li>
                        </ul>
                        <div>
                            <input ref="fileInput" type="file" accept="image/jpeg,image/png,image/webp" multiple class="sr-only" tabindex="-1" aria-hidden="true" @change="onFiles" />
                            <Button type="button" variant="outline" :disabled="images.length >= MAX_FILES" aria-describedby="tk-img-h" @click="fileInput?.click()"><ImagePlus aria-hidden="true" />Tambah gambar</Button>
                        </div>
                        <p v-if="fileMsg" class="tk-err" role="status">{{ fileMsg }}</p>
                    </div>
                </CardContent>
                <CardFooter class="flex flex-wrap justify-end gap-3">
                    <Button type="button" variant="ghost" as="a" :href="hrefFor('/halaman/tiket-saya')">Batal</Button>
                    <Button type="submit" variant="default">Periksa dan kirim</Button>
                </CardFooter>
            </Card>
        </form>

        <!-- Ringkasan sebelum kirim -->
        <DialogRoot :open="showSummary" @update:open="showSummary = $event">
            <DialogPortal>
                <DialogOverlay class="ds-dlg-overlay" />
                <DialogContent class="ds-dlg ds-dlg--vA tk-dlg" aria-describedby="tk-sum-d">
                    <div class="ds-dlg-head">
                        <div>
                            <DialogTitle class="ds-dlg-title">Periksa laporan Anda</DialogTitle>
                            <DialogDescription id="tk-sum-d" class="ds-dlg-desc">Pastikan data sudah benar. Setelah dikirim, laporan tidak bisa diubah.</DialogDescription>
                        </div>
                    </div>
                    <DialogClose as-child><button type="button" class="ds-dlg-x" aria-label="Tutup ringkasan"><X aria-hidden="true" /></button></DialogClose>
                    <dl class="tk-sum">
                        <div v-for="[l, v] in rows" :key="l"><dt>{{ l }}</dt><dd>{{ v }}</dd></div>
                        <div><dt>Urgensi</dt><dd><UrgencyBars :urgency="f.urgency" /></dd></div>
                        <div><dt>Masalah</dt><dd class="tk-pre">{{ f.description }}</dd></div>
                        <div v-if="images.length"><dt>Gambar</dt><dd class="tk-sum-imgs"><img v-for="img in images" :key="img.url" :src="img.url" :alt="'Gambar terlampir ' + img.name" /></dd></div>
                    </dl>
                    <div class="ds-dlg-foot">
                        <Button type="button" variant="outline" :disabled="sending" @click="showSummary = false">Kembali</Button>
                        <Button type="button" variant="default" :disabled="sending" @click="kirim">{{ sending ? "Mengirim..." : "Kirim laporan" }}</Button>
                    </div>
                </DialogContent>
            </DialogPortal>
        </DialogRoot>
    </div>
</template>
