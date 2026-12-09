<script setup>
import { ref } from "vue";
import { DialogClose, DialogContent, DialogDescription, DialogOverlay, DialogPortal, DialogRoot, DialogTitle, DialogTrigger } from "reka-ui";
import { Info, X } from "lucide-vue-next";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

/*
 * Tombol "i" di samping judul halaman. Membuka penjelasan: halaman ini untuk apa, siapa yang memakai, alur langkah demi langkah,
 * dan arti status. Isi dari src/pages/info/*.js (satu entri per menu).
 *
 * info = {
 *   summary: string                      satu sampai dua kalimat: halaman ini untuk apa
 *   who: string                          siapa yang memakai dan kapan
 *   flow: [{ t, who?, d, alt? }]         langkah berurutan; who = pelaku, alt = percabangan ("Jika ditolak ...")
 *   flowTitle: string                    judul alur (bawaan "Alur kerja")
 *   status: [[label, arti, tone]]        arti status yang muncul di tabel
 * }
 */
defineProps({ info: { type: Object, required: true }, title: { type: String, default: "" } });
const open = ref(false);

const tone = (t) => ({ ok: "ok", wait: "wait", bad: "bad" })[t] || "info";
</script>

<template>
    <DialogRoot v-model:open="open">
        <DialogTrigger as-child>
            <button type="button" class="pi-btn" aria-label="Tentang halaman ini: penjelasan fungsi dan alur" title="Tentang halaman ini">
                <Info aria-hidden="true" />
            </button>
        </DialogTrigger>
        <DialogPortal>
            <DialogOverlay class="ds-dlg-overlay" />
            <DialogContent class="ds-dlg ds-dlg--vA prf-dlg pi-dlg" aria-describedby="pi-sum">
                <header class="prf-dh">
                    <div class="min-w-0">
                        <p class="pi-eyebrow">Tentang halaman ini</p>
                        <DialogTitle class="prf-dh-n">{{ title }}</DialogTitle>
                    </div>
                    <DialogClose as-child><button type="button" class="ds-icon-btn" aria-label="Tutup penjelasan"><X aria-hidden="true" /></button></DialogClose>
                </header>
                <div class="prf-body">
                    <section aria-labelledby="pi-h-fungsi">
                        <h3 id="pi-h-fungsi" class="prf-h">Untuk apa halaman ini</h3>
                        <DialogDescription id="pi-sum" class="pi-sum">{{ info.summary }}</DialogDescription>
                        <p v-if="info.who" class="pi-who"><b>Siapa yang memakai:</b> {{ info.who }}</p>
                    </section>

                    <section v-if="info.flow?.length" aria-labelledby="pi-h-alur">
                        <h3 id="pi-h-alur" class="prf-h">{{ info.flowTitle || "Alur kerja" }}</h3>
                        <ol class="pi-flow">
                            <li v-for="(s, k) in info.flow" :key="k">
                                <span class="pi-n" aria-hidden="true">{{ k + 1 }}</span>
                                <div>
                                    <p class="pi-t">{{ s.t }}<span v-if="s.who" class="pi-who-chip">{{ s.who }}</span></p>
                                    <p class="pi-d">{{ s.d }}</p>
                                    <p v-if="s.alt" class="pi-alt">{{ s.alt }}</p>
                                </div>
                            </li>
                        </ol>
                    </section>

                    <section v-if="info.status?.length" aria-labelledby="pi-h-status">
                        <h3 id="pi-h-status" class="prf-h">Arti status</h3>
                        <ul class="pi-status">
                            <li v-for="s in info.status" :key="s[0]">
                                <Badge variant="outline" class="ds-status" :data-status="tone(s[2])">{{ s[0] }}</Badge>
                                <span>{{ s[1] }}</span>
                            </li>
                        </ul>
                    </section>

                </div>
                <footer class="prf-df pi-df">
                    <DialogClose as-child><Button type="button" variant="outline">Mengerti</Button></DialogClose>
                </footer>
            </DialogContent>
        </DialogPortal>
    </DialogRoot>
</template>
