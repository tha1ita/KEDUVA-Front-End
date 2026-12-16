/* Data & fungsi bersama untuk semua halaman */
var $ = function (i) { return document.getElementById(i) };

/* ====== KONFIGURASI (silakan ubah) ====== */
var API_URL = ''; /* kosong = otomatis ('/api' di hosting, 'http://127.0.0.1:8000/api' di lokal); isi URL lengkap jika API di subdomain terpisah */
var WA_NOMOR = '6289677361551'; /* nomor WhatsApp staf/admin desa, format 62..., tanpa + atau spasi */
var PROFIL = {
  teks: 'Desa Kedungrejo berada di Kecamatan Waru, Kabupaten Sidoarjo. Pemerintah desa melayani administrasi dan surat-menyurat warga, serta membagikan informasi kegiatan dan layanan melalui website ini.',
  fakta: ['Kecamatan Waru', 'Kabupaten Sidoarjo', 'Layanan Senin-Jumat, 08.00-15.00']
};
/* ======================================== */

var STEPS = ['Berkas diajukan staf', 'Berkas belum sesuai', 'Berkas masih kurang', 'Menunggu tanda tangan', 'Siap diambil'];
var SELESAI = STEPS.length - 1; var DEFAULT = [];

function muat(k, d) { try { var v = JSON.parse(localStorage.getItem(k) || 'null'); return v || d } catch (e) { return d } }
function simpanKe(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true } catch (e) { return false } }

/* Data disimpan di localStorage supaya update staf terlihat di halaman warga */
var SURAT = muat('surat3', DEFAULT);
function simpanData() { return simpanKe('surat3', SURAT) }

/* Pengaduan warga - dibaca di Panel Staf */
var ADUAN = muat('aduan1', []);
function simpanAduan() { return simpanKe('aduan1', ADUAN) }

/* Ulasan warga - dikelola di Panel Staf */
var ULASAN = muat('ulasan1', []);
function simpanUlasan() { return simpanKe('ulasan1', ULASAN) }
function bintangStr(n) { var s = ''; for (var i = 1; i <= 5; i++)s += i <= n ? '\u2605' : '\u2606'; return s }

/* Pendaftaran NIK: satu NIK = satu orang. Nama boleh sama antar orang berbeda. */
var WARGA = muat('warga1', {});
function esc(t) { return String(t).replace(/[<>&"']/g, '') }
function h(t) { return String(t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] }) }
function norm(s) { return esc(s).toLowerCase().replace(/\s+/g, ' ').trim() }
function pemilikNik(n) {
  if (WARGA[n]) return WARGA[n];

  var x = SURAT.filter(function (y) {
    return y.nik === n;
  })[0];

  return x ? x.nama : null;
}


function daftarNik(n, nama) {
  WARGA[n] = nama;
  simpanKe('warga1', WARGA);
}


function nikAda(n) {
  return !!WARGA[n] ||
    SURAT.some(function (y) {
      return y.nik === n;
    });
}


function cocokWarga(n, nama) {
  var pemilik = pemilikNik(n);

  return !!pemilik && norm(pemilik) === norm(nama);
}

function toast(t) { var e = $('toast'); e.textContent = t; e.classList.remove('hide'); clearTimeout(toast.h); toast.h = setTimeout(function () { e.classList.add('hide') }, 2600) }
function bd(x) { if (x.ambil) return '<span class="badge done">Sudah diambil</span>'; var c = x.s === SELESAI ? ' done' : (x.s === 0 ? ' new' : (x.s === 1 || x.s === 2 ? ' warn' : '')); return '<span class="badge' + c + '">' + STEPS[x.s] + '</span>' }

/* Sesi login (hilang saat tab ditutup) */
function sesi(r) {
  var u = null, rr = null; try { u = sessionStorage.getItem('user'); rr = sessionStorage.getItem('role') } catch (e) { }
  if (!u || rr !== r) { location.href = 'login.html'; return null } return u
}
function keluar() { try { sessionStorage.clear() } catch (e) { } location.href = 'index.html' }
function tabs(id, cls) {
  document.querySelectorAll('#' + id + ' button').forEach(function (b) {
    b.onclick = function () {
      document.querySelectorAll('#' + id + ' button').forEach(function (x) { x.classList.toggle('on', x === b) });
      document.querySelectorAll('.' + cls).forEach(function (v) { v.classList.toggle('hide', v.id !== b.dataset.v) })
    }
  })
}

/* Menu hamburger (garis tiga). items: {t:'Teks', h:'link'} atau {t:'Teks', f:function} */
function menu(items) {
  var top = document.querySelector('.top'), br = top && top.querySelector('.brand'); if (!br) return;
  var l = document.createElement('div'); l.className = 'left'; top.insertBefore(l, br);
  var b = document.createElement('button'); b.className = 'burger'; b.type = 'button'; b.setAttribute('aria-label', 'Buka menu'); b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-controls', 'drw');
  b.innerHTML = '<span></span><span></span><span></span>'; l.appendChild(b); l.appendChild(br);
  var o = document.createElement('div'); o.className = 'ovl';
  var d = document.createElement('nav'); d.className = 'drw'; d.id = 'drw'; d.setAttribute('aria-label', 'Menu utama');
  var hd = document.createElement('div'); hd.className = 'dh'; hd.innerHTML = '<b>Menu</b>';
  var x = document.createElement('button'); x.type = 'button'; x.className = 'dx'; x.setAttribute('aria-label', 'Tutup menu'); x.textContent = '\u00d7'; hd.appendChild(x); d.appendChild(hd);
  function buka(v) { d.classList.toggle('open', v); o.classList.toggle('open', v); b.setAttribute('aria-expanded', v ? 'true' : 'false'); if (v) { var f = d.querySelector('.mi'); if (f) f.focus() } else b.focus() }
  items.forEach(function (it) {
    var e = document.createElement(it.h ? 'a' : 'button'); e.className = 'mi'; e.textContent = it.t;
    if (it.h) e.href = it.h; else e.type = 'button';
    e.onclick = function () { buka(false); if (it.f) it.f() }; d.appendChild(e)
  });
  b.onclick = function () { buka(true) }; x.onclick = function () { buka(false) }; o.onclick = function () { buka(false) };
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && d.classList.contains('open')) buka(false) });
  document.body.appendChild(o); document.body.appendChild(d)
}
