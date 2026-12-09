<script setup>
import { ref } from "vue";
import { CircleAlert } from "lucide-vue-next";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Checkbox from "@/components/ui/checkbox.vue";
import ScrollableTable from "@/components/ui/ScrollableTable.vue";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ROWS, STATUS_LABEL } from "../../pages/sample.js";

const state = ref("data");
const states = [
    { k: "data", n: "Ada data" },
    { k: "empty", n: "Kosong" },
    { k: "load", n: "Memuat" },
    { k: "error", n: "Gagal" },
];
const rows = ROWS.slice(0, 6);
const picked = ref(["DOK-0001"]);
function toggle(no, on) {
    picked.value = on ? [...new Set([...picked.value, no])] : picked.value.filter((n) => n !== no);
}
</script>

<template>
    <div class="flex flex-col gap-3">
        <div class="flex flex-wrap items-center gap-2" role="group" aria-label="Lihat keadaan tabel">
            <span class="text-sm text-muted-foreground">Lihat keadaan tabel:</span>
            <Button v-for="s in states" :key="s.k" type="button" :variant="state === s.k ? 'default' : 'outline'" size="sm" :aria-pressed="state === s.k" @click="state = s.k">{{ s.n }}</Button>
        </div>
        <div class="ds-card overflow-hidden">
            <ScrollableTable v-if="state === 'data'" max-height-class="max-h-none">
                <Table class="min-w-[640px]">
                    <TableCaption class="sr-only">Daftar dokumen contoh. Bukan data asli.</TableCaption>
                    <TableHeader>
                        <TableRow>
                            <TableHead class="w-11"><span class="sr-only">Pilih</span></TableHead>
                            <TableHead scope="col">Status</TableHead>
                            <TableHead scope="col">Nomor</TableHead>
                            <TableHead scope="col">Jenis</TableHead>
                            <TableHead scope="col">Pemohon (contoh)</TableHead>
                            <TableHead scope="col" class="text-right">Hari</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        <TableRow v-for="r in rows" :key="r.no" :aria-selected="picked.includes(r.no)">
                            <TableCell>
                                <label class="inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center">
                                    <Checkbox :id="'pilih-' + r.no" :checked="picked.includes(r.no)" @update:checked="toggle(r.no, $event)" />
                                    <span class="sr-only">Pilih {{ r.no }}</span>
                                </label>
                            </TableCell>
                            <TableCell><Badge variant="outline" class="ds-status" :data-status="r.status">{{ STATUS_LABEL[r.status] }}</Badge></TableCell>
                            <TableCell class="font-semibold tabular-nums">{{ r.no }}</TableCell>
                            <TableCell>{{ r.jenis }}</TableCell>
                            <TableCell>{{ r.pemohon }}</TableCell>
                            <TableCell class="text-right tabular-nums">{{ r.hari }}</TableCell>
                        </TableRow>
                    </TableBody>
                </Table>
            </ScrollableTable>

            <div v-else-if="state === 'empty'" class="px-5 py-10 text-center">
                <h2 class="mb-1.5 text-base">Belum ada dokumen yang menunggu</h2>
                <p class="mx-auto mb-4 max-w-md text-muted-foreground">Daftar kosong karena belum ada pemohon yang mengirim dokumen. Dokumen baru muncul di sini setelah dikirim.</p>
                <Button variant="outline" @click="state = 'data'">Tampilkan contoh data</Button>
            </div>

            <div v-else-if="state === 'load'" class="flex flex-col gap-3 px-5 py-6" aria-busy="true">
                <p role="status" class="text-sm text-muted-foreground">Memuat daftar dokumen.</p>
                <span v-for="n in 4" :key="n" class="block h-3 rounded-sm bg-border" :style="{ width: 100 - n * 12 + '%' }" aria-hidden="true"></span>
            </div>

            <div v-else class="px-5 py-6">
                <Alert variant="destructive" class="ds-alert" data-status="bad">
                    <CircleAlert class="h-4 w-4" aria-hidden="true" />
                    <AlertTitle>Daftar dokumen gagal dimuat</AlertTitle>
                    <AlertDescription>Koneksi terputus saat mengambil data. Isian dan pilihan Anda tidak hilang. Periksa koneksi, lalu coba lagi.</AlertDescription>
                </Alert>
                <Button class="mt-4" variant="outline" @click="state = 'data'">Coba lagi</Button>
            </div>
        </div>
        <p class="text-sm text-muted-foreground">Kolom penentu keputusan (status) di depan, angka rata kanan. Setiap daftar punya keadaan kosong, memuat, dan gagal.</p>
    </div>
</template>
