<script setup>
import { computed, reactive, ref } from "vue";
import { Check } from "lucide-vue-next";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import AppTabs from "@/components/app/AppTabs.vue";
import PageHeader from "@/components/app/PageHeader.vue";
import { useToast } from "@/components/app/useToast.js";
import { routerState } from "@/shims/router-state.js";
import { dayOf } from "./twr.js";

/*
 * Technical Work Request Tasks Saya (Pages/FacilityDamageReport/MyTasks.vue di aplikasi asli). Bukan tabel: tiga tab (Belum Dikerjakan,
 * Sedang Diproses, Selesai) berisi kartu tugas. Tugas dimulai dengan rencana atau alasan, lalu tiap plan diselesaikan berurutan
 * lewat laporan penyelesaian (plan "Close by user" menunggu konfirmasi pelapor). Formulir tampil langsung di kartu, bukan dialog.
 * Data contoh di memori halaman.
 */
const toast = useToast();
const say = (title, description = "") => toast.push({ kind: "ok", title, description: description + " Data contoh, tidak tersimpan ke server." });
const dest = computed(() => (routerState.path.split("/")[2] === "ptugas" ? "PROTECH" : "GA"));

const plan = (jenis, deadline, catatan, o = {}) => ({ jenis, deadline, catatan, status: "todo", closeByUser: false, doneNote: "", doneAt: null, ...o });
const mkTask = (i, d, nama, pelapor, div, tgl, plant, area, kategori, jenis, ket, tindak, plans, o = {}) => ({ id: "t" + i, dest: d, nama, pelapor, div, tgl, plant, area, kategori, jenis, ket, tindak, plans, started: !!o.started, startNote: o.startNote || "", startedAt: o.startedAt || "" });
const tasks = reactive([
    mkTask(1, "GA", "AC Ruang Meeting", "Pemohon contoh A", "Marketing", new Date(2026, 11, 14), "Surabaya SIER", "Meeting", "Fasilitas", "Tidak Berfungsi", "AC tidak mengeluarkan udara dingin sejak pagi.", "Dikerjakan tim sendiri", [plan("Pengecekan", "2026-12-17", "Cek freon dan kompresor"), plan("Perbaikan", "2026-12-19", "Isi freon dan ganti kapasitor")]),
    mkTask(2, "GA", "Keran wastafel dapur", "Pemohon contoh B", "HRGA", new Date(2026, 11, 13), "Surabaya SIER", "Dapur (Lt.2)", "Building", "Kerusakan Sedang", "Keran bocor terus dan lantai licin.", "Dikerjakan tim sendiri", [plan("Penggantian komponen", "2026-12-18", "Ganti keran", { closeByUser: true })]),
    mkTask(3, "PROTECH", "Mesin pengemas sekunder", "Pemohon contoh D", "Produksi", new Date(2026, 11, 12), "Surabaya SIER", "Packing Sekunder", "Mesin / Alat", "Tidak Berfungsi", "Sensor mesin tidak terbaca sehingga pengemasan berhenti.", "Dikerjakan tim sendiri", [plan("Pengecekan", "2026-12-16", "Cek sensor dan kabel", { status: "done", doneNote: "Kabel sensor longgar.", doneAt: "15 Des 2026" }), plan("Perbaikan", "2026-12-18", "Pasang ulang kabel dan kalibrasi")], { started: true, startNote: "Mulai dari pengecekan sensor.", startedAt: "14 Des 2026" }),
    mkTask(4, "GA", "Pintu ruang HRGA", "Pemohon contoh A", "HRGA", new Date(2026, 11, 11), "Surabaya SIER", "HRGA", "Building", "Kerusakan Sedang", "Engsel pintu patah, pintu tidak bisa dikunci.", "Dikerjakan tim sendiri", [plan("Penggantian komponen", "2026-12-15", "Ganti engsel dan gerendel", { closeByUser: true })], { started: true, startNote: "Suku cadang diambil dari gudang.", startedAt: "13 Des 2026" }),
    mkTask(5, "GA", "Kursi ruang tamu", "Pemohon contoh C", "Purchase", new Date(2026, 11, 5), "Surabaya SIER", "Tamu", "Fasilitas", "Kerusakan Ringan", "Dua kursi goyang karena baut longgar.", "Dikerjakan tim sendiri", [plan("Perbaikan", "2026-12-08", "Kencangkan baut", { status: "done", doneNote: "Baut sudah dikencangkan.", doneAt: "8 Des 2026" })], { started: true, startNote: "Dikerjakan hari ini.", startedAt: "8 Des 2026" }),
    mkTask(6, "PROTECH", "Genset cadangan", "Pemohon contoh E", "Security", new Date(2026, 11, 3), "Surabaya SIER", "Halaman & Parkir", "Mesin / Alat", "Aus / Usang", "Genset tidak menyala saat uji mingguan, starter sudah aus.", "Dikerjakan tim sendiri", [plan("Penggantian komponen", "2026-12-06", "Ganti starter genset", { closeByUser: true, status: "done", doneNote: "Diganti dengan starter baru.", doneAt: "6 Des 2026", confirmed: true })], { started: true, startNote: "Starter dipesan lebih dulu.", startedAt: "4 Des 2026" }),
]);
const mine = computed(() => tasks.filter((t) => t.dest === dest.value));
const allDone = (t) => t.plans.every((p) => p.status === "done");
const stage = (t) => (allDone(t) ? "done" : t.started ? "progress" : "pending");
const list = (s) => mine.value.filter((t) => stage(t) === s);
const tab = ref("pending");
const tabs = computed(() => [{ value: "pending", label: "Belum Dikerjakan", count: list("pending").length }, { value: "progress", label: "Sedang Diproses", count: list("progress").length }, { value: "done", label: "Selesai", count: list("done").length }]);
const nextIdx = (t) => t.plans.findIndex((p) => p.status !== "done");

/* ===== formulir di kartu ===== */
const open = ref(null); // { id, mode: "start" | "finish" }
const note = ref("");
const err = ref("");
const openForm = (t, mode) => { open.value = { id: t.id, mode }; note.value = ""; err.value = ""; };
const closeForm = () => { open.value = null; };
const isOpen = (t, mode) => open.value && open.value.id === t.id && open.value.mode === mode;
function send(t) {
    const n = note.value.trim();
    if (!n) return void (err.value = open.value.mode === "start" ? "Rencana atau alasan memulai belum diisi." : "Laporan penyelesaian belum diisi.");
    if (open.value.mode === "start") {
        Object.assign(t, { started: true, startNote: n, startedAt: "15 Des 2026" });
        say("Tugas dimulai", t.nama);
        tab.value = "progress";
    } else {
        const p = t.plans[nextIdx(t)];
        Object.assign(p, { status: "done", doneNote: n, doneAt: "15 Des 2026" });
        say("Laporan penyelesaian terkirim", p.jenis + ", " + t.nama);
        if (allDone(t)) tab.value = "done";
    }
    closeForm();
}
const waiting = (p) => p.closeByUser && p.status === "done" && !p.confirmed;
</script>

<template>
    <div class="flex flex-col" :style="{ gap: 'calc(var(--gap) + 4px)' }">
        <PageHeader :crumb="(dest === 'PROTECH' ? 'PROTECH' : 'General Affairs') + ' / Tugas Saya'" title="Technical Work Request Tasks Saya" description="Kelola tugas perbaikan dan penggantian fasilitas yang ditugaskan kepada Anda. Semua data di halaman ini adalah data contoh." />

        <AppTabs v-model="tab" :tabs="tabs" label="Status tugas">
            <template #default="{ value }">
                <p v-if="!list(value).length" class="tk-empty"><span class="tk-empty-t">{{ value === "pending" ? "Tidak ada tugas yang perlu dikerjakan." : value === "progress" ? "Tidak ada tugas yang sedang diproses." : "Belum ada tugas yang diselesaikan." }}</span></p>
                <div v-else class="flex flex-col pt-1" :style="{ gap: 'var(--gap)' }">
                    <article v-for="t in list(value)" :key="t.id" class="ds-card tg-card" :aria-label="t.nama">
                        <header class="tg-head">
                            <h2 class="prf-h">{{ t.nama }}</h2>
                            <Badge variant="outline" class="ds-status" :data-status="value === 'pending' ? 'bad' : value === 'progress' ? 'info' : 'ok'">{{ value === "pending" ? "Belum Dikerjakan" : value === "progress" ? "Sedang Diproses" : "Selesai" }}</Badge>
                        </header>
                        <p class="tg-meta">{{ t.pelapor }} ({{ t.div }}) · {{ dayOf(t.tgl) }} · {{ t.plant }} - {{ t.area }}</p>
                        <p class="tg-chips"><span class="dh-chip">{{ t.kategori }}</span><span class="dh-chip">{{ t.jenis }}</span></p>
                        <p><b>Keterangan Kerusakan:</b> {{ t.ket }}</p>
                        <p><b>Jenis Pengerjaan:</b> {{ t.tindak }}</p>
                        <p v-if="t.started && value === 'progress'" class="tk-sub">Dimulai {{ t.startedAt }}. Keterangan: {{ t.startNote }}</p>

                        <section v-if="t.plans.length" :aria-label="'Rencana pengerjaan ' + t.nama">
                            <h3 class="tg-h">Rencana Pengerjaan (Plan)</h3>
                            <ol class="tg-plans">
                                <li v-for="(p, i) in t.plans" :key="i" :data-done="p.status === 'done'">
                                    <span class="prf-st-n" aria-hidden="true"><Check v-if="p.status === 'done'" /><template v-else>{{ i + 1 }}</template></span>
                                    <div class="tg-pb">
                                        <p class="prf-st-t">{{ p.jenis }}<Badge v-if="p.status === 'done'" variant="outline" class="ds-status" data-status="ok">SELESAI</Badge><Badge v-if="p.closeByUser" variant="outline" class="ds-status" data-status="info">Close by user</Badge></p>
                                        <p class="tk-sub">Deadline {{ dayOf(new Date(p.deadline)) }}<template v-if="p.catatan"> · {{ p.catatan }}</template></p>
                                        <p v-if="p.status === 'done'" class="tk-sub">Catatan: {{ p.doneNote }} ({{ p.doneAt }})</p>
                                        <p v-if="waiting(p)" class="tk-sub" role="status">Menunggu konfirmasi dari Pelapor...</p>
                                        <p v-else-if="p.closeByUser && p.confirmed" class="tk-sub">Dikonfirmasi pelapor.</p>
                                        <template v-if="value === 'progress' && p.status !== 'done'">
                                            <Button v-if="i === nextIdx(t) && !isOpen(t, 'finish')" type="button" size="sm" variant="default" @click="openForm(t, 'finish')">{{ p.closeByUser ? "Tandai Selesai" : "Eksekusi Selesai" }}</Button>
                                            <span v-else-if="i !== nextIdx(t)" class="tk-sub">Menunggu plan sebelumnya</span>
                                        </template>
                                    </div>
                                </li>
                            </ol>
                        </section>
                        <p v-if="value === 'done'" class="tk-sub" role="status">{{ t.plans.some(waiting) ? "Anda telah menyelesaikan tugas ini. Menunggu konfirmasi dari Pelapor..." : "Tugas selesai dan sudah dikonfirmasi." }}</p>

                        <div v-if="value === 'pending' && !isOpen(t, 'start')" class="dh-btns"><Button type="button" variant="default" @click="openForm(t, 'start')">Mulai Mengerjakan Tugas</Button></div>
                        <form v-if="isOpen(t, 'start') || isOpen(t, 'finish')" class="tg-form" novalidate @submit.prevent="send(t)">
                            <h3 class="tg-h">{{ open.mode === "start" ? "Mulai Mengerjakan Tugas" : "Laporan Penyelesaian Tugas" }}</h3>
                            <div class="tk-fld">
                                <Label :for="'tg-n-' + t.id">{{ open.mode === "start" ? "Rencana atau alasan memulai" : "Pekerjaan yang telah dilakukan" }}</Label>
                                <Textarea :id="'tg-n-' + t.id" v-model="note" rows="3" :placeholder="open.mode === 'start' ? 'Jelaskan rencana pengerjaan atau alasan memulai tugas...' : 'Jelaskan pekerjaan yang telah dilakukan...'" :aria-invalid="!!err" @input="err = ''" />
                                <p v-if="err" class="tk-err" role="alert">{{ err }}</p>
                            </div>
                            <div class="dh-btns"><Button type="button" variant="outline" @click="closeForm">Batal</Button><Button type="submit" variant="default">{{ open.mode === "start" ? "Mulai Tugas" : "Kirim Laporan Selesai" }}</Button></div>
                        </form>
                    </article>
                </div>
            </template>
        </AppTabs>
    </div>
</template>
