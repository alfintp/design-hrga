<script setup>
import { DialogClose, DialogDescription, DialogTitle } from "reka-ui";
import { X } from "lucide-vue-next";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import AppTabs from "./AppTabs.vue";
import { hrefFor } from "@/shims/router-state.js";

/*
 * Isi detail satu data untuk ModulPage. Dipakai dua cara dengan isi yang sama: di dalam dialog (dialog = true) atau sebagai
 * halaman sendiri (dialog = false), tergantung apakah halaman aslinya membuka modal atau berpindah halaman.
 */
const props = defineProps({
    cfg: { type: Object, required: true },
    row: { type: Object, required: true },
    actions: { type: Array, default: () => [] },
    picked: { type: Array, default: () => [] },
    dtab: { type: String, default: undefined },
    dialog: { type: Boolean, default: true },
});
const emit = defineEmits(["update:picked", "update:dtab", "close", "ask", "edit", "item"]);
const d = props.cfg.detail;
const toneOf = (t) => t || "info";
const allPicked = (n) => n > 0 && props.picked.length === n;
const togglePick = (i, on) => emit("update:picked", on ? [...new Set([...props.picked, i])].sort((a, b) => a - b) : props.picked.filter((x) => x !== i));
const toggleAll = (n, on) => emit("update:picked", on ? Array.from({ length: n }, (_, i) => i) : []);
</script>

<template>
    <header v-if="dialog" class="prf-dh">
        <div class="min-w-0">
            <div class="prf-dh-t">
                <DialogTitle class="prf-dh-n">{{ d.title(row) }}</DialogTitle>
                <Badge v-for="b in d.badges?.(row) || []" :key="b.label" variant="outline" class="ds-status" :data-status="toneOf(b.tone)">{{ b.label }}</Badge>
            </div>
            <DialogDescription id="mp-meta" class="prf-meta">{{ d.meta(row) }}</DialogDescription>
        </div>
        <DialogClose as-child><button type="button" class="ds-icon-btn" aria-label="Tutup detail"><X aria-hidden="true" /></button></DialogClose>
    </header>
    <p v-else-if="d.badges?.(row)?.length" class="mp-pbadges"><Badge v-for="b in d.badges(row)" :key="b.label" variant="outline" class="ds-status" :data-status="toneOf(b.tone)">{{ b.label }}</Badge></p>
    <div class="prf-body">
        <AppTabs v-if="d.tabs" :model-value="dtab" :tabs="d.tabs.map((t) => ({ value: t.key, label: t.label }))" label="Bagian detail" class="mp-dtabs" @update:model-value="emit('update:dtab', $event)" />
        <template v-for="(s, si) in d.sections" :key="si">
            <section v-if="(!s.show || s.show(row)) && (!d.tabs || s.tab === dtab)" :aria-labelledby="s.title ? 'mp-s' + si : undefined">
                <h3 v-if="s.title" :id="'mp-s' + si" class="prf-h">{{ typeof s.title === "function" ? s.title(row) : s.title }}</h3>
                <dl v-if="s.kind === 'dl'" class="tw-dl"><div v-for="[l, v] in s.items(row)" :key="l"><dt>{{ l }}</dt><dd>{{ v }}</dd></div></dl>
                <ul v-else-if="s.kind === 'chips'" class="mp-chips"><li v-for="ch in s.items(row)" :key="ch.label"><Badge variant="outline" class="ds-status" :data-status="toneOf(ch.tone)">{{ ch.label }}</Badge></li></ul>
                <p v-else-if="s.kind === 'text'" class="tk-pre">{{ s.text(row) }}</p>
                <div v-else-if="s.kind === 'note'" class="tk-note" :data-tone="s.tone || 'info'">{{ s.text(row) }}</div>
                <div v-else-if="s.kind === 'table'" class="tk-tbl">
                    <Table :style="{ minWidth: (s.minWidth || 560) + 'px' }">
                        <TableCaption class="sr-only">{{ typeof s.title === "function" ? s.title(row) : s.title }}. Data contoh.</TableCaption>
                        <TableHeader><TableRow>
                            <TableHead v-if="s.selectable" scope="col" class="w-11"><label class="inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center"><input type="checkbox" class="h-4 w-4 rounded" :checked="allPicked(s.rows(row).length)" :aria-label="'Pilih semua baris pada ' + (typeof s.title === 'function' ? s.title(row) : s.title)" @change="toggleAll(s.rows(row).length, $event.target.checked)" /></label></TableHead>
                            <TableHead v-for="(h, hi) in s.head" :key="h" scope="col" :class="{ 'text-right': s.num?.includes(hi) }">{{ h }}</TableHead>
                        </TableRow></TableHeader>
                        <TableBody>
                            <TableRow v-for="(r, ri) in s.rows(row)" :key="ri" :aria-selected="s.selectable ? picked.includes(ri) : undefined">
                                <TableCell v-if="s.selectable"><label class="inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center"><input type="checkbox" class="h-4 w-4 rounded" :checked="picked.includes(ri)" :aria-label="'Pilih ' + r[1]" @change="togglePick(ri, $event.target.checked)" /></label></TableCell>
                                <TableCell v-for="(cell, ci) in r" :key="ci" :class="{ 'text-right tabular-nums': s.num?.includes(ci), 'font-semibold': ci === 1 && s.boldSecond }">{{ cell }}</TableCell>
                            </TableRow>
                            <TableRow v-if="s.foot"><TableCell v-if="s.selectable"></TableCell><TableCell v-for="(cell, ci) in s.foot(row)" :key="ci" class="font-semibold" :class="{ 'text-right tabular-nums': s.num?.includes(ci) }">{{ cell }}</TableCell></TableRow>
                        </TableBody>
                    </Table>
                </div>
                <ol v-else-if="s.kind === 'steps'" class="prf-flow">
                    <li v-for="(st, k) in s.steps(row)" :key="st.label" :data-state="st.state === 'done' ? 'approved' : st.state === 'current' ? 'current' : st.state">
                        <span class="prf-flow-n" aria-hidden="true">{{ k + 1 }}</span>
                        <div>
                            <p class="prf-flow-l">{{ st.label }}<Badge variant="outline" class="ds-status" :data-status="st.state === 'done' ? 'ok' : st.state === 'current' ? 'wait' : st.state === 'bad' ? 'bad' : 'info'">{{ { done: "Selesai", current: "Tahap saat ini", todo: "Menunggu", bad: "Ditolak" }[st.state] }}</Badge></p>
                            <p v-if="st.sub" class="tk-sub">{{ st.sub }}</p>
                        </div>
                    </li>
                </ol>
                <ul v-else-if="s.kind === 'list'" class="dh-ap">
                    <li v-for="(it, k) in s.items(row)" :key="k"><div><p class="prf-flow-l">{{ it.head }}<Badge v-if="it.badge" variant="outline" class="ds-status" :data-status="toneOf(it.badge.tone)">{{ it.badge.label }}</Badge></p><p v-if="it.body" class="tk-sub">{{ it.body }}</p></div><Button v-if="it.action" type="button" size="sm" variant="outline" @click="emit('item', it.action)">{{ it.action.label }}</Button></li>
                </ul>
            </section>
        </template>
    </div>
    <footer class="prf-df">
        <Button type="button" variant="outline" @click="emit('close')">{{ dialog ? "Tutup" : "Kembali ke daftar" }}</Button>
        <div v-if="actions.length" class="prf-df-r">
            <template v-for="a in actions" :key="a.key">
                <Button v-if="a.page" as="a" :variant="a.variant || 'default'" :href="hrefFor('/halaman/' + a.page)"><component :is="a.icon" v-if="a.icon" aria-hidden="true" />{{ a.label }}</Button>
                <Button v-else-if="a.edit" type="button" :variant="a.variant || 'default'" @click="emit('edit')"><component :is="a.icon" v-if="a.icon" aria-hidden="true" />{{ a.label }}</Button>
                <Button v-else type="button" :variant="a.variant || 'default'" :disabled="a.needPick && !picked.length" @click="emit('ask', a)"><component :is="a.icon" v-if="a.icon" aria-hidden="true" />{{ a.label }}</Button>
            </template>
        </div>
    </footer>
</template>
