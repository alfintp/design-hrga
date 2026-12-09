<script setup>
import { Badge } from "@/components/ui/badge";
</script>

<template>
    <div class="flex flex-col gap-4">
        <div class="flex flex-wrap items-center gap-4">
            <Badge variant="outline" class="ds-status" data-status="wait">Menunggu</Badge>
            <Badge variant="outline" class="ds-status" data-status="ok">Disetujui</Badge>
            <Badge variant="outline" class="ds-status" data-status="bad">Ditolak</Badge>
        </div>
        <p class="max-w-prose text-sm text-muted-foreground">Tiga arti tetap: Menunggu, Disetujui, Ditolak. Selalu ada teks, makna tidak hanya di warna. Hanya dipakai untuk status yang nyata.</p>
    </div>
</template>
