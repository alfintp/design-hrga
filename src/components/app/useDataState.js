import { reactive } from "vue";

/*
 * Kondisi data untuk menguji tampilan: ready (normal), loading (memuat), error (gagal memuat). Data lab ada di memori sehingga
 * dua kondisi terakhir tidak terjadi sendiri; tombol "Uji state data" di panel Opsi memunculkannya. Dibaca oleh ModulPage.
 */
export const dataState = reactive({ v: "ready" });
