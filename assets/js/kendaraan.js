/* Panel Pencatatan Kendaraan: data dari Web App aplikasi Pencatatan_Kendaraan_Wisatawan */
(function () {
  "use strict";

  var cfg = window.CCTV_CONFIG || {};
  var API_URL = cfg.kendaraanApi;
  var REFRESH_MS = 60000;
  var section = document.querySelector(".kendaraan");
  if (!section) return;
  if (!API_URL) { section.hidden = true; return; }

  function $(id) { return document.getElementById(id); }
  function pad(n) { return String(n).padStart(2, "0"); }
  function isoOf(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function idOf(v) { var p = v.split("-"); return p[2] + "/" + p[1] + "/" + p[0]; }
  var chartHari = null;

  function api(fn, args) {
    var q = new URLSearchParams(Object.assign({ fn: fn }, args || {}));
    return fetch(API_URL + "?" + q.toString(), { cache: "no-store" })
      .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
      .then(function (d) { if (d && d.error) throw new Error(d.error); return d; });
  }

  function status(ok, text) {
    var el = $("kend-status");
    el.textContent = text;
    el.className = "kend-upd" + (ok ? "" : " err");
  }

  function isiKPI(d) {
    $("k-dalam").textContent = d.totalDalam;
    $("k-dalam-sub").textContent = "mobil " + d.mobilDalam + " · motor " + d.motorDalam;
    $("k-masuk").textContent = d.totalMasuk;
    $("k-masuk-sub").textContent = "mobil " + d.mobilMasuk + " · motor " + d.motorMasuk;
    $("k-keluar").textContent = d.totalKeluar;
    $("k-keluar-sub").textContent = "mobil " + d.mobilKeluar + " · motor " + d.motorKeluar;
  }

  function isiDalam(a) {
    $("cnt-dalam").textContent = a.length + " kendaraan";
    var tb = $("inside");
    tb.innerHTML = "";
    if (!a.length) {
      var tr0 = document.createElement("tr");
      var td0 = document.createElement("td");
      td0.colSpan = 3; td0.className = "empty"; td0.textContent = "Tidak ada kendaraan di dalam";
      tr0.appendChild(td0); tb.appendChild(tr0);
      return;
    }
    a.forEach(function (x) {
      var jenis = String(x[0]);
      var tr = document.createElement("tr");
      var t1 = document.createElement("td");
      var b = document.createElement("span");
      b.className = "jenis " + (jenis.toUpperCase().indexOf("MOTOR") !== -1 ? "motor" : "mobil");
      b.textContent = jenis;
      t1.appendChild(b);
      var t2 = document.createElement("td"); t2.textContent = x[1];
      var t3 = document.createElement("td"); t3.textContent = "Di dalam";
      tr.appendChild(t1); tr.appendChild(t2); tr.appendChild(t3);
      tb.appendChild(tr);
    });
  }

  function gambarHari(H) {
    if (!window.Chart) return;
    Chart.defaults.font.family = 'system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
    Chart.defaults.color = "#5f6359";
    var data = {
      labels: H.map(function (x) { return String(x.tgl).slice(0, 5); }),
      datasets: [
        { label: "Mobil", data: H.map(function (x) { return x.mobilMasuk; }), backgroundColor: "#6aaef0", borderRadius: 6 },
        { label: "Motor", data: H.map(function (x) { return x.motorMasuk; }), backgroundColor: "#f0b34a", borderRadius: 6 },
      ],
    };
    if (chartHari) { chartHari.data = data; chartHari.update(); return; }
    chartHari = new Chart($("cHari"), {
      type: "bar",
      data: data,
      options: {
        responsive: true, maintainAspectRatio: false, animation: { duration: 400 },
        scales: {
          x: { stacked: true, grid: { display: false } },
          y: { stacked: true, beginAtZero: true, ticks: { precision: 0 }, grid: { color: "#0000000f" } },
        },
        plugins: { legend: { position: "top", labels: { usePointStyle: true } } },
      },
    });
  }

  function muat() {
    var now = new Date();
    var dariDate = new Date(now); dariDate.setDate(now.getDate() - 6);
    Promise.all([
      api("dashboard"),
      api("dalam"),
      api("rentang", { dari: idOf(isoOf(dariDate)), sampai: idOf(isoOf(now)) }),
    ]).then(function (r) {
      isiKPI(r[0]);
      isiDalam(r[1]);
      gambarHari(r[2].hari || []);
      status(true, "Diperbarui " + now.toLocaleTimeString("id-ID", { hour12: false, timeZone: "Asia/Jakarta" }).replace(/\./g, ":") + " WIB · otomatis tiap 60 detik");
    }).catch(function (err) {
      console.error(err);
      status(false, "Data kendaraan belum bisa dimuat, mencoba lagi…");
    });

    api("perJam", { tgl: idOf(isoOf(now)) }).then(function (a) {
      var best = null;
      a.forEach(function (x) { var t = x.mi + x.ti; if (t > 0 && (!best || t > best.t)) best = { jam: x.jam, t: t }; });
      $("k-puncak").textContent = best ? best.jam : "–";
      $("k-puncak-sub").textContent = best ? best.t + " kendaraan masuk" : "belum ada data";
    }).catch(function () {});
  }

  muat();
  setInterval(muat, REFRESH_MS);
})();
