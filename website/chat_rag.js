/* chat-rag.js: chatbot RAG KEDUVA. Muat SETELAH api.js (butuh $, bub, jawab, apiPost) */
var GOOGLE_REVIEW_URL = 'https://www.google.com/maps/place/Kantor+Kelurahan+Kedungrejo/@-7.3520119,112.7333849,19z/data=!4m6!3m5!1s0x2dd7e5d13b8283e5:0x4b84de73d05bc745!8m2!3d-7.3520117!4d112.7337351!16s%2Fg%2F11sw36k9g1';
var PLACE_ID_REVIEW = '';   /* opsional: isi Place ID agar langsung ke form tulis ulasan */
if (PLACE_ID_REVIEW) GOOGLE_REVIEW_URL = 'https://search.google.com/local/writereview?placeid=' + PLACE_ID_REVIEW;

var SESI_CHAT = (function () {
  try {
    var s = sessionStorage.getItem('chat_sesi');
    if (!s) { s = Date.now().toString(36) + Math.random().toString(36).slice(2, 8); sessionStorage.setItem('chat_sesi', s); }
    return s;
  } catch (e) { return 'anon'; }
})();

function bubEl(t, c) {
  var m = $('msgs'), d = document.createElement('div');
  d.className = 'm ' + c; d.style.whiteSpace = 'pre-line'; d.textContent = t;
  m.appendChild(d); m.scrollTop = m.scrollHeight; return d;
}

function tombol(list) {
  var m = $('msgs'), box = document.createElement('div');
  box.className = 'chips';
  list.forEach(function (x) {
    var e = document.createElement(x.h ? 'a' : 'button');
    if (x.h) { e.className = 'btn b-p'; e.href = x.h; if (x.baru) { e.target = '_blank'; e.rel = 'noopener'; } }
    else { e.type = 'button'; e.onclick = x.f; }
    e.textContent = x.t; box.appendChild(e);
  });
  m.appendChild(box); m.scrollTop = m.scrollHeight; return box;
}

/* Cadangan: logika chat.js lama bila server RAG tidak bisa dihubungi */
function cadangan(t, el) {
  var a = jawab(t);
  if (el) el.remove();
  if (a) bub(a, 'bot');
  else {
    bub('Maaf, aku belum punya jawaban untuk itu. Kamu bisa lanjut ngobrol dengan staf desa lewat WhatsApp.', 'bot');
    $('wa').classList.remove('hide');
  }
}

tanya = function (t) {
  if (!t || !String(t).trim()) return;
  t = String(t).trim();
  bub(t, 'me');
  var el = bubEl('Sedang mencari jawaban...', 'bot');
  var body = { pesan: t, sesi: SESI_CHAT };
  try {   /* kalau warga sudah login, kirim identitas agar bisa lacak surat */
    if (sessionStorage.getItem('role') === 'warga') {
      body.nik = sessionStorage.getItem('nik') || '';
      body.nama = sessionStorage.getItem('user') || '';
    }
  } catch (e) {}
  if (!body.nik) { delete body.nik; delete body.nama; }

  var batas = new Promise(function (_, tolak) { setTimeout(function () { tolak(new Error('timeout')); }, 25000); });
  Promise.race([apiPost('/chat', body), batas]).then(function (r) {
    el.textContent = r.jawaban;
    if (r.tipe === 'tidak_tahu') $('wa').classList.remove('hide');
    if (r.aksi === 'login') tombol([{ t: 'Masuk untuk lacak surat', h: 'login.html' }]);
    if (r.aksi === 'pengaduan') tombol([{ t: 'Buka formulir pengaduan', h: '#pengaduan' }]);
    if (r.tipe === 'rag') tanyaPuas(r.log_id);
    $('msgs').scrollTop = $('msgs').scrollHeight;
  }).catch(function (e) {
    if (String(e.message) === '422') { el.textContent = 'Pertanyaan terlalu panjang (maksimal 300 karakter).'; return; }
    if (String(e.message) === '429') { el.textContent = 'Terlalu banyak pertanyaan. Coba lagi sebentar ya.'; return; }
    cadangan(t, el);
  });
};

function tanyaPuas(id) {
  bubEl('Apakah jawaban ini membantu?', 'bot');
  var box = tombol([
    { t: '👍 Membantu', f: function () { box.remove(); nilai(id, true); } },
    { t: '👎 Belum', f: function () { box.remove(); nilai(id, false); } }
  ]);
}

/* Langkah 8: alur Google Review sesuai proposal */
function nilai(id, puas) {
  apiPost('/chat/feedback', { log_id: id, puas: puas }).catch(function () {});
  if (!puas) {
    bub('Maaf belum membantu. Kamu bisa lanjut dengan staf desa lewat WhatsApp.', 'bot');
    $('wa').classList.remove('hide');
    return;
  }
  bub('Senang bisa membantu!', 'bot');
  var sudah = false;
  try { sudah = sessionStorage.getItem('chat_review') === '1'; } catch (e) {}
  if (sudah) return;   /* tautan review hanya sekali per sesi, agar tidak terasa memaksa */
  try { sessionStorage.setItem('chat_review', '1'); } catch (e) {}
  bub('Kalau berkenan, bantu desa kami dengan memberi ulasan di Google Maps ya.', 'bot');
  tombol([{ t: 'Beri ulasan di Google', h: GOOGLE_REVIEW_URL, baru: true }]);
}