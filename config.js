/*
 * ==========================================================
 *  KONFIGURASI CCTV — TAMAN NASIONAL BALURAN
 *  Edit file ini untuk menambah/mengubah kamera.
 * ==========================================================
 *
 *  Jenis sumber (type) yang didukung:
 *   - "youtube"  : YouTube Live. Isi `src` dengan ID video live
 *                  (contoh "jfKfPfyJRdk") ATAU ID channel yang diawali "UC"
 *                  (otomatis menampilkan siaran live channel tersebut).
 *   - "hls"      : Stream HLS (.m3u8), misalnya dari NVR/DVR, media server,
 *                  Restreamer, MediaMTX, dll. Harus HTTPS dan mengizinkan CORS.
 *   - "mjpeg"    : Stream MJPEG langsung dari kamera (URL HTTPS).
 *   - "snapshot" : Gambar JPG yang diperbarui berkala. Atur `refresh` (detik).
 *   - "iframe"   : Halaman pemutar embed lain (mis. dari layanan cloud CCTV).
 *   - "go2rtc"   : Stream dari server go2rtc. Isi `src` dengan nama stream
 *                  (mis. "savana-bekol"); alamat server diatur di `go2rtcBase`.
 *   - ""         : Belum ada sumber, tampil sebagai "Segera hadir".
 *
 *  Status (status):
 *   - "online"      : normal
 *   - "maintenance" : sedang perbaikan (stream tidak diputar)
 *   - "offline"     : tidak aktif (stream tidak diputar)
 *  Catatan: jika stream gagal dimuat, kamera otomatis ditandai offline.
 *
 *  PENTING: GitHub Pages memakai HTTPS, jadi URL stream juga harus HTTPS
 *  (URL http:// akan diblokir browser).
 */

window.CCTV_CONFIG = {
  // Alamat server go2rtc (Cloudflare Tunnel). Jika alamat tunnel berubah,
  // cukup ganti baris ini. Kamera ber-type "go2rtc" memakai alamat ini.
  go2rtcBase: "https://cited-texas-package-whose.trycloudflare.com",

  site: {
    title: "Live CCTV Wisata Taman Nasional Baluran - Situbondo",
    subtitle: "Pantau kondisi terkini objek wisata Baluran secara langsung",
    // Teks pengumuman di bagian atas. Kosongkan ("") untuk menyembunyikan.
    announcement: "Situs dalam tahap uji coba. Tayangan dapat terputus sewaktu-waktu.",
  },

  // Informasi kunjungan. Sesuaikan dengan ketentuan resmi terbaru.
  info: {
    jamBuka: "Setiap hari, 07.30 – 16.00 WIB (sesuaikan)",
    lokasi: "Kec. Banyuputih, Kab. Situbondo, Jawa Timur",
    tiket: "Lihat ketentuan tarif PNBP terbaru di loket/website resmi",
    kontak: "Isi nomor/telepon/WA pusat informasi",
    website: "https://balurannationalpark.id",
    instagram: "https://www.instagram.com/btn_baluran/",
    peta: "https://www.google.com/maps/search/?api=1&query=Taman+Nasional+Baluran",
  },

  cameras: [
    // Nama mengikuti label kamera di DVR. Channel 1 dan 4 (ruang kantor)
    // sengaja TIDAK ditampilkan dan sudah dinonaktifkan di go2rtc.
    {
      id: "pos-portal-barat",
      name: "Pos Portal Barat",
      area: "Pintu Masuk",
      description: "Kondisi pos dan lalu lintas di portal barat.",
      type: "go2rtc",
      src: "savana-bekol", // DVR channel 2
      status: "online",
    },
    {
      id: "menara-pandang",
      name: "Menara Pandang",
      area: "Hutan",
      description: "Pemandangan kawasan hutan dari menara pandang.",
      type: "go2rtc",
      src: "menara-bekol", // DVR channel 3
      status: "online",
    },
    {
      id: "menara-batangan",
      name: "Menara Batangan",
      area: "Batangan",
      description: "Pemandangan dari menara di kawasan Batangan.",
      type: "go2rtc",
      src: "pantai-bama", // DVR channel 5
      status: "online",
    },
    {
      id: "menara-bekol",
      name: "Menara Bekol",
      area: "Bekol",
      description: "Pemandangan Savana Bekol dari menara pandang.",
      type: "go2rtc",
      src: "mangrove-bama", // DVR channel 6
      status: "online",
    },
    {
      id: "savana-bekol",
      name: "Savana Bekol",
      area: "Bekol",
      description: "Hamparan savana ikonik, habitat banteng, rusa, dan merak.",
      type: "",
      src: "",
      status: "online",
    },
    {
      id: "pantai-bama",
      name: "Pantai Bama",
      area: "Bama",
      description: "Kondisi pantai, pengunjung, dan cuaca di Pantai Bama.",
      type: "",
      src: "",
      status: "online",
    },
  ],
};

/*
 * CONTOH PENGISIAN:
 *
 *  { id: "savana-bekol", name: "Savana Bekol", area: "Bekol",
 *    type: "youtube", src: "jfKfPfyJRdk", status: "online" }
 *
 *  { id: "pantai-bama", name: "Pantai Bama", area: "Bama",
 *    type: "hls", src: "https://stream.contoh.id/bama/index.m3u8", status: "online" }
 *
 *  { id: "gerbang", name: "Pintu Masuk Batangan", area: "Pintu Masuk",
 *    type: "snapshot", src: "https://cctv.contoh.id/gerbang.jpg", refresh: 10, status: "online" }
 */
