import PvDialog from "./previews/PvDialog.vue";
import PvDropdown from "./previews/PvDropdown.vue";
import PvFilter from "./previews/PvFilter.vue";
import PvIsian from "./previews/PvIsian.vue";
import PvKartu from "./previews/PvKartu.vue";
import PvKerangka from "./previews/PvKerangka.vue";
import PvMasuk from "./previews/PvMasuk.vue";
import PvPagination from "./previews/PvPagination.vue";
import PvStatus from "./previews/PvStatus.vue";
import PvTab from "./previews/PvTab.vue";
import PvTabel from "./previews/PvTabel.vue";
import PvToast from "./previews/PvToast.vue";
import PvTombol from "./previews/PvTombol.vue";

/*
 * Daftar komponen di lab. dims = dimensi pilihan yang berlaku untuk komponen ini (lihat src/design/options.js).
 * flush: pratinjau tanpa jarak tepi (untuk kerangka halaman penuh).
 */
export const COMPONENTS = [
    { id: "tombol", title: "Tombol", dims: [], intro: "Aksi utama dan pendukung. Tombol utama berupa solid warna aksen (gaya tetap). Satu tombol utama per area.", preview: PvTombol },
    { id: "status", title: "Label status", dims: ["bd"], intro: "Menunggu, Disetujui, Ditolak. Selalu ada teks, bukan hanya warna.", preview: PvStatus },
    { id: "isian", title: "Kolom isian", dims: [], intro: "Gaya tetap: berkotak. Label selalu terlihat di atas kolom. Galat ditandai teks, garis merah, dan aria-invalid.", preview: PvIsian },
    { id: "dropdown", title: "Dropdown", dims: [], intro: "Gaya tetap: cari dan pilih. Ketik untuk menyaring, panah dan Enter untuk memilih.", preview: PvDropdown },
    { id: "filter", title: "Filter", dims: [], intro: "Gaya tetap: bar sebaris. Pencarian dan filter bekerja pada daftar contoh di bawah bar.", preview: PvFilter },
    { id: "tabel", title: "Tabel", dims: ["tb", "dn"], intro: "Kolom penentu keputusan di depan. Gaya baris dan kepadatan dipilih terpisah.", preview: PvTabel },
    { id: "pagination", title: "Pagination", dims: ["pgn"], intro: "Berpindah halaman daftar, dengan jumlah baris per halaman.", preview: PvPagination },
    { id: "tab", title: "Tab", dims: ["tab"], intro: "Berpindah antar kelompok data di halaman yang sama.", preview: PvTab },
    { id: "dialog", title: "Dialog konfirmasi", dims: ["dlg"], intro: "Keputusan penting dikonfirmasi dulu. Setuju, tolak (alasan wajib), hapus. Coba hasil berhasil dan gagal.", preview: PvDialog },
    { id: "toast", title: "Toast", dims: ["tst", "tps"], intro: "Umpan balik singkat yang hilang sendiri. Coba berhasil, gagal, perlu perhatian, info, dan Urungkan.", preview: PvToast },
    { id: "kerangka", title: "Sidebar dan header", dims: ["sb", "gr", "p4"], intro: "Kerangka halaman, header menyatu dengan halaman. Posisi logo 4PRO bisa dipilih. Menu aktif ditandai latar dan garis kiri (gaya tetap) dan aria-current, tetap terlihat saat diciutkan jadi ikon. Cari menu dengan Ctrl+K, tanpa mouse.", preview: PvKerangka, flush: true },
    { id: "masuk", title: "Halaman masuk", dims: [], intro: "Dua bagian: panel merek 4PRO di kiri, form di kanan. Kata sandi bisa ditampilkan, galat per kolom, dan akun contoh untuk dicoba.", preview: PvMasuk },
    { id: "kartu", title: "Kartu dan pemberitahuan", dims: [], intro: "Mengikuti tema dan bentuk, belum punya pilihan sendiri.", preview: PvKartu },
];
