<script setup>
import { computed, reactive, ref, watch } from "vue";
import { Check, X } from "lucide-vue-next";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import AppDateInput from "@/components/app/AppDateInput.vue";
import PageHeader from "@/components/app/PageHeader.vue";
import { useToast } from "@/components/app/useToast.js";
import { hrefFor, navigate, routerState } from "@/shims/router-state.js";
import { ymd } from "./modul/util.js";
import { PARAM, ap, apRows } from "./modul/qaqc.js";
import { chk } from "./modul/qaqc2.js";

/*
 * Contoh halaman isian form pemeriksaan QAQC (#/halaman/qaqc-isi/<nomor>), dibuka dari "Isi form baru" di Checklist Operasional.
 * Puluhan form asli (incoming, analisa WIP, delivery check, kadar air, verifikasi oven, dan lainnya) dibuat satu bentuk: kepala
 * form, tabel parameter dengan standar, hasil Sesuai atau Tidak sesuai, lalu catatan. Memakai lembar ck-* yang sama dengan
 * Checksheet Produksi. Kirim menambah satu baris ke Approvals QAQC (hanya di memori).
 */
const toast = useToast();
const idx = computed(() => Number(routerState.path.split("/")[3]));
const row = computed(() => chk[idx.value]);
const back = computed(() => hrefFor("/halaman/qchk"));

/* Form asli yang parameternya belum ada di contoh memakai pemeriksaan umum. */
const tipe = computed(() => {
    const n = row.value?.nama || "";
    if (/Bahan Kemas|Packaging/.test(n)) return "Incoming Packaging";
    if (/Incoming|Singkong/.test(n)) return "Incoming Raw Material";
    if (/WIP.*Pasta/.test(n)) return "Analisa WIP Pasta";
    if (/WIP/.test(n)) return "Analisa WIP Mie";
    if (/Pengiriman|Outgoing/.test(n)) return "Delivery Check";
    if (/Kadar Air/.test(n)) return "Kadar Air";
    if (/Oven/.test(n)) return "Verifikasi Oven";
    return "Pemeriksaan Umum";
});
const params = computed(() => PARAM[tipe.value]);
const sumberLabel = computed(() => ({ "Incoming Raw Material": "Nama supplier", "Incoming Packaging": "Nama supplier", "Delivery Check": "Nama driver dan nomor polisi" })[tipe.value] || "Produk atau kode batch");
const plant = computed(() => (row.value?.lok === "PSN" ? "Pasuruan" : "Surabaya"));

const head = reactive({ tgl: ymd(new Date(2026, 11, 7)), shift: "", petugas: "Nama Pengguna", sumber: "" });
const hasil = reactive({});
const cat = reactive({});
const catatan = ref("");
const errors = ref([]);

const progres = computed(() => params.value.filter((_, i) => hasil[i]).length);
const notOk = computed(() => params.value.filter((_, i) => hasil[i] === "tidak").length);

function validate() {
    const out = [];
    if (!head.tgl) out.push(["qf-tgl", "Tanggal wajib diisi."]);
    if (!head.shift) out.push(["qf-shift", "Pilih shift."]);
    if (!head.petugas.trim()) out.push(["qf-op", "Nama petugas wajib diisi."]);
    if (!head.sumber.trim()) out.push(["qf-src", sumberLabel.value + " wajib diisi."]);
    const k = params.value.findIndex((_, i) => !hasil[i]);
    if (k >= 0) out.push(["qf-p" + k, "Tandai hasil semua parameter, Sesuai atau Tidak sesuai."]);
    const n = params.value.findIndex((_, i) => hasil[i] === "tidak" && !(cat[i] || "").trim());
    if (n >= 0) out.push(["qf-n" + n, "Parameter yang tidak sesuai wajib diberi catatan."]);
    return out;
}

function save() {
    errors.value = validate();
    if (errors.value.length) return void document.getElementById(errors.value[0][0])?.focus();
    const no = Math.max(...apRows.map((x) => +x.id.slice(1))) + 1;
    const rec = { ...ap(no, tipe.value, head.petugas.trim(), `${row.value.nama}, ${head.sumber.trim()}`, "tier1", notOk.value), plant: row.value.lok, at: new Date(), shift: "Shift " + head.shift, hasil: params.value.map((_, i) => hasil[i]) };
    apRows.unshift(rec);
    row.value.bulan += 1;
    row.value.terakhir = new Date();
    toast.push({ kind: "ok", title: row.value.nama + " dikirim", description: rec.no + " menunggu Admin QAQC. Data contoh, tidak ada yang dikirim ke server." });
    navigate("/halaman/qchk");
}

/* Komponen dipakai ulang saat pindah dari satu form ke form lain, jadi isian lama dikosongkan. */
watch(() => routerState.path, () => {
    errors.value = [];
    Object.assign(head, { tgl: ymd(new Date(2026, 11, 7)), shift: "", sumber: "" });
    Object.keys(hasil).forEach((k) => delete hasil[k]);
    Object.keys(cat).forEach((k) => delete cat[k]);
    catatan.value = "";
});
const fokus = (id) => document.getElementById(id)?.focus();
</script>

<template>
    <div class="flex flex-col" :style="{ gap: 'calc(var(--gap) + 4px)' }">
        <template v-if="row">
            <PageHeader :back-href="back" back-label="Kembali ke Checklist Operasional" :title="row.nama" :description="`Plant ${plant}, kelompok ${row.grup}. Contoh isian form pemeriksaan. Semua data di halaman ini adalah data contoh.`" />

            <form novalidate class="ck" @submit.prevent="save">
                <div v-if="errors.length" class="pc-info pc-err" role="alert" tabindex="-1">
                    <div>
                        <p><b>{{ errors.length }} isian perlu diperbaiki</b></p>
                        <ul class="list-disc pl-5"><li v-for="[id, m] in errors" :key="id"><button type="button" class="font-semibold underline underline-offset-2" @click="fokus(id)">{{ m }}</button></li></ul>
                    </div>
                </div>

                <article class="ck-sheet" :aria-label="'Lembar pemeriksaan ' + row.nama">
                    <header class="ck-top">
                        <p class="ck-doc">Pemeriksaan QAQC / Plant {{ plant }}</p>
                        <p class="ck-prog" role="status">Terisi {{ progres }} dari {{ params.length }} parameter<template v-if="notOk">, {{ notOk }} tidak sesuai</template></p>
                    </header>

                    <div class="ck-meta">
                        <div class="ck-cell"><label for="qf-tgl">Tanggal</label><AppDateInput id="qf-tgl" v-model="head.tgl" /></div>
                        <div class="ck-cell">
                            <span id="qf-shift-l" class="ck-lbl">Shift</span>
                            <div class="ck-seg" role="group" aria-labelledby="qf-shift-l">
                                <button v-for="(s, i) in ['1', '2', '3']" :id="i === 0 ? 'qf-shift' : undefined" :key="s" type="button" :aria-pressed="head.shift === s" @click="head.shift = s">{{ s }}</button>
                            </div>
                        </div>
                        <div class="ck-cell"><label for="qf-op">Petugas QC</label><Input id="qf-op" v-model="head.petugas" class="ck-in" /></div>
                        <div class="ck-cell"><label for="qf-src">{{ sumberLabel }}</label><Input id="qf-src" v-model="head.sumber" class="ck-in" /></div>
                    </div>

                    <section class="ck-sec" aria-labelledby="qk-s1">
                        <h2 id="qk-s1">I. Parameter pemeriksaan</h2>
                        <p class="ck-hint">Bandingkan hasil dengan standar, lalu tekan Sesuai atau Tidak sesuai. Parameter yang tidak sesuai wajib diberi catatan.</p>
                        <div class="ck-chk">
                            <div class="ck-row ck-row-h" aria-hidden="true"><span>No</span><span>Parameter dan standar</span><span>Hasil</span><span>Catatan</span></div>
                            <div v-for="([p, std], i) in params" :key="p" class="ck-row" role="group" :aria-label="'Parameter ' + (i + 1) + ': ' + p">
                                <span class="ck-no">{{ i + 1 }}</span>
                                <p class="ck-t">{{ p }}<span class="ck-std">Standar: {{ std }}</span></p>
                                <div class="ck-seg">
                                    <button :id="'qf-p' + i" type="button" data-v="ok" :aria-pressed="hasil[i] === 'ok'" @click="hasil[i] = 'ok'"><Check aria-hidden="true" />Sesuai</button>
                                    <button type="button" data-v="tidak" :aria-pressed="hasil[i] === 'tidak'" @click="hasil[i] = 'tidak'"><X aria-hidden="true" />Tidak sesuai</button>
                                </div>
                                <div class="ck-nt"><Input :id="'qf-n' + i" v-model="cat[i]" class="ck-in" :disabled="hasil[i] !== 'tidak'" :aria-label="'Catatan parameter ' + (i + 1)" placeholder="Isi bila tidak sesuai" /></div>
                            </div>
                        </div>
                    </section>

                    <section class="ck-sec" aria-labelledby="qk-s2">
                        <h2 id="qk-s2">II. Catatan dan tindak lanjut</h2>
                        <p class="ck-hint">Boleh dikosongkan bila semua parameter sesuai.</p>
                        <div class="ck-fld"><label for="qf-cat">Catatan</label><Textarea id="qf-cat" v-model="catatan" rows="3" class="ck-ta" /></div>
                    </section>

                    <footer class="ck-sign" aria-label="Persetujuan, terisi setelah form dikirim">
                        <div><span class="ck-lbl">Dibuat</span><b>{{ head.petugas || "-" }}</b></div>
                        <div><span class="ck-lbl">Admin QAQC</span><b>Belum</b></div>
                        <div><span class="ck-lbl">Head Dept QAQC</span><b>Belum</b></div>
                    </footer>
                </article>

                <div class="ck-act">
                    <Button type="button" variant="ghost" as="a" class="ck-btn ck-batal" :href="back">Batal</Button>
                    <Button type="submit" variant="default" class="ck-btn">Kirim untuk approval</Button>
                </div>
            </form>
        </template>
        <template v-else>
            <PageHeader :back-href="back" back-label="Kembali ke Checklist Operasional" title="Form tidak ditemukan" description="Form yang Anda buka tidak ada di daftar." />
        </template>
    </div>
</template>
