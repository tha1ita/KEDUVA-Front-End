var user=sesi('warga');
if(user)$('wn').textContent=user;
tabs('wt','wv');
function go(v){document.querySelector('#wt [data-v="'+v+'"]').click()}
menu([
 {t:'Beranda',h:'index.html#home'},
 {t:'Profil Desa',h:'index.html#profil'},
 {t:'Chatbot',h:'index.html#chatbot'},
 {t:'Pengaduan',h:'index.html#pengaduan'},
 {t:'Ulasan warga',h:'index.html#ulasan'},
 {t:'Lacak surat',f:function(){go('w-lacak')}},
 {t:'Beri ulasan',f:function(){go('w-ulas')}},
 {t:'Keluar',f:keluar}
]);
var nik='';try{nik=sessionStorage.getItem('nik')||''}catch(e){}
function milik(){return SURAT.filter(function(x){return x.nik===nik})}
function samar(n){return n.length===16?n.slice(0,4)+'\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022'+n.slice(-4):n}
function baris(x){return '<button class="row" onclick="tampil(\''+x.no+'\')"><span><b>'+x.jenis+'</b><br><small class="mut">'+x.no+'</small></span>'+bd(x)+'</button>'}
function semua(){$('result').innerHTML='<h2>Surat saya</h2><p class="mut" style="margin:0 0 16px">Lihat semua surat yang diajukan atas NIK kamu.</p><button class="btn b-p" onclick="semua()">Tampilkan semua surat</button>'}
function semua(){var m=milik();$('result').innerHTML='<div class="meta"><h2 style="margin:0">Semua surat ('+m.length+')</h2><button class="btn b-o" onclick="awal()">Click surat untuk melihat lebih</button></div>'
 +(m.length?'<div class="mine" style="margin-top:0">'+m.map(baris).join('')+'</div>':'<p class="mut" style="margin:0">Belum ada surat atas NIK kamu. Tanya staf desa kalau kamu merasa sudah mengajukan.</p>')}
function tampil(no){
 var d=milik().filter(function(x){return x.no===no})[0],r=$('result');
 if(!d){r.innerHTML='<button class="btn b-o" style="margin-bottom:16px" onclick="semua()">\u2190 Sembunyikan</button><p class="mut" style="margin:0">Surat tidak ditemukan di akun kamu.</p>';return}
 /* alur utama: diajukan > tanda tangan > siap diambil; status "tidak sesuai"/"kurang" muncul sebagai langkah saat itu terjadi */
 var path=(d.s===1||d.s===2)?[0,d.s,3,SELESAI]:[0,3,SELESAI],pos=path.indexOf(d.s),pct=Math.round((pos+1)/path.length*100);
 var li=path.map(function(i,k){var c=d.s===SELESAI||k<pos?'ok':(k===pos?'now':'');return '<li class="'+c+'"><span class="dot"></span><span><b>'+STEPS[i]+'</b>'+(i===0?'<small>'+d.tgl+'</small>':'')+'</span></li>'}).join('');
 r.innerHTML='<div class="meta"><div><b style="font-size:17px">'+d.jenis+'</b><br><small class="mut">'+d.no+'</small></div>'+bd(d)+'</div>'
  +'<div class="info"><div><small>Nama pemohon</small><b>'+d.nama+'</b></div><div><small>NIK</small><b>'+samar(d.nik)+'</b></div></div>'
  +'<div class="bar"><i style="width:'+pct+'%"></i></div><ol class="tl">'+li+'</ol><div class="foot"><button class="btn b-o" onclick="semua()">\u2190 Sembunyikan</button>'+(d.s===SELESAI?'<button class="btn b-p" onclick="go(\'w-ulas\')">Sudah diambil? Beri ulasan</button>':'')+'</div>'}
for(var i=1;i<=5;i++){(function(i){var b=document.createElement('button');b.textContent='\u2605';b.setAttribute('aria-label',i+' bintang');b.onclick=function(){document.querySelectorAll('#stars button').forEach(function(x,k){x.classList.toggle('on',k<i)});$('rt').textContent='Kamu kasih '+i+' bintang. Satu langkah lagi: klik tombol di bawah, lalu pilih bintang yang sama di Google Maps supaya ulasanmu terkirim.'};$('stars').appendChild(b)})(i)}
semua();

/* Ulasan: simpan di KEDUVA, salin teks ke clipboard, lalu buka Google Maps */
var ULASAN=muat('ulasan1',[]);
function simpanUlasan(){return simpanKe('ulasan1',ULASAN)}

/* Opsional: isi Place ID Google supaya langsung membuka form tulis ulasan */
var PLACE_ID='';
if(PLACE_ID)$('gl').href='https://search.google.com/local/writereview?placeid='+PLACE_ID;

function ulas(e){
 var r=document.querySelectorAll('#stars button.on').length,
     t=($('ut').value||'').trim();
 if(!r){e.preventDefault();$('rt').textContent='Pilih bintang dulu sebelum mengirim ulasan.';return false}
 var tgl=new Date().toLocaleString('id-ID',{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'});
 ULASAN.unshift({id:'U'+Date.now(),nama:user,bintang:r,isi:t,tgl:tgl});
 simpanUlasan();
 tampilUlasan();
 if(t){try{navigator.clipboard.writeText(t)}catch(x){}}
 $('rt').textContent='Ulasan tersimpan di KEDUVA. '+(t?'Teks sudah disalin, tempel di Google Maps. ':'')+'Di Google, pilih '+r+' bintang secara manual, lalu kirim.';
 $('ut').value='';
 toast('Ulasan tersimpan. Lanjutkan di Google Maps.');
 return true; /* biarkan link terbuka di tab baru */
}

/* Tampilkan ulasan warga */
function bintangStr(n){var s='';for(var i=1;i<=5;i++)s+=i<=n?'\u2605':'\u2606';return s}
function tampilUlasan(){
 var el=$('ulist');if(!el)return;
 var d=ULASAN.filter(function(x){return x.tampil!==false});
 el.innerHTML=d.length?d.map(function(x){
  return '<div style="background:var(--soft);border-radius:16px;padding:14px 16px;margin-bottom:10px">'
   +'<b>'+h(x.nama)+'</b> <span style="color:var(--t);letter-spacing:1px" aria-label="'+x.bintang+' dari 5 bintang">'+bintangStr(x.bintang)+'</span>'
   +'<br><small class="mut">'+h(x.tgl)+'</small>'
   +(x.isi?'<p style="margin:8px 0 0;white-space:pre-line">'+h(x.isi)+'</p>':'')
   +'</div>'}).join('')
  :'<p class="mut" style="margin:0">Belum ada ulasan.</p>'}
tampilUlasan();