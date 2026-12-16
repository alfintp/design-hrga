<script setup>
import { computed, reactive, ref, watch } from "vue";
import { Check, X } from "lucide-vue-next";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import AppDateInput from "@/components/app/AppDateInput.vue";
import AppSelect from "@/components/app/AppSelect.vue";
import PageHeader from "@/components/app/PageHeader.vue";
import { useToast } from "@/components/app/useToast.js";
import { hrefFor, navigate, routerState } from "@/shims/router-state.js";
import { ymd } from "./modul/util.js";
import { DC_LOK, JENIS_MOBIL, cl, cls } from "./modul/ga.js";
import { DC_CATS } from "./modul/dcdata.js";

/*
 * Halaman isi Digital Checklist HRGA untuk satu kategori (#/halaman/dc-baru/<kode>), dibuka dari kartu form di menu Digital
 * Checklist. Mengikuti DigitalChecklist/Form.vue di aplikasi asli: kategori sudah tetap dari menu, pilih tanggal, plant, dan lokasi,
 * lalu tandai tiap butir OK atau NOT OK (butir bertipe angka atau tanggal diisi langsung). Aturan tampil butir sama dengan aslinya:
 * butir bulanan hanya pada minggu ke-4 (Tandon) atau ke-2 (Filter Air), butir mingguan hanya hari Sabtu, dan bagian Coffee Maker
 * hanya untuk Pengecekan Ruangan di Surabaya SIER, lokasi Ruang meeting. Kirim menambah satu baris ke Riwayat Checklist (hanya di memori).
 */
const toast = useToast();
const code = computed(() => routerState.path.split("/")[3] || "");
const category = computed(() => DC_CATS.find((c) => c.code === code.value));
const back = hrefFor("/halaman/dc");
const hari = () => ymd(new Date(2026, 11, 7));
const head = reactive({ tgl: hari(), plant: "", lokasi: "", mobil: "", bbm: "" });
const hasil = reactive({});
const cat = reactive({});
const nilai = reactive({});
const catatan = ref("");
const errors = ref([]);

const kendaraan = computed(() => code.value === "pengecekan_kendaraan");
const tglDate = computed(() => new Date(head.tgl + "T00:00:00"));
const minggu = computed(() => Math.ceil(tglDate.value.getDate() / 7));
const sabtu = computed(() => tglDate.value.getDay() === 6);
const sierMeeting = computed(() => head.plant === "Surabaya SIER" && head.lokasi === "Ruang meeting");
// butir yang tampil menurut tanggal dan lokasi, dengan nomor urut tunggal untuk id isian
const groups = computed(() => {
    let n = 0;
    return (category.value?.sections || []).map((s) => {
        if (/COFFEE MAKER/i.test(s.name) && !(code.value === "pengecekan_ruangan" && sierMeeting.value)) return null;
        const items = s.items.filter(([, , , bulanan, sab]) => (sab ? sabtu.value : true) && (bulanan ? minggu.value === (code.value === "pengecekan_filter_air" ? 2 : 4) : true)).map((it) => ({ i: n++, comp: it[0], crit: it[1], type: it[2] }));
        return items.length ? { name: s.name, items } : null;
    }).filter(Boolean);
});
const flat = computed(() => groups.value.flatMap((g) => g.items));
const dipilih = computed(() => flat.value.filter((x) => !x.type));
const progres = computed(() => flat.value.filter((x) => (x.type ? String(nilai[x.i] ?? "").trim() : hasil[x.i])).length);
const notOk = computed(() => flat.value.filter((x) => hasil[x.i] === "nok").length);
const lokOpts = computed(() => (DC_LOK[head.plant] || []).map((l) => ({ value: l, label: l })));
const plantOpts = Object.keys(DC_LOK).map((p) => ({ value: p, label: p }));
const mobilOpts = JENIS_MOBIL.map((m) => ({ value: m, label: m }));

watch(() => head.plant, () => (head.lokasi = ""));
watch(code, () => { [hasil, cat, nilai].forEach((o) => Object.keys(o).forEach((k) => delete o[k])); });

function validate() {
    const out = [];
    if (!head.tgl) out.push(["gf-tgl", "Tanggal pengecekan belum diisi."]);
    if (!head.plant) out.push(["gf-plant", "Plant belum dipilih."]);
    if (head.plant && !head.lokasi) out.push(["gf-lok", "Lokasi belum dipilih."]);
    if (kendaraan.value && !head.mobil) out.push(["gf-mobil", "Jenis mobil belum dipilih."]);
    if (kendaraan.value && head.bbm !== "" && (Number(head.bbm) < 0 || Number(head.bbm) > 100)) out.push(["gf-bbm", "Level BBM harus antara 0 dan 100 persen."]);
    const k = dipilih.value.find((x) => !hasil[x.i]);
    if (k) out.push(["gf-p" + k.i, "Tandai semua butir, OK atau NOT OK."]);
    const v = flat.value.find((x) => x.type && !String(nilai[x.i] ?? "").trim());
    if (v) out.push(["gf-v" + v.i, v.type === "date" ? `${v.comp} belum diisi tanggalnya.` : `${v.comp} belum diisi angkanya.`]);
    const n = dipilih.value.find((x) => hasil[x.i] === "nok" && !(cat[x.i] || "").trim());
    if (n) out.push(["gf-n" + n.i, "Butir NOT OK wajib diberi keterangan."]);
    return out;
}

function save() {
    errors.value = validate();
    if (errors.value.length) return void document.getElementById(errors.value[0][0])?.focus();
    const bad = dipilih.value.filter((x) => hasil[x.i] === "nok").map((x) => x.comp + ": " + cat[x.i].trim());
    const nama = kendaraan.value ? "Mobil " + head.mobil : category.value.name.replace("Pengecekan ", "");
    const rec = { ...cl(cls.length + 1, category.value.name, nama, head.plant + ", " + head.lokasi, bad.length === 0, "pending", { by: "Pemohon contoh A", ket: bad.length ? bad.join("; ") : catatan.value.trim() || undefined }), at: new Date(head.tgl + "T08:00:00") };
    cls.unshift(rec);
    toast.push({ kind: "ok", title: "Checklist " + nama + " terkirim", description: (bad.length ? bad.length + " butir NOT OK. " : "Semua butir OK. ") + "Menunggu approval leader. Data contoh, tidak ada yang dikirim ke server." });
    navigate("/halaman/dchist");
}
watch([head, hasil, cat, nilai], () => { if (errors.value.length) errors.value = validate(); }, { deep: true });
const fokus = (id) => document.getElementById(id)?.focus();
</script>

<template>
    <div v-if="!category" class="tk-empty"><p class="tk-empty-t">Form checklist tidak ditemukan</p><p>Kategori yang dicari tidak ada. Pilih form dari menu Digital Checklist.</p><Button as="a" variant="outline" class="mt-3" :href="back">Kembali ke Digital Checklist</Button></div>
    <div v-else class="flex flex-col" :style="{ gap: 'calc(var(--gap) + 4px)' }">
        <PageHeader :back-href="back" back-label="Kembali ke Digital Checklist" :title="category.name" :description="category.description + '. Tandai tiap butir pengecekan. Plant dan lokasi di halaman ini adalah contoh, aslinya dari database.'" />

        <form novalidate class="ck" @submit.prevent="save">
            <div v-if="errors.length" class="pc-info pc-err" role="alert" tabindex="-1">
                <div>
                    <p><b>{{ errors.length }} isian perlu diperbaiki</b></p>
                    <ul class="list-disc pl-5"><li v-for="[id, m] in errors" :key="id"><button type="button" class="font-semibold underline underline-offset-2" @click="fokus(id)">{{ m }}</button></li></ul>
                </div>
            </div>

            <article class="ck-sheet" aria-label="Lembar Digital Checklist HRGA">
                <header class="ck-top">
                    <p class="ck-doc">Digital Checklist HRGA / {{ category.name }}</p>
                    <p class="ck-prog" role="status">Terisi {{ progres }} dari {{ flat.length }} butir<template v-if="notOk">, {{ notOk }} NOT OK</template></p>
                </header>

                <div class="ck-meta">
                    <div class="ck-cell"><label for="gf-tgl">Tanggal pengecekan</label><AppDateInput id="gf-tgl" v-model="head.tgl" /></div>
                    <div class="ck-cell"><label for="gf-plant">Plant</label><AppSelect id="gf-plant" v-model="head.plant" :options="plantOpts" empty-label="Pilih plant" :allow-all="false" /></div>
                    <div class="ck-cell"><label for="gf-lok">Lokasi</label><AppSelect id="gf-lok" v-model="head.lokasi" :options="lokOpts" :empty-label="head.plant ? 'Pilih lokasi' : 'Pilih plant dulu'" :allow-all="false" /></div>
                    <template v-if="kendaraan">
                        <div class="ck-cell"><label for="gf-mobil">Jenis mobil</label><AppSelect id="gf-mobil" v-model="head.mobil" :options="mobilOpts" empty-label="Pilih mobil" :allow-all="false" /></div>
                        <div class="ck-cell"><label for="gf-bbm">Level BBM (persen)</label><Input id="gf-bbm" v-model="head.bbm" type="number" min="0" max="100" class="ck-in" placeholder="Boleh dikosongkan" /></div>
                    </template>
                </div>

                <section class="ck-sec" aria-labelledby="gk-s1">
                    <h2 id="gk-s1">I. Butir pengecekan</h2>
                    <p class="ck-hint">Bandingkan kondisi di lapangan dengan kriteria, lalu tekan OK atau NOT OK. Butir NOT OK wajib diberi keterangan.<template v-if="code === 'pengecekan_tandon' || code === 'pengecekan_filter_air'"> Butir bulanan muncul pada minggu ke-{{ code === "pengecekan_filter_air" ? 2 : 4 }} (sekarang minggu ke-{{ minggu }}).</template><template v-if="code === 'pengecekan_ac'"> Butir Cleaning Mingguan hanya muncul pada hari Sabtu.</template><template v-if="code === 'pengecekan_ruangan'"> Bagian Coffee Maker hanya muncul untuk Surabaya SIER, lokasi Ruang meeting.</template></p>
                    <div v-for="g in groups" :key="g.name" class="ck-chk">
                        <h3 class="ck-grp">{{ g.name }}</h3>
                        <div class="ck-row ck-row-h" aria-hidden="true"><span>No</span><span>Komponen dan kriteria</span><span>Hasil</span><span>Keterangan</span></div>
                        <div v-for="x in g.items" :key="x.i" class="ck-row" role="group" :aria-label="'Butir ' + (x.i + 1) + ': ' + x.comp">
                            <span class="ck-no">{{ x.i + 1 }}</span>
                            <p class="ck-t">{{ x.comp }}<span class="ck-std">Kriteria: {{ x.crit }}</span></p>
                            <template v-if="x.type">
                                <div class="ck-nt ck-val"><AppDateInput v-if="x.type === 'date'" :id="'gf-v' + x.i" v-model="nilai[x.i]" /><Input v-else :id="'gf-v' + x.i" v-model="nilai[x.i]" type="number" inputmode="decimal" class="ck-in" :aria-label="x.comp" placeholder="Angka" /></div>
                            </template>
                            <template v-else>
                                <div class="ck-seg">
                                    <button :id="'gf-p' + x.i" type="button" data-v="ok" :aria-pressed="hasil[x.i] === 'ok'" @click="hasil[x.i] = 'ok'"><Check aria-hidden="true" />OK</button>
                                    <button type="button" data-v="tidak" :aria-pressed="hasil[x.i] === 'nok'" @click="hasil[x.i] = 'nok'"><X aria-hidden="true" />NOT OK</button>
                                </div>
                                <div class="ck-nt"><Input :id="'gf-n' + x.i" v-model="cat[x.i]" class="ck-in" :disabled="hasil[x.i] !== 'nok'" :aria-label="'Keterangan butir ' + (x.i + 1)" placeholder="Isi bila NOT OK" /></div>
                            </template>
                        </div>
                    </div>
                </section>

                <section class="ck-sec" aria-labelledby="gk-s2">
                    <h2 id="gk-s2">II. Catatan</h2>
                    <p class="ck-hint">Boleh dikosongkan.</p>
                    <div class="ck-fld"><label for="gf-cat">Catatan</label><Textarea id="gf-cat" v-model="catatan" rows="3" class="ck-ta" /></div>
                </section>
            </article>

            <div class="ck-act">
                <Button type="button" variant="ghost" as="a" class="ck-btn ck-batal" :href="back">Batal</Button>
                <Button type="submit" variant="default" class="ck-btn">Kirim untuk approval</Button>
            </div>
        </form>
    </div>
</template>
