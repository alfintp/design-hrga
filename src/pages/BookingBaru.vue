<script setup>
import { computed, nextTick, reactive, ref, watch } from "vue";
import { Building2, Car, CircleAlert, Clock, Presentation, Users } from "lucide-vue-next";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import AppDateInput from "@/components/app/AppDateInput.vue";
import AppSelect from "@/components/app/AppSelect.vue";
import PageHeader from "@/components/app/PageHeader.vue";
import { useToast } from "@/components/app/useToast.js";
import { hrefFor, navigate } from "@/shims/router-state.js";
import { ymd } from "./modul/util.js";
import { PEMOHON, PRIORITAS, RES, bentrok, bookingHari, jam, tambahBooking } from "./booking.js";

/*
 * Tambah Booking (Booking/Create.vue di aplikasi asli): pilih fasilitas, isi waktu dan detail, ajukan. Kolom mengikuti aplikasi asli
 * (rapat kecil, meeting, meeting Pasuruan, mobil per jam atau per hari). Dibuat satu halaman dengan jadwal tempat itu di samping
 * formulir supaya jam yang sudah terpakai terlihat sebelum memilih, dan jam yang bentrok ditolak seperti di aplikasi asli.
 * Hasilnya masuk ke daftar Booking Saya sebagai Menunggu (hanya di memori).
 */
const toast = useToast();
const ICON = { besar: Presentation, kecil: Users, pasuruan: Building2, mobil: Car };
const FULL = new Intl.DateTimeFormat("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
const back = hrefFor("/halaman/book");

const hariKerjaBerikut = () => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    if (d.getDay() === 0) d.setDate(d.getDate() + 1);
    return ymd(d);
};
const blank = () => ({ nama: PEMOHON.nama, divisi: PEMOHON.divisi, tgl: hariKerjaBerikut(), tglAkhir: hariKerjaBerikut(), mulai: "", selesai: "", durasi: "per_jam", prioritas: "", jenis: "internal", agenda: "", peserta: "", email: PEMOHON.email, undangan: "", tujuan: "", tamu: "", jumlahTamu: "", instansi: "", keperluanTamu: "", kepentingan: "", destinasi: "" });

const resId = ref("");
const f = reactive(blank());
const errors = ref([]);
const summary = ref(null);
const res = computed(() => RES.find((r) => r.id === resId.value));
const isMobil = computed(() => resId.value === "mobil");
const isRapat = computed(() => resId.value === "kecil");
const isMeeting = computed(() => resId.value === "besar" || resId.value === "pasuruan");
const perHari = computed(() => isMobil.value && f.durasi === "per_hari");
const bad = (id) => errors.value.find((e) => e.id === id);

watch(resId, () => {
    errors.value = [];
});
/* Setelah percobaan kirim pertama, daftar galat dihitung ulang tiap isian berubah supaya yang sudah benar tidak tertinggal. */
watch(f, () => {
    if (errors.value.length) errors.value = validate();
});

/* ===== jadwal tempat pada tanggal yang dipilih ===== */
const tglDipilih = computed(() => (f.tgl ? new Date(f.tgl + "T00:00:00") : null));
const jadwal = computed(() => (res.value && tglDipilih.value ? bookingHari(resId.value, tglDipilih.value) : []));
const waktuLengkap = computed(() => !perHari.value && f.mulai && f.selesai && jam(f.selesai) > jam(f.mulai));
const bentrokLive = computed(() => (res.value && tglDipilih.value && waktuLengkap.value ? bentrok(resId.value, tglDipilih.value, f.mulai, f.selesai) : null));
const pesanBentrok = (b) => `Jam ini bentrok dengan booking ${b.nama} (${b.mulai} - ${b.selesai})${b.status === "wait" ? ", yang masih menunggu persetujuan" : ""}. Pilih jam lain.`;

function validate() {
    const out = [];
    const need = (id, ok, msg) => {
        if (!ok) out.push({ id, msg });
    };
    need("bb-nama", f.nama.trim(), "Nama belum diisi.");
    need("bb-tgl", f.tgl, perHari.value ? "Tanggal mulai belum diisi." : "Tanggal belum diisi.");
    if (perHari.value) {
        need("bb-tglAkhir", f.tglAkhir, "Tanggal selesai belum diisi.");
        if (f.tgl && f.tglAkhir) need("bb-tglAkhir", f.tglAkhir >= f.tgl, "Tanggal selesai tidak boleh sebelum tanggal mulai.");
    } else {
        need("bb-mulai", f.mulai, "Jam mulai belum diisi.");
        need("bb-selesai", f.selesai, "Jam selesai belum diisi.");
        if (f.mulai && f.selesai) need("bb-selesai", jam(f.selesai) > jam(f.mulai), "Jam selesai harus setelah jam mulai.");
    }
    if (!isMobil.value) {
        need("bb-prioritas", f.prioritas, "Prioritas belum dipilih.");
        if (f.jenis === "eksternal") {
            need("bb-tamu", f.tamu.trim(), "Nama tamu belum diisi.");
            need("bb-jumlahTamu", Number(f.jumlahTamu) >= 1, "Jumlah tamu belum diisi, minimal 1.");
            need("bb-instansi", f.instansi.trim(), "Asal instansi belum diisi.");
            need("bb-keperluanTamu", f.keperluanTamu.trim(), "Keperluan tamu belum diisi.");
        } else if (isRapat.value) {
            need("bb-agenda", f.agenda.trim(), "Agenda rapat belum diisi.");
            need("bb-peserta", f.peserta.trim(), "Peserta rapat belum diisi.");
        } else {
            need("bb-tujuan", f.tujuan.trim(), "Tujuan atau agenda meeting belum diisi.");
            need("bb-peserta", f.peserta.trim(), "Nama peserta belum diisi.");
        }
        if (isMeeting.value) need("bb-email", /^\S+@\S+\.\S+$/.test(f.email), "Email penanggung jawab belum diisi dengan benar.");
    } else {
        need("bb-kepentingan", f.kepentingan.trim(), "Kepentingan belum diisi.");
        need("bb-destinasi", f.destinasi.trim(), "Tujuan perjalanan belum diisi.");
    }
    if (!out.length && tglDipilih.value) {
        if (perHari.value) {
            for (let d = new Date(tglDipilih.value); ymd(d) <= f.tglAkhir; d.setDate(d.getDate() + 1)) {
                const b = bentrok("mobil", new Date(d), "08:00", "17:00");
                if (b) {
                    out.push({ id: "bb-tgl", msg: `Mobil sudah dibooking oleh ${b.nama} pada ${FULL.format(d)} (${b.mulai} - ${b.selesai}). Pilih tanggal lain.` });
                    break;
                }
            }
        } else if (bentrokLive.value) out.push({ id: "bb-mulai", msg: pesanBentrok(bentrokLive.value) });
    }
    return out;
}

async function ajukan() {
    errors.value = validate();
    if (errors.value.length) {
        await nextTick();
        summary.value?.$el?.focus?.();
        return;
    }
    const tg = new Date(f.tgl + "T00:00:00");
    const detail = [];
    let keperluan;
    if (isMobil.value) {
        keperluan = f.kepentingan.trim();
        detail.push(["Tujuan", f.destinasi.trim()], ["Durasi", perHari.value ? "Per hari" : "Per jam"]);
    } else if (f.jenis === "eksternal") {
        keperluan = f.keperluanTamu.trim();
        detail.push(["Nama tamu", f.tamu.trim()], ["Jumlah tamu", f.jumlahTamu + " orang"], ["Asal instansi", f.instansi.trim()]);
    } else {
        keperluan = (isRapat.value ? f.agenda : f.tujuan).trim();
        detail.push(["Peserta", f.peserta.trim().split("\n").join(", ")]);
    }
    if (isMeeting.value) detail.unshift(["Penanggung jawab", f.email.trim()], ...(f.undangan.trim() ? [["Undangan", f.undangan.trim()]] : []));
    const b = tambahBooking({ res: resId.value, tgl: tg, akhir: perHari.value ? new Date(f.tglAkhir + "T00:00:00") : null, mulai: perHari.value ? "08:00" : f.mulai, selesai: perHari.value ? "17:00" : f.selesai, keperluan, jenis: isMobil.value ? null : f.jenis, prioritas: isMobil.value ? null : Number(f.prioritas), detail });
    toast.push({ kind: "ok", title: "Booking diajukan", description: `${res.value.name}, ${FULL.format(tg)}. Statusnya Menunggu persetujuan. Data contoh, tidak ada yang dikirim ke server.` });
    navigate("/halaman/book");
    return b;
}
const fokus = (id) => document.getElementById(id)?.focus();
const pilih = (id) => {
    resId.value = id;
};
</script>

<template>
    <div class="flex flex-col" :style="{ gap: 'calc(var(--gap) + 4px)' }">
        <PageHeader :back-href="back" back-label="Kembali ke Booking Saya" title="Tambah booking" description="Pilih fasilitas, isi waktu dan keperluannya, lalu ajukan. Booking baru berstatus Menunggu sampai disetujui. Semua data di halaman ini adalah data contoh." />

        <form novalidate class="bb" @submit.prevent="ajukan">
            <Alert v-if="errors.length" ref="summary" variant="destructive" class="ds-alert" data-status="bad" tabindex="-1">
                <CircleAlert class="h-4 w-4" aria-hidden="true" />
                <AlertTitle>{{ errors.length }} isian perlu diperbaiki</AlertTitle>
                <AlertDescription><ul class="mt-1 list-disc pl-5"><li v-for="e in errors" :key="e.id + e.msg"><button type="button" class="font-semibold underline underline-offset-2" @click="fokus(e.id)">{{ e.msg }}</button></li></ul></AlertDescription>
            </Alert>

            <Card class="ds-card">
                <CardHeader><CardTitle>1. Pilih fasilitas</CardTitle><CardDescription>Fasilitas bisa diganti kapan saja, isian waktu tetap terjaga.</CardDescription></CardHeader>
                <CardContent>
                    <div class="bb-pick" role="group" aria-label="Fasilitas yang dibooking">
                        <button v-for="r in RES" :key="r.id" type="button" class="bb-opt" :aria-pressed="resId === r.id" :style="{ '--rc': 'hsl(var(--chart-' + r.chart + '))' }" @click="pilih(r.id)">
                            <component :is="ICON[r.id]" class="bb-opt-ic" aria-hidden="true" />
                            <span class="bb-opt-n">{{ r.name }}</span>
                            <span class="bb-opt-d">{{ r.desc }}</span>
                        </button>
                    </div>
                    <p v-if="!resId" class="bb-hint">Pilih salah satu fasilitas untuk menampilkan isian dan jadwalnya.</p>
                </CardContent>
            </Card>

            <div v-if="res" class="bb-cols">
                <div class="bb-form">
                    <Card class="ds-card">
                        <CardHeader><CardTitle>2. Pemohon dan waktu</CardTitle><CardDescription>Kolom bertanda bintang wajib diisi.</CardDescription></CardHeader>
                        <CardContent class="tk-form">
                            <div class="fb-grid">
                                <div class="tk-fld"><Label for="bb-nama">Nama <span class="tk-req" aria-hidden="true">*</span><span class="sr-only">(wajib diisi)</span></Label><Input id="bb-nama" v-model="f.nama" :aria-invalid="bad('bb-nama') ? 'true' : undefined" /><p v-if="bad('bb-nama')" class="tk-err">{{ bad("bb-nama").msg }}</p></div>
                                <div class="tk-fld"><Label for="bb-divisi">Divisi</Label><Input id="bb-divisi" v-model="f.divisi" /></div>
                            </div>

                            <div v-if="isMobil" class="tk-fld">
                                <span id="bb-dur-l" class="bb-lbl">Durasi peminjaman</span>
                                <div class="prf-seg bb-seg" role="group" aria-labelledby="bb-dur-l">
                                    <button type="button" :aria-pressed="f.durasi === 'per_jam'" @click="f.durasi = 'per_jam'">Per jam (dalam satu hari)</button>
                                    <button type="button" :aria-pressed="f.durasi === 'per_hari'" @click="f.durasi = 'per_hari'">Per hari (beberapa hari)</button>
                                </div>
                            </div>

                            <div class="fb-grid">
                                <div class="tk-fld">
                                    <Label for="bb-tgl">{{ perHari ? "Tanggal mulai" : isRapat ? "Tanggal kedatangan" : "Tanggal" }} <span class="tk-req" aria-hidden="true">*</span><span class="sr-only">(wajib diisi)</span></Label>
                                    <AppDateInput id="bb-tgl" v-model="f.tgl" :aria-invalid="bad('bb-tgl') ? 'true' : undefined" /><p v-if="bad('bb-tgl')" class="tk-err">{{ bad("bb-tgl").msg }}</p>
                                </div>
                                <template v-if="perHari">
                                    <div class="tk-fld">
                                        <Label for="bb-tglAkhir">Tanggal selesai <span class="tk-req" aria-hidden="true">*</span><span class="sr-only">(wajib diisi)</span></Label>
                                        <AppDateInput id="bb-tglAkhir" v-model="f.tglAkhir" :aria-invalid="bad('bb-tglAkhir') ? 'true' : undefined" /><p v-if="bad('bb-tglAkhir')" class="tk-err">{{ bad("bb-tglAkhir").msg }}</p>
                                    </div>
                                </template>
                                <template v-else>
                                    <div class="tk-fld">
                                        <Label for="bb-mulai">Jam mulai <span class="tk-req" aria-hidden="true">*</span><span class="sr-only">(wajib diisi)</span></Label>
                                        <Input id="bb-mulai" v-model="f.mulai" type="time" :aria-invalid="bad('bb-mulai') ? 'true' : undefined" /><p v-if="bad('bb-mulai')" class="tk-err">{{ bad("bb-mulai").msg }}</p>
                                    </div>
                                    <div class="tk-fld">
                                        <Label for="bb-selesai">Jam selesai <span class="tk-req" aria-hidden="true">*</span><span class="sr-only">(wajib diisi)</span></Label>
                                        <Input id="bb-selesai" v-model="f.selesai" type="time" :aria-invalid="bad('bb-selesai') ? 'true' : undefined" /><p v-if="bad('bb-selesai')" class="tk-err">{{ bad("bb-selesai").msg }}</p>
                                    </div>
                                </template>
                            </div>
                            <p v-if="perHari" class="bb-hint">Peminjaman per hari mencakup jam kerja 08:00 sampai 17:00 di setiap tanggalnya.</p>
                            <p v-if="bentrokLive" class="bb-warn" role="status"><Clock aria-hidden="true" />{{ pesanBentrok(bentrokLive) }}</p>
                        </CardContent>
                    </Card>

                    <Card class="ds-card">
                        <CardHeader><CardTitle>3. {{ isMobil ? "Detail peminjaman" : isRapat ? "Detail pertemuan" : "Detail meeting" }}</CardTitle></CardHeader>
                        <CardContent class="tk-form">
                            <template v-if="!isMobil">
                                <div class="tk-fld">
                                    <Label for="bb-prioritas">Prioritas <span class="tk-req" aria-hidden="true">*</span><span class="sr-only">(wajib diisi)</span></Label>
                                    <AppSelect id="bb-prioritas" v-model="f.prioritas" :options="Object.entries(PRIORITAS).map(([value, label]) => ({ value, label }))" empty-label="Pilih prioritas" :invalid="!!bad('bb-prioritas')" />
                                    <p v-if="bad('bb-prioritas')" class="tk-err">{{ bad("bb-prioritas").msg }}</p>
                                </div>
                                <div class="tk-fld">
                                    <span id="bb-jenis-l" class="bb-lbl">Jenis pertemuan</span>
                                    <div class="prf-seg bb-seg" role="group" aria-labelledby="bb-jenis-l">
                                        <button type="button" :aria-pressed="f.jenis === 'internal'" @click="f.jenis = 'internal'">Internal kantor</button>
                                        <button type="button" :aria-pressed="f.jenis === 'eksternal'" @click="f.jenis = 'eksternal'">Eksternal / terima tamu</button>
                                    </div>
                                </div>

                                <div v-if="isMeeting" class="fb-grid">
                                    <div class="tk-fld"><Label for="bb-email">Email penanggung jawab <span class="tk-req" aria-hidden="true">*</span><span class="sr-only">(wajib diisi)</span></Label><Input id="bb-email" v-model="f.email" type="email" :aria-invalid="bad('bb-email') ? 'true' : undefined" /><p v-if="bad('bb-email')" class="tk-err">{{ bad("bb-email").msg }}</p></div>
                                    <div class="tk-fld"><Label for="bb-undangan">Undangan (email tamu)</Label><Input id="bb-undangan" v-model="f.undangan" placeholder="Pisahkan dengan koma" /></div>
                                </div>

                                <template v-if="f.jenis === 'internal'">
                                    <div v-if="isRapat" class="tk-fld"><Label for="bb-agenda">Agenda rapat <span class="tk-req" aria-hidden="true">*</span><span class="sr-only">(wajib diisi)</span></Label><Textarea id="bb-agenda" v-model="f.agenda" rows="3" placeholder="Topik yang akan dibahas" :aria-invalid="bad('bb-agenda') ? 'true' : undefined" /><p v-if="bad('bb-agenda')" class="tk-err">{{ bad("bb-agenda").msg }}</p></div>
                                    <div v-else class="tk-fld"><Label for="bb-tujuan">Tujuan atau agenda meeting <span class="tk-req" aria-hidden="true">*</span><span class="sr-only">(wajib diisi)</span></Label><Input id="bb-tujuan" v-model="f.tujuan" :aria-invalid="bad('bb-tujuan') ? 'true' : undefined" /><p v-if="bad('bb-tujuan')" class="tk-err">{{ bad("bb-tujuan").msg }}</p></div>
                                    <div class="tk-fld"><Label for="bb-peserta">{{ isRapat ? "Peserta rapat" : "Nama peserta" }} <span class="tk-req" aria-hidden="true">*</span><span class="sr-only">(wajib diisi)</span></Label><Textarea id="bb-peserta" v-model="f.peserta" rows="3" placeholder="Satu nama per baris" :aria-invalid="bad('bb-peserta') ? 'true' : undefined" /><p v-if="bad('bb-peserta')" class="tk-err">{{ bad("bb-peserta").msg }}</p></div>
                                </template>
                                <template v-else>
                                    <div class="fb-grid">
                                        <div class="tk-fld"><Label for="bb-tamu">Nama tamu <span class="tk-req" aria-hidden="true">*</span><span class="sr-only">(wajib diisi)</span></Label><Input id="bb-tamu" v-model="f.tamu" :aria-invalid="bad('bb-tamu') ? 'true' : undefined" /><p v-if="bad('bb-tamu')" class="tk-err">{{ bad("bb-tamu").msg }}</p></div>
                                        <div class="tk-fld"><Label for="bb-jumlahTamu">Jumlah tamu <span class="tk-req" aria-hidden="true">*</span><span class="sr-only">(wajib diisi)</span></Label><Input id="bb-jumlahTamu" v-model="f.jumlahTamu" type="number" min="1" :aria-invalid="bad('bb-jumlahTamu') ? 'true' : undefined" /><p v-if="bad('bb-jumlahTamu')" class="tk-err">{{ bad("bb-jumlahTamu").msg }}</p></div>
                                    </div>
                                    <div class="tk-fld"><Label for="bb-instansi">Asal instansi <span class="tk-req" aria-hidden="true">*</span><span class="sr-only">(wajib diisi)</span></Label><Input id="bb-instansi" v-model="f.instansi" :aria-invalid="bad('bb-instansi') ? 'true' : undefined" /><p v-if="bad('bb-instansi')" class="tk-err">{{ bad("bb-instansi").msg }}</p></div>
                                    <div class="tk-fld"><Label for="bb-keperluanTamu">Keperluan tamu <span class="tk-req" aria-hidden="true">*</span><span class="sr-only">(wajib diisi)</span></Label><Textarea id="bb-keperluanTamu" v-model="f.keperluanTamu" rows="3" :aria-invalid="bad('bb-keperluanTamu') ? 'true' : undefined" /><p v-if="bad('bb-keperluanTamu')" class="tk-err">{{ bad("bb-keperluanTamu").msg }}</p></div>
                                </template>
                            </template>
                            <template v-else>
                                <div class="tk-fld"><Label for="bb-kepentingan">Kepentingan <span class="tk-req" aria-hidden="true">*</span><span class="sr-only">(wajib diisi)</span></Label><Textarea id="bb-kepentingan" v-model="f.kepentingan" rows="3" placeholder="Untuk apa mobil dipakai" :aria-invalid="bad('bb-kepentingan') ? 'true' : undefined" /><p v-if="bad('bb-kepentingan')" class="tk-err">{{ bad("bb-kepentingan").msg }}</p></div>
                                <div class="tk-fld"><Label for="bb-destinasi">Mau ke mana (tujuan) <span class="tk-req" aria-hidden="true">*</span><span class="sr-only">(wajib diisi)</span></Label><Input id="bb-destinasi" v-model="f.destinasi" :aria-invalid="bad('bb-destinasi') ? 'true' : undefined" /><p v-if="bad('bb-destinasi')" class="tk-err">{{ bad("bb-destinasi").msg }}</p></div>
                            </template>
                        </CardContent>
                    </Card>

                    <Card class="ds-card">
                        <CardFooter class="flex flex-wrap justify-end gap-3 pt-6">
                            <Button type="button" variant="ghost" as="a" :href="back">Batal</Button>
                            <Button type="submit" variant="default">Ajukan booking</Button>
                        </CardFooter>
                    </Card>
                </div>

                <aside class="bb-side" aria-labelledby="bb-side-h">
                    <Card class="ds-card">
                        <CardHeader>
                            <CardTitle id="bb-side-h">Jadwal {{ res.name }}</CardTitle>
                            <CardDescription>{{ tglDipilih ? FULL.format(tglDipilih) : "Pilih tanggal untuk melihat jadwalnya." }}</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <ul v-if="jadwal.length" class="bb-jad">
                                <li v-for="b in jadwal" :key="b.id" class="bb-jad-i" :data-bentrok="bentrokLive && bentrokLive.id === b.id">
                                    <p class="bb-jad-t"><time>{{ b.mulai }}</time> - <time>{{ b.selesai }}</time><Badge v-if="b.status === 'wait'" variant="outline" class="ds-status" data-status="wait">Menunggu</Badge></p>
                                    <p class="bb-jad-n">{{ b.nama }}<span v-if="b.mine" class="bk-me">Anda</span><span class="bb-jad-d"> / {{ b.dept }}</span></p>
                                    <p class="bb-jad-k">{{ b.keperluan }}</p>
                                </li>
                            </ul>
                            <p v-else class="bb-free">Belum ada booking pada tanggal ini. Semua jam masih tersedia.</p>
                        </CardContent>
                    </Card>
                </aside>
            </div>
        </form>
    </div>
</template>
