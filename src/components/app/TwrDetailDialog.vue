<script setup>
import { DialogClose, DialogContent, DialogDescription, DialogOverlay, DialogPortal, DialogRoot, DialogTitle } from "reka-ui";
import { Check, X } from "lucide-vue-next";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DEST, PELAPOR, PLAN_STATUS, STATUS, TINDAKAN, dateTime, dayOf, isExpired, statusOf } from "@/pages/twr.js";

/*
 * Detail laporan TWR (dipakai halaman pelapor dan Admin TWR). Menampilkan info fasilitas, keterangan, tanggapan admin, dan
 * rencana kerja berurutan. Rencana "Close by user" yang sudah dikerjakan hanya bisa ditutup oleh pelapor (tombol konfirmasi
 * muncul bila admin=false dan laporan milik pengguna). Admin bisa menyelesaikan rencana yang sedang berjalan.
 */
const props = defineProps({ report: { type: Object, default: null }, admin: { type: Boolean, default: false } });
const emit = defineEmits(["close", "confirm", "complete", "process", "read", "unlock"]);
const tind = (v) => TINDAKAN.find((t) => t.value === v)?.label || "";
const mine = (r) => r.reporter === PELAPOR;
</script>

<template>
    <DialogRoot :open="!!report" @update:open="(v) => !v && emit('close')">
        <DialogPortal>
            <DialogOverlay class="ds-dlg-overlay" />
            <DialogContent v-if="report" class="ds-dlg ds-dlg--vA prf-dlg" aria-describedby="tw-dm">
                <header class="prf-dh">
                    <div class="min-w-0">
                        <div class="prf-dh-t">
                            <DialogTitle class="prf-dh-n">{{ report.fasilitas }}</DialogTitle>
                            <Badge variant="outline" class="ds-status" :data-status="STATUS[statusOf(report)].tone">{{ STATUS[statusOf(report)].label }}</Badge>
                            <Badge v-if="isExpired(report)" variant="outline" class="ds-status" data-status="bad">Kadaluarsa</Badge>
                        </div>
                        <DialogDescription id="tw-dm" class="prf-meta">{{ report.id }} / {{ DEST[report.dest] }} / {{ report.reporter }} ({{ report.division }}) / {{ dateTime(report.at) }}</DialogDescription>
                    </div>
                    <DialogClose as-child><button type="button" class="ds-icon-btn" aria-label="Tutup detail"><X aria-hidden="true" /></button></DialogClose>
                </header>

                <div class="prf-body">
                    <dl class="tw-dl">
                        <div><dt>Fasilitas / Mesin</dt><dd>{{ report.fasilitas }}</dd></div>
                        <div><dt>Kategori</dt><dd>{{ report.kategori }}</dd></div>
                        <div><dt>Plant &amp; Area</dt><dd>{{ report.plant }}, {{ report.area }}</dd></div>
                        <div><dt>Jenis Kerusakan</dt><dd>{{ report.jenis }}</dd></div>
                        <div><dt>Pelapor</dt><dd>{{ report.reporter }}</dd></div>
                        <div><dt>Tanggal Dilaporkan</dt><dd>{{ dayOf(report.at) }}</dd></div>
                    </dl>
                    <section><h3 class="prf-h">Keterangan Kerusakan</h3><p class="tk-pre">{{ report.keterangan }}</p><p v-if="report.catatan" class="tk-sub">Catatan Tambahan Pelapor: {{ report.catatan }}</p></section>

                    <section v-if="isExpired(report)" class="tk-note" data-tone="bad" role="status"><p class="tk-note-t">Kadaluarsa (harus dibuka Admin IT)</p><p class="tk-sub">Laporan ini menunggu tindakan lebih dari empat hari, jadi terkunci. Tombol Proses baru aktif setelah kuncinya dibuka.</p></section>

                    <section v-if="report.tindakan" class="tk-note" data-tone="info" aria-label="Detail tindakan admin">
                        <p class="tk-note-t">Detail Tindakan Admin: {{ tind(report.tindakan) }}</p>
                        <p v-if="report.delegasi" class="tk-sub">Didelegasikan Ke: {{ report.delegasi }}</p>
                        <p v-if="report.vendor" class="tk-sub">Vendor: {{ report.vendor }}</p>
                        <p v-if="report.adminNote" class="tk-sub">Catatan Admin: {{ report.adminNote }}</p>
                    </section>

                    <section v-if="report.plans.length" aria-labelledby="tw-plans">
                        <h3 id="tw-plans" class="prf-h">Rencana Pengerjaan ({{ report.plans.filter((p) => p.status === "done").length }} dari {{ report.plans.length }} selesai)</h3>
                        <ol class="tw-plans">
                            <li v-for="(p, i) in report.plans" :key="p.id" :data-st="p.status">
                                <span class="prf-st-n" aria-hidden="true"><Check v-if="p.status === 'done'" /><template v-else>{{ i + 1 }}</template></span>
                                <div class="prf-st-b">
                                    <p class="prf-st-t">{{ p.jenis }}
                                        <Badge variant="outline" class="ds-status" :data-status="PLAN_STATUS[p.status].tone">{{ PLAN_STATUS[p.status].label }}</Badge>
                                        <Badge v-if="p.closeByUser" variant="outline" class="ds-status" data-status="info">Close by user</Badge>
                                    </p>
                                    <p class="tk-sub">Deadline {{ dayOf(new Date(p.deadline)) }}<template v-if="p.catatan"> / {{ p.catatan }}</template></p>
                                    <p v-if="p.doneNote" class="tk-sub">Catatan Penyelesaian: {{ p.doneNote }}</p>
                                    <div v-if="p.status === 'awaiting'" class="prf-st-a">
                                        <Button v-if="!admin && mine(report)" type="button" size="sm" variant="default" @click="emit('confirm', p)"><Check aria-hidden="true" />Konfirmasi selesai</Button>
                                        <span v-else class="tk-sub">Hanya pelapor ({{ report.reporter }}) yang dapat menutup rencana ini.</span>
                                    </div>
                                    <div v-else-if="admin && p.status === 'doing'" class="prf-st-a"><Button type="button" size="sm" variant="default" @click="emit('complete', p)">Selesaikan rencana</Button></div>
                                </div>
                            </li>
                        </ol>
                    </section>
                    <p v-else class="tk-sub">Belum ada rencana kerja. Laporan menunggu tindakan admin.</p>
                </div>

                <footer class="prf-df">
                    <Button type="button" variant="outline" @click="emit('close')">Tutup</Button>
                    <div v-if="admin && isExpired(report)" class="prf-df-r"><Button type="button" variant="default" @click="emit('unlock')">Buka Kunci (Admin IT)</Button></div>
                    <div v-else-if="admin && statusOf(report) === 'pending'" class="prf-df-r">
                        <Button v-if="!report.read" type="button" variant="outline" @click="emit('read')">Tandai sudah dibaca</Button>
                        <Button type="button" variant="default" @click="emit('process')">Proses laporan</Button>
                    </div>
                </footer>
            </DialogContent>
        </DialogPortal>
    </DialogRoot>
</template>
