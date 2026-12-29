// Komponen UI: unggah file, loading, konfirmasi bayar, ikon menu
const muatan=(on,teks='Memuat…')=>{const l=document.getElementById('loader');l.querySelector('p').textContent=teks;l.hidden=!on};
const ikonUnggah='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 16V4m0 0L7 9m5-5l5 5M4 16v3a1 1 0 001 1h14a1 1 0 001-1v-3"/></svg>';
function hias(){document.querySelectorAll('input[type=file]:not(.asli)').forEach(i=>{i.classList.add('asli');i.insertAdjacentHTML('afterend',`<span class="unggah"><span class="ikon">${ikonUnggah}</span><span><b>Pilih gambar</b><small>PNG, JPG, atau WEBP</small></span></span>`)})}
document.addEventListener('change',e=>{const i=e.target;if(!i.matches('input.asli')||!i.files[0])return;const k=i.nextElementSibling;
k.querySelector('b').textContent=i.files[0].name;k.querySelector('small').textContent='Tekan Simpan untuk memakai gambar ini';
if(i.id==='qf')return;const g=new Image();g.alt='';g.src=URL.createObjectURL(i.files[0]);k.querySelector('.ikon').replaceChildren(g)});

if(typeof views!=='undefined'){
const renderLama=render;
render=function(){renderLama();hias();if(tab==='Menu')document.querySelectorAll('.menu-list .line').forEach(l=>{const m=db.menu.find(x=>x.id==l.querySelector('[data-a=edit]').dataset.v);l.firstElementChild.insertAdjacentHTML('beforebegin',pic(m).replace('class="pic"','class="pic thumb"'))})};
const masukLama=masuk;
masuk=async function(s){if(s&&!user)muatan(true,'Menyiapkan kasir…');try{await masukLama(s)}finally{muatan(false)}};
let barusan=false;
const bayarLama=bayarServer,strukLama=struk;
bayarServer=async function(){barusan=true;muatan(true,'Memproses pembayaran…');try{await bayarLama()}finally{barusan=false;muatan(false)}};
struk=function(x){muatan(false);strukLama(x);if(barusan)$('#dlg').insertAdjacentHTML('afterbegin','<div class="sukses noprint" role="status"><svg viewBox="0 0 72 72" aria-hidden="true"><circle cx="36" cy="36" r="32"/><path d="M22 37l10 10 19-21"/></svg><h3>Pembayaran berhasil</h3></div>')};
// Cek ulang sebelum bayar
document.addEventListener('click',e=>{const b=e.target.closest('[data-a=pay],[data-u]');if(!b)return;
if(b.dataset.u){$('#dlg').close();if(b.dataset.u==='ya')bayarServer();return}
const c=calc(),uang=metode==='Tunai'?num(bayar):c.total;if(!ready||!lines().length||uang<c.total)return; // pesan kesalahan ditangani tombol asli
e.stopPropagation();
$('#dlg').innerHTML=`<h3>Cek pesanan</h3><p>${esc($('#meja').value||'Tanpa nama meja')} · ${esc(metode)}</p>${lines().map(l=>`<div class="line"><span>${l.q}× ${esc(l.nama)}</span><b>${rp(l.q*l.harga)}</b></div>`).join('')}<dl class="sum"><dt>Total</dt><dd>${rp(c.total)}</dd><dt>Diterima</dt><dd>${rp(uang)}</dd><dt>Kembalian</dt><dd>${rp(uang-c.total)}</dd></dl><button class="pri" data-u="ya">Ya, konfirmasi bayar</button><button data-u="batal">Periksa lagi</button>`;$('#dlg').showModal()},true);
if(!sb||(user&&ready))muatan(false);else setTimeout(()=>muatan(false),8000);
}else{const app=document.getElementById('app'),cek=()=>{if(app.textContent.trim()!=='Memuat…')muatan(false)};new MutationObserver(cek).observe(app,{childList:true,subtree:true,characterData:true});cek();setTimeout(()=>muatan(false),8000)}
