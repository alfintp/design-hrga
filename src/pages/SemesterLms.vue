<script setup>
import { computed, reactive, ref } from "vue";
import { DialogClose, DialogContent, DialogDescription, DialogOverlay, DialogPortal, DialogRoot, DialogTitle } from "reka-ui";
import { Plus, Power, PowerOff, Search, X } from "lucide-vue-next";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import AppSelect from "@/components/app/AppSelect.vue";
import PageHeader from "@/components/app/PageHeader.vue";
import { useToast } from "@/components/app/useToast.js";
import { hrefFor, routerState } from "@/shims/router-state.js";
import { SAMPLE } from "@/pages/modul/lmssample.js";

/*
 * Semester LMS (Admin/Lms/Semesters.vue dan SemesterUserHistory.vue di aplikasi asli). Pilih tahun, lalu tiap semester punya kartu:
 * nomor, periode, status (Dibuka, Menunggu Penutupan, Ditutup), KKM, tombol status, dan Atur User. Di bawahnya tabel user dengan
 * Aktivasi, Status Akhir, 3 Nilai Terbaru, serta Riwayat dan Aktifkan atau Nonaktifkan. Riwayat adalah halaman sendiri
 * (#/halaman/semester/<semester>/<user>), Atur User dan Tambah Tahun berupa dialog. Data contoh di memori halaman.
 */
const toast = useToast();
const say = (title, description = "") => toast.push({ kind: "ok", title, description: description + " Data contoh, tidak tersimpan ke server." });

const CURRENT = 2026;
const NAMA = ["Karyawan contoh A", "Karyawan contoh B", "Karyawan contoh C", "Karyawan contoh D", "Karyawan contoh E", "Karyawan contoh F"];
const DIVISI = ["HRGA", "Produksi", "QAQC", "Finance", "Warehouse", "Produksi"];
const TGL = ["12 Nov 2026", "03 Nov 2026", "21 Okt 2026"];
const SCORES = [[88, 91, 85], [], [62, 58, 65], [], [92, 89, 95], [74, 68]];
const KKM_DEFAULT = 70;
const mkUser = (i, act) => ({
    id: "u" + (i + 1), name: NAMA[i], email: String.fromCharCode(97 + i) + "@contoh.id", division: DIVISI[i], active: act,
    attempts: SCORES[i].map((s, k) => ({ id: "a" + (i + 1) + k, score: s, at: TGL[k], course: ["Orientasi karyawan baru", "Keselamatan kerja", "Budaya perusahaan"][k] })),
});
const mkSem = (year, n, status) => ({ id: year + "-" + n, year, n, label: "Semester " + n, period: n === 1 ? "Januari sampai Juni " + year : "Juli sampai Desember " + year, status, kkm: KKM_DEFAULT, kkmDraft: KKM_DEFAULT, users: NAMA.map((_, i) => mkUser(i, status !== "closed" || i % 2 === 0)) });
const semesters = reactive([mkSem(2026, 1, "closed"), mkSem(2026, 2, "open"), mkSem(2025, 1, "closed"), mkSem(2025, 2, "closed")]);

const year = ref(String(CURRENT));
const years = computed(() => [...new Set(semesters.map((s) => s.year))].sort((a, b) => b - a));
const yearOpts = computed(() => years.value.map((y) => ({ value: String(y), label: y + (y === CURRENT ? " · Tahun berjalan" : "") })));
const shown = computed(() => semesters.filter((s) => s.year === Number(year.value)).sort((a, b) => a.n - b.n));
const STATUS = { open: { label: "Dibuka", tone: "ok" }, closing: { label: "Menunggu Penutupan", tone: "wait" }, closed: { label: "Ditutup", tone: "info" } };
const statusBtn = (s) => (s.status === "open" ? "Minta Penutupan" : s.status === "closing" ? "Periksa Penutupan" : "Buka Semester");
const activeCount = (s) => s.users.filter((u) => u.active).length;
const attemptCount = (s) => s.users.reduce((t, u) => t + u.attempts.length, 0);
const latest = (u) => u.attempts.slice(0, 3);
const finalOf = (s, u) => (!u.attempts.length ? null : { status: u.attempts[0].score >= s.kkm ? "Lulus" : "Tidak Lulus", score: u.attempts[0].score });

function changeStatus(s) {
    if (s.status === "open") { s.status = "closing"; say("Permintaan penutupan dikirim", s.label + " " + s.year); }
    else if (s.status === "closing") { s.status = "closed"; say(s.label + " ditutup", "Tidak ada sesi yang masih berjalan."); }
    else { s.status = "open"; say(s.label + " dibuka", "User aktif bisa mengerjakan test lagi."); }
}
function saveKkm(s) {
    const n = Number(s.kkmDraft);
    if (!(n >= 0 && n <= 100)) return void toast.push({ kind: "wait", title: "KKM harus berupa angka 0 sampai 100" });
    s.kkm = n;
    say("KKM " + s.label + " disimpan", "Nilai KKM sekarang " + n + ".");
}
const toggleUser = (s, u) => { u.active = !u.active; say(u.name + (u.active ? " diaktifkan" : " dinonaktifkan"), "Pada " + s.label + " " + s.year + ". Riwayat nilainya tetap tersimpan."); };

/* ===== Atur User ===== */
const aturSem = ref(null);
const cari = ref("");
const pilih = ref([]);
const aturUsers = computed(() => (aturSem.value ? aturSem.value.users.filter((u) => (u.name + " " + u.email + " " + u.division).toLowerCase().includes(cari.value.trim().toLowerCase())) : []));
const semuaTerpilih = computed(() => aturUsers.value.length > 0 && aturUsers.value.every((u) => pilih.value.includes(u.id)));
function bukaAtur(s) { aturSem.value = s; cari.value = ""; pilih.value = s.users.filter((u) => u.active).map((u) => u.id); }
const togglePilihSemua = () => { const ids = aturUsers.value.map((u) => u.id); pilih.value = semuaTerpilih.value ? pilih.value.filter((i) => !ids.includes(i)) : [...new Set([...pilih.value, ...ids])]; };
function terapkan(aktif) {
    const s = aturSem.value;
    s.users.forEach((u) => { if (pilih.value.includes(u.id)) u.active = aktif; });
    say(pilih.value.length + " user " + (aktif ? "diaktifkan" : "dinonaktifkan"), "Pada " + s.label + " " + s.year + ".");
    aturSem.value = null;
}

/* ===== Tambah Tahun ===== */
const tahunOpen = ref(false);
const tahunBaru = ref("");
const tahunErr = ref("");
function buatTahun() {
    const y = Number(tahunBaru.value);
    if (!/^\d{4}$/.test(String(tahunBaru.value).trim()) || y < 2020 || y > 2100) return void (tahunErr.value = "Tahun harus berupa angka empat digit, antara 2020 dan 2100.");
    if (years.value.includes(y)) return void (tahunErr.value = "Tahun " + y + " sudah ada dan tidak akan ditimpa.");
    semesters.push(mkSem(y, 1, "closed"), mkSem(y, 2, "closed"));
    year.value = y;
    tahunOpen.value = false;
    say("Tahun " + y + " dibuat", "Semester 1 dan Semester 2 berstatus Ditutup.");
}
const bukaTahun = () => { tahunBaru.value = ""; tahunErr.value = ""; tahunOpen.value = true; };

/* ===== Riwayat user (halaman sendiri) ===== */
const rwSem = computed(() => semesters.find((s) => s.id === routerState.path.split("/")[3]));
const rwUser = computed(() => rwSem.value?.users.find((u) => u.id === routerState.path.split("/")[4]));
const OP = ["A", "B", "C", "D"];
// Snapshot soal dan jawaban per percobaan (aslinya tersimpan saat percobaan selesai). Jumlah jawaban benar mengikuti nilai, urutan
// benar dan salah dibuat tetap. Percobaan paling lama dibuat tanpa snapshot, seperti percobaan lama di aplikasi asli.
function snap(a) {
    const n = SAMPLE.length;
    const benar = Math.round((a.score / 100) * n);
    return SAMPLE.map((q, i) => { const ok = (i * 3) % n < benar; return { no: i + 1, q: q.q, o: q.o, k: q.k, pilih: ok ? q.k : (q.k + 1 + (i % 3)) % 4, ok }; });
}
const snapOf = (a, i) => (i === riwayat.value.length - 1 ? null : snap(a));
const riwayat = computed(() => (rwSem.value && rwUser.value ? rwUser.value.attempts : []));
</script>

<template>
    <div v-if="rwSem && rwUser" class="flex flex-col" :style="{ gap: 'calc(var(--gap) + 4px)' }">
        <PageHeader crumb="Human Resource / Semester" :back-href="hrefFor('/halaman/semester')" back-label="Kembali ke Semester" title="Riwayat Pengerjaan" :description="rwUser.name + ' pada ' + rwSem.label + ' ' + rwSem.year + '. Semua data di halaman ini adalah data contoh.'" />
        <section class="ds-card sm-hd" aria-label="Ringkasan user">
            <h2 class="prf-h">{{ rwUser.name }}</h2>
            <p class="tk-sub">{{ rwUser.email }} · {{ rwUser.division }}</p>
            <p class="sm-chips"><Badge variant="outline" class="ds-status" data-status="info">{{ rwSem.label }}</Badge><Badge variant="outline" class="ds-status" data-status="info">KKM: {{ rwSem.kkm }}</Badge><Badge variant="outline" class="ds-status" data-status="info">Total percobaan: {{ riwayat.length }}</Badge></p>
        </section>
        <section class="ds-card sm-pad" aria-labelledby="sm-rw">
            <h2 id="sm-rw" class="prf-h">Semua Percobaan</h2>
            <p class="tk-sub">Urut dari terbaru ke terlama.</p>
            <ul v-if="riwayat.length" class="sm-rw">
                <li v-for="(a, ai) in riwayat" :key="a.id">
                    <div><p class="sm-rw-t">{{ a.course }}</p><p class="tk-sub">{{ a.at }}</p></div>
                    <div class="sm-rw-s"><Badge variant="outline" class="ds-status" :data-status="a.score >= rwSem.kkm ? 'ok' : 'bad'">{{ a.score >= rwSem.kkm ? "Lulus" : "Remedial" }}</Badge><b>{{ a.score }}</b></div>
                    <details v-if="snapOf(a, ai)" class="sm-snap">
                        <summary>Lihat snapshot soal dan jawaban</summary>
                        <ol class="sm-snap-l">
                            <li v-for="x in snapOf(a, ai)" :key="x.no">
                                <p class="sm-snap-q">{{ x.no }}. {{ x.q }}</p>
                                <p class="sm-snap-a">Jawaban user: <b>{{ OP[x.pilih] }}</b> / {{ x.o[x.pilih] }} <Badge variant="outline" class="ds-status" :data-status="x.ok ? 'ok' : 'bad'">{{ x.ok ? "Benar" : "Salah" }}</Badge></p>
                                <p class="sm-snap-a">Jawaban benar: <b>{{ OP[x.k] }}</b> / {{ x.o[x.k] }}</p>
                            </li>
                        </ol>
                    </details>
                    <p v-else class="tk-sub sm-snap-n">Snapshot tidak tersedia untuk percobaan lama ini. Nilai dan jawaban tersimpan tetap dipertahankan.</p>
                </li>
            </ul>
            <div v-else class="tk-empty"><p class="tk-empty-t">Belum ada percobaan</p><p>User belum memiliki percobaan pada semester ini.</p></div>
        </section>
    </div>

    <div v-else-if="routerState.path.split('/')[3]" class="tk-empty"><p class="tk-empty-t">Riwayat tidak ditemukan</p><p>Semester atau user yang dicari tidak ada.</p><Button as="a" variant="outline" class="mt-3" :href="hrefFor('/halaman/semester')">Kembali ke Semester</Button></div>

    <div v-else class="flex flex-col" :style="{ gap: 'calc(var(--gap) + 4px)' }">
        <PageHeader crumb="Human Resource / Semester" title="Semester LMS" description="Atur user yang ikut semester, KKM, dan status tiap semester. Semua data di halaman ini adalah data contoh.">
            <template #actions><Button as="a" variant="outline" :href="hrefFor('/halaman/lmsadmin')">Ke Kelola Materi LMS</Button></template>
        </PageHeader>

        <section class="ds-card sm-bar" aria-label="Pilih tahun">
            <div class="tk-fld"><Label for="sm-th">Lihat tahun semester</Label><AppSelect id="sm-th" v-model="year" :options="yearOpts" :allow-all="false" /></div>
            <p class="tk-sub">Status tiap semester ditentukan manual. Semester lama tetap bisa diperiksa di sini.</p>
            <Button type="button" variant="default" @click="bukaTahun"><Plus aria-hidden="true" />Tambah Tahun</Button>
        </section>

        <section v-for="s in shown" :key="s.id" class="ds-card sm-card" :aria-label="s.label + ' ' + s.year">
            <div class="sm-head">
                <div class="sm-id">
                    <span class="sm-no" aria-hidden="true">{{ s.n }}</span>
                    <div><h2 class="prf-h">{{ s.label }}</h2><p class="tk-sub">{{ s.period }}</p></div>
                    <Badge variant="outline" class="ds-status" :data-status="STATUS[s.status].tone">{{ STATUS[s.status].label }}</Badge>
                </div>
                <div class="sm-act">
                    <div class="sm-kkm"><Label :for="'kkm-' + s.id">KKM</Label><Input :id="'kkm-' + s.id" v-model="s.kkmDraft" type="number" min="0" max="100" inputmode="numeric" /><Button type="button" variant="outline" size="sm" @click="saveKkm(s)">Simpan KKM</Button></div>
                    <Button type="button" variant="outline" @click="changeStatus(s)">{{ statusBtn(s) }}</Button>
                    <Button type="button" variant="default" @click="bukaAtur(s)">Atur User ({{ activeCount(s) }})</Button>
                </div>
            </div>
            <p class="sm-meta"><span>Total percobaan: {{ attemptCount(s) }}</span><span>User aktif: {{ activeCount(s) }}</span><span v-if="s.status === 'closing'" class="sm-warn">Sesi aktif: 0</span></p>
            <div class="tk-tbl">
                <Table style="min-width: 860px">
                    <TableCaption class="sr-only">User pada {{ s.label }} {{ s.year }}. Data contoh, bukan data asli.</TableCaption>
                    <TableHeader><TableRow><TableHead scope="col">User</TableHead><TableHead scope="col">Aktivasi</TableHead><TableHead scope="col">Status Akhir</TableHead><TableHead scope="col">3 Nilai Terbaru</TableHead><TableHead scope="col" class="text-right">Aksi</TableHead></TableRow></TableHeader>
                    <TableBody>
                        <TableRow v-for="u in s.users" :key="u.id">
                            <TableCell><span class="font-semibold">{{ u.name }}</span><p class="tk-sub">{{ u.email }} · {{ u.division }}</p></TableCell>
                            <TableCell><Badge variant="outline" class="ds-status" :data-status="u.active ? 'ok' : 'info'">{{ u.active ? "Aktif" : "Nonaktif" }}</Badge></TableCell>
                            <TableCell>
                                <template v-if="finalOf(s, u)"><Badge variant="outline" class="ds-status" :data-status="finalOf(s, u).status === 'Lulus' ? 'ok' : 'bad'">{{ finalOf(s, u).status }}</Badge><p class="tk-sub">Nilai terakhir: {{ finalOf(s, u).score }}</p></template>
                                <span v-else class="text-muted-foreground">Belum Mengerjakan</span>
                            </TableCell>
                            <TableCell>
                                <div v-if="latest(u).length" class="sm-att"><p v-for="a in latest(u)" :key="a.id"><Badge variant="outline" class="ds-status" :data-status="a.score >= s.kkm ? 'ok' : 'bad'">{{ a.score >= s.kkm ? "Lulus" : "Remedial" }}</Badge> <b>{{ a.score }}</b> <span class="tk-sub">{{ a.at }}</span></p></div>
                                <span v-else class="text-muted-foreground">-</span>
                            </TableCell>
                            <TableCell class="text-right"><div class="mp-rowact"><Button as="a" size="sm" variant="outline" class="sm-rw" :href="hrefFor('/halaman/semester/' + s.id + '/' + u.id)">Riwayat</Button><Button type="button" size="sm" variant="outline" class="sm-tg" :data-act="u.active ? 'off' : 'on'" @click="toggleUser(s, u)"><PowerOff v-if="u.active" aria-hidden="true" /><Power v-else aria-hidden="true" />{{ u.active ? "Nonaktifkan" : "Aktifkan" }}</Button></div></TableCell>
                        </TableRow>
                    </TableBody>
                </Table>
            </div>
        </section>

        <DialogRoot :open="!!aturSem" @update:open="(o) => !o && (aturSem = null)">
            <DialogPortal>
                <DialogOverlay class="ds-dlg-ov" />
                <DialogContent v-if="aturSem" class="ds-dlg ds-dlg--vA" aria-describedby="sm-ad">
                    <div class="ds-dlg-head"><div><DialogTitle class="ds-dlg-title">Atur User: {{ aturSem.label }} {{ aturSem.year }}</DialogTitle><DialogDescription id="sm-ad" class="ds-dlg-desc">Pilih user yang boleh mengerjakan test pada semester ini.</DialogDescription></div></div>
                    <DialogClose as-child><button type="button" class="ds-dlg-x" aria-label="Tutup"><X aria-hidden="true" /></button></DialogClose>
                    <div class="ds-dlg-field"><Label for="sm-cari">Cari user</Label><div class="ds-flt-search"><Search aria-hidden="true" /><Input id="sm-cari" v-model="cari" type="search" placeholder="Cari nama / email / divisi..." /></div></div>
                    <label class="mf-opt mf-check sm-all" :class="{ on: semuaTerpilih }"><input type="checkbox" :checked="semuaTerpilih" @change="togglePilihSemua" /><span><b>{{ cari.trim() ? "Pilih semua hasil pencarian" : "Pilih semua user" }}</b> <small>({{ aturUsers.length }})</small></span></label>
                    <div class="sm-list">
                        <label v-for="u in aturUsers" :key="u.id" class="mf-opt" :class="{ on: pilih.includes(u.id) }"><input v-model="pilih" type="checkbox" :value="u.id" /><span><b>{{ u.name }}</b><small>{{ u.email }} · {{ u.division }}</small></span></label>
                        <p v-if="!aturUsers.length" class="tk-sub">Tidak ada user yang cocok.</p>
                    </div>
                    <p class="tk-sub" role="status">Terpilih: {{ pilih.length }} user</p>
                    <div class="ds-dlg-foot"><Button type="button" variant="outline" @click="aturSem = null">Batal</Button><Button type="button" variant="outline" :disabled="!pilih.length" @click="terapkan(false)">Nonaktifkan Dipilih</Button><Button type="button" variant="default" :disabled="!pilih.length" @click="terapkan(true)">Aktifkan Dipilih</Button></div>
                </DialogContent>
            </DialogPortal>
        </DialogRoot>

        <DialogRoot v-model:open="tahunOpen">
            <DialogPortal>
                <DialogOverlay class="ds-dlg-ov" />
                <DialogContent class="ds-dlg ds-dlg--vA" aria-describedby="sm-td">
                    <div class="ds-dlg-head"><div><DialogTitle class="ds-dlg-title">Tambah Tahun Semester</DialogTitle><DialogDescription id="sm-td" class="ds-dlg-desc">Sistem akan menyiapkan Semester 1 dan Semester 2 dalam status Ditutup. Tahun yang sudah ada tidak akan ditimpa.</DialogDescription></div></div>
                    <DialogClose as-child><button type="button" class="ds-dlg-x" aria-label="Tutup"><X aria-hidden="true" /></button></DialogClose>
                    <div class="ds-dlg-field"><Label for="sm-tahun">Tahun</Label><Input id="sm-tahun" v-model="tahunBaru" type="number" inputmode="numeric" placeholder="2027" :aria-invalid="tahunErr ? 'true' : undefined" @keyup.enter="buatTahun" /><p v-if="tahunErr" class="tk-err" role="alert">{{ tahunErr }}</p></div>
                    <div class="ds-dlg-foot"><Button type="button" variant="outline" @click="tahunOpen = false">Batal</Button><Button type="button" variant="default" @click="buatTahun">Buat Tahun</Button></div>
                </DialogContent>
            </DialogPortal>
        </DialogRoot>
    </div>
</template>
