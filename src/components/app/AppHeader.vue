<script setup>
import { Bell, FilePlus2, Headset, History, LogOut, Menu, PanelLeft, UserRound } from "lucide-vue-next";
import { PopoverClose, PopoverContent, PopoverPortal, PopoverRoot, PopoverTrigger, TooltipContent, TooltipPortal, TooltipProvider, TooltipRoot, TooltipTrigger } from "reka-ui";
import { Button } from "@/components/ui/button";
import { hrefFor } from "@/shims/router-state.js";
import { hitung } from "@/pages/tiket.js";
import Logo4Pro from "./Logo4Pro.vue";
import MenuSearch from "./MenuSearch.vue";
import ThemeChoices from "./ThemeChoices.vue";
import TextSizeChoices from "./TextSizeChoices.vue";

/*
 * Header halaman. Menu pembuka sidebar (layar sempit) dan tombol ciutkan (layar lebar) memakai nama yang terbaca.
 * Kedua tombol punya tooltip berisi nama aksi dan pintasan Ctrl B (pintasannya dipasang di AppShell).
 * Warna dari --hdr-bg, --hdr-ink, --hdr-bd (menyatu dengan halaman). Pengguna di sini adalah data contoh.
 * Menu pengguna berisi tautan Profil, pilihan tema (Light, Dark, Warm), ukuran teks (Kecil, Sedang, Besar), dan tombol Keluar.
 * Hubungi IT membuka menu dua pilihan (Buat Laporan, Riwayat Laporan) seperti aplikasi asli; angka di tombol = laporan yang perlu perhatian.
 * Logo 4PRO di sini tampil bila posisinya "Header kiri" (opsi p4), disembunyikan lewat CSS untuk posisi lain.
 */
defineProps({
    rail: { type: Boolean, default: false },
});
const emit = defineEmits(["go", "toggle-rail", "open-menu"]);
</script>

<template>
    <header class="ds-hdr">
        <TooltipProvider :delay-duration="400" :skip-delay-duration="200">
            <TooltipRoot>
                <TooltipTrigger as-child>
                    <button type="button" class="ds-icon-btn ds-only-wide" :aria-pressed="rail" :aria-label="rail ? 'Buka sidebar' : 'Ciutkan sidebar'" aria-keyshortcuts="Control+B" @click="emit('toggle-rail')">
                        <PanelLeft aria-hidden="true" />
                    </button>
                </TooltipTrigger>
                <TooltipPortal>
                    <TooltipContent class="ds-tip" side="bottom" align="start" :side-offset="6">
                        {{ rail ? "Buka sidebar" : "Ciutkan sidebar" }}<kbd class="ds-tip-kbd">Ctrl B</kbd>
                    </TooltipContent>
                </TooltipPortal>
            </TooltipRoot>
            <TooltipRoot>
                <TooltipTrigger as-child>
                    <button type="button" class="ds-icon-btn ds-only-narrow" aria-label="Buka menu" aria-keyshortcuts="Control+B" @click="emit('open-menu')">
                        <Menu aria-hidden="true" />
                    </button>
                </TooltipTrigger>
                <TooltipPortal>
                    <TooltipContent class="ds-tip" side="bottom" align="start" :side-offset="6">
                        Buka menu<kbd class="ds-tip-kbd">Ctrl B</kbd>
                    </TooltipContent>
                </TooltipPortal>
            </TooltipRoot>
        </TooltipProvider>
        <div class="ds-hdr-brand">
            <Logo4Pro />
            <p class="ds-hdr-tag">Profesional, Proactive<br />Productive, Progressive</p>
        </div>
        <span class="ds-hdr-sp"></span>
        <div class="ds-hdr-search"><MenuSearch @go="emit('go', $event)" /></div>
        <span class="ds-hdr-sp"></span>
        <PopoverRoot>
            <PopoverTrigger as-child>
                <button type="button" class="ds-hdr-it" :aria-label="'Hubungi IT' + (hitung().perhatian ? ', ' + hitung().perhatian + ' laporan perlu perhatian' : '')">
                    <Headset aria-hidden="true" /><span class="ds-hdr-it-t">Hubungi IT</span>
                    <span v-if="hitung().perhatian" class="ds-hdr-it-n" aria-hidden="true">{{ hitung().perhatian }}</span>
                </button>
            </PopoverTrigger>
            <PopoverPortal>
                <PopoverContent class="ds-pop ds-pop--menu" align="end" :side-offset="6">
                    <a class="ds-pop-item" :href="hrefFor('/halaman/tiket-buat')"><span class="ds-pop-ic" aria-hidden="true"><FilePlus2 /></span>Buat Laporan</a>
                    <a class="ds-pop-item" :href="hrefFor('/halaman/tiket-saya')">
                        <span class="ds-pop-ic" aria-hidden="true"><History /></span>Riwayat Laporan
                        <template v-if="hitung().perhatian"><span class="tk-dot" aria-hidden="true"></span><span class="sr-only">({{ hitung().perhatian }} laporan perlu perhatian)</span></template>
                    </a>
                </PopoverContent>
            </PopoverPortal>
        </PopoverRoot>
        <PopoverRoot>
            <PopoverTrigger as-child>
                <button type="button" class="ds-icon-btn" aria-label="Notifikasi"><Bell aria-hidden="true" /></button>
            </PopoverTrigger>
            <PopoverPortal>
                <PopoverContent class="ds-pop" align="end" :side-offset="6">
                    <p class="ds-pop-title">Notifikasi</p>
                    <p class="ds-pop-text">Belum ada notifikasi. Persetujuan baru akan muncul di sini.</p>
                </PopoverContent>
            </PopoverPortal>
        </PopoverRoot>
        <PopoverRoot>
            <PopoverTrigger as-child>
                <button type="button" class="ds-who ds-who-btn" aria-label="Menu pengguna">
                    <span class="ds-avatar" aria-hidden="true">NP</span>
                    <span class="ds-who-t">
                        <b>Nama Pengguna</b>
                        <small>Divisi contoh</small>
                    </span>
                </button>
            </PopoverTrigger>
            <PopoverPortal>
                <PopoverContent class="ds-pop" align="end" :side-offset="6">
                    <p class="ds-pop-title">Nama Pengguna</p>
                    <p class="ds-pop-text">Divisi contoh</p>
                    <PopoverClose as-child>
                        <a class="ds-pop-item ds-pop-profil" :href="hrefFor('/halaman/profil')"><UserRound aria-hidden="true" />Profil</a>
                    </PopoverClose>
                    <p class="ds-pop-sec">Tema tampilan</p>
                    <ThemeChoices />
                    <p class="ds-pop-sec">Ukuran teks</p>
                    <TextSizeChoices />
                    <Button as="a" variant="default" class="ds-pop-out" :href="hrefFor('/login')"><LogOut aria-hidden="true" />Keluar</Button>
                </PopoverContent>
            </PopoverPortal>
        </PopoverRoot>
    </header>
</template>
