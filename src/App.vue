<script setup>
import { computed, watchEffect } from "vue";
import { navigate, routerState } from "@/shims/router-state.js";
import FullPage from "@/lab/FullPage.vue";
import LoginPage from "@/lab/LoginPage.vue";
import LabApp from "@/lab/LabApp.vue";
import { COMPONENTS } from "@/lab/registry.js";

// Tiga tampilan: /komponen/<id> (pilih gaya per komponen), /halaman/<menu> (aplikasi layar penuh), dan /login (halaman masuk). Alamat kosong atau
// tidak dikenal diarahkan ke halaman masuk. Berhasil masuk membuka /halaman/dash dengan tema yang sama.
const mode = computed(() => (routerState.path === "/login" ? "login" : routerState.path.startsWith("/halaman") ? "halaman" : COMPONENTS.some((c) => "/komponen/" + c.id === routerState.path) ? "komponen" : null));
watchEffect(() => {
    if (routerState.path === "/halaman") navigate("/halaman/dash", { replace: true });
    else if (!mode.value) navigate("/login", { replace: true });
});
</script>

<template>
    <LabApp v-if="mode === 'komponen'" />
    <FullPage v-else-if="mode === 'halaman'" />
    <LoginPage v-else-if="mode === 'login'" />
</template>
