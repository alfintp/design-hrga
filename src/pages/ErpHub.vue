<script setup>
import { computed, ref } from "vue";
import { DialogClose, DialogContent, DialogDescription, DialogOverlay, DialogPortal, DialogRoot, DialogTitle } from "reka-ui";
import { ArrowRight, BarChart3, Building2, CheckCircle2, Clock, Factory, Layers, Megaphone, Package, Sparkles, Store, TrendingUp, Users, Wallet, X, ShieldCheck } from "lucide-vue-next";
import { Button } from "@/components/ui/button";
import PageHeader from "@/components/app/PageHeader.vue";
import { hrefFor } from "@/shims/router-state.js";

/*
 * ERP Dashboard (Pages/Erp/Index.vue di aplikasi asli): halaman daftar modul ERP, bukan dashboard penjualan. Hero "ERP Ladang
 * Lima" dengan hitungan modul, legenda kategori, empat kategori berisi kartu modul, dan catatan pengembangan bertahap.
 * Modul aktif membuka halamannya, modul yang direncanakan membuka dialog "Modul belum tersedia". Kategori, modul, dan teks
 * mengikuti ErpDashboardController. Halaman tujuan modul aktif: Sales & Distribution (ErpDashboard) dan Procurement (ErpProcurement).
 * Manufacturing (modul direncanakan) punya halaman prototype (ErpManufacturing); di aplikasi asli halaman itu hanya bisa dibuka lewat alamat langsung,
 * jadi di lab dialog "Modul belum tersedia" untuk Manufacturing memuat tautan ke contoh tampilan itu.
 */
const ICON = { package: Package, factory: Factory, store: Store, wallet: Wallet, users: Users, shield: ShieldCheck, megaphone: Megaphone, chart: BarChart3 };
const CATEGORIES = [
    { key: "operations", label: "Operations", description: "Supply chain, manufacturing, dan production planning.", tone: "ok" },
    { key: "commerce", label: "Commerce", description: "Sales distribution, CRM, dan customer engagement.", tone: "wait" },
    { key: "finance", label: "Finance & Assets", description: "Accounting, financial reporting, dan asset management.", tone: "cool" },
    { key: "people", label: "People & Projects", description: "HR, payroll, dan project management.", tone: "plum" },
];
const MODULES = [
    { key: "supply-chain", name: "Supply Chain Management", short: "Procurement", category: "operations", description: "Manajemen pengadaan, inventory, dan logistik bahan baku hingga finished goods.", icon: "package", features: ["Procurement", "Inventory Control", "Warehouse Management", "Logistics & Delivery"], ready: ["Procurement"], status: "active", priority: "high", page: "erpsc" },
    { key: "manufacturing", name: "Manufacturing & Production Planning", short: "Manufacturing", category: "operations", description: "Perencanaan produksi, BOM management, production scheduling, dan capacity planning.", icon: "factory", features: ["Production Planning", "BOM Management", "Capacity Planning", "Work Orders"], status: "planned", priority: "high" },
    { key: "sales", name: "Sales & Distribution", short: "Sales & Dist", category: "commerce", description: "Manajemen order penjualan, delivery scheduling, invoicing, dan sales analytics.", icon: "store", features: ["Order Management", "Delivery Scheduling", "Invoicing", "Sales Analytics"], ready: ["Order Management", "Invoicing", "Sales Analytics"], status: "active", priority: "high", page: "erpsales" },
    { key: "crm", name: "Customer Relationship Management", short: "CRM", category: "commerce", description: "Customer master data, lead tracking, opportunity pipeline, dan customer analytics.", icon: "megaphone", features: ["Customer Master", "Lead Tracking", "Opportunity Pipeline", "Customer Analytics"], status: "planned", priority: "medium" },
    { key: "finance", name: "Finance & Accounting", short: "Finance", category: "finance", description: "General Ledger, Accounts Payable/Receivable, cash flow management, dan financial reporting.", icon: "wallet", features: ["General Ledger", "Accounts Payable", "Accounts Receivable", "Cash Flow"], status: "planned", priority: "high" },
    { key: "asset-mgmt", name: "Asset Management", short: "Assets", category: "finance", description: "Fixed asset registration, depreciation calculation, maintenance scheduling, dan asset tracking.", icon: "shield", features: ["Fixed Asset Register", "Depreciation", "Maintenance Schedule", "Asset Tracking"], status: "planned", priority: "medium" },
    { key: "hr-payroll", name: "HR & Payroll", short: "HR & Payroll", category: "people", description: "Employee master data, attendance tracking, payroll processing, dan benefits management.", icon: "users", features: ["Employee Master", "Attendance", "Payroll Processing", "Benefits"], status: "planned", priority: "medium" },
    { key: "project", name: "Project Management", short: "Projects", category: "people", description: "RAB project tracking, progress monitoring, milestone management, dan project profitability.", icon: "chart", features: ["Project RAB", "Progress Tracking", "Milestone Management", "Profitability Analysis"], status: "planned", priority: "medium" },
];
const PRIORITY = { high: "Prioritas Tinggi", medium: "Prioritas Sedang", low: "Prioritas Rendah" };
const groups = CATEGORIES.map((c) => ({ ...c, modules: MODULES.filter((m) => m.category === c.key) }));
const total = MODULES.length;
const aktif = computed(() => MODULES.filter((m) => m.status === "active").length);
// modul aktif menaruh fitur yang sudah siap lebih dulu, supaya dua chip pertama adalah fitur yang ada
const chipsOf = (m) => {
    const chips = m.features.map((label) => ({ label, ready: m.status !== "active" || (m.ready || []).includes(label) }));
    return m.status === "active" ? [...chips.filter((c) => c.ready), ...chips.filter((c) => !c.ready)] : chips;
};
const info = ref(null);
</script>

<template>
    <div class="flex flex-col" :style="{ gap: 'calc(var(--gap) + 4px)' }">
        <PageHeader crumb="Utama / ERP Dashboard" title="ERP Ladang Lima" description="Platform ERP terintegrasi dengan Accurate Online. Semua data di halaman ini adalah data contoh." />

        <section class="ds-card eh-hero" aria-labelledby="eh-h">
            <div class="eh-hero-l">
                <span class="eh-hero-ic" aria-hidden="true"><Building2 /></span>
                <div>
                    <h2 id="eh-h" class="eh-hero-t">ERP Ladang Lima <span class="eh-roadmap"><Sparkles aria-hidden="true" />Roadmap</span></h2>
                    <p class="eh-hero-s">Enterprise Resource Planning Platform</p>
                    <p class="eh-hero-p">Platform terintegrasi untuk menyatukan supply chain, manufacturing, sales, finance, HR, dan project management dalam satu sistem yang terhubung dengan Accurate Online.</p>
                </div>
            </div>
            <dl class="eh-stats">
                <div><dd>{{ total }}</dd><dt>Total Modul</dt></div>
                <div><dd>{{ aktif }}</dd><dt>Aktif</dt></div>
                <div><dd>{{ total - aktif }}</dd><dt>Direncanakan</dt></div>
            </dl>
            <ul class="eh-legend" aria-label="Kategori">
                <li v-for="g in groups" :key="g.key"><span class="eh-dot" :data-tone="g.tone" aria-hidden="true"></span>{{ g.label }}</li>
            </ul>
        </section>

        <section v-for="g in groups" :key="g.key" class="eh-cat" :aria-labelledby="'eh-' + g.key">
            <header class="eh-cat-h">
                <span class="eh-cat-ic" :data-tone="g.tone" aria-hidden="true"><Layers /></span>
                <div class="eh-cat-t"><h2 :id="'eh-' + g.key">{{ g.label }}</h2><p>{{ g.description }}</p></div>
                <span class="eh-bar" :data-tone="g.tone" aria-hidden="true"></span>
            </header>
            <div class="eh-grid">
                <component :is="m.status === 'active' ? 'a' : 'button'" v-for="m in g.modules" :key="m.key" class="ds-card eh-card" :data-tone="g.tone" :href="m.status === 'active' ? hrefFor('/halaman/' + m.page) : undefined" :type="m.status === 'active' ? undefined : 'button'" @click="m.status === 'planned' ? (info = m) : undefined">
                    <span class="eh-card-top">
                        <span class="eh-ic" :data-tone="g.tone" aria-hidden="true"><component :is="ICON[m.icon] || Package" /></span>
                        <span class="eh-st" :data-st="m.status"><component :is="m.status === 'active' ? CheckCircle2 : Clock" aria-hidden="true" />{{ m.status === "active" ? "Aktif" : "Direncanakan" }}</span>
                    </span>
                    <span class="eh-card-t">{{ m.short }}</span>
                    <span class="eh-card-d">{{ m.description }}</span>
                    <span class="eh-chips">
                        <span v-for="c in chipsOf(m).slice(0, 2)" :key="c.label" class="eh-chip" :data-ready="c.ready" :title="c.ready ? undefined : 'Segera hadir'">{{ c.label }}</span>
                        <span v-if="m.features.length > 2" class="eh-chip" data-ready="false">+{{ m.features.length - 2 }}</span>
                    </span>
                    <span class="eh-card-f">
                        <span class="eh-pri" :data-p="m.priority"><TrendingUp v-if="m.priority === 'high'" aria-hidden="true" /><Clock v-else aria-hidden="true" />{{ PRIORITY[m.priority] }}</span>
                        <span v-if="m.status === 'active'" class="eh-go">Detail<ArrowRight aria-hidden="true" /></span>
                    </span>
                </component>
            </div>
        </section>

        <aside class="ds-card eh-note">
            <span class="eh-ic" aria-hidden="true"><Sparkles /></span>
            <div>
                <h2>Modul ERP dalam pengembangan bertahap</h2>
                <p>Integrasi Accurate Online sudah tersedia sebagai fondasi data finance dan sales. Hubungi tim IT untuk roadmap modul berikutnya.</p>
            </div>
        </aside>

        <DialogRoot :open="!!info" @update:open="(v) => !v && (info = null)">
            <DialogPortal>
                <DialogOverlay class="ds-dlg-ov" />
                <DialogContent v-if="info" class="ds-dlg ds-dlg--vA" aria-describedby="eh-d">
                    <div class="ds-dlg-head"><div><DialogTitle class="ds-dlg-title">Modul belum tersedia</DialogTitle><DialogDescription id="eh-d" class="ds-dlg-desc">{{ info.name }} ({{ info.short }}) masih dalam tahap pengembangan (on progress) dan belum bisa diakses. Modul akan diaktifkan bertahap sesuai prioritas.</DialogDescription></div></div>
                    <p v-if="info.key === 'manufacturing'" class="eh-dlg-lab"><a :href="hrefFor('/halaman/erpmfg')">Lihat contoh tampilan modul (prototype)</a>. Tautan ini hanya ada di lab, di aplikasi asli halaman itu dibuka lewat alamat langsung.</p>
                    <DialogClose as-child><button type="button" class="ds-dlg-x" aria-label="Tutup"><X aria-hidden="true" /></button></DialogClose>
                    <div class="ds-dlg-foot"><Button type="button" @click="info = null">Tutup</Button></div>
                </DialogContent>
            </DialogPortal>
        </DialogRoot>
    </div>
</template>
