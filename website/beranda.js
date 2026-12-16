/* Tujuan "Lacak surat": langsung ke dashboard jika sudah login, ke login.html jika belum */
var _role=null;try{_role=sessionStorage.getItem('role')}catch(e){}
var _lacak=_role==='warga'?'warga.html':_role==='staf'?'staf.html':'login.html';

menu([{t:'Beranda',h:'#home'},{t:'Profil Desa',h:'#profil'},{t:'Chatbot',h:'#chatbot'},{t:'Pengaduan',h:'#pengaduan'},{t:'Ulasan warga',h:'#ulasan'},{t:'Lacak surat',h:_lacak}]);

/* Tombol lain di beranda yang mengarah ke login.html ikut diarahkan */
if(_lacak!=='login.html'){
 document.querySelectorAll('a[href="login.html"]').forEach(function(a){
  a.href=_lacak;
  if(a.closest('.who'))a.textContent='Dashboard';
  else if(/Masuk untuk lacak surat/i.test(a.textContent))a.textContent='Buka halaman lacak surat';
 });
}

$('pfacts').innerHTML=PROFIL.fakta.map(function(f){return '<li>'+h(f)+'</li>'}).join('');

function adu(e){e.preventDefault();var n=$('an').value.trim(),t=$('at').value.trim(),a=$('ak').value.trim(),i=$('ai').value.trim();
 if(!t){$('ae').textContent='Nomor telepon wajib diisi.';return false}
 if(!/^(\+62|62|0)8[0-9]{8,12}$/.test(t.replace(/[\s-]/g,''))){$('ae').textContent='Nomor telepon tidak valid. Contoh: 081234567890';return false}
 if(!a){$('ae').textContent='Alamat kejadian wajib diisi.';return false}
 if(!i){$('ae').textContent='Isi pengaduan wajib diisi.';return false}
 $('ae').textContent='';
 var tgl=new Date().toLocaleString('id-ID',{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'});
 ADUAN.unshift({id:'A'+Date.now(),nama:n||'Anonim',telp:t,alamat:a,isi:i,tgl:tgl,baca:false});
 simpanAduan();
 $('an').value='';$('at').value='';$('ak').value='';$('ai').value='';
 toast('Pengaduan terkirim. Terima kasih!');return false}

var ULASAN=muat('ulasan1',[]);
function bintangStr(n){var s='';for(var i=1;i<=5;i++)s+=i<=n?'\u2605':'\u2606';return s}
(function(){
 var el=$('ulist');if(!el)return;
 var d=ULASAN.filter(function(x){return x.tampil!==false}).slice(0,10);
 el.innerHTML=d.length?d.map(function(x){
  return '<div style="background:var(--soft);border-radius:16px;padding:14px 16px;margin-bottom:10px">'
   +'<b>'+h(x.nama)+'</b> <span style="color:var(--t);letter-spacing:1px" aria-label="'+x.bintang+' dari 5 bintang">'+bintangStr(x.bintang)+'</span>'
   +'<br><small class="mut">'+h(x.tgl)+'</small>'
   +(x.isi?'<p style="margin:8px 0 0;white-space:pre-line">'+h(x.isi)+'</p>':'')
   +'</div>'}).join('')
  :'<p class="mut" style="margin:0">Belum ada ulasan.</p>';
})();