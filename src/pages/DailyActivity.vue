<script setup>
import { computed, nextTick, reactive, ref } from "vue";
import { DialogClose, DialogContent, DialogDescription, DialogOverlay, DialogPortal, DialogRoot, DialogTitle } from "reka-ui";
import { CalendarDays, CircleAlert, Clock, ImagePlus, Paperclip, Save, X } from "lucide-vue-next";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import ActivityCalendar from "@/components/app/ActivityCalendar.vue";
import AppDateInput from "@/components/app/AppDateInput.vue";
import AppSelect from "@/components/app/AppSelect.vue";
import PageHeader from "@/components/app/PageHeader.vue";
import StatCard from "@/components/app/StatCard.vue";
import { useToast } from "@/components/app/useToast.js";
import { DIVISI, MAX_FILE, MIN_DESC, MIN_RESULT, TYPES, daily, dayLong, dur, statistik, tambah, todayStr, typeOf } from "./daily.js";

/*
 * Daily Activity (Pages/DailyActivity/Index.vue di aplikasi asli): kartu ringkasan, form tambah aktivitas (uraian minimal 25 huruf,
 * hasil minimal 100 huruf, lampiran opsional maksimal 3 MB), kalender aktivitas bulanan, dan detail aktivitas. Aktivitas selain
 * Lembur dan Loyalitas hanya boleh dicatat untuk hari ini. Data contoh, hanya di memori halaman.
 */
const toast = useToast();
const today = todayStr();
const f = reactive({ date: today, type: "", minutes: "", description: "", result: "", feedback: "", attachment: "" });
const errors = ref([]);
const summary = ref(null);
const sending = ref(false);
const fileInput = ref(null);
const fileMsg = ref("");
const selected = ref(today);
const detail = ref(null);

const st = computed(() => statistik());
const stats = computed(() => [
    { label: "Aktivitas hari ini", value: st.value.hariIni, unit: "aktivitas", caption: dayLong(today).split(",")[0] },
    { label: "Total aktivitas", value: st.value.total, unit: "aktivitas", caption: "Semua waktu (data contoh)" },
    { label: "Divisi", value: DIVISI, caption: "Departemen Anda" },
    st.value.sisa >= 0
        ? { label: "Sisa shift kerja", value: dur(st.value.sisa), caption: st.value.lembur ? "Lembur hari ini: " + dur(st.value.lembur) : "Dari shift 8 jam", tone: st.value.sisa === 0 ? "ok" : "" }
        : { label: "Melebihi shift", value: dur(-st.value.sisa), caption: "Pertimbangkan mencatatnya sebagai Lembur", tone: "wait" },
]);
const bad = (k) => errors.value.find((e) => e.key === k);
const descN = computed(() => f.description.trim().length);
const resN = computed(() => f.result.trim().length);
const onlyToday = computed(() => f.type && !["lembur", "loyalitas"].includes(f.type));
const typeOpts = TYPES.map((t) => ({ value: t.value, label: t.label }));

function pickFile(e) {
    fileMsg.value = "";
    const file = e.target.files?.[0];
    e.target.value = "";
    if (file) setFile(file);
}
function dropFile(e) {
    fileMsg.value = "";
    const file = e.dataTransfer?.files?.[0];
    if (file) setFile(file);
}
function setFile(file) {
    if (!/\.(pdf|docx?|xlsx?|jpe?g|png)$/i.test(file.name)) return void (fileMsg.value = "Jenis berkas tidak didukung. Pilih PDF, DOC, DOCX, XLS, XLSX, JPG, atau PNG.");
    if (file.size > MAX_FILE) return void (fileMsg.value = "Ukuran berkas melebihi 3 MB.");
    f.attachment = file.name;
}

function validate() {
    const out = [];
    const add = (key, id, msg) => out.push({ key, id, msg });
    if (!f.date) add("date", "da-date", "Tanggal belum diisi.");
    else if (f.date > today) add("date", "da-date", "Tanggal tidak boleh setelah hari ini.");
    if (!f.type) add("type", "da-type", "Jenis aktivitas belum dipilih.");
    else if (onlyToday.value && f.date && f.date !== today) add("date", "da-date", "Aktivitas selain Lembur dan Loyalitas hanya bisa dicatat untuk hari ini.");
    const m = Number(f.minutes);
    if (!f.minutes || m < 1 || m > 1440) add("minutes", "da-minutes", "Durasi harus antara 1 dan 1440 menit.");
    if (descN.value < MIN_DESC) add("description", "da-description", `Uraian kegiatan minimal ${MIN_DESC} karakter (saat ini ${descN.value}).`);
    if (resN.value < MIN_RESULT) add("result", "da-result", `Hasil minimal ${MIN_RESULT} karakter (saat ini ${resN.value}).`);
    errors.value = out;
    return !out.length;
}
async function simpan() {
    if (!validate()) {
        await nextTick();
        summary.value?.$el?.focus?.();
        return;
    }
    sending.value = true;
    setTimeout(() => {
        const a = tambah(f);
        sending.value = false;
        selected.value = a.date;
        Object.assign(f, { date: today, type: "", minutes: "", description: "", result: "", feedback: "", attachment: "" });
        toast.push({ kind: "ok", title: "Aktivitas tersimpan", description: typeOf(a.type).label + ", " + dur(a.minutes) + ". Data contoh, tidak dikirim ke server." });
    }, 500);
}
const fokus = (id) => document.getElementById(id)?.focus();
const dayItems = computed(() => daily.list.filter((a) => a.date === selected.value));
</script>

<template>
    <div class="flex flex-col" :style="{ gap: 'calc(var(--gap) + 4px)' }">
        <PageHeader crumb="Other / Daily Activity" title="Daily Activity" description="Catat aktivitas harian Anda. Semua data di halaman ini adalah data contoh." />

        <section class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-label="Ringkasan hari ini">
            <StatCard v-for="s in stats" :key="s.label" :label="s.label" :value="s.value" :unit="s.unit" :caption="s.caption" :tone="s.tone" />
        </section>

        <div class="da-layout">
            <!-- form -->
            <form class="ds-card da-form" novalidate @submit.prevent="simpan">
                <div class="da-form-h">
                    <div><h2 class="da-h2">Tambah aktivitas baru</h2><p class="tk-sub">Lengkapi form untuk mencatat aktivitas harian Anda.</p></div>
                    <span class="da-today"><CalendarDays aria-hidden="true" />{{ dayLong(today) }}</span>
                </div>

                <Alert v-if="errors.length" ref="summary" variant="destructive" class="ds-alert" data-status="bad" tabindex="-1">
                    <CircleAlert class="h-4 w-4" aria-hidden="true" />
                    <AlertTitle>{{ errors.length }} isian perlu diperbaiki</AlertTitle>
                    <AlertDescription>
                        <ul class="mt-1 list-disc pl-5"><li v-for="e in errors" :key="e.key"><button type="button" class="font-semibold underline underline-offset-2" @click="fokus(e.id)">{{ e.msg }}</button></li></ul>
                    </AlertDescription>
                </Alert>

                <div class="da-2">
                    <div class="tk-fld">
                        <Label for="da-date">Tanggal <span class="tk-req" aria-hidden="true">*</span><span class="sr-only">(wajib diisi)</span></Label>
                        <AppDateInput id="da-date" v-model="f.date" :max="today" :aria-invalid="bad('date') ? 'true' : undefined" aria-describedby="da-date-h" />
                        <p id="da-date-h" class="tk-sub">Lembur dan Loyalitas boleh diisi untuk hari-hari sebelumnya.</p>
                        <p v-if="bad('date')" class="tk-err">{{ bad("date").msg }}</p>
                    </div>
                    <div class="tk-fld">
                        <Label for="da-type">Jenis aktivitas <span class="tk-req" aria-hidden="true">*</span><span class="sr-only">(wajib diisi)</span></Label>
                        <AppSelect id="da-type" v-model="f.type" :options="typeOpts" empty-label="Pilih jenis aktivitas" :invalid="!!bad('type')" />
                        <p v-if="bad('type')" class="tk-err">{{ bad("type").msg }}</p>
                    </div>
                </div>
                <div class="tk-fld da-narrow">
                    <Label for="da-minutes">Durasi (menit) <span class="tk-req" aria-hidden="true">*</span><span class="sr-only">(wajib diisi)</span></Label>
                    <Input id="da-minutes" v-model="f.minutes" type="number" min="1" max="1440" inputmode="numeric" :aria-invalid="bad('minutes') ? 'true' : undefined" :aria-describedby="bad('minutes') ? 'da-minutes-e' : undefined" />
                    <p v-if="bad('minutes')" id="da-minutes-e" class="tk-err">{{ bad("minutes").msg }}</p>
                </div>
                <div class="tk-fld">
                    <Label for="da-description">Uraian kegiatan <span class="tk-req" aria-hidden="true">*</span><span class="sr-only">(wajib diisi)</span></Label>
                    <Textarea id="da-description" v-model="f.description" rows="3" placeholder="Deskripsikan aktivitas Anda" :aria-invalid="bad('description') ? 'true' : undefined" aria-describedby="da-description-n" />
                    <p id="da-description-n" class="tk-count" :data-ok="descN >= MIN_DESC">{{ descN }} / {{ MIN_DESC }} karakter minimal</p>
                    <p v-if="bad('description')" class="tk-err">{{ bad("description").msg }}</p>
                </div>
                <div class="tk-fld">
                    <Label for="da-result">Hasil <span class="tk-req" aria-hidden="true">*</span><span class="sr-only">(wajib diisi)</span></Label>
                    <Textarea id="da-result" v-model="f.result" rows="4" placeholder="Deskripsikan hasil dari aktivitas Anda" :aria-invalid="bad('result') ? 'true' : undefined" aria-describedby="da-result-n" />
                    <p id="da-result-n" class="tk-count" :data-ok="resN >= MIN_RESULT">{{ resN }} / {{ MIN_RESULT }} karakter minimal</p>
                    <p v-if="bad('result')" class="tk-err">{{ bad("result").msg }}</p>
                </div>
                <div class="tk-fld">
                    <Label for="da-feedback">Kritik dan saran (boleh dikosongkan)</Label>
                    <Textarea id="da-feedback" v-model="f.feedback" rows="2" />
                </div>
                <div class="tk-fld">
                    <p class="tk-lg">Lampiran <span class="tk-opt-h">(opsional)</span></p>
                    <div class="da-drop" @dragover.prevent @drop.prevent="dropFile">
                        <template v-if="!f.attachment">
                            <ImagePlus aria-hidden="true" />
                            <p>Tarik berkas ke sini atau <button type="button" class="tk-link" @click="fileInput?.click()">pilih berkas</button></p>
                            <p class="tk-sub">PDF, DOC, DOCX, XLS, XLSX, JPG, JPEG, PNG, maksimal 3 MB</p>
                        </template>
                        <template v-else>
                            <Paperclip aria-hidden="true" />
                            <p class="da-file">{{ f.attachment }}</p>
                            <Button type="button" variant="ghost" size="sm" :aria-label="'Hapus lampiran ' + f.attachment" @click="f.attachment = ''"><X aria-hidden="true" />Hapus</Button>
                        </template>
                    </div>
                    <input ref="fileInput" type="file" class="sr-only" tabindex="-1" aria-hidden="true" accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png" @change="pickFile" />
                    <p v-if="fileMsg" class="tk-err" role="status">{{ fileMsg }}</p>
                </div>
                <div class="da-foot"><Button type="submit" variant="default" :disabled="sending"><Save aria-hidden="true" />{{ sending ? "Menyimpan..." : "Simpan aktivitas" }}</Button></div>
            </form>

            <!-- kalender dan daftar hari terpilih -->
            <div class="da-side">
                <section class="ds-card da-calcard" aria-labelledby="da-cal-h">
                    <h2 id="da-cal-h" class="da-h2">Kalender aktivitas</h2>
                    <p class="tk-sub">Pilih tanggal untuk melihat daftar aktivitasnya.</p>
                    <ActivityCalendar :activities="daily.list" :selected="selected" :today="today" @select="selected = $event" />
                </section>
                <section class="ds-card da-calcard" aria-labelledby="da-day-h">
                    <h2 id="da-day-h" class="da-h2">{{ dayLong(selected) }}</h2>
                    <p v-if="!dayItems.length" class="tk-sub">Belum ada aktivitas pada tanggal ini.</p>
                    <ul v-else class="da-list">
                        <li v-for="a in dayItems" :key="a.id" class="da-item">
                            <div class="da-item-h">
                                <Badge variant="outline" class="ds-status" data-status="info">{{ typeOf(a.type).label }}</Badge>
                                <span class="tk-sub">{{ dur(a.minutes) }}</span>
                            </div>
                            <p class="da-item-d">{{ a.description }}</p>
                            <Button type="button" size="sm" variant="outline" :aria-label="'Lihat detail aktivitas ' + typeOf(a.type).label" @click="detail = a">Lihat detail</Button>
                        </li>
                    </ul>
                </section>
            </div>
        </div>

        <!-- detail aktivitas -->
        <DialogRoot :open="!!detail" @update:open="(v) => !v && (detail = null)">
            <DialogPortal>
                <DialogOverlay class="ds-dlg-overlay" />
                <DialogContent v-if="detail" class="ds-dlg ds-dlg--vA da-dlg" aria-describedby="da-dd">
                    <div class="ds-dlg-head">
                        <div>
                            <DialogTitle class="ds-dlg-title">Detail aktivitas</DialogTitle>
                            <DialogDescription id="da-dd" class="ds-dlg-desc"><Badge variant="outline" class="ds-status" data-status="info">{{ typeOf(detail.type).label }}</Badge></DialogDescription>
                        </div>
                    </div>
                    <DialogClose as-child><button type="button" class="ds-dlg-x" aria-label="Tutup detail"><X aria-hidden="true" /></button></DialogClose>
                    <dl class="da-dl">
                        <div><dt><CalendarDays aria-hidden="true" />Tanggal</dt><dd>{{ dayLong(detail.date) }}</dd></div>
                        <div><dt><Clock aria-hidden="true" />Durasi</dt><dd>{{ dur(detail.minutes) }}</dd></div>
                    </dl>
                    <section><p class="tk-cap">Uraian kegiatan</p><p class="tk-pre">{{ detail.description }}</p></section>
                    <section><p class="tk-cap">Hasil yang dicapai</p><p class="tk-pre">{{ detail.result }}</p></section>
                    <section v-if="detail.feedback"><p class="tk-cap">Kritik dan saran</p><p class="tk-pre">{{ detail.feedback }}</p></section>
                    <section v-if="detail.attachment"><p class="tk-cap">Lampiran</p><p class="da-file"><Paperclip aria-hidden="true" />{{ detail.attachment }}</p></section>
                    <div class="ds-dlg-foot"><DialogClose as-child><Button type="button" variant="outline">Tutup</Button></DialogClose></div>
                </DialogContent>
            </DialogPortal>
        </DialogRoot>
    </div>
</template>
