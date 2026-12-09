# Aturan Kerja untuk Claude

1. **Jelaskan setiap perubahan.** Setelah mengubah sesuatu, sebutkan file apa yang diubah, apa isi perubahannya, dan alasannya.
2. **Kerjakan hanya yang diminta.** Jangan mengubah kode, file, atau konfigurasi lain di luar permintaan, supaya bagian lain tidak ikut terdampak.
3. **Tanya dulu jika ragu.** Jika permintaan masih rancu atau tidak pasti, tanyakan kepastiannya terlebih dahulu sebelum mengeksekusi.
4. **Pakai skill antislop.** Di awal setiap tugas yang menyentuh tampilan atau teks yang dibaca pengguna, panggil skill `antislop`, `antislop-ui`, `antislop-human`, dan `antislop-copywriting` sebelum mulai mengubah. Panggil lagi bila percakapan sudah diringkas dan isi skill tidak lagi terlihat.
