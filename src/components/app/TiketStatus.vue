<script setup>
import { Badge } from "@/components/ui/badge";
import { STATUS } from "@/pages/tiket.js";

/* Label status tiket memakai gaya label status tema (ds-status). Teks selalu tertulis, warna hanya penegas. */
defineProps({ status: { type: String, required: true }, label: { type: String, default: "" } });
</script>

<template>
    <Badge variant="outline" class="ds-status" :data-status="STATUS[status].tone">{{ label || STATUS[status].label }}</Badge>
</template>
