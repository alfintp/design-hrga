<script setup>
import { computed, reactive, ref } from "vue";
import { DialogClose, DialogContent, DialogDescription, DialogOverlay, DialogPortal, DialogRoot, DialogTitle } from "reka-ui";
import { CalendarPlus, ChevronLeft, ChevronRight, Copy, X } from "lucide-vue-next";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import AppDateInput from "@/components/app/AppDateInput.vue";
import AppSelect from "@/components/app/AppSelect.vue";
import PageHeader from "@/components/app/PageHeader.vue";
import { useToast } from "@/components/app/useToast.js";
import { routerState } from "@/shims/router-state.js";

/*
 * Shift Schedule (Production/ShiftSchedule.vue di aplikasi asli): jadwal shift Karu per bulan, ditampilkan per minggu dan per hari
 * lengkap dengan hari libur, jam shift, dan nomor shift. Kepala produksi menambah jadwal dan menyalin jadwal bulan lalu.
 * Isian form: Tanggal, Karu, Tipe Shift, Nomor Shift. Menu Produksi SBY dan PSN memakai halaman yang sama dengan data sendiri.
 */
const toast = useToast();
const loc = computed(() => (routerState.path.split("/")[2] === "psnshift" ? "PSN" : "SBY"));
const TIPE = { 8: { label: "Shift 8 jam", nomor: { 1: ["07:00", "15:00"], 2: ["15:00", "23:00"], 3: ["23:00", "07:00"] } }, 12: { label: "Shift 12 jam", nomor: { 1: ["07:00", "19:00"], 2: ["19:00", "07:00"] } } };
const KARU = ["Karu contoh A", "Karu contoh B", "Karu contoh C"];
const HOLI = { "2026-12-25": "Hari Raya Natal" };
const bulan = ref(new Date(2026, 11, 1));
const jadwal = reactive({ SBY: [], PSN: [] });
const y = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
for (const l of ["SBY", "PSN"]) for (let d = 1; d <= 31; d++) { const dt = new Date(2026, 11, d); if (dt.getMonth() !== 11 || dt.getDay() === 0) continue; jadwal[l].push({ id: l + d, tgl: y(dt), karu: KARU[(d + (l === "PSN" ? 1 : 0)) % 3], tipe: 8, nomor: ((d + (l === "PSN" ? 1 : 0)) % 3) + 1 }); }
const label = computed(() => bulan.value.toLocaleDateString("id-ID", { month: "long", year: "numeric" }));
const ke = (n) => (bulan.value = new Date(bulan.value.getFullYear(), bulan.value.getMonth() + n, 1));
const minggu = computed(() => {
    const yy = bulan.value.getFullYear(), mm = bulan.value.getMonth();
    const n = new Date(yy, mm + 1, 0).getDate();
    const days = Array.from({ length: n }, (_, i) => new Date(yy, mm, i + 1));
    const weeks = [];
    days.forEach((d) => { const wk = Math.floor((d.getDate() + ((new Date(yy, mm, 1).getDay() + 6) % 7) - 1) / 7); (weeks[wk] ||= []).push(d); });
    return weeks.map((w, i) => ({ label: "Minggu " + (i + 1), days: w.map((d) => ({ d, key: y(d), nama: d.toLocaleDateString("id-ID", { weekday: "long" }), tgl: d.toLocaleDateString("id-ID", { day: "numeric", month: "short" }), holi: HOLI[y(d)] || (d.getDay() === 0 ? "Libur mingguan" : ""), items: jadwal[loc.value].filter((j) => j.tgl === y(d)) })) }));
});
const jam = (j) => TIPE[j.tipe].nomor[j.nomor].join(" - ");
const open = ref(false);
const form = reactive({ tgl: "", karu: "", tipe: "", nomor: "" });
const err = ref({});
const nomorOpts = computed(() => (form.tipe ? Object.keys(TIPE[form.tipe].nomor).map((n) => ({ value: n, label: `Shift ${n} (${TIPE[form.tipe].nomor[n].join(" - ")})` })) : []));
function buka(tgl = "") { Object.assign(form, { tgl, karu: "", tipe: "", nomor: "" }); err.value = {}; open.value = true; }
function simpan() {
    const e = {};
    ["tgl", "karu", "tipe", "nomor"].forEach((k) => { if (!form[k]) e[k] = true; });
    err.value = e;
    if (Object.keys(e).length) return void document.getElementById("ss-" + Object.keys(e)[0])?.focus();
    jadwal[loc.value].push({ id: loc.value + Date.now(), tgl: form.tgl, karu: form.karu, tipe: Number(form.tipe), nomor: Number(form.nomor) });
    open.value = false;
    toast.push({ kind: "ok", title: "Jadwal shift ditambahkan", description: `${form.karu}, ${form.tgl}. Data contoh, tidak tersimpan ke server.` });
}
const salin = () => toast.push({ kind: "info", title: "Jadwal bulan lalu disalin", description: "Jadwal November disalin ke " + label.value + ". Data contoh." });
</script>

<template>
    <div class="flex flex-col" :style="{ gap: 'calc(var(--gap) + 4px)' }">
        <PageHeader :crumb="(loc === 'SBY' ? 'Produksi SBY' : 'Produksi PSN') + ' / Shift Schedule'" title="Shift Schedule" description="Jadwal shift Karu per bulan. Semua data di halaman ini adalah data contoh.">
            <template #actions>
                <Button type="button" variant="outline" @click="salin"><Copy aria-hidden="true" />Salin bulan lalu</Button>
                <Button type="button" variant="default" @click="buka()"><CalendarPlus aria-hidden="true" />Tambah jadwal shift</Button>
            </template>
        </PageHeader>
        <div class="da-cal-h ss-cal">
            <Button type="button" variant="outline" @click="ke(-1)"><ChevronLeft aria-hidden="true" />Bulan sebelumnya</Button>
            <p class="da-cal-m" aria-live="polite">{{ label }}</p>
            <Button type="button" variant="outline" @click="ke(1)">Bulan berikutnya<ChevronRight aria-hidden="true" /></Button>
        </div>
        <p class="tk-sub">Keterangan warna: <Badge variant="outline" class="ds-status" data-status="info">Shift 1</Badge> <Badge variant="outline" class="ds-status" data-status="wait">Shift 2</Badge> <Badge variant="outline" class="ds-status" data-status="bad">Shift 3</Badge> dan hari libur ditandai tulisan.</p>
        <section v-for="w in minggu" :key="w.label" class="ds-card ss-w" :aria-label="w.label">
            <h2 class="prf-h ss-wt">{{ w.label }}</h2>
            <ul class="ss-days">
                <li v-for="d in w.days" :key="d.key" class="ss-day" :data-holi="!!d.holi">
                    <p class="ss-dn">{{ d.nama }}</p><p class="tk-sub">{{ d.tgl }}</p>
                    <p v-if="d.holi" class="ss-holi">{{ d.holi }}</p>
                    <div v-for="j in d.items" :key="j.id" class="ss-it" :data-n="j.nomor"><b>{{ j.karu }}</b><span>Shift {{ j.nomor }} / {{ jam(j) }}</span><span class="tk-sub">{{ TIPE[j.tipe].label }}</span></div>
                    <button v-if="!d.holi" type="button" class="ss-add" :aria-label="'Tambah jadwal tanggal ' + d.tgl" @click="buka(d.key)">+</button>
                </li>
            </ul>
        </section>

        <DialogRoot :open="open" @update:open="open = $event">
            <DialogPortal>
                <DialogOverlay class="ds-dlg-overlay" />
                <DialogContent class="ds-dlg ds-dlg--vA da-dlg" aria-describedby="ss-d">
                    <div class="ds-dlg-head"><div><DialogTitle class="ds-dlg-title">Tambah jadwal shift</DialogTitle><DialogDescription id="ss-d" class="ds-dlg-desc">Kolom bertanda bintang wajib diisi.</DialogDescription></div></div>
                    <DialogClose as-child><button type="button" class="ds-dlg-x" aria-label="Tutup"><X aria-hidden="true" /></button></DialogClose>
                    <div class="ds-dlg-field"><Label for="ss-tgl">Tanggal <span class="tk-req" aria-hidden="true">*</span></Label><AppDateInput id="ss-tgl" v-model="form.tgl" :aria-invalid="err.tgl ? 'true' : undefined" /><p v-if="err.tgl" class="ds-dlg-err">Tanggal belum diisi.</p></div>
                    <div class="ds-dlg-field"><Label for="ss-karu">Karu <span class="tk-req" aria-hidden="true">*</span></Label><AppSelect id="ss-karu" v-model="form.karu" :options="KARU.map((v) => ({ value: v, label: v }))" empty-label="Cari karu" :invalid="!!err.karu" /><p v-if="err.karu" class="ds-dlg-err">Karu belum dipilih.</p></div>
                    <div class="ds-dlg-field"><Label for="ss-tipe">Tipe shift <span class="tk-req" aria-hidden="true">*</span></Label><AppSelect id="ss-tipe" v-model="form.tipe" :options="Object.entries(TIPE).map(([value, t]) => ({ value, label: t.label }))" empty-label="Pilih tipe shift" :invalid="!!err.tipe" /><p v-if="err.tipe" class="ds-dlg-err">Tipe shift belum dipilih.</p></div>
                    <div class="ds-dlg-field"><Label for="ss-nomor">Nomor shift <span class="tk-req" aria-hidden="true">*</span></Label><AppSelect id="ss-nomor" v-model="form.nomor" :options="nomorOpts" empty-label="Pilih nomor shift" :invalid="!!err.nomor" /><p v-if="err.nomor" class="ds-dlg-err">Nomor shift belum dipilih.</p></div>
                    <div class="ds-dlg-foot"><Button type="button" variant="outline" @click="open = false">Batal</Button><Button type="button" variant="default" @click="simpan">Simpan</Button></div>
                </DialogContent>
            </DialogPortal>
        </DialogRoot>
    </div>
</template>
