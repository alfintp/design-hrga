/*
 * Pembantu bersama konfigurasi halaman modul (ModulPage). Tanggal contoh dibuat relatif terhadap 7 Desember 2026,
 * semua nama, nomor, dan angka adalah data contoh.
 */
import { reactive } from "vue";

export const R = reactive;
export const rupiah = (n) => "Rp " + Number(n || 0).toLocaleString("id-ID");
export const num = (n) => Number(n).toLocaleString("id-ID");
export const ago = (n, h = 9) => new Date(2026, 11, 7 - n, h, 15);
export const dayOf = (d) => (d ? d.toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" }) : "-");
export const dt = (d) => (d ? d.toLocaleString("id-ID", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "-");
export const ymd = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const pad = (n, w = 4) => String(n).padStart(w, "0");
export const opt = (a) => a.map((v) => ({ value: v, label: v }));
export const eq = (k) => (r, v) => r[k] === v;
export const nextNo = (rows, prefix, w = 4) => prefix + pad(Math.max(0, ...rows.map((r) => +String(r.no || r.id).replace(/\D/g, "").slice(-w))) + 1, w);

// tahapan: indeks tahap saat ini, label tiap tahap, tahap ditolak opsional
export function steps(labels, cur, subs = [], rejected = false) {
    return labels.map((label, i) => ({ label, sub: subs[i] || "", state: rejected && i === cur ? "bad" : i < cur ? "done" : i === cur ? "current" : "todo" }));
}
