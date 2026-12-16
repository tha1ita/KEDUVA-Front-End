/* Penghubung login, panel staf, dan halaman warga ke API Laravel */
var API = (typeof API_URL !== 'undefined' && API_URL)
  ? API_URL
  : ((location.protocol === 'file:' || /^(localhost|127\.0\.0\.1)$/i.test(location.hostname))
      ? 'http://127.0.0.1:8000/api'
      : '/api');

function api(method, path, body, auth) {
  var hd = { 'Accept': 'application/json' };
  if (body) hd['Content-Type'] = 'application/json';
  if (auth) {
    var t = '';
    try { t = sessionStorage.getItem('token') || ''; } catch (e) {}
    hd['Authorization'] = 'Bearer ' + t;
  }
  return fetch(API + path, { method: method, headers: hd, body: body ? JSON.stringify(body) : undefined })
    .then(function (r) {
      if (r.status === 204) return null;
      return r.json().catch(function () { return {}; }).then(function (j) {
        if (r.status === 401 && auth) { keluar(); }
        if (!r.ok) {
          var er = new Error(j.message || ('Error ' + r.status));
          er.status = r.status; er.data = j; throw er;
        }
        return j;
      });
    });
}

function tglIndo(iso) {
  return iso ? new Date(iso).toLocaleString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '';
}
function tglPendek(iso) {
  return iso ? new Date(iso).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) : '';
}
function petaSurat(s) {
  var nama = (s.warga && s.warga.nama) || (typeof user !== 'undefined' ? user : '');
  /* BARU: jenis dibersihkan dengan esc() supaya teks ketikan staf aman ditampilkan */
  return { id: s.id, no: s.no, nama: nama, nik: s.nik, jenis: esc(s.jenis), s: s.status,
           ambil: !!s.diambil, tglAmbil: tglPendek(s.tgl_diambil), tgl: tglPendek(s.created_at) };
}
/* Ambil pesan galat pertama dari jawaban Laravel (validasi 422) */
function pesanErr(er) {
  if (er && er.data && er.data.errors) {
    var k = Object.keys(er.data.errors)[0];
    if (k) return er.data.errors[k][0];
  }
  return (er && er.message) || 'Terjadi kesalahan. Coba lagi.';
}
function petaUlasan(u) {
  return { id: String(u.id), nama: u.nama, bintang: u.bintang, isi: u.isi || '', tgl: tglIndo(u.created_at), tampil: !!u.tampil };
}

/* ===================== HALAMAN LOGIN ===================== */
if ($('pw')) {
  masuk = function (e) {
    e.preventDefault();
    var u = $('u').value.trim(), p = $('pw').value.trim();
    $('err').textContent = '';
    if (!u || !p) { $('err').textContent = 'Semua kolom wajib diisi.'; return false; }

    api('POST', '/login/staf', { username: u, password: p }).then(function (r) {
      try {
        sessionStorage.setItem('role', 'staf');
        sessionStorage.setItem('user', r.user);
        sessionStorage.setItem('token', r.token);
      } catch (x) {}
      location.href = 'staf.html';
    }).catch(function () {
      if (!/^\d{16}$/.test(p)) { $('err').textContent = 'Nama atau data login tidak sesuai.'; return; }
      api('POST', '/login/warga', { nama: u, nik: p }).then(function (r) {
        try {
          sessionStorage.setItem('role', 'warga');
          sessionStorage.setItem('user', r.nama);
          sessionStorage.setItem('nik', r.nik);
        } catch (x) {}
        location.href = 'warga.html';
      }).catch(function (er) {
        $('err').textContent = er.message || 'Gagal terhubung ke server.';
      });
    });
    return false;
  };
}

/* ===================== PANEL STAF ===================== */
if ($('tb')) {
  var cari = function (no) { return SURAT.filter(function (y) { return y.no === no; })[0]; };

  Promise.all([
    api('GET', '/surat', null, true),
    api('GET', '/aduan', null, true),
    api('GET', '/admin/ulasan', null, true)
  ]).then(function (r) {
    SURAT = r[0].map(petaSurat);
    ADUAN = r[1].map(function (a) {
      return { id: String(a.id), nama: a.nama, telp: a.telp || '', alamat: a.alamat, isi: a.isi, tgl: tglIndo(a.created_at), baca: !!a.baca, proses: !!a.proses };
    });
    ULASAN = r[2].map(petaUlasan);
    tabel(); hitung(); aduan(); ulasan();
  }).catch(function () { toast('Gagal memuat data dari server.'); });

  ubah = function (no, v) {
    var x = cari(no); if (!x) return;
    api('PATCH', '/surat/' + x.id + '/status', { status: +v }, true).then(function () {
      x.s = +v;
      if (x.s !== SELESAI) { x.ambil = false; x.tglAmbil = ''; }
      hitung(); tabel(); toast('Status ' + no + ' diperbarui: ' + STEPS[x.s]);
    }).catch(function () { toast('Gagal memperbarui status.'); tabel(); });
  };

  diambil = function (no, v) {
    var x = cari(no); if (!x) return;
    api('PATCH', '/surat/' + x.id + '/diambil', { diambil: v }, true).then(function (r) {
      x.ambil = !!r.diambil; x.tglAmbil = tglPendek(r.tgl_diambil);
      hitung(); tabel();
      toast(v ? 'Surat ' + no + ' ditandai sudah diambil' : 'Tanda sudah diambil dibatalkan');
    }).catch(function () { toast('Gagal memperbarui data.'); });
  };

  tambah = function (e) {
    e.preventDefault();
    var no = $('nn').value.trim().toUpperCase(), n = $('np').value.trim(), k = $('nk').value.trim();
    if (!no || !n || !k) { $('e2').textContent = 'Nomor surat, nama, dan NIK wajib diisi.'; return false; }
    if (!/^\d{16}$/.test(k)) { $('e2').textContent = 'NIK harus 16 digit angka.'; return false; }

    /* BARU: kalau staf memilih "Lainnya", pakai teks yang diketik */
    var jenis = $('nj').value;
    if (jenis === 'Lainnya') {
      jenis = esc($('nl').value).replace(/\s+/g, ' ').trim();
      if (!jenis) { $('e2').textContent = 'Ketik jenis surat terlebih dahulu.'; return false; }
    }

    api('POST', '/surat', { no: no, nama: n, nik: k, jenis: jenis }, true).then(function (s) {
      SURAT.unshift(petaSurat(s));
      $('nn').value = ''; $('np').value = ''; $('nk').value = ''; $('nh').textContent = ''; $('e2').textContent = '';
      /* BARU: kosongkan kolom "Lainnya" dan kembalikan pilihan ke awal */
      $('nl').value = ''; $('nl').classList.add('hide'); $('nj').selectedIndex = 0;
      tabel(); hitung(); toast('Surat ' + no + ' tercatat'); pindah('s-data');
    }).catch(function (er) {
      var m = er.message;
      if (er.data && er.data.errors && er.data.errors.no) m = 'Nomor ' + no + ' sudah dipakai surat lain.';
      $('e2').textContent = m;
    });
    return false;
  };

  /* ---------- EDIT & HAPUS SURAT (BARU) ---------- */
  var editId = null;
  var _tutupProfil = tutupProfil;
  tutupProfil = function () { _tutupProfil(); $('m-surat').classList.add('hide'); editId = null; };

  $('es-nik').oninput = function () { this.value = this.value.replace(/\D/g, '').slice(0, 16); };

  bukaEdit = function (id) {
    var x = SURAT.filter(function (y) { return y.id === id; })[0]; if (!x) return;
    editId = id;
    $('es-err').textContent = '';
    $('es-no').value = x.no; $('es-nama').value = x.nama; $('es-nik').value = x.nik;
    var sel = $('es-jenis'); sel.innerHTML = $('nj').innerHTML;
    var baku = Array.prototype.some.call(sel.options, function (o) { return o.value === x.jenis && o.value !== 'Lainnya'; });
    sel.value = baku ? x.jenis : 'Lainnya';
    $('es-lain').value = baku ? '' : x.jenis;
    $('es-lain').classList.toggle('hide', baku);
    $('m-surat').classList.remove('hide');
    setTimeout(function () { $('es-no').focus(); }, 30);
  };

  simpanSurat = function (e) {
    e.preventDefault();
    var x = SURAT.filter(function (y) { return y.id === editId; })[0]; if (!x) return false;
    var no = esc($('es-no').value).trim().toUpperCase();
    var n = esc($('es-nama').value).replace(/\s+/g, ' ').trim();
    var k = $('es-nik').value.trim();
    var jenis = $('es-jenis').value;
    if (jenis === 'Lainnya') jenis = esc($('es-lain').value).replace(/\s+/g, ' ').trim();
    if (!no || !n || !k) { $('es-err').textContent = 'Nomor surat, nama, dan NIK wajib diisi.'; return false; }
    if (!/^\d{16}$/.test(k)) { $('es-err').textContent = 'NIK harus 16 digit angka.'; return false; }
    if (!jenis) { $('es-err').textContent = 'Ketik jenis surat terlebih dahulu.'; return false; }

    api('PUT', '/surat/' + x.id, { no: no, nama: n, nik: k, jenis: jenis }, true).then(function (s) {
      var baru = petaSurat(s);
      SURAT[SURAT.indexOf(x)] = baru;
      /* nama pemilik NIK bisa ikut berubah: samakan di surat lain atas NIK yang sama */
      SURAT.forEach(function (y) { if (y.nik === baru.nik) y.nama = baru.nama; });
      tutupProfil(); hitung(); tabel();
      toast('Surat ' + baru.no + ' diperbarui');
    }).catch(function (er) {
      var m = pesanErr(er);
      if (er.data && er.data.errors && er.data.errors.no) m = 'Nomor ' + no + ' sudah dipakai surat lain.';
      $('es-err').textContent = m;
    });
    return false;
  };

  hapusSurat = function (id) {
    var x = SURAT.filter(function (y) { return y.id === id; })[0]; if (!x) return;
    if (!confirm('Hapus surat ' + x.no + ' atas nama ' + x.nama + '?\nData yang dihapus tidak bisa dikembalikan.')) return;
    api('DELETE', '/surat/' + x.id, null, true).then(function () {
      SURAT = SURAT.filter(function (y) { return y.id !== id; });
      hitung(); tabel(); toast('Surat ' + x.no + ' dihapus');
    }).catch(function () { toast('Gagal menghapus surat.'); });
  };

  /* Tampilan pengaduan: ditambah status "Sedang diproses" */
  aduan = function () {
    var b = ADUAN.filter(function (x) { return !x.baca; }).length;
    $('cn').textContent = b ? '(' + b + ')' : '';
    $('al').innerHTML = ADUAN.length ? ADUAN.map(function (x) {
      var lbl = x.proses ? 'Sedang diproses' : (x.baca ? 'Sudah dibaca' : 'Baru');
      var cls = x.proses ? '' : (x.baca ? ' done' : ' new');
      return '<div class="row" style="display:block;margin-bottom:10px;cursor:default">'
        + '<b>' + h(x.nama) + '</b> <span class="badge' + cls + '">' + lbl + '</span>'
        + '<br><small class="mut">Telepon: ' + h(x.telp || '-') + ' · Alamat: ' + h(x.alamat || '-') + ' · ' + h(x.tgl) + '</small>'
        + '<p style="margin:8px 0;white-space:pre-line">' + h(x.isi) + '</p>'
        + '<button class="btn b-o" onclick="tandaiAduan(\'' + x.id + '\')">' + (x.baca ? 'Tandai belum dibaca' : 'Tandai sudah dibaca') + '</button> '
        + '<button class="btn b-o" onclick="prosesAduan(\'' + x.id + '\')">' + (x.proses ? 'Batalkan proses' : 'Tandai sedang diproses') + '</button> '
        + '<button class="btn b-o" onclick="hapusAduan(\'' + x.id + '\')">Hapus</button></div>';
    }).join('') : '<p class="mut" style="margin:0">Belum ada pengaduan masuk.</p>';
  };

  prosesAduan = function (id) {
    var x = ADUAN.filter(function (y) { return y.id === id; })[0]; if (!x) return;
    api('PATCH', '/aduan/' + id + '/proses', null, true).then(function (r) {
      x.proses = !!r.proses; x.baca = !!r.baca; aduan();
      toast(x.proses ? 'Pengaduan ditandai sedang diproses' : 'Status proses dibatalkan');
    }).catch(function () { toast('Gagal memperbarui pengaduan.'); });
  };

  tandaiAduan = function (id) {
    var x = ADUAN.filter(function (y) { return y.id === id; })[0]; if (!x) return;
    api('PATCH', '/aduan/' + id + '/baca', null, true).then(function (r) {
      x.baca = !!r.baca; if (!x.baca) x.proses = false; aduan();
    }).catch(function () { toast('Gagal memperbarui pengaduan.'); });
  };

  hapusAduan = function (id) {
    api('DELETE', '/aduan/' + id, null, true).then(function () {
      ADUAN = ADUAN.filter(function (y) { return y.id !== id; });
      aduan(); toast('Pengaduan dihapus');
    }).catch(function () { toast('Gagal menghapus pengaduan.'); });
  };

  tampilUlasanAdm = function (id) {
    var x = ULASAN.filter(function (y) { return y.id === id; })[0]; if (!x) return;
    api('PATCH', '/ulasan/' + id + '/tampil', null, true).then(function (r) {
      x.tampil = !!r.tampil; ulasan();
      toast(x.tampil ? 'Ulasan ditampilkan' : 'Ulasan disembunyikan');
    }).catch(function () { toast('Gagal memperbarui ulasan.'); });
  };

  hapusUlasan = function (id) {
    if (!confirm('Hapus ulasan ini?')) return;
    api('DELETE', '/ulasan/' + id, null, true).then(function () {
      ULASAN = ULASAN.filter(function (y) { return y.id !== id; });
      ulasan(); toast('Ulasan dihapus');
    }).catch(function () { toast('Gagal menghapus ulasan.'); });
  };

  /* ---------- PROFIL STAF: ubah nama dan kata sandi ---------- */
  window.simpanNama = function (e) {
    e.preventDefault();
    var n = esc($('pn').value).replace(/\s+/g, ' ').trim();
    $('pe1').textContent = '';
    if (n.length < 3) { $('pe1').textContent = 'Nama minimal 3 karakter.'; return false; }
    api('PUT', '/profil', { nama: n }, true).then(function (r) {
      try { sessionStorage.setItem('user', r.nama); } catch (x) {}
      setNama(r.nama);
      tutupProfil();
      toast('Nama berhasil diperbarui');
    }).catch(function (er) { $('pe1').textContent = pesanErr(er); });
    return false;
  };

  window.simpanSandi = function (e) {
    e.preventDefault();
    var lama = $('pl').value, baru = $('pb').value, ulang = $('pk').value;
    $('pe2').textContent = '';
    if (!lama || !baru || !ulang) { $('pe2').textContent = 'Semua kolom kata sandi wajib diisi.'; return false; }
    if (baru.length < 8) { $('pe2').textContent = 'Kata sandi baru minimal 8 karakter.'; return false; }
    if (baru !== ulang) { $('pe2').textContent = 'Ulangi kata sandi baru dengan benar.'; return false; }
    if (baru === lama) { $('pe2').textContent = 'Kata sandi baru harus berbeda dari yang lama.'; return false; }
    api('PUT', '/profil/password', { password_lama: lama, password_baru: baru, password_baru_confirmation: ulang }, true).then(function () {
      tutupProfil();
      toast('Kata sandi berhasil diganti');
    }).catch(function (er) { $('pe2').textContent = pesanErr(er); });
    return false;
  };
}

/* ===================== HALAMAN WARGA ===================== */
if ($('wt')) {
  api('GET', '/warga/surat?nik=' + encodeURIComponent(nik) + '&nama=' + encodeURIComponent(user))
    .then(function (d) { SURAT = d.map(petaSurat); semua(); })
    .catch(function () { toast('Gagal memuat data surat dari server.'); });

  api('GET', '/ulasan').then(function (d) {
    ULASAN = d.map(petaUlasan); tampilUlasan();
  }).catch(function () {});

  simpanUlasan = function () {
    var x = ULASAN[0]; if (!x) return false;
    api('POST', '/ulasan', { nama: x.nama, bintang: x.bintang, isi: x.isi })
      .catch(function () { toast('Ulasan gagal terkirim ke server.'); });
    return true;
  };
}