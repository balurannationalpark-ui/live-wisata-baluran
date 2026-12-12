(function () {
  "use strict";

  var cfg = window.CCTV_CONFIG || { site: {}, info: {}, cameras: [] };
  var cameras = cfg.cameras || [];
  var activeArea = "Semua";
  var timers = {};

  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      if (k === "className") node.className = attrs[k];
      else if (k === "text") node.textContent = attrs[k];
      else node.setAttribute(k, attrs[k]);
    });
    (children || []).forEach(function (c) { if (c) node.appendChild(c); });
    return node;
  }

  function setText(id, value) {
    var n = document.getElementById(id);
    if (n) n.textContent = value || "";
  }

  function setLink(id, href) {
    var n = document.getElementById(id);
    if (!n) return;
    if (href) n.href = href; else n.hidden = true;
  }

  /* ---------- Clock (WIB) ---------- */
  function tickClock() {
    var now = new Date();
    var time = now.toLocaleTimeString("id-ID", { timeZone: "Asia/Jakarta", hour12: false });
    var date = now.toLocaleDateString("id-ID", {
      timeZone: "Asia/Jakarta", weekday: "long", day: "numeric", month: "long", year: "numeric",
    });
    setText("clock-time", time.replace(/\./g, ":") + " WIB");
    setText("clock-date", date);
  }

  /* ---------- Stream helpers ---------- */
  function youtubeUrl(src) {
    var params = "autoplay=1&mute=1&playsinline=1&rel=0&modestbranding=1";
    var ch = String(src).match(/channel\/(UC[\w-]{20,})/);
    if (ch) src = ch[1];
    if (/^UC[\w-]{20,}$/.test(src)) {
      return "https://www.youtube.com/embed/live_stream?channel=" + encodeURIComponent(src) + "&" + params;
    }
    var m = String(src).match(/(?:v=|youtu\.be\/|embed\/|live\/)([\w-]{11})/);
    var id = m ? m[1] : src;
    return "https://www.youtube.com/embed/" + encodeURIComponent(id) + "?" + params;
  }

  function withCacheBust(url) {
    return url + (url.indexOf("?") === -1 ? "?" : "&") + "_t=" + Date.now();
  }

  function placeholder(icon, title, sub) {
    return el("div", { className: "placeholder" }, [
      el("div", { className: "icon", text: icon }),
      el("strong", { text: title }),
      sub ? el("small", { text: sub }) : null,
    ]);
  }

  // Builds the player element for a camera. onFail is called when the stream fails.
  function buildPlayer(cam, onFail, key, onOk) {
    onOk = onOk || function () {};
    var src = cam.src || "";
    if (cam.type === "go2rtc") {
      var base = String(cfg.go2rtcBase || "").replace(/\/+$/, "");
      cam = Object.assign({}, cam, { type: "hls", src: base + "/api/stream.m3u8?src=" + encodeURIComponent(src) + "&mp4" });
      src = cam.src;
    }
    switch (cam.type) {
      case "youtube":
        return el("iframe", {
          src: youtubeUrl(src), title: cam.name, loading: "lazy",
          allow: "autoplay; encrypted-media; picture-in-picture; fullscreen", allowfullscreen: "",
        });

      case "iframe":
        return el("iframe", { src: src, title: cam.name, loading: "lazy", allow: "autoplay; fullscreen", allowfullscreen: "" });

      case "hls": {
        var video = el("video", { muted: "", autoplay: "", playsinline: "", controls: "" });
        video.muted = true;
        video.addEventListener("playing", onOk);
        // Utamakan hls.js; pemutar HLS bawaan browser hanya cadangan (mis. iPhone lama).
        if (window.Hls && window.Hls.isSupported()) {
          var hls = new window.Hls({ liveDurationInfinity: true, lowLatencyMode: true });
          hls.loadSource(src);
          hls.attachMedia(video);
          var retries = 0;
          hls.on(window.Hls.Events.ERROR, function (_e, data) {
            if (!data.fatal) return;
            if (retries < 3 && data.type === window.Hls.ErrorTypes.NETWORK_ERROR) {
              retries++;
              setTimeout(function () { hls.startLoad(); }, 2000 * retries);
            } else if (retries < 3 && data.type === window.Hls.ErrorTypes.MEDIA_ERROR) {
              retries++;
              hls.recoverMediaError();
            } else { hls.destroy(); onFail(); }
          });
          hls.on(window.Hls.Events.FRAG_LOADED, function () { retries = 0; onOk(); });
          video._hls = hls;
        } else if (video.canPlayType("application/vnd.apple.mpegurl")) {
          video.src = src;
          video.addEventListener("error", onFail);
        } else {
          onFail();
        }
        return video;
      }

      case "mjpeg": {
        var mj = el("img", { src: src, alt: "Tayangan langsung " + cam.name });
        mj.addEventListener("error", onFail);
        mj.addEventListener("load", onOk);
        return mj;
      }

      case "snapshot": {
        var img = el("img", { src: withCacheBust(src), alt: "Gambar terbaru " + cam.name });
        img.addEventListener("error", onFail);
        img.addEventListener("load", onOk);
        var every = Math.max(2, Number(cam.refresh) || 10) * 1000;
        clearInterval(timers[key]);
        timers[key] = setInterval(function () {
          if (!document.body.contains(img)) { clearInterval(timers[key]); return; }
          var next = new Image();
          next.onload = function () { img.src = next.src; markUpdated(cam.id); };
          next.src = withCacheBust(src);
        }, every);
        return img;
      }

      default:
        return null;
    }
  }

  function destroyMedia(container) {
    container.querySelectorAll("video").forEach(function (v) {
      if (v._hls) v._hls.destroy();
      v.removeAttribute("src");
      v.load();
    });
    container.innerHTML = "";
  }

  /* ---------- Status ---------- */
  var runtimeStatus = {};

  function statusOf(cam) {
    if (!cam.type || !cam.src) return cam.status === "online" || !cam.status ? "soon" : cam.status;
    return cam.status || "online";
  }

  var STATUS_LABEL = { online: "LIVE", maintenance: "PERBAIKAN", offline: "TIDAK AKTIF", soon: "SEGERA HADIR" };

  function updateSummary() {
    var c = { online: 0, maintenance: 0, offline: 0, soon: 0 };
    cameras.forEach(function (cam) {
      var s = runtimeStatus[cam.id] || statusOf(cam);
      if (s === "online") c.online++;
      else if (s === "maintenance") c.maintenance++;
      else if (s === "soon") c.soon++;
      else c.offline++;
    });
    setText("stat-total", String(cameras.length));
    setText("stat-online", String(c.online));
    setText("stat-maint", String(c.maintenance));
    setText("stat-offline", String(c.offline));
    setText("stat-soon", String(c.soon));
  }

  function markUpdated(id) {
    var n = document.querySelector('[data-updated="' + id + '"]');
    if (n) n.textContent = "Diperbarui " + new Date().toLocaleTimeString("id-ID", { timeZone: "Asia/Jakarta", hour12: false }).replace(/\./g, ":") + " WIB";
  }

  /* ---------- Rendering ---------- */
  function fillScreen(screen, cam, key) {
    destroyMedia(screen);
    var status = statusOf(cam);
    screen.appendChild(el("span", { className: "badge " + status, text: STATUS_LABEL[status] || status }));

    if (status === "maintenance") {
      screen.appendChild(placeholder("🛠️", "Kamera sedang dalam perbaikan", "Silakan cek kembali nanti"));
      return;
    }
    if (status === "offline") {
      screen.appendChild(placeholder("📷", "Kamera tidak aktif", "Tayangan sementara tidak tersedia"));
      return;
    }
    if (status === "soon") {
      screen.appendChild(placeholder("🎥", "Tayangan segera hadir", cam.area || ""));
      return;
    }

    var badge = screen.querySelector(".badge");
    var delay = (key === "viewer" || cam.type === "youtube") ? 0 : (startIndex++ % 6) * 1200; // jeda agar DVR tidak dibanjiri
    setTimeout(function () { attachPlayer(screen, badge, cam, key, 0); }, delay);
  }

  var startIndex = 0;

  function setRuntime(cam, badge, status) {
    if ((runtimeStatus[cam.id] || "online") === status) return;
    if (status === "online") delete runtimeStatus[cam.id]; else runtimeStatus[cam.id] = status;
    badge.className = "badge " + status;
    badge.textContent = STATUS_LABEL[status];
    updateSummary();
  }

  // Memasang pemutar; jika gagal, coba ulang otomatis (cepat 3x, lalu tiap 30 detik).
  function attachPlayer(screen, badge, cam, key, attempt) {
    if (!document.body.contains(screen)) return;
    var done = false;
    var player = buildPlayer(cam, function () {
      if (done) return;
      done = true;
      if (player && player._hls) { try { player._hls.destroy(); } catch (e) { /* sudah dihentikan */ } }
      if (player && player.parentNode) player.parentNode.removeChild(player);
      attempt++;
      if (attempt >= 3) {
        setRuntime(cam, badge, "offline");
        if (!screen.querySelector(".placeholder")) {
          screen.appendChild(placeholder("📷", "Tayangan terputus", "Menyambungkan ulang otomatis…"));
        }
      }
      setTimeout(function () { attachPlayer(screen, badge, cam, key, attempt); }, attempt < 3 ? 3000 * attempt : 30000);
    }, key, function () {
      var ph = screen.querySelector(".placeholder");
      if (ph) ph.parentNode.removeChild(ph);
      setRuntime(cam, badge, "online");
    });
    if (player) screen.insertBefore(player, badge);
  }

  function cardFor(cam) {
    var screen = el("div", { className: "screen" });
    fillScreen(screen, cam, "card-" + cam.id);

    if (statusOf(cam) === "online") {
      var btn = el("button", { className: "expand", type: "button", "aria-label": "Perbesar " + cam.name, text: "⛶ Perbesar" });
      btn.addEventListener("click", function () { openViewer(cam); });
      screen.appendChild(btn);
    }

    return el("article", { className: "card", id: "cam-" + cam.id }, [
      screen,
      el("div", { className: "card-body" }, [
        el("div", { className: "area", text: cam.area || "" }),
        el("h3", { text: cam.name }),
        cam.description ? el("p", { text: cam.description }) : null,
        cam.type === "snapshot" ? el("p", { className: "updated", "data-updated": cam.id, text: "Memuat…" }) : null,
      ]),
    ]);
  }

  function render() {
    var grid = document.getElementById("grid");
    destroyMedia(grid);
    startIndex = 0;
    cameras
      .filter(function (c) { return activeArea === "Semua" || c.area === activeArea; })
      .forEach(function (cam) { grid.appendChild(cardFor(cam)); });
    updateSummary();
  }

  function renderFilters() {
    var areas = ["Semua"];
    cameras.forEach(function (c) { if (c.area && areas.indexOf(c.area) === -1) areas.push(c.area); });
    var nav = document.getElementById("filters");
    nav.innerHTML = "";
    if (areas.length <= 2) return;
    areas.forEach(function (a) {
      var b = el("button", { type: "button", text: a, className: a === activeArea ? "active" : "" });
      b.addEventListener("click", function () { activeArea = a; renderFilters(); render(); });
      nav.appendChild(b);
    });
  }

  /* ---------- Viewer ---------- */
  var viewer = document.getElementById("viewer");
  var viewerBody = document.getElementById("viewer-body");

  function openViewer(cam) {
    setText("viewer-title", cam.name);
    setText("viewer-desc", [cam.area, cam.description].filter(Boolean).join(" · "));
    fillScreen(viewerBody, cam, "viewer");
    var v = viewerBody.querySelector("video");
    if (v) v.muted = false;
    if (viewer.showModal) viewer.showModal(); else viewer.setAttribute("open", "");
  }

  function closeViewer() {
    clearInterval(timers.viewer);
    destroyMedia(viewerBody);
    if (viewer.open) viewer.close();
  }

  document.getElementById("viewer-close").addEventListener("click", closeViewer);
  viewer.addEventListener("close", function () { clearInterval(timers.viewer); destroyMedia(viewerBody); });
  viewer.addEventListener("click", function (e) { if (e.target === viewer) closeViewer(); });

  /* ---------- Site info ---------- */
  var site = cfg.site || {};
  var info = cfg.info || {};
  if (site.title) { setText("site-title", site.title); document.title = site.title; }
  setText("site-subtitle", site.subtitle);
  if (site.announcement) {
    var ann = document.getElementById("announcement");
    ann.textContent = site.announcement;
    ann.hidden = false;
  }
  setText("info-jam", info.jamBuka);
  setText("info-jam-catatan", info.jamCatatan);
  setText("info-lokasi", info.lokasi);
  setText("info-tiket", info.tiket);
  setLink("info-peta", info.peta);
  setLink("info-tiket-link", info.tiketLink);
  setText("info-tiket-link", info.tiketLinkText || info.tiketLink);

  var kontakList = document.getElementById("info-kontak");
  (info.kontak || []).forEach(function (k) {
    var a = el("a", { href: k.url });
    if (/^https?:/.test(k.url)) { a.target = "_blank"; a.rel = "noopener"; }
    a.appendChild(el("img", { src: "assets/img/icons/" + k.icon + ".svg", alt: "", className: "kontak-ic", width: "28", height: "28" }));
    a.appendChild(el("span", { className: "kontak-txt" }, [
      el("small", { text: k.label }),
      el("span", { text: k.text }),
    ]));
    kontakList.appendChild(el("li", {}, [a]));
  });
  setText("year", String(new Date().getFullYear()));

  tickClock();
  setInterval(tickClock, 1000);
  /* ---------- Tautan kamera dari Google Sheet ---------- */
  // Kolom sheet: id | nama_kamera | tautan_youtube | catatan
  function parseCSV(text) {
    var rows = [], row = [], cell = "", q = false;
    for (var i = 0; i < text.length; i++) {
      var c = text[i];
      if (q) {
        if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
        else if (c === '"') q = false;
        else cell += c;
      } else if (c === '"') q = true;
      else if (c === ",") { row.push(cell); cell = ""; }
      else if (c === "\n" || c === "\r") {
        if (c === "\r" && text[i + 1] === "\n") i++;
        row.push(cell); rows.push(row); row = []; cell = "";
      } else cell += c;
    }
    if (cell || row.length) { row.push(cell); rows.push(row); }
    return rows;
  }

  function terapkanTautan(rows) {
    var changed = false;
    rows.slice(1).forEach(function (r) {
      var id = (r[0] || "").trim(), url = (r[2] || "").trim();
      var cam = cameras.filter(function (c) { return c.id === id; })[0];
      if (!cam) return;
      var type = "", src = "";
      if (/youtube\.com|youtu\.be/.test(url)) { type = "youtube"; src = url; }
      else if (/\.m3u8(\?|$)/.test(url)) { type = "hls"; src = url; }
      if (cam.type !== type || cam.src !== src) { cam.type = type; cam.src = src; changed = true; }
    });
    return changed;
  }

  function muatTautan() {
    if (!cfg.tautanSheetId) return Promise.resolve(false);
    var url = "https://docs.google.com/spreadsheets/d/" + encodeURIComponent(cfg.tautanSheetId) +
      "/gviz/tq?tqx=out:csv&_=" + Date.now();
    var timeout = new Promise(function (res) { setTimeout(function () { res(null); }, 5000); });
    var req = fetch(url, { cache: "no-store" })
      .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.text(); })
      .catch(function (e) { console.warn("Sheet tautan tidak terbaca, memakai config.js", e); return null; });
    return Promise.race([req, timeout]).then(function (t) { return t ? terapkanTautan(parseCSV(t)) : false; });
  }

  muatTautan().then(function () {
    renderFilters();
    render();
  });
  // Periksa sheet tiap 5 menit; muat ulang kamera hanya bila tautan berubah
  setInterval(function () {
    muatTautan().then(function (changed) { if (changed) render(); });
  }, 5 * 60 * 1000);
})();
