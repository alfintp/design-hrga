<script setup>
import { computed, ref } from "vue";
import { ArrowLeft, ArrowRight, Globe, KeyRound, Monitor, Wifi } from "lucide-vue-next";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import TiketNav from "@/components/app/TiketNav.vue";
import TiketStatus from "@/components/app/TiketStatus.vue";
import UrgencyBars from "@/components/app/UrgencyBars.vue";
import { useToast } from "@/components/app/useToast.js";
import { hrefFor, routerState } from "@/shims/router-state.js";
import { belumSelesai, cariTiket, catOf, dateTime, komentar, konfirmasiSelesai } from "./tiket.js";

/*
 * Detail laporan IT, sisi pelapor (Pages/Ticketing/Show.vue): ringkasan tiket, kotak konfirmasi "Sudah selesai" atau
 * "Belum selesai" saat IT sudah menyelesaikan, rincian, masalah, lalu utas Progres dan Komentar. Data contoh.
 */
const toast = useToast();
const ICON = { web_sistem: Globe, hardware: Monitor, jaringan: Wifi, akses_akun: KeyRound };
const t = computed(() => cariTiket(routerState.path.split("/")[3]));

const rows = computed(() => {
    const x = t.value;
    const r = [["Pelapor", x.nama], ["Divisi", x.divisi || "-"], ["Kategori", catOf(x.category).label]];
    if (x.app_name) r.push(["Aplikasi", x.app_name]);
    if (x.module_feature) r.push(["Modul/Fitur", x.module_feature]);
    if (x.page_url) r.push(["Link", x.page_url]);
    if (x.item_type) r.push(["Jenis barang", x.item_type]);
    if (x.location) r.push(["Lokasi", x.location]);
    if (x.account_system) r.push(["Akun", x.account_system]);
    r.push(["Dibuat", dateTime(x.created)], ["Diproses oleh", x.assignee || "Belum diambil"]);
    if (x.status === "konfirmasi" && x.confirmDue) r.push(["Batas konfirmasi", dateTime(x.confirmDue)]);
    return r;
});
const sisa = computed(() => {
    const ms = t.value.confirmDue ? t.value.confirmDue.getTime() - Date.now() : 0;
    if (ms <= 0) return "batas waktu sudah lewat";
    const h = Math.floor(ms / 3600000);
    const d = Math.floor(h / 24);
    return d > 0 ? `sisa ${d} hari ${h % 24} jam` : `sisa ${Math.max(1, h)} jam`;
});

/* ===== konfirmasi ===== */
const rejecting = ref(false);
const reason = ref("");
const reasonErr = ref("");
function sudah() {
    konfirmasiSelesai(t.value);
    toast.push({ kind: "ok", title: t.value.id + " ditutup sebagai selesai", description: "Terima kasih sudah mengonfirmasi." });
}
function kirimBelum() {
    if (!reason.value.trim()) return void (reasonErr.value = "Tuliskan apa yang masih belum beres.");
    belumSelesai(t.value, reason.value.trim());
    rejecting.value = false;
    reason.value = "";
    reasonErr.value = "";
    toast.push({ kind: "info", title: t.value.id + " dikembalikan ke IT", description: "Status kembali Diproses dan dikerjakan ulang." });
}

/* ===== komentar ===== */
const body = ref("");
function kirimKomentar() {
    if (!body.value.trim()) return;
    komentar(t.value, body.value);
    body.value = "";
}
const closed = computed(() => t.value.status === "selesai");
</script>

<template>
    <div class="flex flex-col" :style="{ gap: 'calc(var(--gap) + 4px)' }">
        <div class="flex flex-col gap-1">
            <a class="ds-ph-back" :href="hrefFor('/halaman/tiket-saya')"><ArrowLeft aria-hidden="true" />Kembali ke Riwayat Laporan</a>
            <p class="ds-ph-crumb">Hubungi IT / Tiket {{ t ? t.id : "" }}</p>
        </div>
        <TiketNav />

        <div v-if="!t" class="ds-card px-5 py-10 text-center">
            <h1 id="judul-halaman" tabindex="-1" class="mb-1.5 text-base">Tiket tidak ditemukan</h1>
            <p class="text-muted-foreground">Nomor tiket pada alamat tidak ada di data contoh. Kembali ke Riwayat Laporan untuk memilih tiket.</p>
        </div>

        <template v-else>
            <section class="ds-card tk-card" aria-labelledby="judul-halaman">
                <div class="tk-hd">
                    <span class="tk-bub" :style="{ '--rc': 'hsl(var(--chart-' + catOf(t.category).chart + '))' }"><component :is="ICON[t.category]" aria-hidden="true" /></span>
                    <span class="tk-num">{{ t.id }}</span>
                    <TiketStatus :status="t.status" />
                    <UrgencyBars :urgency="t.urgency" />
                </div>
                <h1 id="judul-halaman" tabindex="-1" class="tk-title">{{ t.title }}</h1>

                <div v-if="t.status === 'pending' && t.pendingReason" class="tk-note" data-tone="wait"><b>Pending:</b> {{ t.pendingReason }}</div>

                <!-- IT sudah menyelesaikan: minta konfirmasi pelapor -->
                <div v-if="t.status === 'konfirmasi'" class="tk-note tk-confirm" data-tone="info" role="region" aria-label="Konfirmasi penyelesaian">
                    <div>
                        <p class="tk-note-t">IT sudah menyelesaikan laporan ini. Apakah masalahnya sudah beres?</p>
                        <p class="tk-sub">Mohon konfirmasi sebelum <b>{{ dateTime(t.confirmDue) }}</b> ({{ sisa }}). Jika tidak ada jawaban, laporan ditutup otomatis sebagai selesai.</p>
                    </div>
                    <div v-if="!rejecting" class="flex flex-wrap gap-2">
                        <Button type="button" variant="default" @click="sudah">Sudah selesai</Button>
                        <Button type="button" variant="outline" @click="rejecting = true">Belum selesai</Button>
                    </div>
                    <form v-else class="flex flex-col gap-2" novalidate @submit.prevent="kirimBelum">
                        <Label for="tk-reject">Apa yang masih belum beres? <span class="tk-req" aria-hidden="true">*</span><span class="sr-only">(wajib diisi)</span></Label>
                        <Textarea id="tk-reject" v-model="reason" rows="3" maxlength="1000" placeholder="Contoh: Printer masih macet setiap kali mencetak lebih dari satu lembar." :aria-invalid="reasonErr ? 'true' : undefined" :aria-describedby="reasonErr ? 'tk-reject-err' : undefined" />
                        <p v-if="reasonErr" id="tk-reject-err" class="tk-err">{{ reasonErr }}</p>
                        <div class="flex flex-wrap gap-2">
                            <Button type="submit" variant="default">Kirim ke IT</Button>
                            <Button type="button" variant="ghost" @click="rejecting = false; reason = ''; reasonErr = ''">Batal</Button>
                        </div>
                    </form>
                </div>

                <dl class="tk-dl">
                    <div v-for="[l, v] in rows" :key="l"><dt>{{ l }}</dt><dd>{{ v }}</dd></div>
                </dl>

                <div class="tk-prob">
                    <p class="tk-cap">Masalah</p>
                    <p class="tk-pre">{{ t.description }}</p>
                    <p v-if="t.images && t.images.length" class="tk-sub">Lampiran: {{ t.images.map((i) => i.name).join(", ") }}</p>
                </div>
            </section>

            <section class="ds-card tk-card" aria-labelledby="tk-prog">
                <h2 id="tk-prog" class="tk-h2">Progres dan komentar</h2>
                <ul class="tk-th">
                    <li v-for="(c, i) in t.thread" :key="i">
                        <div v-if="c.type !== 'comment'" class="tk-ev">
                            <div class="tk-ev-h">
                                <b>{{ c.user }}</b>
                                <template v-if="c.meta && c.meta.to">
                                    <TiketStatus v-if="c.meta.from" :status="c.meta.from" />
                                    <ArrowRight v-if="c.meta.from" class="tk-ev-ar" aria-label="menjadi" />
                                    <TiketStatus :status="c.meta.to" />
                                </template>
                                <time class="tk-ev-t">{{ dateTime(c.at) }}</time>
                            </div>
                            <p class="tk-pre">{{ c.body }}</p>
                        </div>
                        <div v-else class="tk-cm" :data-by="c.reporter ? 'pelapor' : 'it'">
                            <div class="tk-ev-h">
                                <b>{{ c.user }}</b><span class="tk-sub">{{ c.reporter ? "Pelapor" : "IT" }}</span>
                                <time class="tk-ev-t">{{ dateTime(c.at) }}</time>
                            </div>
                            <p class="tk-pre">{{ c.body }}</p>
                        </div>
                    </li>
                </ul>

                <form v-if="!closed" class="tk-cmf" novalidate @submit.prevent="kirimKomentar">
                    <Label for="tk-body">Tulis komentar</Label>
                    <Textarea id="tk-body" v-model="body" rows="2" maxlength="2000" placeholder="Contoh: Printer masih belum bisa dipakai, mohon dicek lagi." />
                    <div class="flex justify-end"><Button type="submit" variant="default" :disabled="!body.trim()">Kirim</Button></div>
                </form>
                <p v-else class="tk-closed">Tiket sudah ditutup, komentar baru tidak dapat ditambahkan.</p>
            </section>
        </template>
    </div>
</template>
