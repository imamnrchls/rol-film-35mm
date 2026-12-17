# Rol Film 35mm

Rol Film 35mm adalah template undangan pernikahan statis bergaya fotografi analog (*Kodak Portra 400 × Light-Table Romance*) untuk pasangan Gen Z, dengan struktur berkas dan konvensi interaktif yang selaras dengan katalog Lembar Kabar. Nadia dan Raka, nama orang tua, kisah, lokasi, nomor rekening, dan detail acara merupakan konten contoh.

Buka `index.html` untuk pratinjau. Template ini tidak memerlukan *build step*. Jalankan melalui server HTTP lokal untuk pengujian RSVP dan audio yang optimal.

## Kustomisasi Undangan

- Di `index.html`, ubah nama pasangan, nama orang tua, kisah 3-bingkai (*contact sheet*), tanggal, lokasi, tautan Google Maps, batas RSVP, dan metadata halaman. Pastikan atribut `datetime` sinkron dengan tanggal yang ditampilkan; hitung mundur membaca `datetime` pada `#akad-time` beserta zona waktunya.
- Di `pernikahan.ics`, perbarui judul acara, lokasi, deskripsi, serta waktu mulai dan selesai dalam UTC.
- Di `styles.css`, sesuaikan palet warna (`--paper`, `--film`, `--amber`, `--safelight`) dan tipografi pada blok `:root`.
- Personalisasi nama tamu melalui query parameter seperti `?to=Ibu%20Dewi`. Tautan langsung ke bagian tertentu seperti `?to=Ibu%20Dewi#rsvp` akan langsung membuka bagian tersebut.
- Untuk pratinjau katalog, gunakan `?a=Nadia&b=Raka` guna mengganti nama panggilan, inisial monogram, judul tab, dan tagar pasangan (`#NadiaRaka35mm`) secara otomatis.
- **Sebelum publikasi, ganti nomor rekening contoh dan alamat pengiriman kado** di bagian “Tanda Kasih”. Setiap tombol salin membaca nilai pada atribut `data-copy`.
- RSVP dan ucapan tersimpan di `localStorage` browser saat ini. Ubah `storagePrefix` di `invitation.js` saat memakai template untuk acara berbeda, atau hubungkan form ke layanan backend sebelum publikasi.

## Motion & Pengalaman Analog

- Sampul minimalis menampilkan foto lengkung (*sculptural arch*) dengan *35mm light-leak* halus dan stempel tanggal kuarsa `'27 07 24`, serta dapat di-scroll dengan mulus pada semua ukuran layar.
- Mengetuk “Buka Undangan” memicu transisi sinematik 35mm (*Gulungan Pertama*): suara klik *shutter* SLR dua tahap, *Kodak exposure bloom* hangat, rel perforasi 35mm vertikal, tarik film 24fps, pembukaan *projector gate* ber-fokus (*rack-focus*), dan cetak monogram dari warna *safelight* merah.
- Bagian **Galeri Prewedding** hadir di atas **Meja Cahaya (*Light-Table*)** gelap hangat di mana bingkai aktif menyala terang dan mendukung geser sentuh (*swipe*), *thumbnail* strip film berlubang, tombol `Jeda tayangan`, dan *lightbox* berstempel tanggal.
- RSVP dengan pilihan **Hadir** otomatis menampilkan **Kartu Tamu 35mm** berlubang (*notched ticket*) lengkap dengan kode `EXP` dan QR.
- Seluruh animasi menghormati preferensi `prefers-reduced-motion`.

## Musik Latar

- Musik dimulai saat tamu mengetuk “Buka Undangan” (selaras dengan transisi proyektor 35mm) dan dijeda otomatis ketika tab tidak aktif.
- Undangan ini memutar berkas lokal `assets/gymnopedie-no-1.mp3`: [**Gymnopédie No. 1** (Erik Satie) — dibawakan oleh Kevin MacLeod](https://commons.wikimedia.org/wiki/File:Gymnopedie_No._1_(ISRC_USUAN1100787).mp3) di bawah lisensi [Creative Commons Attribution 3.0 Unported (CC BY 3.0)](https://creativecommons.org/licenses/by/3.0/).
- Untuk mengganti lagu, ganti berkas pada atribut `src` di `<audio id="bg-music">` dalam `index.html` dan perbarui kredit musik di footer. Jika berkas audio tidak ditemukan, undangan tetap menyediakan cadangan *Web Audio* bawaan.
