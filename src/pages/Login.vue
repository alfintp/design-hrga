<script setup>
import { computed, nextTick, ref } from "vue";
import { CircleCheck, Eye, EyeOff } from "lucide-vue-next";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Checkbox from "@/components/ui/checkbox.vue";
import BrandLogo from "@/components/app/BrandLogo.vue";
import logoWatermark from "@/assets/logo-lsi-watermark.png";
import Logo4Pro from "@/components/app/Logo4Pro.vue";
import ThemeSwitch from "@/components/app/ThemeSwitch.vue";
import { navigate } from "@/shims/router-state.js";

/*
 * Halaman masuk dua bagian: kiri panel merek 4PRO, kanan form (logo Ladang Sehat Indonesia di atas form). Panel kiri kembali ke susunan awal:
 * logo 4PRO di atas, empat nilai berawalan P bertumpuk di tengah dengan garis pemisah, dan watermark
 * lambang "lsi" yang samar di kanan atas. Tulisan lain di panel kiri dihapus. Huruf P memakai merah logo 4PRO (--l4-red).
 * Di layar sempit panel menjadi pita ringkas di atas form.
 * Pojok kanan atas ada pilihan tema (satu ikon, Light, Dark, Warm). Tidak ada server: akun apa pun yang diisi diterima, selama
 * kedua kolom tidak kosong. Kata sandi bisa ditampilkan, galat per kolom dibacakan, fokus pindah ke kolom yang perlu diperbaiki.
 * Sapaan di bawah judul mengikuti jam, nama perusahaan ada di dasar form. embedded: dipakai di pratinjau lab (tidak berpindah
 * halaman saat berhasil, memakai tingkat judul h2).
 */
const props = defineProps({ embedded: { type: Boolean, default: false } });

const email = ref("");
const password = ref("");
const remember = ref(false);
const show = ref(false);
const loading = ref(false);
const done = ref(false);
const emailErr = ref("");
const passErr = ref("");
const emailEl = ref(null);
const passEl = ref(null);
const heading = computed(() => (props.embedded ? "h2" : "h1"));
const root = computed(() => (props.embedded ? "div" : "main"));
// Sapaan mengikuti jam perangkat: pagi 04 sampai 10, siang 11 sampai 14, sore 15 sampai 17, selebihnya malam.
const salam = computed(() => {
    const j = new Date().getHours();
    return j >= 4 && j < 11 ? "pagi" : j >= 11 && j < 15 ? "siang" : j >= 15 && j < 18 ? "sore" : "malam";
});

async function submit() {
    done.value = false;
    emailErr.value = email.value.trim() ? "" : "Email atau nama pengguna belum diisi.";
    passErr.value = password.value ? "" : "Kata sandi belum diisi.";
    if (emailErr.value || passErr.value) {
        await nextTick();
        (emailErr.value ? emailEl : passEl).value?.$el?.focus?.();
        return;
    }
    loading.value = true;
    setTimeout(async () => {
        loading.value = false;
        if (props.embedded) done.value = true;
        else navigate("/halaman/dash");
    }, 600);
}
</script>

<template>
    <component :is="root" class="ds-login" :class="{ 'ds-login--embedded': embedded }">
        <aside class="ds-login-brand" aria-label="Merek 4PRO">
            <Logo4Pro class="ds-lb-logo" />
            <div class="ds-lb-body">
                <ul class="ds-lb-vals" aria-label="Nilai 4PRO">
                    <li><b>P</b>rofesional</li>
                    <li><b>P</b>roactive</li>
                    <li><b>P</b>roductive</li>
                    <li><b>P</b>rogressive</li>
                </ul>
                <p class="ds-lb-short">Profesional, Proactive, Productive, Progressive</p>
            </div>
        </aside>

        <img class="ds-lb-wm" :src="logoWatermark" alt="" aria-hidden="true" decoding="async" />

        <div class="ds-login-main">
            <div class="ds-login-ts"><ThemeSwitch /></div>
            <div class="ds-login-stack">
            <BrandLogo class="ds-login-logo" />
            <form class="ds-login-card" novalidate @submit.prevent="submit">
                <div>
                    <component :is="heading" :id="embedded ? undefined : 'judul-halaman'" :tabindex="embedded ? undefined : -1" class="ds-login-h">Masuk ke HRGA</component>
                    <p class="ds-login-s">Selamat {{ salam }}. Gunakan akun kantor Anda.</p>
                </div>

                <Alert v-if="done" class="ds-alert" variant="success" data-status="ok" role="status">
                    <CircleCheck class="w-4 h-4" aria-hidden="true" />
                    <AlertTitle>Berhasil masuk (contoh)</AlertTitle>
                    <AlertDescription>Di aplikasi, halaman berpindah ke Dashboard. Pratinjau ini tidak berpindah halaman.</AlertDescription>
                </Alert>

                <div class="flex flex-col gap-1.5">
                    <Label for="lg-email">Email atau nama pengguna</Label>
                    <Input id="lg-email" ref="emailEl" v-model="email" autocomplete="username" required :aria-invalid="emailErr ? 'true' : undefined" :aria-describedby="emailErr ? 'lg-email-err' : undefined" />
                    <p v-if="emailErr" id="lg-email-err" class="ds-login-err">{{ emailErr }}</p>
                </div>

                <div class="flex flex-col gap-1.5">
                    <Label for="lg-pass">Kata sandi</Label>
                    <div class="ds-login-pw">
                        <Input id="lg-pass" ref="passEl" v-model="password" :type="show ? 'text' : 'password'" autocomplete="current-password" required :aria-invalid="passErr ? 'true' : undefined" :aria-describedby="passErr ? 'lg-pass-err' : undefined" />
                        <button type="button" class="ds-login-eye" :aria-pressed="show" aria-label="Tampilkan kata sandi" @click="show = !show">
                            <EyeOff v-if="show" aria-hidden="true" /><Eye v-else aria-hidden="true" />
                        </button>
                    </div>
                    <p v-if="passErr" id="lg-pass-err" class="ds-login-err">{{ passErr }}</p>
                </div>

                <div class="ds-login-row">
                    <label class="flex items-center gap-3 text-sm cursor-pointer min-h-11">
                        <Checkbox id="lg-ingat" :checked="remember" @update:checked="remember = $event" />
                        <span>Ingat saya di perangkat ini</span>
                    </label>
                </div>

                <Button type="submit" variant="default" class="w-full" :disabled="loading">{{ loading ? "Memproses..." : "Masuk" }}</Button>
            </form>
            <p class="ds-login-co">PT Ladang Sehat Indonesia</p>
            </div>
        </div>
    </component>
</template>
