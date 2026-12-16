var user=sesi('staf');
function inisial(n){return (String(n).trim().charAt(0)||'S').toUpperCase()}
function setNama(n){$('sn').textContent=n;$('avi').textContent=inisial(n)}
if(user)setNama(user);
tabs('st','sv');
function pindah(v){document.querySelector('#st [data-v="'+v+'"]').click()}
menu([
 {t:'Beranda',h:'index.html#home'},
 {t:'Profil Desa',h:'index.html#profil'},
 {t:'Chatbot',h:'index.html#chatbot'},
 {t:'Pengaduan',h:'index.html#pengaduan'},
 {t:'Ulasan warga',h:'index.html#ulasan'},
 {t:'Daftar surat',f:function(){pindah('s-data')}},
 {t:'Surat baru',f:function(){pindah('s-baru')}},
 {t:'Pengaduan warga',f:function(){pindah('s-aduan')}},
 {t:'Kelola ulasan',f:function(){pindah('s-ulasan')}},
 {t:'Sudah diambil',f:function(){pindah('s-ambil')}},
 {t:'Ubah nama',f:function(){bukaProfil('nama')}},
 {t:'Ubah kata sandi',f:function(){bukaProfil('sandi')}},
 {t:'Keluar',f:keluar}
]);
function hitung(){
 $('c2').textContent=SURAT.filter(function(x){return x.s===SELESAI&&!x.ambil}).length;
 $('c1').textContent=SURAT.filter(function(x){return x.s<SELESAI}).length;
 $('c3').textContent=SURAT.filter(function(x){return x.ambil}).length}
function opsi(s){return STEPS.map(function(t,i){return '<option value="'+i+'"'+(i===s?' selected':'')+'>'+t+'</option>'}).join('')}

/* Samarkan bagian tengah NIK dengan tanda bintang (*) untuk tampilan daftar surat */
function samarNik(n){
 var s=String(n||'').trim();
 if(s.length>=10)return s.slice(0,4)+Array(s.length-7).join('*')+s.slice(-4);
 if(s.length>4)return s.slice(0,2)+Array(s.length-3).join('*')+s.slice(-2);
 return s}

/* Dua daftar: surat aktif (tab Daftar surat) dan surat yang sudah diambil (tab Sudah diambil) */
var hal=1,hal2=1,PER=10;
function gambar(am){
 var f=$(am?'fs2':'fs').value.trim().toLowerCase(),p=am?hal2:hal,hv=am?'hal2':'hal';
 var daftar=SURAT.filter(function(x){return !!x.ambil===am&&(x.no+' '+x.nama+' '+x.nik).toLowerCase().indexOf(f)>-1});
 var total=Math.max(1,Math.ceil(daftar.length/PER));if(p>total)p=total;if(am)hal2=p;else hal=p;
 $(am?'tb2':'tb').innerHTML=daftar.slice((p-1)*PER,p*PER).map(function(x){
  var aksi=am
   ?'<div class="amb">'+bd(x)+'<div class="amb-r"><small class="mut">'+h(x.tglAmbil||'')+'</small><button class="btn b-o sm" onclick="diambil(\''+x.no+'\',false)">Batalkan</button></div></div>'
   :'<select class="stsel s'+x.s+'" aria-label="Ubah status '+x.no+'" onchange="ubah(\''+x.no+'\',this.value)">'+opsi(x.s)+'</select>'
    +(x.s===SELESAI?' <button class="btn b-p sm" onclick="diambil(\''+x.no+'\',true)">Sudah diambil</button>':'');
  var kelola=(x.id!==undefined)?'<td><div class="aks"><button class="btn b-o sm" onclick="bukaEdit('+x.id+')">Edit</button><button class="btn b-o sm b-d" onclick="hapusSurat('+x.id+')">Hapus</button></div></td>':'<td></td>';
  return '<tr><td>'+h(x.no)+'</td><td>'+h(x.nama)+'<br><small class="mut">'+h(samarNik(x.nik))+'</small></td><td>'+x.jenis+'</td><td>'+aksi+'</td>'+kelola+'</tr>'}).join('')
  ||'<tr><td colspan="5" class="mut">'+(f?'Tidak ada surat yang cocok.':(am?'Belum ada surat yang diambil.':'Belum ada surat aktif. Catat lewat tab Surat baru.'))+'</td></tr>';
 $(am?'pg2':'pg').innerHTML=daftar.length>PER
  ?'<button class="btn b-o" onclick="'+hv+'--;tabel()"'+(p<=1?' disabled':'')+'>&larr; Sebelumnya</button><small class="mut">Halaman '+p+' dari '+total+' ('+daftar.length+' surat)</small><button class="btn b-o" onclick="'+hv+'++;tabel()"'+(p>=total?' disabled':'')+'>Berikutnya &rarr;</button>'
  :''}
function tabel(){gambar(false);gambar(true)}

function ubah(no,v){var x=SURAT.filter(function(y){return y.no===no})[0];if(!x)return;
 x.s=+v;if(x.s!==SELESAI){x.ambil=false;x.tglAmbil=''}
 simpanData();hitung();tabel();toast('Status '+no+' diperbarui: '+STEPS[x.s])}

function diambil(no,v){var x=SURAT.filter(function(y){return y.no===no})[0];if(!x)return;
 x.ambil=v;x.tglAmbil=v?new Date().toLocaleDateString('id-ID',{day:'numeric',month:'short',year:'numeric'}):'';
 simpanData();hitung();tabel();toast(v?'Surat '+no+' ditandai sudah diambil':'Tanda sudah diambil dibatalkan')}

$('nk').oninput=function(){this.value=this.value.replace(/\D/g,'').slice(0,16);var o=this.value.length===16?pemilikNik(this.value):null;
 $('nh').textContent=o?'NIK ini sudah terdaftar atas nama '+o+'. Nama diisi otomatis.':'';if(o)$('np').value=o};
function tambah(e){e.preventDefault();var no=$('nn').value.trim().toUpperCase(),n=$('np').value.trim(),k=$('nk').value.trim();
 if(!no||!n||!k){$('e2').textContent='Nomor surat, nama, dan NIK wajib diisi.';return false}
 if(!/^\d{16}$/.test(k)){$('e2').textContent='NIK harus 16 digit angka.';return false}
 var own=pemilikNik(k);
 if(own&&norm(own)!==norm(n)){$('e2').textContent='NIK '+k+' sudah terdaftar atas nama '+own+'. Satu NIK hanya boleh dimiliki satu orang.';return false}
 if(SURAT.some(function(x){return x.no===no})){$('e2').textContent='Nomor '+esc(no)+' sudah dipakai surat lain.';return false}
 var tgl=new Date().toLocaleDateString('id-ID',{day:'numeric',month:'short',year:'numeric'});
 SURAT.unshift({no:esc(no),nama:esc(n),nik:k,jenis:$('nj').value,s:0,tgl:tgl});simpanData();daftarNik(k,esc(n));
 $('nn').value='';$('np').value='';$('nk').value='';$('nh').textContent='';$('e2').textContent='';tabel();hitung();toast('Surat '+no+' tercatat');pindah('s-data');return false}
function aduan(){
 var b=ADUAN.filter(function(x){return !x.baca}).length;
 $('cn').textContent=b?'('+b+')':'';
 $('al').innerHTML=ADUAN.length?ADUAN.map(function(x){
  return '<div class="row" style="display:block;margin-bottom:10px;cursor:default">'
   +'<b>'+h(x.nama)+'</b> <span class="badge'+(x.baca?' done':' new')+'">'+(x.baca?'Sudah dibaca':'Baru')+'</span>'
   +'<br><small class="mut">Telepon: '+h(x.telp||'-')+' · Alamat: '+h(x.alamat||x.kat||'-')+' · '+h(x.tgl)+'</small>'
   +'<p style="margin:8px 0;white-space:pre-line">'+h(x.isi)+'</p>'
   +'<button class="btn b-o" onclick="tandaiAduan(\''+x.id+'\')">'+(x.baca?'Tandai belum dibaca':'Tandai sudah dibaca')+'</button> '
   +'<button class="btn b-o" onclick="hapusAduan(\''+x.id+'\')">Hapus</button></div>'}).join('')
  :'<p class="mut" style="margin:0">Belum ada pengaduan masuk.</p>'}
function tandaiAduan(id){var x=ADUAN.filter(function(y){return y.id===id})[0];if(x){x.baca=!x.baca;simpanAduan();aduan()}}
function hapusAduan(id){ADUAN=ADUAN.filter(function(y){return y.id!==id});simpanAduan();aduan();toast('Pengaduan dihapus')}
function ulasan(){
 var f=$('fu')?$('fu').value:'';
 var d=ULASAN.filter(function(x){return !f||String(x.bintang)===f});
 var rata=ULASAN.length?(ULASAN.reduce(function(s,x){return s+x.bintang},0)/ULASAN.length).toFixed(1):'';
 $('cu').textContent=ULASAN.length?'('+ULASAN.length+')':'';
 $('ur').textContent=ULASAN.length?'Rata-rata '+rata+' / 5 dari '+ULASAN.length+' ulasan':'';
 $('ul').innerHTML=d.length?d.map(function(x){
  var tampil=x.tampil!==false;
  return '<div class="row" style="display:block;margin-bottom:10px;cursor:default">'
   +'<b>'+h(x.nama)+'</b> <span style="color:var(--t);letter-spacing:1px" aria-label="'+x.bintang+' dari 5 bintang">'+bintangStr(x.bintang)+'</span> '
   +'<span class="badge'+(tampil?' done':' new')+'">'+(tampil?'Ditampilkan':'Disembunyikan')+'</span>'
   +'<br><small class="mut">'+h(x.tgl)+'</small>'
   +(x.isi?'<p style="margin:8px 0;white-space:pre-line">'+h(x.isi)+'</p>':'<p class="mut" style="margin:8px 0">(tanpa teks ulasan)</p>')
   +'<button class="btn b-o" onclick="tampilUlasanAdm(\''+x.id+'\')">'+(tampil?'Sembunyikan':'Tampilkan')+'</button> '
   +'<button class="btn b-o" onclick="hapusUlasan(\''+x.id+'\')">Hapus</button></div>'}).join('')
  :'<p class="mut" style="margin:0">Belum ada ulasan.</p>'}
function tampilUlasanAdm(id){var x=ULASAN.filter(function(y){return y.id===id})[0];if(x){x.tampil=(x.tampil===false);simpanUlasan();ulasan();toast(x.tampil?'Ulasan ditampilkan':'Ulasan disembunyikan')}}
function hapusUlasan(id){if(!confirm('Hapus ulasan ini?'))return;ULASAN=ULASAN.filter(function(y){return y.id!==id});simpanUlasan();ulasan();toast('Ulasan dihapus')}
tabel();hitung();aduan();ulasan();

/* ---------- Ikon profil bulat: dropdown + jendela Ubah nama / Ubah kata sandi ---------- */
function menuProfil(v){$('pm').classList.toggle('hide',!v);$('av').setAttribute('aria-expanded',v?'true':'false')}
$('av').onclick=function(e){e.stopPropagation();menuProfil($('pm').classList.contains('hide'))};
document.addEventListener('click',function(e){if(!$('pm').contains(e.target))menuProfil(false)});
function bukaProfil(j){
 menuProfil(false);tutupProfil();
 $('pe1').textContent='';$('pe2').textContent='';
 if(j==='nama')$('pn').value=$('sn').textContent;
 var m=$(j==='nama'?'m-nama':'m-sandi');m.classList.remove('hide');
 setTimeout(function(){$(j==='nama'?'pn':'pl').focus()},30)}
function tutupProfil(){$('m-nama').classList.add('hide');$('m-sandi').classList.add('hide');
 $('pl').value='';$('pb').value='';$('pk').value=''}
document.querySelectorAll('.mdl').forEach(function(m){m.onclick=function(e){if(e.target===m)tutupProfil()}});
document.addEventListener('keydown',function(e){if(e.key==='Escape'){tutupProfil();menuProfil(false)}});