<script setup>
import { computed, nextTick, ref, watch } from "vue";
import {
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogOverlay,
    AlertDialogPortal,
    AlertDialogRoot,
    AlertDialogTitle,
} from "reka-ui";
import { CircleAlert, CircleCheck, OctagonX, Trash2, X } from "lucide-vue-next";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

/*
 * Dialog konfirmasi untuk keputusan di aplikasi HRGA: setujui, tolak (alasan wajib), hapus draf.
 * variant: A tengah standar, B tengah dengan ikon, C panel samping.
 * Dibangun dari AlertDialog reka-ui (fokus terkunci, Escape menutup, fokus kembali ke pemicu).
 * simulateFail (untuk uji tampilan): menekan tombol keputusan menampilkan "Menyimpan..." sebentar lalu pesan gagal di dalam dialog
 * dan dialog tetap terbuka, tombol berubah jadi "Coba lagi". Tanpa simulateFail, keputusan langsung terkirim lewat event confirm.
 */
const props = defineProps({
    modelValue: { type: Boolean, default: false },
    kind: { type: String, default: "setuju" },
    variant: { type: String, default: "A" },
    // frasa sasaran keputusan, mis. "dokumen DOK-0001 (contoh)" atau "3 dokumen terpilih"
    target: { type: String, default: "dokumen" },
    simulateFail: { type: Boolean, default: false },
});
const emit = defineEmits(["update:modelValue", "confirm"]);

const KINDS = {
    setuju: {
        title: (t) => `Setujui ${t}?`,
        desc: "Pemohon akan menerima pemberitahuan setelah keputusan disimpan.",
        confirm: "Setujui dokumen",
        icon: CircleCheck,
        tone: "ok",
        field: { label: "Catatan untuk pemohon (boleh dikosongkan)", required: false },
        danger: false,
        failDesc: "Koneksi ke server terputus, jadi persetujuan belum tersimpan. Dokumen tetap berstatus Menunggu.",
    },
    tolak: {
        title: (t) => `Tolak ${t}?`,
        desc: "Pemohon perlu tahu apa yang harus diperbaiki, jadi alasan penolakan wajib diisi.",
        confirm: "Tolak dokumen",
        icon: OctagonX,
        tone: "bad",
        field: { label: "Alasan penolakan", required: true },
        danger: true,
        failDesc: "Koneksi ke server terputus, jadi penolakan belum tersimpan. Alasan yang Anda tulis masih ada di sini.",
    },
    hapus: {
        title: () => "Hapus draf dokumen?",
        desc: "Draf yang dihapus tidak bisa dikembalikan. Dokumen yang sudah dikirim tidak ikut terhapus.",
        confirm: "Hapus draf",
        icon: Trash2,
        tone: "bad",
        field: null,
        danger: true,
        failDesc: "Draf belum terhapus karena server tidak merespons. Draf Anda masih aman.",
    },
};
const cfg = computed(() => KINDS[props.kind] || KINDS.setuju);

const reason = ref("");
const invalid = ref(false);
const area = ref(null);
const busy = ref(false);
const failed = ref(false);

watch(
    () => props.modelValue,
    (open) => {
        if (open) {
            reason.value = "";
            invalid.value = false;
            busy.value = false;
            failed.value = false;
        }
    }
);

async function confirm() {
    const f = cfg.value.field;
    if (f && f.required && reason.value.trim() === "") {
        invalid.value = true;
        await nextTick();
        area.value?.$el?.focus?.();
        return;
    }
    if (props.simulateFail) {
        busy.value = true;
        failed.value = false;
        await new Promise((r) => setTimeout(r, 700));
        busy.value = false;
        failed.value = true;
        return;
    }
    emit("confirm", { kind: props.kind, reason: reason.value.trim() });
    emit("update:modelValue", false);
}
</script>

<template>
    <AlertDialogRoot :open="modelValue" @update:open="emit('update:modelValue', $event)">
        <AlertDialogPortal>
            <AlertDialogOverlay class="ds-dlg-overlay" />
            <AlertDialogContent class="ds-dlg" :class="'ds-dlg--v' + variant" :data-tone="cfg.tone">
                <button v-if="variant === 'C'" type="button" class="ds-dlg-x" aria-label="Tutup panel" @click="emit('update:modelValue', false)">
                    <X aria-hidden="true" />
                </button>
                <div class="ds-dlg-head">
                    <span v-if="variant === 'B'" class="ds-dlg-ic" aria-hidden="true"><component :is="cfg.icon" /></span>
                    <div>
                        <AlertDialogTitle class="ds-dlg-title">{{ cfg.title(target) }}</AlertDialogTitle>
                        <AlertDialogDescription class="ds-dlg-desc">{{ cfg.desc }}</AlertDialogDescription>
                    </div>
                </div>

                <div v-if="cfg.field" class="ds-dlg-field">
                    <Label for="dlg-alasan">
                        {{ cfg.field.label }}
                        <template v-if="cfg.field.required">
                            <span style="color: hsl(var(--bad-ink))" aria-hidden="true"> *</span>
                            <span class="sr-only">(wajib diisi)</span>
                        </template>
                    </Label>
                    <Textarea
                        id="dlg-alasan"
                        ref="area"
                        v-model="reason"
                        :aria-invalid="invalid ? 'true' : undefined"
                        :aria-describedby="invalid ? 'dlg-alasan-err' : undefined"
                        :required="cfg.field.required"
                        placeholder="Tulis dengan singkat dan jelas"
                    />
                    <p v-if="invalid" id="dlg-alasan-err" class="ds-dlg-err">Alasan penolakan belum diisi. Tulis apa yang perlu diperbaiki pemohon.</p>
                </div>

                <Alert v-if="failed" variant="destructive" class="ds-alert" data-status="bad" role="alert">
                    <CircleAlert class="h-4 w-4" aria-hidden="true" />
                    <AlertTitle>Gagal menyimpan keputusan</AlertTitle>
                    <AlertDescription>{{ cfg.failDesc }} Coba lagi, atau tutup dan ulangi nanti.</AlertDescription>
                </Alert>

                <div class="ds-dlg-foot">
                    <AlertDialogCancel as-child>
                        <Button type="button" variant="outline">Batal</Button>
                    </AlertDialogCancel>
                    <Button type="button" :variant="cfg.danger ? 'destructive' : 'default'" :disabled="busy" @click="confirm">{{ busy ? "Menyimpan..." : failed ? "Coba lagi" : cfg.confirm }}</Button>
                </div>
            </AlertDialogContent>
        </AlertDialogPortal>
    </AlertDialogRoot>
</template>
