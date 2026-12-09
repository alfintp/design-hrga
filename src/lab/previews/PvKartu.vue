<script setup>
import { CircleAlert, CircleCheck } from "lucide-vue-next";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
</script>

<template>
    <div class="flex flex-col gap-4">
        <div class="grid gap-4 sm:grid-cols-2">
            <Card class="ds-card">
                <CardHeader>
                    <CardTitle>Dokumen menunggu</CardTitle>
                    <CardDescription>Angka contoh, belum terhubung ke data.</CardDescription>
                </CardHeader>
                <CardContent>
                    <p class="tabular-nums" :style="{ fontFamily: 'var(--head)', fontSize: '30px', fontWeight: 'var(--title-w)', lineHeight: 1.15 }">
                        12 <span class="text-sm font-medium text-muted-foreground">dokumen (contoh)</span>
                    </p>
                </CardContent>
            </Card>
            <Card class="ds-card">
                <CardHeader>
                    <CardTitle>Kartu dengan aksi</CardTitle>
                    <CardDescription>Judul, keterangan, isi, dan kaki kartu.</CardDescription>
                </CardHeader>
                <CardContent class="text-sm">Isi kartu mengikuti tema: garis, radius, dan warna dari token.</CardContent>
                <CardFooter class="justify-end"><Button variant="outline" size="sm">Lihat rincian</Button></CardFooter>
            </Card>
        </div>
        <div class="grid gap-3">
            <Alert>
                <CircleAlert class="h-4 w-4" aria-hidden="true" />
                <AlertTitle>Dokumen disimpan sebagai draf</AlertTitle>
                <AlertDescription>Draf belum dikirim ke atasan. Pilih Kirim dokumen kalau sudah siap.</AlertDescription>
            </Alert>
            <Alert variant="success" class="ds-alert" data-status="ok">
                <CircleCheck class="h-4 w-4" aria-hidden="true" />
                <AlertTitle>Dokumen terkirim</AlertTitle>
                <AlertDescription>Atasan akan menerima pemberitahuan. Status berubah menjadi Menunggu.</AlertDescription>
            </Alert>
            <Alert variant="destructive" class="ds-alert" data-status="bad">
                <CircleAlert class="h-4 w-4" aria-hidden="true" />
                <AlertTitle>Dokumen gagal dikirim</AlertTitle>
                <AlertDescription>Server tidak merespons. Isian tetap tersimpan di layar. Pilih Kirim dokumen untuk mencoba lagi.</AlertDescription>
            </Alert>
        </div>
    </div>
</template>
