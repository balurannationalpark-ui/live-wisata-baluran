# Live CCTV Wisata Taman Nasional Baluran - Situbondo

Situs statis untuk memantau kondisi objek wisata Taman Nasional Baluran (Pintu Masuk Batangan, Savana Bekol, Hutan Evergreen, Pantai Bama, dan lainnya) melalui CCTV langsung. Di-hosting gratis dengan **GitHub Pages**.

## Fitur
- Grid kamera responsif (HP, tablet, desktop) dengan tombol **Perbesar**.
- Mendukung sumber **YouTube Live**, **HLS (.m3u8)**, **MJPEG**, **snapshot JPG** berkala, dan **iframe** embed.
- Status per kamera: LIVE, PERBAIKAN, TIDAK AKTIF, SEGERA HADIR. Kamera yang gagal dimuat otomatis ditandai tidak aktif.
- Filter per area, jam WIB, ringkasan status, info kunjungan, dan etika berkunjung.

## Cara menambah / mengubah kamera
Semua pengaturan ada di **`config.js`**. Edit langsung di GitHub (klik file → ikon pensil → *Commit changes*); situs akan diperbarui otomatis dalam 1–2 menit.

```js
{
  id: "savana-bekol",
  name: "Savana Bekol",
  area: "Bekol",
  description: "Hamparan savana ikonik.",
  type: "youtube",          // youtube | hls | mjpeg | snapshot | iframe
  src: "ID_VIDEO_ATAU_URL",
  status: "online",         // online | maintenance | offline
}
```

### Rekomendasi sumber stream
CCTV IP (Hikvision, Dahua, dll.) umumnya mengeluarkan **RTSP**, yang tidak bisa diputar langsung di browser. Pilihan termudah:

1. **YouTube Live (paling mudah dan gratis)**: kirim RTSP ke YouTube dengan encoder (OBS, atau fitur RTMP pada NVR), lalu isi `type: "youtube"` dengan ID video live atau ID channel (diawali `UC…`). Bandwidth penonton ditanggung YouTube.
2. **HLS lewat media server**: jalankan [MediaMTX](https://github.com/bluenviron/mediamtx) atau sejenisnya di server/komputer di kantor yang mengubah RTSP menjadi HLS, pasang HTTPS, lalu isi `type: "hls"`.
3. **Snapshot**: bila internet di lokasi terbatas, unggah gambar JPG terbaru tiap beberapa detik ke server HTTPS dan isi `type: "snapshot"` dengan `refresh` (detik).

> URL stream **wajib HTTPS**, karena GitHub Pages berjalan di HTTPS.

### Sumber saat ini: go2rtc + Cloudflare Tunnel
Kamera diambil dari DVR Hikvision oleh go2rtc di laptop kantor, lalu dibuka ke internet lewat Cloudflare Tunnel (hanya jalur menonton). Kamera ber-`type: "go2rtc"` memakai alamat di `go2rtcBase` pada `config.js`.

Alamat Quick Tunnel (`*.trycloudflare.com`) **berubah setiap tunnel dijalankan ulang**. Jalankan `mulai-tunnel.ps1` di laptop, salin alamat baru dari `alamat-tunnel.txt`, lalu ganti `go2rtcBase` di `config.js`. Untuk alamat tetap, gunakan Cloudflare Tunnel dengan akun dan domain.

## Menjalankan di komputer
Cukup buka `index.html` di browser, atau jalankan `python3 -m http.server` lalu buka http://localhost:8000.

## Struktur
```
index.html            Halaman utama
config.js             Daftar kamera dan info kunjungan (edit di sini)
assets/css/style.css  Tampilan
assets/js/app.js      Logika pemutar dan status
```
