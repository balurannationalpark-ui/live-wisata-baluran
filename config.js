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
  // Cadangan: alamat server go2rtc (Cloudflare Tunnel). Saat ini kamera memakai YouTube Live.
  // Alamat server go2rtc (Cloudflare Tunnel). Jika alamat tunnel berubah,
  // cukup ganti baris ini. Kamera ber-type "go2rtc" memakai alamat ini.
  go2rtcBase: "https://float-wheel-bouquet-lynn.trycloudflare.com",

  // Sumber data panel Pencatatan Kendaraan (Web App Google Apps Script yang sama
  // dengan aplikasi Pencatatan_Kendaraan_Wisatawan). Kosongkan untuk menyembunyikan panel.
  kendaraanApi: "https://script.google.com/macros/s/AKfycbwJ79R_vGHKPXoihoxCvp1TuQlXmkgm_MLjDLokp97gXzdx-vhZ5m4sz6QYA5K0CWs7Ag/exec",

  // ID Google Sheet "Tautan Live CCTV TN Baluran". Tautan YouTube tiap kamera diambil dari
  // sheet ini (kolom id, nama_kamera, tautan_youtube). Ganti tautan cukup di sheet, tanpa GitHub.
  // Jika sheet tidak terbaca, situs memakai type/src di daftar kamera di bawah.
  tautanSheetId: "135pXa1PzBhI_O_Kkavo5tJ2VOj7kUp3NYJIBIolZCi4",

  site: {
    title: "Live CCTV Wisata Taman Nasional Baluran - Situbondo",
    subtitle: "Pantau kondisi terkini objek wisata Baluran secara langsung",
    // Teks pengumuman di bagian atas. Kosongkan ("") untuk menyembunyikan.
    announcement: "Situs dalam tahap uji coba. Tayangan dapat terputus sewaktu-waktu.",
  },

  // Informasi kunjungan. Sesuaikan dengan ketentuan resmi terbaru.
  info: {
    jamBuka: "Selasa – Minggu, 07.30 – 16.00 WIB",
    jamCatatan: "Setiap hari Senin tutup.",
    lokasi: "Kec. Banyuputih, Kab. Situbondo, Jawa Timur",
    peta: "https://www.google.com/maps/search/?api=1&query=Taman+Nasional+Baluran",
    tiket: "Informasi tarif dan pemesanan tiket masuk dapat dilihat dan dilakukan secara online melalui laman Ayo ke Taman Nasional.",
    tiketLink: "https://ayoketamannasional.kehutanan.go.id",
    tiketLinkText: "ayoketamannasional.kehutanan.go.id →",
    // icon: nama file di assets/img/icons (tanpa .svg)
    kontak: [
      { icon: "globe", label: "Website", text: "tnbaluran.ksdae.kehutanan.go.id", url: "https://tnbaluran.ksdae.kehutanan.go.id" },
      { icon: "mail", label: "Email", text: "btn.baluran@kehutanan.go.id", url: "mailto:btn.baluran@kehutanan.go.id" },
      { icon: "phone", label: "Call Center", text: "0811-2503-3339", url: "tel:+6281125033339" },
      { icon: "instagram", label: "Instagram", text: "@btn_baluran", url: "https://www.instagram.com/btn_baluran/" },
      { icon: "tiktok", label: "TikTok", text: "@tamannasionalbaluran", url: "https://www.tiktok.com/@tamannasionalbaluran" },
      { icon: "facebook", label: "Facebook", text: "Taman Nasional Baluran", url: "https://www.facebook.com/share/1EFtCqjEoT/" },
    ],
  },


  cameras: [
    // Urutan sesuai permintaan pengelola (24 Des). Kamera ruang kantor (ch 1 & 4) tidak ditampilkan.
    {
      id: "menara-bekol-1",
      name: "Menara Bekol 1",
      area: "Savana Bekol",
      description: "Pemandangan Savana Bekol dari menara pandang.",
      type: "youtube",
      src: "25nKSVwrA3U",
      status: "online",
    },
    {
      id: "menara-bekol-2",
      name: "Menara Bekol 2",
      area: "Savana Bekol",
      description: "Pemandangan Savana Bekol dari menara pandang.",
      type: "",
      src: "",
      status: "online",
    },
    {
      id: "pintu-masuk-balai",
      name: "Pintu Masuk Balai",
      area: "Balai",
      description: "Kendaraan dan pengunjung yang masuk area Balai.",
      type: "youtube",
      src: "xfKoQqCGvv4",
      status: "online",
    },
    {
      id: "pintu-keluar-balai",
      name: "Pintu Keluar Balai",
      area: "Balai",
      description: "Kendaraan dan pengunjung yang keluar area Balai.",
      type: "youtube",
      src: "Q91GMTI7yok",
      status: "online",
    },
    {
      id: "depan-musola",
      name: "Jalan Masuk Wisata",
      area: "Balai",
      description: "Jalan masuk kawasan wisata dan area parkir di kompleks Balai.",
      type: "",
      src: "",
      status: "online",
    },
    {
      id: "visitor-parkiran",
      name: "Visitor Parkiran",
      area: "Visitor Center",
      description: "Kondisi parkir kendaraan pengunjung.",
      type: "youtube",
      src: "eK4wrE5t4Qw",
      status: "online",
    },
    {
      id: "pos-portal-barat",
      name: "Pos Portal Barat",
      area: "Visitor Center",
      description: "Kondisi pos dan lalu lintas di portal barat.",
      type: "",
      src: "",
      status: "online",
    },
    {
      id: "tikungan-bekol",
      name: "Tikungan Bekol",
      area: "Savana Bekol",
      description: "Kondisi jalan di tikungan menuju Bekol.",
      type: "youtube",
      src: "7csorrlVwcY",
      status: "online",
    },
    {
      id: "bama",
      name: "Bama",
      area: "Bama",
      description: "Kondisi Pantai Bama dan sekitarnya.",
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
