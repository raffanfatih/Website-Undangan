# Undangan Syukuran Khitanan Arturo Al Abqari Nasi

Website undangan satu halaman berbasis HTML, CSS, dan JavaScript murni. Tidak memerlukan backend atau proses build.

## Menjalankan secara lokal

Buka `index.html` langsung di browser. Untuk pengujian lokal melalui server statis, dari folder proyek jalankan:

```sh
python3 -m http.server 8000
```

Lalu buka [http://localhost:8000](http://localhost:8000).

## Foto Arturo

Foto yang disertakan berada di `assets/arturo.jpg`. Untuk menggantinya, letakkan foto lain dengan nama `arturo.jpg` di folder `assets/` (atau ubah atribut `src` pada elemen foto di `index.html`). Jika file tidak ada atau gagal dibaca, placeholder tetap ditampilkan.

## Musik instrumental

Musik bersifat opsional. Letakkan file MP3 bernama `music-instrumental.mp3` di `assets/`, sehingga path lengkapnya menjadi `assets/music-instrumental.mp3`. Musik akan dicoba diputar setelah amplop diketuk, dan dapat di-mute/unmute lewat ikon speaker. Jika file belum tersedia, undangan tetap berfungsi dan kontrol audio memberi tahu bahwa musik belum tersedia. Untuk mengganti nama file, ubah `src` pada elemen `<audio>` di `index.html`.

## Deploy ke Vercel atau Netlify

Unggah folder `arturo-invitation` sebagai proyek static site atau hubungkan repository yang berisi folder tersebut. Atur folder proyek/root directory ke `arturo-invitation`; tidak diperlukan build command, dan output/publish directory adalah folder yang sama (`.`). Pastikan `index.html`, `style.css`, `script.js`, dan folder `assets/` ikut di-deploy. Pada Vercel, pilih preset **Other** tanpa build command; pada Netlify, kosongkan build command dan gunakan `.` sebagai publish directory.
