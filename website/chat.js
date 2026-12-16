var JAWAB=[
 [/\bdomisili\b/i,'Surat domisili butuh fotokopi KTP dan KK, serta surat pengantar RT/RW. Proses 1-3 hari kerja.'],
 [/\b(sop|prosedur|alur|syarat|berkas)\b/i,'SOP pengajuan surat:\n1. Datang ke kantor desa pada jam layanan (Senin-Jumat, 08.00-15.00).\n2. Bawa fotokopi KTP dan KK. Syarat tiap surat bisa berbeda; untuk surat domisili ditambah surat pengantar RT/RW.\n3. Serahkan berkas ke petugas pelayanan untuk diperiksa.\n4. Staf mencatat surat Anda, lalu statusnya bisa dipantau di menu Lacak surat.\n5. Surat selesai dalam 1-3 hari kerja. Ambil di kantor desa setelah berstatus Siap diambil.'],
 [/\b(jam|buka|tutup|hari)\b|\bjam\s+layanan\b/i,'Kantor desa melayani Senin-Jumat, 08.00-15.00 WIB. Tutup pada hari Sabtu, Minggu, dan hari libur nasional.'],
 [/\b(lama|selesai)\b|\bberapa\s+(lama|hari)\b/i,'Rata-rata 1-3 hari kerja tergantung jenis surat. Pantau di menu Lacak surat.'],
 [/\b(alamat|lokasi|dimana|di\s*mana|letak)\b/i,'Kantor Desa Kedungrejo berada di Kecamatan Waru, Kabupaten Sidoarjo.'],
 [/\b(wa|whatsapp|kontak|telepon|telp|hubungi|nomor)\b/i,'Hubungi WhatsApp admin desa di 089677361551.'],
 [/\b(jenis|macam|apa\s+saja)\b.*\bsurat\b/i,'Desa Kedungrejo melayani SKTM, Surat Domisili, SKU, Pengantar KK, Pengantar SKCK, Kelahiran, Kematian, Pindah/Datang, Pengantar Nikah, dan lainnya.'],
 [/\b(layanan|pelayanan)\b/i,'Kantor desa melayani Senin-Jumat, 08.00-15.00 WIB.']
];
if($('walink'))$('walink').href='https://wa.me/'+WA_NOMOR;
function bub(t,c){var m=$('msgs'),d=document.createElement('div');d.className='m '+c;d.textContent=t;m.appendChild(d);m.scrollTop=m.scrollHeight}
function jawab(t){
 if(/^(halo|hai|hi|hey|selamat(\s+(pagi|siang|sore|malam))?|assalamu'?alaikum(\s+warahmatullahi\s+wabarakatuh)?)[!.,?\s]*$/i.test(t))
  return 'Halo! Aku chatbot Desa Kedungrejo. Tanya soal syarat surat, jam layanan, atau SOP pengajuan surat ya.';
 if(/^(terima\s*kasih|makasih|thanks)(\s+(banyak|ya|kak|min|pak|bu))?[!.,\s]*$/i.test(t))
  return 'Sama-sama! Kalau ada pertanyaan lain, tanya saja.';
 if(!/\b(arti|maksud|pengertian|penjelasan)\b/i.test(t)&&/\b(lacak|cek|status|posisi)\b.*\bsurat\b|\bsurat\s+(saya|ku|aku)\b/i.test(t))
  return 'Untuk melihat status suratmu, masuk dulu dengan nama dan NIK di menu Lacak surat.';
 if(/\b(mengadu|pengaduan|aduan|keluhan|melapor|lapor)\b/i.test(t))
  return 'Kamu bisa menyampaikan keluhan lewat formulir Layanan Pengaduan di bawah. Pengaduan langsung diterima staf desa.';
 var a=null;JAWAB.forEach(function(j){if(!a&&j[0].test(t))a=j[1]});return a}
function tanya(t){if(!t||!String(t).trim())return;t=String(t).trim();bub(t,'me');var a=jawab(t);
 setTimeout(function(){if(a)bub(a,'bot');else{bub('Maaf, aku belum punya jawaban untuk itu. Kamu bisa lanjut ngobrol dengan staf desa lewat WhatsApp.','bot');$('wa').classList.remove('hide')}},350)}
function kirim(e){e.preventDefault();var v=$('q').value.trim();if(v){tanya(v);$('q').value=''}return false}
