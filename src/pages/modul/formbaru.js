/*
 * Halaman "Buat ..." berbasis konfigurasi (pages/FormBaru.vue). Kunci = id menu daftar + "-baru". Konfigurasinya ditulis di berkas
 * data masing-masing karena memakai daftar yang sama dengan halaman daftarnya.
 */
import { bapemBaru } from "./warehouse.js";
import { fpebBaru } from "./fpeb.js";
import { prfBaru } from "./purchase.js";
import { budgetBaru, rabBaru } from "./finance.js";
import { fppBaru } from "./finance2.js";
import { disposisiBaru } from "./qaqc.js";
import { organolepticBaru } from "./qaqc2.js";
import { ppictargetBaru, produktivitasBaru } from "./produksi.js";
import { complainBaru, returBaru } from "./sales.js";
import { guestBaru } from "./other.js";
import { kpimasterBaru, peerBaru } from "./hr.js";

export const FORM_BARU = { "sbyprod-baru": produktivitasBaru("SBY"), "psnprod-baru": produktivitasBaru("PSN"), "bapem-baru": bapemBaru, "fpeb-baru": fpebBaru, "prf-baru": prfBaru, "rab-baru": rabBaru, "budget-baru": budgetBaru, "fpp-baru": fppBaru, "disposisi-baru": disposisiBaru, "organoleptik-baru": organolepticBaru, "ppictarget-baru": ppictargetBaru, "retur-baru": returBaru, "complain-baru": complainBaru, "guest-baru": guestBaru, "kpimaster-baru": kpimasterBaru, "peer-baru": peerBaru };
