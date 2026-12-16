/* Penghubung website KEDUVA ke API Laravel */
var API = (typeof API_URL !== 'undefined' && API_URL)
  ? API_URL
  : ((location.protocol === 'file:' || /^(localhost|127\.0\.0\.1)$/i.test(location.hostname))
      ? 'http://127.0.0.1:8000/api'
      : '/api');

function apiGet(path) {
  return fetch(API + path, { headers: { 'Accept': 'application/json' } })
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); });
}

function apiPost(path, body) {
  return fetch(API + path, {
    method: 'POST',
    headers: { 'Accept': 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); });
}

function tglIndo(iso) {
  return new Date(iso).toLocaleString('id-ID', {
    day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
  });
}

/* 1. Ulasan warga di beranda */
apiGet('/ulasan').then(function (d) {
  var el = $('ulist'); if (!el) return;
  d = d.slice(0, 10);
  el.innerHTML = d.length ? d.map(function (x) {
    return '<div style="background:var(--soft);border-radius:16px;padding:14px 16px;margin-bottom:10px">'
      + '<b>' + h(x.nama) + '</b> <span style="color:var(--t);letter-spacing:1px" aria-label="' + x.bintang
      + ' dari 5 bintang">' + bintangStr(x.bintang) + '</span>'
      + '<br><small class="mut">' + h(tglIndo(x.created_at)) + '</small>'
      + (x.isi ? '<p style="margin:8px 0 0;white-space:pre-line">' + h(x.isi) + '</p>' : '')
      + '</div>';
  }).join('') : '<p class="mut" style="margin:0">Belum ada ulasan.</p>';
}).catch(function () {});

/* 2. Pengaduan: kirim ke database (menggantikan penyimpanan localStorage) */
simpanAduan = function () {
  var x = ADUAN[0]; if (!x) return false;
  apiPost('/aduan', { nama: x.nama, telp: x.telp, alamat: x.alamat, isi: x.isi })
    .catch(function () { toast('Pengaduan gagal terkirim ke server.'); });
  return true;
};
