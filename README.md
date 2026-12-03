# Omah Jogja

Katalog rumah, vila, dan tanah di Yogyakarta dan sekitarnya dari [@omahjogja_ig](https://www.instagram.com/omahjogja_ig/). Situs ini dapat dihosting sebagai situs statis dan tidak memerlukan proses build.

## Pratinjau lokal

Jalankan server HTTP dari akar repositori, misalnya `python -m http.server 8000`, lalu buka `http://localhost:8000`.

## Memperbarui katalog

Edit `listings.js` dan simpan foto di `assets/rumah/` dengan nama `<slug>-1.jpg`, `<slug>-2.jpg`, dan seterusnya sesuai urutan daftar `photos`. Isi tanggal dan kode unggahan pada `date` dan `posts`. Gunakan `postType: "reel"` untuk sumber Reels. Jenis properti bawaan adalah rumah. Gunakan `type: "vila"` atau `type: "tanah"` untuk jenis lainnya. Isi harga total dalam rupiah, atau gunakan `null` saat harga perlu ditanyakan. Isi `unitPrice` jika sumber mencantumkan harga per meter persegi. Spesifikasi yang belum diketahui boleh dikosongkan.

Harga dan keterangan yang ditampilkan mengacu pada unggahan masing-masing properti. Tautan DM membantu pengunjung mengonfirmasi harga dan ketersediaan terkini.

## Publikasi

GitHub Pages menerbitkan berkas statis dari akar branch `main`. Untuk GPT Site, jalankan `node scripts/build-static.mjs` untuk menyiapkan salinan berkas publik di `dist/`. Konfigurasi GPT Site tersimpan di `.openai/hosting.json`.
