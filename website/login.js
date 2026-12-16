
/*
 * KONFIGURASI AKUN ADMIN UTAMA
 */

var ADMIN = {
  username: 'staf',
  password: 'adminkedungrejo'
};


/* =====================================
   LIHAT / SEMBUNYIKAN KATA SANDI
===================================== */

function lihatKataSandi() {
  var pw = $('pw');
  var tombol = $('togglePw');

  if (pw.type === 'password') {
    pw.type = 'text';
    tombol.setAttribute('aria-label', 'Sembunyikan kata sandi');

    $('eyeIcon').innerHTML = `
      <path d="M3 3l18 18"/>
      <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8"/>
      <path d="M9.9 5.2A10.8 10.8 0 0 1 12 5c6.4 0 10 7 10 7a15.8 15.8 0 0 1-3 3.8"/>
      <path d="M6.2 6.2C3.5 8 2 12 2 12s3.6 7 10 7a10.8 10.8 0 0 0 4-.8"/>
    `;
  } else {
    pw.type = 'password';
    tombol.setAttribute('aria-label', 'Lihat kata sandi');

    $('eyeIcon').innerHTML = `
      <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7z"/>
      <circle cx="12" cy="12" r="3"/>
    `;
  }
}


/* =====================================
   PROSES LOGIN
===================================== */

function masuk(e) {
  e.preventDefault();

  var u = $('u').value.trim();
  var p = $('pw').value.trim();

  $('err').textContent = '';

  if (!u || !p) {
    $('err').textContent = 'Semua kolom wajib diisi.';
    return false;
  }


  /* ---------------------------------
     LOGIN ADMIN / STAF
  --------------------------------- */

  if (
    u === ADMIN.username &&
    p === ADMIN.password
  ) {
    try {
      sessionStorage.setItem('role', 'staf');
      sessionStorage.setItem('user', ADMIN.username);
    } catch (x) {}

    location.href = 'staf.html';
    return false;
  }


  /* ---------------------------------
     LOGIN WARGA
  --------------------------------- */

  var nama = u;
  var nik = p;

  if (!/^\d{16}$/.test(nik)) {
    $('err').textContent = 'Nama atau data login tidak sesuai.';
    return false;
  }

  if (!nikAda(nik)) {
    $('err').textContent =
      'NIK belum terdaftar. Silakan hubungi staf desa.';
    return false;
  }

  if (!cocokWarga(nik, nama)) {
    $('err').textContent =
      'Nama tidak sesuai dengan data NIK yang terdaftar.';
    return false;
  }

  try {
    sessionStorage.setItem('role', 'warga');
    sessionStorage.setItem('user', esc(nama));
    sessionStorage.setItem('nik', nik);
  } catch (x) {}

  location.href = 'warga.html';
  return false;
}
