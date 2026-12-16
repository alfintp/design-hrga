import {
    Archive, Box, CalendarDays, ChartColumn, ClipboardCheck, Clock, Database, Download, FileText, FolderOpen, LayoutDashboard,
    Megaphone, Package, ShieldCheck, Store, Target, Trash2, Truck, Users, Wallet, Wrench, BookOpen,
} from "lucide-vue-next";

/*
 * Struktur menu aplikasi HRGA: nama, urutan grup, dan ikon mengikuti reference/hrga-app/resources/js/Layouts/AuthenticatedLayout.vue.
 * Semua menu ditampilkan tanpa melihat peran pengguna (di aplikasi asli sebagian menu tersembunyi menurut peran).
 * Menu lokasi dinamis "Produksi" tidak disertakan, karena isinya sama dengan grup Produksi SBY dan Produksi PSN.
 * Semua grup kecuali Timbangan Digital dan Accurate Online (2026-12-07) dipangkas menjadi dua halaman per grup: yang paling rumit dan
 * ramai di aplikasi asli, untuk prototipe perbandingan sebelum dan sesudah. Menu lain di grup itu dihapus dari sidebar.
 * Empat grup pertama (Human Resource, General Affairs, PROTECH, Other) kemudian dilengkapi lagi dengan semua menunya, lalu semua grup lain (kecuali Timbangan Digital dan Accurate Online) menyusul.
 * Dipakai oleh AppSidebar, MenuSearch, dan halaman hasil layar penuh. id harus unik.
 */
const ICON = {
    dashboard: LayoutDashboard, document: FileText, checklist: ClipboardCheck, clock: Clock, folder: FolderOpen, users: Users,
    store: Store, book: BookOpen, megaphone: Megaphone, calendar: CalendarDays, chart: ChartColumn, archive: Archive,
    shield: ShieldCheck, package: Package, truck: Truck, box: Box, database: Database, wallet: Wallet, target: Target,
    wrench: Wrench, trash: Trash2, download: Download,
};

const grp = (label, rows) => ({ label, items: rows.map(([id, t, icon]) => ({ id, t, icon: ICON[icon] })) });

export const NAV = [
    grp(null, [
        ["dash", "Dashboard", "dashboard"],
        ["dokper", "Dokumen Perusahaan", "folder"],
        ["erp", "ERP Dashboard", "database"],
    ]),
    grp("Human Resource", [
        ["kpi", "KPI Saya", "chart"],
        ["kpimaster", "Laporan KPI & Master Komponen", "chart"],
        ["kpilap", "Laporan KPI", "chart"],
        ["doc", "Buat Dokumen", "document"],
        ["appldr", "Approval Leader", "shield"],
        ["appqc", "Approval SPV QC", "shield"],
        ["appspv", "Approval SPV", "shield"],
        ["apptop", "Approval Top Management", "shield"],
        ["hrga", "Approval HRGA", "shield"],
        ["bat", "Tanda Tangan Serah Terima (BAT)", "document"],
        ["resign", "Rekap Pengunduran Diri", "archive"],
        ["semester", "Semester", "calendar"],
        ["lmsadmin", "Kelola Materi LMS", "book"],
        ["lms", "LMS", "book"],
        ["nodochrga", "Nomor Dokumen HRGA", "document"],
        ["asset", "Digital Recording Asset", "archive"],
        ["tob", "Target Laporan OB", "chart"],
        ["tmtc", "Target Laporan MTC", "chart"],
        ["user", "Manajemen User", "users"],
        ["server", "Server Analytics", "chart"],
    ]),
    grp("General Affairs", [
        ["twr", "Technical Work Request", "document"],
        ["tugas", "Tugas Saya", "wrench"],
        ["admtwr", "Admin TWR", "shield"],
        ["dc", "Digital Checklist", "checklist"],
        ["pending", "Pending Approvals", "clock"],
        ["appdh", "Approval Division Head", "shield"],
    ]),
    grp("PROTECH", [
        ["ptwr", "Technical Work Request", "document"],
        ["ptugas", "Tugas Saya", "wrench"],
        ["padm", "Admin TWR", "shield"],
    ]),
    grp("Other", [
        ["book", "Booking Saya", "calendar"],
        ["appbook", "Approval Booking", "shield"],
        ["daily", "Daily Activity", "clock"],
        ["dailylap", "Laporan Daily Activity", "chart"],
        ["guest", "Daftarkan Tamu", "users"],
        ["appguest", "Approval Kedatangan Tamu", "shield"],
        ["tamu", "Data Tamu (HRGA)", "archive"],
        ["sos", "Digital Sosialisasi", "megaphone"],
        ["sosaju", "Pengajuan Sosialisasi", "megaphone"],
        ["sosmon", "Monitoring Sosialisasi", "shield"],
    ]),
    grp("FPEB", [
        ["fpeb", "FPEB Saya", "package"],
        ["fpebfin", "Approval Finance", "shield"],
        ["fpebwh", "Approval Warehouse", "shield"],
        ["fpebpr", "Approval Procurement", "shield"],
        ["stok", "Stok Gudang", "archive"],
    ]),
    grp("Purchase", [
        ["prf", "PRF Saya", "document"],
        ["prfapp", "Approval PRF & RAB", "shield"],
        ["prfom", "Approval Operational Manager", "shield"],
        ["prfgm", "Approval GM", "shield"],
        ["prfmgt", "Approval Management", "shield"],
        ["prfadm", "Admin PRF", "document"],
    ]),
    grp("Finance", [
        ["rab", "RAB PROJECT", "wallet"],
        ["fpp", "FPP (Form Payment)", "wallet"],
        ["fppkadiv", "Approval FPP (Kadiv)", "shield"],
        ["fppmgt", "Approval FPP (Management)", "shield"],
        ["fpptop", "Approval FPP (Top Management)", "shield"],
        ["fpap", "Finance AP — FPP", "wallet"],
        ["budget", "Form Budgeting Saya", "document"],
        ["monbud", "Monitoring Budget", "chart"],
        ["opex", "Master OPEX", "target"],
    ]),
    grp("Sales", [
        ["retur", "Retur", "package"],
        ["complain", "Form Complain", "document"],
    ]),
    grp("Warehouse", [
        ["retmasuk", "Retur Masuk", "truck"],
        ["retqc", "Retur QC", "truck"],
        ["retprod", "Retur Produksi", "truck"],
        ["retfin", "Retur Finance", "truck"],
        ["bapem", "Berita Acara Pemusnahan", "trash"],
    ]),
    grp("QAQC", [
        ["qdash", "Dashboard QAQC", "chart"],
        ["qchk", "Checklist Operasional", "checklist"],
        ["qsby", "Approvals Surabaya", "shield"],
        ["qpsn", "Approvals Pasuruan", "shield"],
        ["qdisp", "Disposisi QAQC", "document"],
        ["qappdisp", "Approval Disposisi", "shield"],
        ["qappdisphd", "Approval Disposisi Head Dept", "shield"],
        ["qorg", "Analisa Organoleptik", "checklist"],
        ["qrel", "Approval Releasing", "shield"],
        ["qrelhd", "Approval Releasing Head Dept", "shield"],
        ["qhd", "Approval Head Dept QAQC", "shield"],
        ["qnosby", "Nomor Dokumen SBY", "document"],
        ["vendor", "Vendor", "store"],
        ["qnopsn", "Nomor Dokumen PSN", "document"],
        ["qcomp", "Manajemen Complain", "megaphone"],
        ["qcompdash", "Dashboard Complain", "chart"],
    ]),
    grp("Document Control", [
        ["dckelola", "Kelola Dokumen", "folder"],
        ["dcunduh", "Permohonan Unduh", "download"],
        ["dclog", "Log Akses", "clock"],
    ]),
    grp("PPIC", [
        ["ppictarget", "PPIC Target Produksi", "target"],
        ["ppicavt", "Actual vs Target", "chart"],
        ["sku", "Master SKU Produk", "box"],
    ]),
    grp("Produksi SBY", [
        ["sbychk", "Checksheet Produksi", "checklist"],
        ["sbyapp", "Production Approvals", "clock"],
        ["sbyldr", "Leader Approval", "shield"],
        ["sbyshift", "Shift Schedule", "calendar"],
        ["sbydoc", "Nomor Dok. Produksi", "document"],
        ["sbyprod", "Produktivitas & Efisiensi", "chart"],
        ["sbyavt", "Actual vs Target", "dashboard"],
    ]),
    grp("Produksi PSN", [
        ["psnchk", "Checksheet Produksi Pasuruan", "checklist"],
        ["psnapp", "Approvals PSN", "clock"],
        ["psnldr", "Leader Approval", "shield"],
        ["psnshift", "Shift Schedule", "calendar"],
        ["psndoc", "Nomor Dok. Produksi", "document"],
        ["psnprod", "Produktivitas & Efisiensi", "chart"],
        ["psnavt", "Actual vs Target", "dashboard"],
    ]),
    grp("Timbangan Digital", [
        ["tdash", "Dashboard Timbangan", "dashboard"],
        ["tdata", "Data Penimbangan", "archive"],
        ["tops", "Operator Overview", "chart"],
        ["hmibb", "HMI Bahan Baku", "checklist"],
        ["hmiform", "HMI Formulasi", "checklist"],
        ["hmising", "HMI Incoming Singkong", "truck"],
        ["hmirmpm", "HMI Incoming RMPM", "box"],
        ["hmifgpas", "HMI FG Pasuruan", "package"],
        ["hmifgpsn", "HMI FG PSN", "package"],
        ["hmifgsby", "HMI FG Surabaya", "package"],
        ["hmicsn", "HMI Carton Sealer Noodle", "package"],
        ["hmicsfg", "HMI Carton Sealer FG", "package"],
        ["msup", "Master Supplier", "store"],
        ["mdrv", "Master Driver", "users"],
        ["mprod", "Master Produk", "package"],
        ["mdev", "Master Device", "shield"],
    ]),
    grp("Accurate Online", [
        ["acsync", "Sync & Log Accurate", "database"],
        ["acdash", "Dashboard Accurate", "wallet"],
    ]),
];

// Grup yang halamannya belum dibuat di lab. Disembunyikan dari sidebar dan pencarian menu sampai halamannya ada.
// Untuk menampilkannya lagi, hapus baris splice di bawah. Tanpa halaman, menunya membuka Placeholder.
const BELUM_ADA = ["Timbangan Digital", "Accurate Online"];
for (let i = NAV.length - 1; i >= 0; i--) if (BELUM_ADA.includes(NAV[i].label)) NAV.splice(i, 1);

export function groupOf(id) {
    let r = null;
    NAV.forEach((g) => g.items.forEach((it) => (it.id === id ? (r = g.label) : null)));
    return r;
}
