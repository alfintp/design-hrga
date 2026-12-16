<script setup>
import { computed, reactive, ref, watch } from "vue";
import { Check, Plus, Trash2, X } from "lucide-vue-next";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import AppDateInput from "@/components/app/AppDateInput.vue";
import PageHeader from "@/components/app/PageHeader.vue";
import { useToast } from "@/components/app/useToast.js";
import { hrefFor, navigate, routerState } from "@/shims/router-state.js";
import { ago, ymd } from "./modul/util.js";
import { CATS, CLEAN_ITEMS, FORMS, KIND, KIND_NAME, PARAMS, history } from "./produksi-check.js";

/*
 * Contoh halaman isian checksheet produksi (#/halaman/sbychk-form/<nomor>). Bentuknya meniru lembar kertas yang sudah dipakai operator:
 * satu lembar dengan kotak kepala, bagian bernomor romawi, tabel bergaris, dan kotak tanda tangan di bawah. Huruf dan kolom isian dibuat
 * besar untuk dipakai di lantai pabrik (tablet, sarung tangan). Puluhan form asli dibuat empat bentuk isian: data material, parameter
 * proses, checklist cleaning, dan data per jam. Simpan draft atau Submit menambah satu baris ke Riwayat Data (hanya di memori).
 */
const toast = useToast();
const parts = computed(() => routerState.path.split("/"));
const loc = computed(() => (parts.value[2].startsWith("psn") ? "PSN" : "SBY"));
const form = computed(() => FORMS[loc.value][Number(parts.value[3])]);
const kind = computed(() => (form.value ? KIND[form.value.cat] : "data"));
const back = computed(() => hrefFor("/halaman/" + (loc.value === "PSN" ? "psnchk" : "sbychk")));
const catLabel = computed(() => CATS[loc.value].find((c) => c.id === form.value?.cat)?.label);
const plant = computed(() => (loc.value === "PSN" ? "Pasuruan" : "Surabaya"));
const deskripsi = computed(() => `${form.value?.desc}. Plant ${plant.value}, kategori ${catLabel.value}. Contoh isian bentuk ${KIND_NAME[kind.value]}.`);

const head = reactive({ tgl: ymd(new Date(2026, 11, 7)), shift: "", operator: "Nama Pengguna", batch: "" });
const errors = ref([]);

/* data material */
const material = reactive(Array.from({ length: 4 }, (_, i) => ({ kode: "", bahan: "Bahan contoh " + (i + 1), batch: "", exp: "" })));
/* parameter proses */
const param = reactive(PARAMS.map((p) => ({ p, hasil: "", ket: "" })));
/* checklist cleaning */
const items = computed(() => CLEAN_ITEMS[form.value?.sub || "harian"]);
const clean = reactive({});
const cleanNote = reactive({});
/* data per jam */
const rows = reactive([{ jam: "", qty: "", ket: "" }]);

const down = reactive({ menit: "", ket: "" });
const catatan = ref("");

const SEC = { material: "Data material", proses: "Parameter proses", cleaning: "Checklist cleaning", data: "Data per jam" };
const progres = computed(() => {
    if (kind.value === "material") return { done: material.filter((m) => m.kode.trim() && m.batch.trim()).length, total: material.length, unit: "bahan" };
    if (kind.value === "proses") return { done: param.filter((p) => p.hasil.trim()).length, total: param.length, unit: "parameter" };
    if (kind.value === "cleaning") return { done: items.value.filter((_, i) => clean[i]).length, total: items.value.length, unit: "butir" };
    return { done: rows.filter((r) => r.jam && r.qty).length, total: rows.length, unit: "baris" };
});

function validate() {
    const out = [];
    if (!head.tgl) out.push(["pf-tgl", "Tanggal wajib diisi."]);
    if (!head.shift) out.push(["pf-shift", "Pilih shift."]);
    if (!head.operator.trim()) out.push(["pf-op", "Nama operator wajib diisi."]);
    if (kind.value === "material" && !material.some((m) => m.kode.trim() && m.batch.trim())) out.push(["pf-m0", "Isi kode dan kode batch internal minimal satu bahan."]);
    if (kind.value === "proses" && param.some((p) => !p.hasil.trim())) out.push(["pf-p0", "Hasil semua parameter wajib diisi."]);
    if (kind.value === "cleaning") {
        const k = items.value.findIndex((_, i) => !clean[i]);
        if (k >= 0) out.push(["pf-c" + k, "Tandai semua butir checklist, Sesuai atau Tidak sesuai."]);
        const n = items.value.findIndex((_, i) => clean[i] === "tidak" && !(cleanNote[i] || "").trim());
        if (n >= 0) out.push(["pf-cn" + n, "Butir yang tidak sesuai wajib diberi catatan."]);
    }
    if (kind.value === "data" && !rows.some((r) => r.jam && r.qty)) out.push(["pf-r0", "Isi jam dan jumlah minimal satu baris."]);
    return out;
}

function save(status) {
    errors.value = status === "submitted" ? validate() : [];
    if (errors.value.length) return void document.getElementById(errors.value[0][0])?.focus();
    const tgl = new Date(head.tgl + "T08:00:00");
    history[loc.value].unshift({ id: loc.value + "n" + Date.now(), tgl, shift: Number(head.shift) || 1, form: form.value.title, kind: kind.value, diproses: "", at: null, by: head.operator, status, sub: status === "submitted" ? ago(0, 16) : null, appr: null, note: "", minta: "", mintaAt: null });
    toast.push({ kind: "ok", title: status === "draft" ? "Draft disimpan" : "Checksheet disubmit", description: form.value.title + (status === "draft" ? ". Lanjutkan dari Riwayat Data." : ". Menunggu approval.") + " Data contoh, tidak ada yang dikirim ke server." });
    navigate("/halaman/" + (loc.value === "PSN" ? "psnchk" : "sbychk"));
}

/* Komponen dipakai ulang saat pindah dari satu form ke form lain, jadi isian lama dikosongkan. */
watch(() => routerState.path, () => {
    errors.value = [];
    Object.assign(head, { tgl: ymd(new Date(2026, 11, 7)), shift: "", batch: "" });
    material.forEach((m, i) => Object.assign(m, { kode: "", bahan: "Bahan contoh " + (i + 1), batch: "", exp: "" }));
    param.forEach((p) => Object.assign(p, { hasil: "", ket: "" }));
    Object.keys(clean).forEach((k) => delete clean[k]);
    Object.keys(cleanNote).forEach((k) => delete cleanNote[k]);
    rows.splice(0, rows.length, { jam: "", qty: "", ket: "" });
    Object.assign(down, { menit: "", ket: "" });
    catatan.value = "";
});
const addRow = () => rows.push({ jam: "", qty: "", ket: "" });
const fokus = (id) => document.getElementById(id)?.focus();
</script>

<template>
    <div class="flex flex-col" :style="{ gap: 'calc(var(--gap) + 4px)' }">
        <template v-if="form">
            <PageHeader :back-href="back" back-label="Kembali ke Checksheet Produksi" :title="form.title" :description="deskripsi" />

            <form novalidate class="ck" @submit.prevent="save('submitted')">
                <div v-if="errors.length" class="pc-info pc-err" role="alert" tabindex="-1">
                    <div>
                        <p><b>{{ errors.length }} isian perlu diperbaiki</b></p>
                        <ul class="list-disc pl-5"><li v-for="[id, m] in errors" :key="id"><button type="button" class="font-semibold underline underline-offset-2" @click="fokus(id)">{{ m }}</button></li></ul>
                    </div>
                </div>

                <article class="ck-sheet" :aria-label="'Lembar checksheet ' + form.title">
                    <header class="ck-top">
                        <p class="ck-doc">Checksheet {{ catLabel }} / Plant {{ plant }}</p>
                        <p class="ck-prog" role="status">Terisi {{ progres.done }} dari {{ progres.total }} {{ progres.unit }}</p>
                    </header>

                    <div class="ck-meta">
                        <div class="ck-cell"><label for="pf-tgl">Tanggal</label><AppDateInput id="pf-tgl" v-model="head.tgl" /></div>
                        <div class="ck-cell">
                            <span id="pf-shift-l" class="ck-lbl">Shift</span>
                            <div class="ck-seg" role="group" aria-labelledby="pf-shift-l">
                                <button v-for="(s, i) in ['1', '2', '3']" :id="i === 0 ? 'pf-shift' : undefined" :key="s" type="button" :aria-pressed="head.shift === s" @click="head.shift = s">{{ s }}</button>
                            </div>
                        </div>
                        <div class="ck-cell"><label for="pf-op">Operator</label><Input id="pf-op" v-model="head.operator" class="ck-in" /></div>
                        <div v-if="kind === 'material' || kind === 'proses'" class="ck-cell"><label for="pf-batch">No batch (boleh kosong)</label><Input id="pf-batch" v-model="head.batch" class="ck-in" placeholder="Contoh: B-001" /></div>
                    </div>

                    <!-- I. data material -->
                    <section v-if="kind === 'material'" class="ck-sec" aria-labelledby="ck-s1">
                        <h2 id="ck-s1">I. {{ SEC.material }}</h2>
                        <p class="ck-hint">Catat kode, kode batch internal, dan tanggal kedaluwarsa tiap bahan yang dipakai.</p>
                        <div class="ck-scroll"><table class="ck-tbl">
                            <thead><tr><th scope="col" class="no">No</th><th scope="col">Kode</th><th scope="col">Bahan</th><th scope="col">Kode batch internal</th><th scope="col">Expired date</th></tr></thead>
                            <tbody><tr v-for="(m, i) in material" :key="i">
                                <td class="no">{{ i + 1 }}</td>
                                <td><Input :id="'pf-m' + i" v-model="m.kode" class="ck-in" :aria-label="'Kode bahan ' + (i + 1)" /></td>
                                <td><Input v-model="m.bahan" class="ck-in" :aria-label="'Nama bahan ' + (i + 1)" /></td>
                                <td><Input v-model="m.batch" class="ck-in" :aria-label="'Kode batch internal bahan ' + (i + 1)" /></td>
                                <td><AppDateInput v-model="m.exp" :aria-label="'Expired date bahan ' + (i + 1)" /></td>
                            </tr></tbody>
                        </table></div>
                    </section>

                    <!-- I. parameter proses -->
                    <section v-else-if="kind === 'proses'" class="ck-sec" aria-labelledby="ck-s1">
                        <h2 id="ck-s1">I. {{ SEC.proses }}</h2>
                        <p class="ck-hint">Isi hasil pengukuran tiap parameter. Keterangan boleh dikosongkan.</p>
                        <div class="ck-scroll"><table class="ck-tbl">
                            <thead><tr><th scope="col" class="no">No</th><th scope="col">Parameter</th><th scope="col">Hasil</th><th scope="col">Keterangan</th></tr></thead>
                            <tbody><tr v-for="(p, i) in param" :key="p.p">
                                <td class="no">{{ i + 1 }}</td>
                                <th scope="row">{{ p.p }}</th>
                                <td><Input :id="'pf-p' + i" v-model="p.hasil" class="ck-in" :aria-label="'Hasil ' + p.p" /></td>
                                <td><Input v-model="p.ket" class="ck-in" :aria-label="'Keterangan ' + p.p" /></td>
                            </tr></tbody>
                        </table></div>
                    </section>

                    <!-- I. checklist cleaning -->
                    <section v-else-if="kind === 'cleaning'" class="ck-sec" aria-labelledby="ck-s1">
                        <h2 id="ck-s1">I. {{ SEC.cleaning }} {{ form.sub }}</h2>
                        <p class="ck-hint">Tekan Sesuai atau Tidak sesuai di tiap butir. Butir yang tidak sesuai wajib diberi catatan.</p>
                        <div class="ck-chk">
                            <div class="ck-row ck-row-h" aria-hidden="true"><span>No</span><span>Butir pemeriksaan</span><span>Hasil</span><span>Catatan</span></div>
                            <div v-for="(t, i) in items" :key="t" class="ck-row" role="group" :aria-label="'Butir ' + (i + 1) + ': ' + t">
                                <span class="ck-no">{{ i + 1 }}</span>
                                <p class="ck-t">{{ t }}</p>
                                <div class="ck-seg">
                                    <button :id="'pf-c' + i" type="button" data-v="ok" :aria-pressed="clean[i] === 'ok'" @click="clean[i] = 'ok'"><Check aria-hidden="true" />Sesuai</button>
                                    <button type="button" data-v="tidak" :aria-pressed="clean[i] === 'tidak'" @click="clean[i] = 'tidak'"><X aria-hidden="true" />Tidak sesuai</button>
                                </div>
                                <div class="ck-nt"><Input :id="'pf-cn' + i" v-model="cleanNote[i]" class="ck-in" :disabled="clean[i] !== 'tidak'" :aria-label="'Catatan butir ' + (i + 1)" placeholder="Isi bila tidak sesuai" /></div>
                            </div>
                        </div>
                    </section>

                    <!-- I. data per jam -->
                    <section v-else class="ck-sec" aria-labelledby="ck-s1">
                        <h2 id="ck-s1">I. {{ SEC.data }}</h2>
                        <p class="ck-hint">Tambah baris untuk tiap pencatatan. Jam dan jumlah wajib diisi pada baris yang dipakai.</p>
                        <div class="ck-scroll"><table class="ck-tbl">
                            <thead><tr><th scope="col" class="no">No</th><th scope="col">Jam</th><th scope="col">Jumlah (kg)</th><th scope="col">Keterangan</th><th scope="col" class="no"><span class="sr-only">Hapus baris</span></th></tr></thead>
                            <tbody><tr v-for="(r, i) in rows" :key="i">
                                <td class="no">{{ i + 1 }}</td>
                                <td><Input :id="'pf-r' + i" v-model="r.jam" type="time" class="ck-in" :aria-label="'Jam baris ' + (i + 1)" /></td>
                                <td><Input v-model="r.qty" type="number" min="0" inputmode="decimal" class="ck-in" :aria-label="'Jumlah baris ' + (i + 1)" /></td>
                                <td><Input v-model="r.ket" class="ck-in" :aria-label="'Keterangan baris ' + (i + 1)" /></td>
                                <td class="no"><Button type="button" size="icon" variant="ghost" class="ck-btn-i" :disabled="rows.length === 1" :aria-label="'Hapus baris ' + (i + 1)" @click="rows.splice(i, 1)"><Trash2 aria-hidden="true" /></Button></td>
                            </tr></tbody>
                        </table></div>
                        <div class="mt-3"><Button type="button" variant="outline" class="ck-btn" @click="addRow"><Plus aria-hidden="true" />Tambah baris</Button></div>
                    </section>

                    <section class="ck-sec" aria-labelledby="ck-s2">
                        <h2 id="ck-s2">II. Downtime produksi dan catatan</h2>
                        <p class="ck-hint">Boleh dikosongkan bila tidak ada.</p>
                        <div class="ck-2">
                            <div class="ck-fld"><label for="pf-dm">Downtime (menit)</label><Input id="pf-dm" v-model="down.menit" type="number" min="0" inputmode="numeric" class="ck-in" /></div>
                            <div class="ck-fld"><label for="pf-dk">Penyebab downtime</label><Input id="pf-dk" v-model="down.ket" class="ck-in" /></div>
                        </div>
                        <div class="ck-fld mt-3"><label for="pf-cat">Catatan</label><Textarea id="pf-cat" v-model="catatan" rows="3" class="ck-ta" /></div>
                    </section>

                    <footer class="ck-sign" aria-label="Persetujuan, terisi setelah checksheet disubmit">
                        <div><span class="ck-lbl">Dibuat</span><b>{{ head.operator || "-" }}</b></div>
                        <div><span class="ck-lbl">Diperiksa</span><b>Belum</b></div>
                        <div><span class="ck-lbl">Kepala regu</span><b>Belum</b></div>
                    </footer>
                </article>

                <div class="ck-act">
                    <Button type="button" variant="ghost" as="a" class="ck-btn ck-batal" :href="back">Batal</Button>
                    <Button type="button" variant="outline" class="ck-btn" @click="save('draft')">Simpan draft</Button>
                    <Button type="submit" variant="default" class="ck-btn">Submit checksheet</Button>
                </div>
            </form>
        </template>
        <template v-else>
            <PageHeader :back-href="back" back-label="Kembali ke Checksheet Produksi" title="Form tidak ditemukan" description="Form yang Anda buka tidak ada di daftar." />
        </template>
    </div>
</template>
