<script setup>
import { computed } from "vue";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import StatCard from "@/components/app/StatCard.vue";

/*
 * Tab "Laporan Bulanan" di Management Dashboard (Pages/Dashboard.vue di aplikasi asli, judul isi "Laporan Bulanan: Aktivitas
 * Modul"): rekap aktivitas modul untuk satu rentang tanggal. Blok mengikuti urutan aslinya: PRF (status, divisi teraktif, PRF
 * terlama, biaya per divisi), TWR, Booking Fasilitas, Dokumen Ketenagaan, lalu baris modul lainnya: Kunjungan Tamu, Pengumuman,
 * Sosialisasi, Document Control, LMS, Complain, RAB / Budget, dan Aset per Plant. Semua angka adalah data contoh.
 */
const fmt = (n) => Number(n).toLocaleString("id-ID");
const rp = (n) => "Rp " + fmt(n);
const mulai = "01 Nov 2026";
const akhir = "30 Nov 2026";

const prf = { total: 38, status: { completed: 21, process: 11, unprocessed: 6 }, top: "Produksi", oldest: { no: "PRF-2026-0412", days: 19, status: "menunggu admin prf" } };
const prfBars = [{ key: "completed", label: "Selesai", tone: "ok" }, { key: "process", label: "Sedang Proses", tone: "wait" }, { key: "unprocessed", label: "Belum Diproses", tone: "bad" }];
const prfDiv = [["Produksi", 14, 86400000], ["Warehouse", 9, 41250000], ["HRGA", 7, 18900000], ["QAQC", 5, 22300000], ["Purchasing", 3, 9800000]];
const twr = { total: 27, stat: [["Belum Ditindak", 5, "bad"], ["Dikerjakan", 8, "wait"], ["Selesai", 11, "ok"], ["Ditolak", 1, ""], ["Revisi", 2, ""]], plant: [["Surabaya SIER", 15], ["Pasuruan", 12]] };
const booking = { approved: 24, pending: 4, rejected: 3, fasilitas: [["Ruang meeting besar", 14], ["Ruang meeting kecil", 9], ["Mobil operasional", 6], ["Aula pabrik", 3]] };
const emp = [["Surat keterangan kerja", 12, 9, 2, 1, [["Karyawan contoh A", 3], ["Karyawan contoh B", 2]]], ["Surat pengantar cuti", 8, 7, 1, 0, [["Karyawan contoh C", 2]]], ["Slip gaji", 5, 5, 0, 0, [["Karyawan contoh D", 2], ["Karyawan contoh E", 1]]]];
const guest = { kunjungan: 9, tamu: 22, hadir: 14, selesai: 6, menunggu: 2 };
const soso = { total: 6, ok: 4, no: 1 };
const dc = { baru: 7, unduh: 11, kategori: [["SOP", 3], ["Formulir", 2], ["Kebijakan", 1], ["Lainnya", 1]] };
const lms = { selesai: 31, nilai: 84.2 };
const complain = { total: 5, aktif: 3 };
const rab = { total: 12, approval: 4, disusun: 3 };
const aset = [["Surabaya SIER", 412], ["Pasuruan", 287]];
const bar = (v) => Math.round((v / Math.max(prf.total, 1)) * 100) + "%";
const sumRp = computed(() => prfDiv.reduce((s, r) => s + r[2], 0));
</script>

<template>
    <div class="flex flex-col gap-5 pt-1">
        <div><h2 class="da-h2">Laporan Bulanan: Aktivitas Modul</h2><p class="tk-sub">Periode: {{ mulai }} sampai {{ akhir }}</p></div>

        <div class="db-row">
            <section class="ds-card db-blk" aria-labelledby="db-prf">
                <header><h3 id="db-prf" class="prf-h">PRF: Status</h3><Badge variant="outline" class="ds-status" data-status="info">Pengadaan</Badge></header>
                <p class="db-big"><span>Total Diajukan</span><b>{{ fmt(prf.total) }}</b></p>
                <ul class="db-bars" aria-label="Status PRF">
                    <li v-for="b in prfBars" :key="b.key"><span class="db-bar-l">{{ b.label }}</span><span class="db-bar-t" aria-hidden="true"><i :data-tone="b.tone" :style="{ width: bar(prf.status[b.key]) }"></i></span><b>{{ prf.status[b.key] }}</b></li>
                </ul>
                <div class="db-two">
                    <div><p class="db-k">Divisi Teraktif (PRF)</p><p class="db-v">{{ prf.top }}</p><p class="tk-sub">Divisi dengan pengajuan PRF terbanyak periode ini.</p></div>
                    <div v-if="prf.oldest"><p class="db-k">PRF Terlama (Pending)</p><p class="db-v">{{ prf.oldest.no }}</p><p class="tk-sub"><Badge variant="outline" class="ds-status" data-status="bad">{{ prf.oldest.days }} Hari</Badge> {{ prf.oldest.status }}</p></div>
                </div>
            </section>

            <section class="ds-card db-blk" aria-labelledby="db-biaya">
                <header><h3 id="db-biaya" class="prf-h">PRF: Biaya per Divisi</h3><Badge variant="outline" class="ds-status" data-status="ok">Biaya</Badge></header>
                <div v-if="prfDiv.length" class="tk-tbl">
                    <Table style="min-width: 320px">
                        <TableCaption class="sr-only">Biaya PRF per divisi periode {{ mulai }} sampai {{ akhir }}. Data contoh.</TableCaption>
                        <TableHeader><TableRow><TableHead scope="col">Divisi</TableHead><TableHead scope="col" class="text-right">PRF</TableHead><TableHead scope="col" class="text-right">Total Biaya</TableHead></TableRow></TableHeader>
                        <TableBody>
                            <TableRow v-for="r in prfDiv" :key="r[0]"><TableCell>{{ r[0] }}</TableCell><TableCell class="text-right tabular-nums">{{ fmt(r[1]) }}</TableCell><TableCell class="text-right tabular-nums">{{ rp(r[2]) }}</TableCell></TableRow>
                            <TableRow><TableCell class="font-semibold">Jumlah</TableCell><TableCell class="text-right font-semibold tabular-nums">{{ fmt(prfDiv.reduce((s, r) => s + r[1], 0)) }}</TableCell><TableCell class="text-right font-semibold tabular-nums">{{ rp(sumRp) }}</TableCell></TableRow>
                        </TableBody>
                    </Table>
                </div>
                <p v-else class="tk-sub">Tidak ada PRF pada periode ini</p>
            </section>
        </div>

        <div class="db-row">
            <section class="ds-card db-blk" aria-labelledby="db-twr">
                <header><h3 id="db-twr" class="prf-h">TWR: Technical Work Request</h3></header>
                <div class="db-stats">
                    <StatCard label="Total" :value="twr.total" />
                    <StatCard v-for="s in twr.stat" :key="s[0]" :label="s[0]" :value="s[1]" :tone="s[2]" />
                </div>
                <div v-if="twr.plant.length"><p class="db-k">Per Plant</p><ul class="db-chips"><li v-for="p in twr.plant" :key="p[0]">{{ p[0] }} <b>{{ p[1] }}</b></li></ul></div>
            </section>
            <section class="ds-card db-blk" aria-labelledby="db-book">
                <header><h3 id="db-book" class="prf-h">Booking Fasilitas</h3><Badge variant="outline" class="ds-status" data-status="info">Booking</Badge></header>
                <div class="db-stats"><StatCard label="Disetujui" :value="booking.approved" tone="ok" /><StatCard label="Menunggu" :value="booking.pending" tone="wait" /><StatCard label="Ditolak" :value="booking.rejected" tone="bad" /></div>
                <div v-if="booking.fasilitas.length"><p class="db-k">Fasilitas Terpopuler</p><ul class="db-list"><li v-for="f in booking.fasilitas" :key="f[0]"><span>{{ f[0] }}</span><b>{{ f[1] }}</b></li></ul></div>
            </section>
        </div>

        <section class="ds-card db-blk" aria-labelledby="db-emp">
            <header><h3 id="db-emp" class="prf-h">Dokumen Ketenagaan</h3><Badge variant="outline" class="ds-status" data-status="info">HRGA</Badge></header>
            <ul v-if="emp.length" class="db-emp">
                <li v-for="e in emp" :key="e[0]">
                    <p class="db-k">{{ e[0] }}</p>
                    <p class="db-v">{{ fmt(e[1]) }}</p>
                    <p class="db-sts"><span data-tone="ok">Disetujui {{ e[2] }}</span><span data-tone="wait">Menunggu {{ e[3] }}</span><span data-tone="bad">Ditolak {{ e[4] }}</span></p>
                    <p v-if="e[5].length" class="tk-sub">Paling sering: <template v-for="(u, i) in e[5]" :key="u[0]">{{ i ? ", " : "" }}{{ u[0] }} ({{ u[1] }})</template></p>
                </li>
            </ul>
            <p v-else class="tk-sub">Tidak ada dokumen pada periode ini</p>
        </section>

        <div class="db-grid">
            <section class="ds-card db-blk" aria-labelledby="db-guest"><header><h3 id="db-guest" class="prf-h">Kunjungan Tamu</h3></header>
                <p class="db-big"><span>Kunjungan</span><b>{{ guest.kunjungan }}</b></p>
                <ul class="db-list"><li><span>Total Tamu</span><b>{{ guest.tamu }}</b></li><li><span>Sudah Datang</span><b>{{ guest.hadir }}</b></li><li><span>Selesai</span><b>{{ guest.selesai }}</b></li><li><span>Menunggu</span><b>{{ guest.menunggu }}</b></li></ul>
            </section>
            <section class="ds-card db-blk" aria-labelledby="db-ann"><header><h3 id="db-ann" class="prf-h">Pengumuman</h3></header>
                <p class="db-big"><span>Pengumuman Dibuat</span><b>8</b></p>
            </section>
            <section class="ds-card db-blk" aria-labelledby="db-soso"><header><h3 id="db-soso" class="prf-h">Sosialisasi</h3></header>
                <p class="db-big"><span>Total Permintaan</span><b>{{ soso.total }}</b></p>
                <ul class="db-list"><li><span>Disetujui</span><b>{{ soso.ok }}</b></li><li><span>Ditolak</span><b>{{ soso.no }}</b></li></ul>
            </section>
            <section class="ds-card db-blk" aria-labelledby="db-dc"><header><h3 id="db-dc" class="prf-h">Document Control</h3></header>
                <p class="db-big"><span>Dokumen Baru</span><b>{{ dc.baru }}</b></p>
                <ul class="db-list"><li><span>Permintaan Download</span><b>{{ dc.unduh }}</b></li></ul>
                <ul class="db-chips"><li v-for="k in dc.kategori" :key="k[0]">{{ k[0] }} <b>{{ k[1] }}</b></li></ul>
            </section>
            <section class="ds-card db-blk" aria-labelledby="db-lms"><header><h3 id="db-lms" class="prf-h">LMS</h3></header>
                <p class="db-big"><span>Course Selesai</span><b>{{ lms.selesai }}</b></p>
                <ul class="db-list"><li><span>Rata-rata Nilai</span><b>{{ String(lms.nilai).replace(".", ",") }}</b></li></ul>
            </section>
            <section class="ds-card db-blk" aria-labelledby="db-cmp"><header><h3 id="db-cmp" class="prf-h">Complain</h3></header>
                <p class="db-big"><span>Total Complain</span><b>{{ complain.total }}</b></p>
                <ul class="db-list"><li><span>Masih Aktif</span><b>{{ complain.aktif }}</b></li></ul>
            </section>
            <section class="ds-card db-blk" aria-labelledby="db-rab"><header><h3 id="db-rab" class="prf-h">RAB / Budget</h3></header>
                <p class="db-big"><span>Total RAB</span><b>{{ rab.total }}</b></p>
                <ul class="db-list"><li><span>Dalam Approval</span><b>{{ rab.approval }}</b></li><li><span>Disusun</span><b>{{ rab.disusun }}</b></li></ul>
            </section>
            <section class="ds-card db-blk" aria-labelledby="db-aset"><header><h3 id="db-aset" class="prf-h">Aset per Plant</h3></header>
                <ul v-if="aset.length" class="db-list"><li v-for="a in aset" :key="a[0]"><span>{{ a[0] }}</span><b>{{ fmt(a[1]) }}</b></li></ul>
                <p v-else class="tk-sub">Tidak ada data aset</p>
            </section>
        </div>
    </div>
</template>
