<script setup>
import { computed, nextTick, watch } from "vue";
import AppShell from "@/components/app/AppShell.vue";
import ToastHost from "@/components/app/ToastHost.vue";
import { hrefFor, routerState } from "@/shims/router-state.js";
import { sel } from "@/design/theme.js";
import ModulPage from "@/components/app/ModulPage.vue";
import ErpDashboard from "@/pages/ErpDashboard.vue";
import PpicAvt from "@/pages/PpicAvt.vue";
import SemesterLms from "@/pages/SemesterLms.vue";
import LmsTest from "@/pages/LmsTest.vue";
import KpiHrga from "@/pages/KpiHrga.vue";
import KpiTop from "@/pages/KpiTop.vue";
import TwrTugas from "@/pages/TwrTugas.vue";
import ServerAnalytics from "@/pages/ServerAnalytics.vue";
import ShiftSchedule from "@/pages/ShiftSchedule.vue";
import { MODUL } from "@/pages/modul/index.js";
import Booking from "@/pages/Booking.vue";
import DailyActivity from "@/pages/DailyActivity.vue";
import ApprovalDh from "@/pages/ApprovalDh.vue";
import TwrAdmin from "@/pages/TwrAdmin.vue";
import TwrIndex from "@/pages/TwrIndex.vue";
import BuatDokumen from "@/pages/BuatDokumen.vue";
import Dashboard from "@/pages/Dashboard.vue";
import Kpi from "@/pages/Kpi.vue";
import PendingApprovals from "@/pages/PendingApprovals.vue";
import PrfAdmin from "@/pages/PrfAdmin.vue";
import Profil from "@/pages/Profil.vue";
import FormBaru from "@/pages/FormBaru.vue";
import DcMenu from "@/pages/DcMenu.vue";
import GaChecklistForm from "@/pages/GaChecklistForm.vue";
import QaqcForm from "@/pages/QaqcForm.vue";
import BookingBaru from "@/pages/BookingBaru.vue";
import ProduksiChecksheet from "@/pages/ProduksiChecksheet.vue";
import ProduksiForm from "@/pages/ProduksiForm.vue";
import TiketBuat from "@/pages/TiketBuat.vue";
import TiketDetail from "@/pages/TiketDetail.vue";
import TiketRiwayat from "@/pages/TiketRiwayat.vue";
import DokPer from "@/pages/DokPer.vue";
import ErpHub from "@/pages/ErpHub.vue";
import Placeholder from "@/pages/Placeholder.vue";
import ErpProcurement from "@/pages/ErpProcurement.vue";
import ErpManufacturing from "@/pages/ErpManufacturing.vue";
import OpsiDrawer from "./OpsiDrawer.vue";

/*
 * Mode Halaman penuh: aplikasi ERP layar penuh dengan tema dan pilihan komponen yang sedang dipilih.
 * Sidebar berisi tautan nyata (#/halaman/<menu>), halaman yang belum ada contohnya memakai halaman keterangan.
 */
const id = computed(() => routerState.path.split("/")[2] || "dash");
const page = computed(() => ({ dc: DcMenu, dash: Dashboard, pending: PendingApprovals, doc: BuatDokumen, book: Booking, daily: DailyActivity, kpi: Kpi, dokper: DokPer, erp: ErpHub, erpsales: ErpDashboard, erpsc: ErpProcurement, erpmfg: ErpManufacturing, server: ServerAnalytics, ppicavt: PpicAvt, semester: SemesterLms, lmstest: LmsTest, kpimaster: KpiHrga, kpilap: KpiTop, tugas: TwrTugas, ptugas: TwrTugas, sbyavt: PpicAvt, psnavt: PpicAvt, sbyshift: ShiftSchedule, psnshift: ShiftSchedule, appdh: ApprovalDh, twr: TwrIndex, ptwr: TwrIndex, admtwr: TwrAdmin, padm: TwrAdmin, prfadm: PrfAdmin, profil: Profil, "bapem-baru": FormBaru, "fpeb-baru": FormBaru, "prf-baru": FormBaru, "rab-baru": FormBaru, "budget-baru": FormBaru, "fpp-baru": FormBaru, "fpp-edit": FormBaru, "budget-edit": FormBaru, "rab-edit": FormBaru, "sbyprod-baru": FormBaru, "psnprod-baru": FormBaru, "disposisi-baru": FormBaru, "organoleptik-baru": FormBaru, "ppictarget-baru": FormBaru, "kpimaster-baru": FormBaru, "peer-baru": FormBaru, "kpimaster-edit": FormBaru, "retur-baru": FormBaru, "complain-baru": FormBaru, "guest-baru": FormBaru, "dc-baru": GaChecklistForm, "qaqc-isi": QaqcForm, "book-baru": BookingBaru, sbychk: ProduksiChecksheet, psnchk: ProduksiChecksheet, "sbychk-form": ProduksiForm, "psnchk-form": ProduksiForm, "tiket-buat": TiketBuat, "tiket-saya": TiketRiwayat, "tiket-detail": TiketDetail }[id.value] || Placeholder));
// halaman modul berbasis konfigurasi (ModulPage): satu konfigurasi per menu
const modulCfg = computed(() => MODUL[id.value]?.());
const linkFor = (menu) => hrefFor("/halaman/" + menu);

// Berpindah halaman: fokus ke judul supaya pembaca layar tahu halaman berganti.
watch(id, async () => {
    await nextTick();
    document.getElementById("judul-halaman")?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
});
</script>

<template>
    <AppShell fullscreen :active="id" :group-variant="sel.gr" :link-for="linkFor">
        <ModulPage v-if="modulCfg" :key="id" :cfg="modulCfg" />
        <component :is="page" v-else :key="id" />
    </AppShell>
    <ToastHost :variant="sel.tst" :position="sel.tps" />
    <OpsiDrawer />
</template>
