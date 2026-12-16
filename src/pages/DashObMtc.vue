<script setup>
import { computed, ref } from "vue";
import { Badge } from "@/components/ui/badge";

/*
 * Ringkasan OB dan MTC di Dashboard Utama (blok "OB/MTC Manager Summary" di Pages/Dashboard.vue aplikasi asli, datanya dari
 * DashboardController::getObManagerSummary). Aslinya satu pengguna hanya melihat satu lokasi sesuai perannya, jadi pilihan lokasi
 * di sini khusus lab. Target periode = target harian x jumlah hari periode. Semua nama dan angka adalah data contoh.
 */
const props = defineProps({ pLabel: { type: String, required: true }, periode: { type: String, required: true } });

const LOK = [{ value: "sby", label: "OB Surabaya" }, { value: "psn", label: "OB Pasuruan" }, { value: "mtc", label: "MTC" }];
// rasio = bagian target yang sudah dikirim; 0 dengan target 0 berarti target belum diatur
const STAFF = {
    sby: [{ n: "OB Contoh A", mail: "ob-sby-1@contoh.id", daily: 3, r: 1.02 }, { n: "OB Contoh B", mail: "ob-sby-2@contoh.id", daily: 3, r: 0.64 }, { n: "OB Contoh C", mail: "ob-sby-3@contoh.id", daily: 4, r: 0 }, { n: "OB Contoh D", mail: "ob-sby-4@contoh.id", daily: 0, r: 0 }],
    psn: [{ n: "OB Contoh E", mail: "ob-psn-1@contoh.id", daily: 3, r: 1 }, { n: "OB Contoh F", mail: "ob-psn-2@contoh.id", daily: 3, r: 0.88 }],
    mtc: [{ n: "MTC Contoh A", mail: "mtc-1@contoh.id", daily: 2, r: 1.1 }, { n: "MTC Contoh B", mail: "mtc-2@contoh.id", daily: 2, r: 0.41 }, { n: "MTC Contoh C", mail: "mtc-3@contoh.id", daily: 3, r: 0.97 }],
};

const lok = ref("sby");
const days = computed(() => Number(props.periode) * 30);
const users = computed(() => STAFF[lok.value].map((s, i) => {
    const target = s.daily * days.value;
    // pengguna tanpa target tetap boleh mengirim laporan, jadi jumlah kirimnya tidak nol
    const sub = target > 0 ? Math.round(target * s.r) : 12 + i;
    const done = target > 0 && sub >= target;
    const st = target <= 0 ? "info" : done ? "ok" : sub > 0 ? "wait" : "bad";
    const word = { info: "Belum diatur", ok: "Tercapai", wait: "Kurang " + (target - sub), bad: "Belum Mulai" }[st];
    return { ...s, target, sub, st, word, pct: target > 0 ? Math.min(100, Math.round((sub / target) * 100)) : 0, ini: (s.n[0] + s.n.split(" ").pop()[0]).toUpperCase() };
}));
const totT = computed(() => users.value.reduce((a, u) => a + u.target, 0));
const totS = computed(() => users.value.reduce((a, u) => a + u.sub, 0));
const all = computed(() => users.value.every((u) => u.st === "ok" || u.target <= 0));
const nm = (n) => n.toLocaleString("id-ID");
</script>

<template>
    <section class="ds-card obm" aria-labelledby="obm-h">
        <div class="obm-top">
            <div>
                <h2 id="obm-h" class="da-h2">Status Target {{ LOK.find((o) => o.value === lok).label }}</h2>
                <p class="tk-sub">{{ pLabel }}. Total: <b>{{ nm(totS) }}</b> / {{ nm(totT) }} laporan</p>
            </div>
            <Badge variant="outline" class="ds-status" :data-status="all ? 'ok' : 'wait'">{{ all ? "Semua Tercapai" : "Belum Semua Tercapai" }}</Badge>
        </div>
        <div class="obm-sw">
            <div class="prf-seg" role="group" aria-label="Lokasi yang ditampilkan">
                <button v-for="o in LOK" :key="o.value" type="button" :aria-pressed="lok === o.value" @click="lok = o.value">{{ o.label }}</button>
            </div>
            <p class="tk-sub">Pilihan lokasi hanya ada di lab. Di aplikasi asli lokasi ditentukan oleh peran pengguna.</p>
        </div>
        <ul class="obm-g">
            <li v-for="u in users" :key="u.mail" class="obm-c" :data-st="u.st">
                <div class="obm-who">
                    <span class="obm-av" aria-hidden="true">{{ u.ini }}</span>
                    <div class="min-w-0"><p class="obm-n">{{ u.n }}</p><p class="tk-sub obm-mail">{{ u.mail }}</p></div>
                </div>
                <div class="obm-row">
                    <p class="obm-num"><b>{{ nm(u.sub) }}</b> / {{ u.target > 0 ? nm(u.target) : "-" }}</p>
                    <Badge variant="outline" class="ds-status" :data-status="u.st">{{ u.word }}</Badge>
                </div>
                <div class="obm-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" :aria-valuenow="u.pct" :aria-label="'Capaian ' + u.n"><i :style="{ width: u.pct + '%' }"></i></div>
            </li>
        </ul>
    </section>
</template>
