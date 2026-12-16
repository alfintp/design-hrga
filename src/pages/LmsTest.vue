<script setup>
import { computed, reactive, ref } from "vue";
import { DialogClose, DialogContent, DialogDescription, DialogOverlay, DialogPortal, DialogRoot, DialogTitle } from "reka-ui";
import { CircleCheck, FileText, Hourglass, ListChecks, X } from "lucide-vue-next";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import PageHeader from "@/components/app/PageHeader.vue";
import { hrefFor, routerState } from "@/shims/router-state.js";
import { crsRows } from "@/pages/modul/hr.js";

/*
 * Contoh halaman tes peserta LMS (Lms/TestConfirmation.vue dan Lms/TakeTest.vue di aplikasi asli), supaya terlihat seperti apa tes
 * yang dikerjakan peserta. Tiga tahap dalam satu halaman: persiapan (info tes, doa, persetujuan), pengerjaan (nomor soal, satu soal per
 * layar, jawaban tersimpan otomatis, submit dengan konfirmasi), dan hasil (nilai terhadap KKM, ulangi bila tidak lulus). Soal di sini
 * contoh. Bank soal course yang sebenarnya diatur di Kelola Materi LMS, Soal. Nama operator (akun bersama) tidak dibuat.
 */
const KKM = 70;
const SOAL = [
    { q: "Apa yang pertama kali harus dilakukan saat mendengar alarm kebakaran di area kerja?", o: ["Melanjutkan pekerjaan sampai selesai", "Menghentikan pekerjaan dan menuju titik kumpul lewat jalur evakuasi", "Mengambil barang pribadi di loker", "Menunggu instruksi lewat pesan singkat"], k: 1 },
    { q: "Alat pelindung diri apa yang wajib dipakai saat masuk area produksi?", o: ["Penutup kepala, masker, dan sarung tangan sesuai area", "Hanya sepatu biasa", "Jam tangan dan perhiasan", "Tidak ada yang wajib"], k: 0 },
    { q: "Lantai licin karena tumpahan cairan di lorong. Tindakan yang tepat adalah...", o: ["Melompatinya dengan hati-hati", "Mengabaikannya karena bukan tanggung jawab sendiri", "Memberi tanda peringatan dan melapor ke petugas kebersihan atau atasan", "Menutupnya dengan kardus lalu pergi"], k: 2 },
    { q: "Kapan tangan harus dicuci di area pengolahan pangan?", o: ["Hanya saat terlihat kotor", "Sebelum mulai bekerja, setelah dari toilet, dan setelah memegang bahan mentah", "Setiap akhir pekan", "Hanya sebelum makan siang"], k: 1 },
    { q: "Menemukan kabel listrik terkelupas pada mesin. Apa yang dilakukan?", o: ["Membungkusnya dengan selotip dan lanjut bekerja", "Mematikan mesin bila aman, memasang tanda, dan melapor ke teknisi", "Menyentuhnya untuk memastikan masih mengalir listrik", "Membiarkannya sampai jadwal perawatan"], k: 1 },
    { q: "Berapa batas angkat beban manual yang disarankan agar punggung aman?", o: ["Berapa pun asal kuat", "Sesuai ketentuan perusahaan, dan gunakan alat bantu bila lebih berat", "Selalu di atas 50 kg", "Tidak ada batas"], k: 1 },
    { q: "Insiden hampir celaka (near miss) sebaiknya...", o: ["Dilaporkan agar penyebabnya bisa diperbaiki", "Disembunyikan karena tidak ada korban", "Dibicarakan saat makan siang saja", "Dilaporkan hanya bila terulang tiga kali"], k: 0 },
    { q: "Apa fungsi lembar data keselamatan (SDS) pada bahan kimia?", o: ["Hiasan di ruang gudang", "Memberi informasi bahaya, cara penanganan, dan pertolongan pertama", "Daftar harga bahan", "Jadwal pengiriman bahan"], k: 1 },
];
const LABEL = ["A", "B", "C", "D"];

const cid = computed(() => routerState.path.split("/")[3] || "");
const course = computed(() => crsRows.find((c) => c.id === cid.value));
const courseName = computed(() => course.value?.nama || "Keselamatan dan kesehatan kerja");
const admin = computed(() => routerState.path.split("/")[4] === "admin"); // dibuka dari Kelola Soal (pratinjau admin), bukan dari menu LMS peserta
const backHref = computed(() => hrefFor(admin.value ? (cid.value ? "/halaman/lmssoal/" + cid.value : "/halaman/lmsadmin") : "/halaman/lms" + (cid.value ? "/" + cid.value : "")));

const step = ref("prep");
const ready = ref(false);
const cur = ref(0);
const answers = reactive({});
const save = ref("saved");
const alertOpen = ref(false);
const confirmOpen = ref(false);
const score = ref(0);
const right = ref(0);

const total = SOAL.length;
const done = computed(() => Object.keys(answers).length);
const left = computed(() => total - done.value);
const q = computed(() => SOAL[cur.value]);
const passed = computed(() => score.value >= KKM);
const need = Math.ceil((total * KKM) / 100);

let timer;
function pick(i, v) {
    answers[i] = v;
    save.value = "saving";
    clearTimeout(timer);
    timer = setTimeout(() => (save.value = "saved"), 400);
}
const go = (i) => (cur.value = Math.min(Math.max(i, 0), total - 1));
function trySubmit() {
    if (left.value > 0) return void (alertOpen.value = true);
    confirmOpen.value = true;
}
function submit() {
    right.value = SOAL.filter((s, i) => answers[i] === s.k).length;
    score.value = Math.round((right.value / total) * 100);
    confirmOpen.value = false;
    if (course.value && !admin.value) Object.assign(course.value, { nilai: score.value, test: passed.value ? "Lulus" : "Tidak lulus" }); // hasil ikut tampil di menu LMS
    step.value = "done";
    window.scrollTo({ top: 0 });
}
function again() {
    Object.keys(answers).forEach((k) => delete answers[k]);
    cur.value = 0;
    ready.value = false;
    save.value = "saved";
    step.value = "prep";
}
const title = computed(() => (step.value === "prep" ? "Persiapan Test" : step.value === "test" ? "Test: " + courseName.value : "Hasil Test"));
</script>

<template>
    <div class="flex flex-col" :style="{ gap: 'calc(var(--gap) + 4px)' }">
        <PageHeader :crumb="admin ? 'Human Resource / Kelola Materi LMS / Contoh halaman tes' : 'Human Resource / LMS / Test'" :title="title" :description="step === 'test' ? 'Contoh tampilan pengerjaan tes. Soal dan jawaban hanya contoh, tidak tersimpan ke server.' : 'Contoh halaman tes seperti yang dilihat peserta. Semua data di halaman ini adalah data contoh.'" :back-href="backHref" :back-label="admin ? 'Kembali ke kelola soal' : 'Kembali ke LMS'" />

        <!-- ===== persiapan ===== -->
        <section v-if="step === 'prep'" class="ds-card lt-prep" aria-labelledby="lt-p">
            <div class="lt-ico" aria-hidden="true"><CircleCheck /></div>
            <h2 id="lt-p" class="lt-c">Persiapkan Diri Anda</h2>
            <blockquote class="lt-doa">
                <p class="lt-doa-t">Berdoa Sebelum Memulai</p>
                <p class="lt-doa-q">"Ya Allah, berikanlah aku kemudahan dalam mengerjakan test ini, lapangkanlah dadaku, dan berikanlah aku pemahaman yang baik. Aamiin."</p>
                <p class="lt-doa-s">Tenangkan pikiran Anda. Percaya pada kemampuan diri sendiri. Fokus dan baca setiap soal dengan teliti.</p>
            </blockquote>
            <div>
                <h3 class="lt-h">Informasi Test</h3>
                <ul class="lt-info">
                    <li><FileText aria-hidden="true" /><div><p>Jumlah Soal</p><p class="tk-sub">{{ total }} soal pilihan ganda</p></div></li>
                    <li><ListChecks aria-hidden="true" /><div><p>Syarat Lulus</p><p class="tk-sub">KKM {{ KKM }}, minimal {{ need }} soal benar</p></div></li>
                    <li><Hourglass aria-hidden="true" /><div><p>Waktu Pengerjaan</p><p class="tk-sub">Tidak ada batasan waktu, kerjakan dengan tenang</p></div></li>
                </ul>
            </div>
            <div class="lt-warn" role="note">
                <h3 class="lt-h">Perhatian</h3>
                <ul>
                    <li>Pastikan koneksi internet Anda stabil</li>
                    <li>Baca setiap pertanyaan dengan teliti sebelum menjawab</li>
                    <li>Jawaban tidak dapat diubah setelah submit</li>
                    <li>Jika tidak lulus, Anda dapat mengulang test</li>
                </ul>
            </div>
            <label class="lt-agree"><input v-model="ready" type="checkbox" /><span>Saya sudah siap dan telah membaca semua informasi di atas. Saya akan mengerjakan test dengan jujur dan penuh tanggung jawab.</span></label>
            <div class="lt-foot"><Button as="a" variant="outline" :href="backHref">Kembali</Button><Button type="button" :disabled="!ready" @click="step = 'test'">Mulai Test</Button></div>
            <p class="lt-tip">Tips: kerjakan soal yang mudah terlebih dahulu, lalu kembali ke soal yang sulit.</p>
        </section>

        <!-- ===== pengerjaan ===== -->
        <template v-else-if="step === 'test'">
            <div class="lt-bar" role="status">
                <Badge variant="outline" class="ds-status" data-status="info">Semester 2 2026</Badge>
                <Badge variant="outline" class="ds-status" data-status="info">KKM {{ KKM }}</Badge>
                <span class="lt-save" :data-s="save">{{ save === "saving" ? "Menyimpan jawaban..." : "Jawaban tersimpan" }}</span>
                <span class="lt-cnt">Soal {{ cur + 1 }} dari {{ total }}</span>
                <span class="lt-ok">{{ done }} terjawab</span>
                <span v-if="left" class="lt-no">{{ left }} belum dijawab</span>
            </div>
            <div class="lt-grid">
                <aside class="ds-card lt-nav" aria-label="Navigasi soal">
                    <h2 class="lt-h">Navigasi Soal</h2>
                    <div class="lt-nums">
                        <button v-for="(s, i) in SOAL" :key="i" type="button" :data-s="cur === i ? 'now' : answers[i] !== undefined ? 'ok' : 'no'" :aria-current="cur === i ? 'true' : undefined" :aria-label="'Soal ' + (i + 1) + (answers[i] !== undefined ? ', sudah dijawab' : ', belum dijawab')" @click="go(i)">{{ i + 1 }}</button>
                    </div>
                    <ul class="lt-leg"><li><i data-s="now"></i>Soal aktif</li><li><i data-s="ok"></i>Sudah dijawab</li><li><i data-s="no"></i>Belum dijawab</li></ul>
                    <Button type="button" :variant="left ? 'outline' : 'default'" class="w-full" @click="trySubmit">{{ left ? left + " belum dijawab" : "Submit Test" }}</Button>
                </aside>
                <section class="ds-card lt-q" aria-labelledby="lt-qh">
                    <header>
                        <div><p class="lt-qn">Soal {{ cur + 1 }}</p><h2 id="lt-qh" class="lt-qs">dari {{ total }} soal</h2></div>
                        <Badge v-if="answers[cur] !== undefined" variant="outline" class="ds-status" data-status="ok">Terjawab</Badge>
                    </header>
                    <p class="lt-qt">{{ q.q }}</p>
                    <div class="lt-opts" role="radiogroup" aria-labelledby="lt-qh">
                        <label v-for="(o, i) in q.o" :key="cur + '-' + i" class="lt-opt" :data-on="answers[cur] === i">
                            <input type="radio" :name="'lt-q' + cur" :checked="answers[cur] === i" @change="pick(cur, i)" />
                            <b aria-hidden="true">{{ LABEL[i] }}</b><span>{{ o }}</span>
                        </label>
                    </div>
                    <div class="lt-pn">
                        <Button type="button" variant="outline" :class="{ invisible: cur === 0 }" :disabled="cur === 0" @click="go(cur - 1)">Soal sebelumnya</Button>
                        <Button type="button" variant="outline" :class="{ invisible: cur === total - 1 }" :disabled="cur === total - 1" @click="go(cur + 1)">Soal berikutnya</Button>
                    </div>
                </section>
            </div>
        </template>

        <!-- ===== hasil ===== -->
        <section v-else class="ds-card lt-res" :data-pass="passed" aria-labelledby="lt-r">
            <h2 id="lt-r" class="lt-c">{{ passed ? "Selamat! Anda lulus course ini" : "Anda belum lulus" }}</h2>
            <p class="lt-score">{{ score }}</p>
            <p class="tk-sub">{{ right }} dari {{ total }} soal benar. KKM {{ KKM }}, minimal {{ need }} soal benar.</p>
            <p class="lt-rs">{{ passed ? "Nilai tercatat di riwayat Anda dan course berikutnya terbuka." : "Pelajari materi sekali lagi, lalu ulangi test. Yang dicatat adalah nilai percobaan terakhir." }}</p>
            <div class="lt-foot"><Button as="a" variant="outline" :href="backHref">Kembali</Button><Button v-if="!passed" type="button" @click="again">Ulangi Test</Button><Button v-else type="button" variant="outline" @click="again">Coba tampilan lagi</Button></div>
        </section>

        <!-- peringatan soal belum lengkap -->
        <DialogRoot :open="alertOpen" @update:open="alertOpen = $event">
            <DialogPortal>
                <DialogOverlay class="ds-dlg-overlay" />
                <DialogContent class="ds-dlg ds-dlg--vA prf-dlg2" aria-describedby="lt-ad">
                    <div class="ds-dlg-head"><div><DialogTitle class="ds-dlg-title">Soal belum lengkap</DialogTitle><DialogDescription id="lt-ad" class="ds-dlg-desc">Masih ada {{ left }} soal yang belum dijawab. Silakan jawab semua soal terlebih dahulu.</DialogDescription></div></div>
                    <DialogClose as-child><button type="button" class="ds-dlg-x" aria-label="Tutup"><X aria-hidden="true" /></button></DialogClose>
                    <div class="ds-dlg-foot"><Button type="button" @click="alertOpen = false; go(SOAL.findIndex((_, i) => answers[i] === undefined))">Ke soal pertama yang belum dijawab</Button></div>
                </DialogContent>
            </DialogPortal>
        </DialogRoot>

        <!-- konfirmasi submit -->
        <DialogRoot :open="confirmOpen" @update:open="confirmOpen = $event">
            <DialogPortal>
                <DialogOverlay class="ds-dlg-overlay" />
                <DialogContent class="ds-dlg ds-dlg--vA prf-dlg2" aria-describedby="lt-cd">
                    <div class="ds-dlg-head"><div><DialogTitle class="ds-dlg-title">Konfirmasi Submit Test</DialogTitle><DialogDescription id="lt-cd" class="ds-dlg-desc">Apakah Anda yakin ingin submit test ini?</DialogDescription></div></div>
                    <DialogClose as-child><button type="button" class="ds-dlg-x" aria-label="Tutup"><X aria-hidden="true" /></button></DialogClose>
                    <dl class="lt-sum"><div><dt>Total Soal</dt><dd>{{ total }}</dd></div><div><dt>Terjawab</dt><dd>{{ done }}</dd></div><div><dt>Belum Dijawab</dt><dd>{{ left }}</dd></div></dl>
                    <p class="mp-note" data-tone="bad">Jawaban tidak dapat diubah setelah submit.</p>
                    <div class="ds-dlg-foot"><Button type="button" variant="outline" @click="confirmOpen = false">Periksa lagi</Button><Button type="button" @click="submit">Submit Test</Button></div>
                </DialogContent>
            </DialogPortal>
        </DialogRoot>
    </div>
</template>
