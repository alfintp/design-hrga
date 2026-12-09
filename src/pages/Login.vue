<script setup>
import { computed, nextTick, ref } from "vue";
import { CircleAlert, CircleCheck, Eye, EyeOff, Info } from "lucide-vue-next";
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
 * Halaman masuk dua bagian: kiri panel merek 4PRO, kanan form (logo Ladang Sehat Indonesia di atas form). Di layar sempit panel merek
 * menjadi pita ringkas di atas form. Watermark berupa gambar "lsi" dan lambang berwarna (tanpa tulisan Ladang Sehat Indonesia), melayang di kanan atas panel kiri dan satu lingkaran
 * dekoratif. Pojok kanan atas ada pilihan tema untuk pengguna (satu ikon, klik untuk memilih Light, Dark, Warm). Tidak ada server: hanya akun contoh yang diterima (ditampilkan di halaman). Kata sandi bisa ditampilkan,
 * galat per kolom dan galat akun dibacakan, fokus pindah ke kolom yang perlu diperbaiki. embedded: dipakai di pratinjau lab
 * (tidak berpindah halaman saat berhasil, memakai tingkat judul h2).
 */
const props = defineProps({ embedded: { type: Boolean, default: false } });
const DEMO = { email: "pengguna@contoh.test", password: "contoh123" };

const email = ref("");
const password = ref("");
const remember = ref(false);
const show = ref(false);
const loading = ref(false);
const forgot = ref(false);
const done = ref(false);
const failed = ref("");
const emailErr = ref("");
const passErr = ref("");
const emailEl = ref(null);
const passEl = ref(null);
const heading = computed(() => (props.embedded ? "h2" : "h1"));
const root = computed(() => (props.embedded ? "div" : "main"));

function fill() {
    email.value = DEMO.email;
    password.value = DEMO.password;
    failed.value = "";
    emailErr.value = passErr.value = "";
}
async function submit() {
    done.value = false;
    failed.value = "";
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
        if (email.value.trim().toLowerCase() === DEMO.email && password.value === DEMO.password) {
            if (props.embedded) done.value = true;
            else navigate("/halaman/dash");
            return;
        }
        failed.value = "Email atau kata sandi tidak cocok. Periksa lalu coba lagi.";
        password.value = "";
        await nextTick();
        passEl.value?.$el?.focus?.();
    }, 600);
}
</script>

<template>
    <component :is="root" class="ds-login" :class="{ 'ds-login--embedded': embedded }">
        <aside class="ds-login-brand" aria-label="Merek 4PRO">
            <span class="ds-lb-ring ds-lb-ring--b" aria-hidden="true"></span>
            <Logo4Pro class="ds-lb-logo" />
            <div class="ds-lb-body">
                <p class="ds-lb-kicker">Cara kerja kami</p>
                <ul class="ds-lb-vals" aria-label="Nilai 4PRO">
                    <li><b>P</b>rofesional</li>
                    <li><b>P</b>roactive</li>
                    <li><b>P</b>roductive</li>
                    <li><b>P</b>rogressive</li>
                </ul>
                <p class="ds-lb-short">Profesional, Proactive, Productive, Progressive</p>
            </div>
            <p class="ds-lb-foot">Lab desain: tampilan contoh, tanpa data asli.</p>
        </aside>

        <img class="ds-lb-wm" :src="logoWatermark" alt="" aria-hidden="true" decoding="async" />

        <div class="ds-login-main">
            <div class="ds-login-ts"><ThemeSwitch /></div>
            <div class="ds-login-stack">
            <BrandLogo class="ds-login-logo" />
            <form class="ds-login-card" novalidate @submit.prevent="submit">
                <div>
                    <component :is="heading" :id="embedded ? undefined : 'judul-halaman'" :tabindex="embedded ? undefined : -1" class="ds-login-h">Masuk ke HRGA</component>
                    <p class="ds-login-s">Gunakan akun kantor Anda.</p>
                </div>

                <Alert v-if="failed" variant="destructive" class="ds-alert" data-status="bad">
                    <CircleAlert class="h-4 w-4" aria-hidden="true" />
                    <AlertTitle>Tidak bisa masuk</AlertTitle>
                    <AlertDescription>{{ failed }}</AlertDescription>
                </Alert>
                <Alert v-if="done" class="ds-alert" variant="success" data-status="ok" role="status">
                    <CircleCheck class="h-4 w-4" aria-hidden="true" />
                    <AlertTitle>Berhasil masuk (contoh)</AlertTitle>
                    <AlertDescription>Di aplikasi, halaman berpindah ke Dashboard. Pratinjau ini tidak berpindah halaman.</AlertDescription>
                </Alert>
                <Alert v-if="forgot" class="ds-alert" data-status="wait" role="status">
                    <Info class="h-4 w-4" aria-hidden="true" />
                    <AlertTitle>Lupa kata sandi</AlertTitle>
                    <AlertDescription>Hubungi admin HRGA untuk mengatur ulang kata sandi. Kata sandi tidak bisa diatur ulang dari halaman ini.</AlertDescription>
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
                    <label class="flex min-h-11 cursor-pointer items-center gap-3 text-sm">
                        <Checkbox id="lg-ingat" :checked="remember" @update:checked="remember = $event" />
                        <span>Ingat saya di perangkat ini</span>
                    </label>
                    <button type="button" class="ds-login-link" :aria-expanded="forgot" @click="forgot = !forgot">Lupa kata sandi?</button>
                </div>

                <Button type="submit" variant="default" class="w-full" :disabled="loading">{{ loading ? "Memproses..." : "Masuk" }}</Button>

                <div class="ds-login-demo">
                    <p class="text-sm"><strong>Akun contoh untuk mencoba</strong></p>
                    <p class="text-sm text-muted-foreground">Email <span class="ds-login-code">{{ DEMO.email }}</span>, kata sandi <span class="ds-login-code">{{ DEMO.password }}</span>. Akun lain ditolak supaya tampilan galat bisa dicoba.</p>
                    <Button type="button" variant="outline" size="sm" @click="fill">Isi otomatis</Button>
                </div>
            </form>
            </div>
        </div>
    </component>
</template>
