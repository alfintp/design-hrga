<script setup>
import Login from "@/pages/Login.vue";
import ToastHost from "@/components/app/ToastHost.vue";
import { sel } from "@/design/theme.js";
import OpsiDrawer from "./OpsiDrawer.vue";

/* Halaman masuk layar penuh (#/login), dengan tombol Opsi melayang yang sama seperti mode Halaman penuh. */
</script>

<template>
    <Login />
    <ToastHost :variant="sel.tst" :position="sel.tps" />
    <OpsiDrawer />
</template>
