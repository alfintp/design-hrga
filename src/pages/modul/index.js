/*
 * Daftar halaman modul berbasis konfigurasi (ModulPage). Kunci = id menu di sidebar (nav.js). Menu Produksi SBY dan PSN memakai
 * halaman yang sama dengan lokasi berbeda.
 */
import { fpebApproval, fpebSaya, stok } from "./fpeb.js";
import { prfApproval, prfSaya } from "./purchase.js";
import { budget, rabCfg } from "./finance.js";
import { fpap, fpp, fppkadiv, fppmgt, fpptop, monbud, opex } from "./finance2.js";
import { complain, retur } from "./sales.js";
import { bapem, retmasuk } from "./warehouse.js";
import { returStage } from "./warehouse2.js";
import { qdisp, qhd } from "./qaqc.js";
import { qappdisp, qchk, qcomp, qcompdash, qdash, qorg, qrel, tier1, vendor } from "./qaqc2.js";
import { dckelola, dcunduh } from "./dokumen.js";
import { dclog, dokper } from "./utama2.js";
import { docNumbers } from "./docnum.js";
import { leaderApproval, ppictarget, produktivitas, sku } from "./produksi.js";
import { checksheet, prodApproval } from "./produksi2.js";
import { asset, bat, docApproval, kpilap, kpimaster, lms, lmsadmin, nodochrga, obTarget, resign, semester, user } from "./hr.js";
import { dc, pending, tugas } from "./ga.js";
import { appbook, appguest, dailylap, guest, sos, sosaju, sosmon, tamu } from "./other.js";

const NO_PROD = { prefix: "LSI/01/FORM/PROD", forms: ["Checksheet cetak", "Checksheet oven", "Checksheet mixing", "Cleaning harian", "Form packing", "Form waste"] };
const NO_QA = (p) => ({ prefix: "LSI/01/FORM/QAQC/" + p, forms: ["Incoming raw material", "Analisa WIP", "Delivery check", "Kadar air", "Verifikasi oven", "Organoleptik releasing"] });

export const MODUL = {
    // Utama
    dokper: () => dokper,
    // Human Resource
    kpimaster: () => kpimaster, kpilap: () => kpilap, appldr: () => docApproval("leader"), appqc: () => docApproval("spvqc"), appspv: () => docApproval("spv"), apptop: () => docApproval("top"), hrga: () => docApproval("hrga"),
    bat: () => bat, resign: () => resign, semester: () => semester, lmsadmin: () => lmsadmin, lms: () => lms, nodochrga: () => nodochrga, asset: () => asset, tob: () => obTarget("OB"), tmtc: () => obTarget("MTC"), user: () => user,
    // General Affairs dan PROTECH
    tugas: () => tugas("GA"), ptugas: () => tugas("PROTECH"), dc: () => dc, pending: () => pending,
    // Other
    appbook: () => appbook, dailylap: () => dailylap, guest: () => guest, appguest: () => appguest, tamu: () => tamu, sos: () => sos, sosaju: () => sosaju, sosmon: () => sosmon,
    // FPEB
    fpeb: () => fpebSaya, fpebfin: () => fpebApproval("fin"), fpebwh: () => fpebApproval("wh"), fpebpr: () => fpebApproval("pr"), stok: () => stok,
    // Purchase
    prf: () => prfSaya, prfapp: () => prfApproval("division"), prfom: () => prfApproval("om"), prfgm: () => prfApproval("gm"), prfmgt: () => prfApproval("mgmt"),
    // Finance
    rab: () => rabCfg, fpp: () => fpp, fppkadiv: () => fppkadiv, fppmgt: () => fppmgt, fpptop: () => fpptop, fpap: () => fpap, budget: () => budget, monbud: () => monbud, opex: () => opex,
    // Sales dan Warehouse
    retur: () => retur, complain: () => complain, retmasuk: () => retmasuk, retqc: () => returStage("qc"), retprod: () => returStage("prod"), retfin: () => returStage("fin"), bapem: () => bapem,
    // QAQC
    qdash: () => qdash, qchk: () => qchk, qsby: () => tier1("SBY"), qpsn: () => tier1("PSN"), qdisp: () => qdisp, qappdisp: () => qappdisp(false), qappdisphd: () => qappdisp(true), qorg: () => qorg,
    qrel: () => qrel("admin"), qrelhd: () => qrel("head"), qhd: () => qhd, vendor: () => vendor, qcomp: () => qcomp, qcompdash: () => qcompdash,
    qnosby: () => docNumbers("qnosby", { crumb: "QAQC / Nomor Dokumen SBY", title: "Manajemen Nomor Dokumen QAQC Surabaya", desc: "Kelola nomor dokumen form QAQC plant Surabaya.", ...NO_QA("SBY") }),
    qnopsn: () => docNumbers("qnopsn", { crumb: "QAQC / Nomor Dokumen PSN", title: "Manajemen Nomor Dokumen QAQC Pasuruan", desc: "Kelola nomor dokumen form QAQC plant Pasuruan.", ...NO_QA("PSN") }),
    // Document Control dan PPIC
    dckelola: () => dckelola, dcunduh: () => dcunduh, dclog: () => dclog, sku: () => sku, ppictarget: () => ppictarget,
    // Produksi SBY dan PSN
    sbychk: () => checksheet("SBY"), psnchk: () => checksheet("PSN"), sbyapp: () => prodApproval("SBY"), psnapp: () => prodApproval("PSN"), sbyldr: () => leaderApproval("SBY"), psnldr: () => leaderApproval("PSN"),
    sbyprod: () => produktivitas("SBY"), psnprod: () => produktivitas("PSN"),
    sbydoc: () => docNumbers("sbydoc", { crumb: "Produksi SBY / Nomor Dok. Produksi", title: "Manajemen Nomor Dokumen Production Surabaya", desc: "Kelola nomor dokumen form checklist produksi Surabaya.", ...NO_PROD }),
    psndoc: () => docNumbers("psndoc", { crumb: "Produksi PSN / Nomor Dok. Produksi", title: "Manajemen Nomor Dokumen Production Pasuruan", desc: "Kelola nomor dokumen form checklist produksi Pasuruan.", ...NO_PROD }),
};
