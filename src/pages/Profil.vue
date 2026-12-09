<script setup>
import { nextTick, reactive, ref } from "vue";
import { DialogClose, DialogContent, DialogDescription, DialogOverlay, DialogPortal, DialogRoot, DialogTitle } from "reka-ui";
import { X } from "lucide-vue-next";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import PageHeader from "@/components/app/PageHeader.vue";
import { useToast } from "@/components/app/useToast.js";

/*
 * Profil, mengikuti halaman asli (Pages/Profile/Edit.vue): informasi profil, aset yang saya bawa, ubah kata sandi, hapus akun.
 * Dibuka dari menu pengguna di header. Semua data adalah data contoh dan tidak ada yang dikirim ke server.
 * Berkas serah terima aset (tautan di aplikasi asli) tidak ditampilkan karena lab tidak punya berkasnya.
 */
const toast = useToast();
const CATATAN = "Data contoh: tidak ada yang dikirim ke server.";

/* ===== informasi profil ===== */
const profil = reactive({ nama: "Nama Pengguna", email: "pengguna@example.com" });
const profilErr = reactive({ nama: "", email: "" });
function simpanProfil() {
    profilErr.nama = profil.nama.trim() ? "" : "Nama wajib diisi.";
    profilErr.email = !profil.email.trim() ? "Email wajib diisi." : /^\S+@\S+\.\S+$/.test(profil.email.trim()) ? "" : "Format email belum benar.";
    if (profilErr.nama || profilErr.email) return void document.getElementById(profilErr.nama ? "pf-nama" : "pf-email")?.focus();
    toast.push({ kind: "ok", title: "Profil disimpan", description: CATATAN });
}

/* ===== aset yang dibawa ===== */
const ASET = [
    { id: 1, nama: "Laptop contoh", kode: "AST-0001", kategori: "Elektronik (Laptop)", seri: "SN-CONTOH-01", sejak: "12 Maret 2026", pinjam: false },
    { id: 2, nama: "Proyektor contoh", kode: "AST-0002", kategori: "Elektronik (Proyektor)", seri: "", sejak: "2 Desember 2026", pinjam: true },
];

/* ===== ubah kata sandi ===== */
const sandi = reactive({ lama: "", baru: "", ulang: "" });
const sandiErr = reactive({ lama: "", baru: "", ulang: "" });
function simpanSandi() {
    sandiErr.lama = sandi.lama ? "" : "Kata sandi saat ini wajib diisi.";
    sandiErr.baru = sandi.baru ? "" : "Kata sandi baru wajib diisi.";
    sandiErr.ulang = sandi.ulang === sandi.baru ? "" : "Pengulangan kata sandi tidak sama dengan kata sandi baru.";
    const first = ["lama", "baru", "ulang"].find((k) => sandiErr[k]);
    if (first) return void document.getElementById("pf-" + first)?.focus();
    sandi.lama = sandi.baru = sandi.ulang = "";
    toast.push({ kind: "ok", title: "Kata sandi diubah", description: CATATAN });
}

/* ===== hapus akun ===== */
const hapusBuka = ref(false);
const hapusSandi = ref("");
const hapusErr = ref("");
function bukaHapus() {
    hapusSandi.value = "";
    hapusErr.value = "";
    hapusBuka.value = true;
}
async function hapusAkun() {
    if (!hapusSandi.value) {
        hapusErr.value = "Masukkan kata sandi untuk memastikan.";
        await nextTick();
        return void document.getElementById("pf-hapus")?.focus();
    }
    hapusBuka.value = false;
    toast.push({ kind: "ok", title: "Simulasi hapus akun selesai", description: "Akun tidak benar-benar dihapus. " + CATATAN });
}
</script>

<template>
    <div class="flex flex-col" :style="{ gap: 'calc(var(--gap) + 4px)' }">
        <PageHeader crumb="Akun / Profil" title="Profil" description="Ubah data akun, lihat aset yang Anda bawa, dan atur kata sandi. Semua data di halaman ini adalah data contoh." />

        <div class="flex max-w-3xl flex-col gap-4">
            <Card class="ds-card">
                <form novalidate @submit.prevent="simpanProfil">
                    <CardHeader>
                        <CardTitle>Informasi profil</CardTitle>
                        <CardDescription>Nama dan alamat email akun Anda.</CardDescription>
                    </CardHeader>
                    <CardContent class="tk-form">
                        <div class="tk-2">
                            <div class="tk-fld">
                                <Label for="pf-nama">Nama</Label>
                                <Input id="pf-nama" v-model="profil.nama" autocomplete="name" :aria-invalid="profilErr.nama ? 'true' : undefined" :aria-describedby="profilErr.nama ? 'pf-nama-err' : undefined" />
                                <p v-if="profilErr.nama" id="pf-nama-err" class="tk-err">{{ profilErr.nama }}</p>
                            </div>
                            <div class="tk-fld">
                                <Label for="pf-email">Email</Label>
                                <Input id="pf-email" v-model="profil.email" type="email" autocomplete="username" :aria-invalid="profilErr.email ? 'true' : undefined" :aria-describedby="profilErr.email ? 'pf-email-err' : undefined" />
                                <p v-if="profilErr.email" id="pf-email-err" class="tk-err">{{ profilErr.email }}</p>
                            </div>
                        </div>
                    </CardContent>
                    <CardFooter class="flex justify-end">
                        <Button type="submit" variant="default">Simpan perubahan</Button>
                    </CardFooter>
                </form>
            </Card>

            <Card class="ds-card">
                <CardHeader>
                    <CardTitle>Aset yang saya bawa</CardTitle>
                    <CardDescription>Aset perusahaan yang saat ini tercatat atas nama Anda.</CardDescription>
                </CardHeader>
                <CardContent>
                    <ul v-if="ASET.length" class="pf-assets">
                        <li v-for="a in ASET" :key="a.id" class="pf-asset">
                            <p class="pf-asset-t">
                                {{ a.nama }}
                                <Badge v-if="a.pinjam" variant="outline" class="ds-status" data-status="info">Dipinjam sementara</Badge>
                            </p>
                            <p class="pf-asset-code">{{ a.kode }}</p>
                            <p class="pf-asset-d">{{ a.kategori }}<template v-if="a.seri">, nomor seri {{ a.seri }}</template></p>
                            <p class="pf-asset-d">Dipegang sejak {{ a.sejak }}</p>
                        </li>
                    </ul>
                    <p v-else class="pf-empty">Anda tidak sedang memegang aset perusahaan.</p>
                </CardContent>
            </Card>

            <Card class="ds-card">
                <form novalidate @submit.prevent="simpanSandi">
                    <CardHeader>
                        <CardTitle>Ubah kata sandi</CardTitle>
                        <CardDescription>Pakai kata sandi yang panjang dan sulit ditebak.</CardDescription>
                    </CardHeader>
                    <CardContent class="tk-form">
                        <div class="tk-fld">
                            <Label for="pf-lama">Kata sandi saat ini</Label>
                            <Input id="pf-lama" v-model="sandi.lama" type="password" autocomplete="current-password" :aria-invalid="sandiErr.lama ? 'true' : undefined" :aria-describedby="sandiErr.lama ? 'pf-lama-err' : undefined" />
                            <p v-if="sandiErr.lama" id="pf-lama-err" class="tk-err">{{ sandiErr.lama }}</p>
                        </div>
                        <div class="tk-2">
                            <div class="tk-fld">
                                <Label for="pf-baru">Kata sandi baru</Label>
                                <Input id="pf-baru" v-model="sandi.baru" type="password" autocomplete="new-password" :aria-invalid="sandiErr.baru ? 'true' : undefined" :aria-describedby="sandiErr.baru ? 'pf-baru-err' : undefined" />
                                <p v-if="sandiErr.baru" id="pf-baru-err" class="tk-err">{{ sandiErr.baru }}</p>
                            </div>
                            <div class="tk-fld">
                                <Label for="pf-ulang">Ulangi kata sandi baru</Label>
                                <Input id="pf-ulang" v-model="sandi.ulang" type="password" autocomplete="new-password" :aria-invalid="sandiErr.ulang ? 'true' : undefined" :aria-describedby="sandiErr.ulang ? 'pf-ulang-err' : undefined" />
                                <p v-if="sandiErr.ulang" id="pf-ulang-err" class="tk-err">{{ sandiErr.ulang }}</p>
                            </div>
                        </div>
                    </CardContent>
                    <CardFooter class="flex justify-end">
                        <Button type="submit" variant="default">Simpan kata sandi</Button>
                    </CardFooter>
                </form>
            </Card>

            <Card class="ds-card">
                <CardHeader>
                    <CardTitle>Hapus akun</CardTitle>
                    <CardDescription>Akun yang dihapus tidak bisa dikembalikan, dan semua data akun ikut terhapus permanen. Unduh dulu data yang ingin Anda simpan.</CardDescription>
                </CardHeader>
                <CardFooter>
                    <Button type="button" variant="destructive" @click="bukaHapus">Hapus akun</Button>
                </CardFooter>
            </Card>
        </div>

        <DialogRoot :open="hapusBuka" @update:open="hapusBuka = $event">
            <DialogPortal>
                <DialogOverlay class="ds-dlg-overlay" />
                <DialogContent class="ds-dlg ds-dlg--vA tk-dlg" aria-describedby="pf-hapus-d">
                    <div class="ds-dlg-head">
                        <div>
                            <DialogTitle class="ds-dlg-title">Yakin ingin menghapus akun?</DialogTitle>
                            <DialogDescription id="pf-hapus-d" class="ds-dlg-desc">Semua data akun akan terhapus permanen. Masukkan kata sandi untuk memastikan ini Anda.</DialogDescription>
                        </div>
                    </div>
                    <DialogClose as-child><button type="button" class="ds-dlg-x" aria-label="Tutup"><X aria-hidden="true" /></button></DialogClose>
                    <form class="tk-fld" novalidate @submit.prevent="hapusAkun">
                        <Label for="pf-hapus">Kata sandi</Label>
                        <Input id="pf-hapus" v-model="hapusSandi" type="password" autocomplete="current-password" :aria-invalid="hapusErr ? 'true' : undefined" :aria-describedby="hapusErr ? 'pf-hapus-err' : undefined" />
                        <p v-if="hapusErr" id="pf-hapus-err" class="tk-err">{{ hapusErr }}</p>
                    </form>
                    <div class="ds-dlg-foot">
                        <Button type="button" variant="outline" @click="hapusBuka = false">Batal</Button>
                        <Button type="button" variant="destructive" @click="hapusAkun">Hapus akun</Button>
                    </div>
                </DialogContent>
            </DialogPortal>
        </DialogRoot>
    </div>
</template>
