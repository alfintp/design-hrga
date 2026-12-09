<script setup>
import { computed, ref } from "vue";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import Checkbox from "@/components/ui/checkbox.vue";
import AppSelect from "@/components/app/AppSelect.vue";
import { JENIS_OPTIONS } from "../../pages/sample.js";

const nama = ref("");
const jenis = ref("");
const ket = ref("");
const setuju = ref(false);
const submitted = ref(false);
const namaInvalid = computed(() => submitted.value && nama.value.trim() === "");
</script>

<template>
    <Card class="ds-card max-w-3xl">
        <form novalidate @submit.prevent="submitted = true">
            <CardHeader>
                <CardTitle>Buat dokumen (contoh)</CardTitle>
                <CardDescription>Kosongkan nama pemohon lalu pilih Kirim dokumen untuk melihat pesan galat.</CardDescription>
            </CardHeader>
            <CardContent class="grid gap-4 sm:grid-cols-2">
                <div class="flex flex-col gap-1.5">
                    <Label for="k-nama">
                        Nama pemohon <span class="font-semibold" style="color: hsl(var(--bad-ink))" aria-hidden="true">*</span>
                        <span class="sr-only">(wajib diisi)</span>
                    </Label>
                    <Input
                        id="k-nama"
                        v-model="nama"
                        placeholder="Contoh: Pemohon contoh A"
                        required
                        :aria-invalid="namaInvalid ? 'true' : undefined"
                        :aria-describedby="namaInvalid ? 'k-nama-err' : 'k-nama-help'"
                    />
                    <p v-if="namaInvalid" id="k-nama-err" class="text-sm font-semibold" style="color: hsl(var(--bad-ink))">Nama pemohon belum diisi. Ketik nama lengkap pemohon.</p>
                    <p v-else id="k-nama-help" class="text-sm text-muted-foreground">Sesuai kartu identitas karyawan.</p>
                </div>
                <div class="flex flex-col gap-1.5">
                    <Label for="k-jenis">Jenis dokumen</Label>
                    <AppSelect id="k-jenis" v-model="jenis" :options="JENIS_OPTIONS" empty-label="Pilih jenis" />
                </div>
                <div class="flex flex-col gap-1.5">
                    <Label for="k-ro">Divisi (hanya baca)</Label>
                    <Input id="k-ro" model-value="Divisi contoh" readonly />
                </div>
                <div class="flex flex-col gap-1.5">
                    <Label for="k-off">Nomor dokumen (nonaktif)</Label>
                    <Input id="k-off" model-value="Dibuat otomatis" disabled />
                </div>
                <div class="flex flex-col gap-1.5 sm:col-span-2">
                    <Label for="k-ket">Keterangan</Label>
                    <Textarea id="k-ket" v-model="ket" placeholder="Tulis alasan atau catatan singkat" />
                </div>
                <div class="sm:col-span-2">
                    <label class="flex min-h-11 cursor-pointer items-center gap-3 py-2 text-sm">
                        <Checkbox id="k-setuju" :checked="setuju" @update:checked="setuju = $event" />
                        <span>Data di atas sudah saya periksa</span>
                    </label>
                </div>
            </CardContent>
            <CardFooter class="flex flex-wrap justify-end gap-3">
                <Button type="button" variant="ghost">Batal</Button>
                <Button type="button" variant="outline">Simpan draf</Button>
                <Button type="submit" variant="default">Kirim dokumen</Button>
            </CardFooter>
        </form>
    </Card>
</template>
