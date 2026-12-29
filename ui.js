// Komponen UI: unggah file, loading, konfirmasi bayar, ikon menu
const muatan=(on,teks='Memuat…')=>{const l=document.getElementById('loader');l.querySelector('p').textContent=teks;l.hidden=!on};
const ikonUnggah='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 16V4m0 0L7 9m5-5l5 5M4 16v3a1 1 0 001 1h14a1 1 0 001-1v-3"/></svg>';
function hias(){document.querySelectorAll('input[type=file]:not(.asli)').forEach(i=>{i.classList.add('asli');i.insertAdjacentHTML('afterend',`<span class="unggah"><span class="ikon">${ikonUnggah}</span><span><b>Pilih gambar</b><small>PNG, JPG, atau WEBP</small></span></span>`)})}
document.addEventListener('change',e=>{const i=e.target;if(!i.matches('input.asli')||!i.files[0])return;const k=i.nextElementSibling;
k.querySelector('b').textContent=i.files[0].name;k.querySelector('small').textContent='Tekan Simpan untuk memakai gambar ini';
if(i.id==='qf')return;const g=new Image();g.alt='';g.src=URL.createObjectURL(i.files[0]);k.querySelector('.ikon').replaceChildren(g)});

if(typeof views!=='undefined'){
const P={Kasir:'M4 7h16v13H4zM8 7V4h8v3M8 12h8M8 16h3',Penjualan:'M4 20V4M4 20h16M8 16v-4M12 16V8M16 16v-6',Keuangan:'M3 17l6-6 4 4 8-8M15 7h6v6',Pelanggan:'M16 20v-2a4 4 0 00-8 0v2M12 11a3.5 3.5 0 100-7 3.5 3.5 0 000 7',Pesanan:'M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01',Reservasi:'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4',Meja:'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2M20 14v6h-6',Menu:'M5 4h14v16H5zM9 8h6M9 12h6',Pengaturan:'M4 8h10M18 8h2M4 16h2M10 16h10M16 6v4M8 14v4',keluar:'M10 5H5v14h5M14 8l4 4-4 4M18 12H9'};
let bukaMenu=false,grupBuka=new Set();
const renderLama=render;
render=function(){const gulir=document.querySelector('.pos .grid')?.scrollTop;renderLama();const daftar=document.querySelector('.pos .grid');if(daftar&&gulir)daftar.scrollTop=gulir;
const kepala=document.querySelector('header');kepala.classList.toggle('buka',bukaMenu);if(user){document.getElementById('nama').insertAdjacentHTML('beforeend',`<button class="menu-toggle" data-m="menu" aria-label="Menu navigasi" aria-expanded="${bukaMenu}"><span class="garis"></span></button>`);
document.querySelectorAll('.grup').forEach(g=>{const nama=g.querySelector('small').textContent,buka=grupBuka.has(nama)||!!g.querySelector('button.on');g.classList.toggle('terbuka',buka);g.querySelector('small').insertAdjacentHTML('afterend',`<button class="grup-tombol" data-m="grup" data-g="${nama}" aria-expanded="${buka}"><span>${nama}</span><span>${buka?'−':'+'}</span></button>`)})}if(user){document.querySelectorAll('#nav button').forEach(b=>b.insertAdjacentHTML('afterbegin',`<svg class="ni" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[b.dataset.v||b.dataset.a]||''}"/></svg>`));
document.getElementById('app').insertAdjacentHTML('afterbegin',`<h1>${tab==='Kasir'?'Selamat datang, '+esc(user.nama||'Kasir'):esc(tab)}</h1>`)}hias();if(tab==='Menu')document.querySelectorAll('.menu-list .line').forEach(l=>{const m=db.menu.find(x=>x.id==l.querySelector('[data-a=edit]').dataset.v);l.firstElementChild.insertAdjacentHTML('beforebegin',pic(m).replace('class="pic"','class="pic thumb"'))})};
const masukLama=masuk;
masuk=async function(s){if(s&&!user)muatan(true,'Menyiapkan kasir…');try{await masukLama(s)}finally{muatan(false)}};
let barusan=false;
const bayarLama=bayarServer,strukLama=struk;
bayarServer=async function(){barusan=true;muatan(true,'Memproses pembayaran…');try{await bayarLama()}finally{barusan=false;muatan(false)}};
struk=function(x){muatan(false);strukLama(x);if(barusan)$('#dlg').insertAdjacentHTML('afterbegin','<div class="sukses noprint" role="status"><svg viewBox="0 0 72 72" aria-hidden="true"><circle cx="36" cy="36" r="32"/><path d="M22 37l10 10 19-21"/></svg><h3>Pembayaran berhasil</h3></div>')};
// Hamburger dan popover keluar
const tutup=()=>document.querySelector('.popover')?.remove();
document.addEventListener('click',e=>{const m=e.target.closest('[data-m]');if(m){if(m.dataset.m==='menu'){bukaMenu=!bukaMenu;document.querySelector('header').classList.toggle('buka',bukaMenu);m.setAttribute('aria-expanded',bukaMenu);return}else{const g=m.parentElement,b=g.classList.toggle('terbuka');grupBuka[b?'add':'delete'](m.dataset.g);m.lastElementChild.textContent=b?'−':'+';m.setAttribute('aria-expanded',b);return}}
if(e.target.closest('[data-a=tab]'))bukaMenu=false;
if(e.target.closest('[data-a=keluar]')){e.stopPropagation();tutup();document.body.insertAdjacentHTML('beforeend','<div class="popover" role="alertdialog" aria-label="Konfirmasi keluar"><p>Keluar dari akun ini?</p><div class="row"><button data-k="batal">Batal</button><button class="pri" data-k="ya">Ya, keluar</button></div></div>');document.querySelector('[data-k=batal]').focus();return}
const k=e.target.closest('[data-k]');if(k){tutup();if(k.dataset.k==='ya'){bukaMenu=false;sb.auth.signOut()}}else if(!e.target.closest('.popover'))tutup()},true);
document.addEventListener('keydown',e=>{if(e.key==='Escape')tutup()});
// Cek ulang sebelum bayar
document.addEventListener('click',e=>{const b=e.target.closest('[data-a=pay],[data-u]');if(!b)return;
if(b.dataset.u){$('#dlg').close();if(b.dataset.u==='ya')bayarServer();return}
const c=calc(),uang=metode==='Tunai'?num(bayar):c.total;if(!ready||!lines().length||uang<c.total)return; // pesan kesalahan ditangani tombol asli
e.stopPropagation();
$('#dlg').innerHTML=`<h3>Cek pesanan</h3><p>${esc($('#meja').value||'Tanpa nama meja')} · ${esc(metode)}</p>${lines().map(l=>`<div class="line"><span>${l.q}× ${esc(l.nama)}</span><b>${rp(l.q*l.harga)}</b></div>`).join('')}<dl class="sum"><dt>Total</dt><dd>${rp(c.total)}</dd><dt>Diterima</dt><dd>${rp(uang)}</dd><dt>Kembalian</dt><dd>${rp(uang-c.total)}</dd></dl><button class="pri" data-u="ya">Ya, konfirmasi bayar</button><button data-u="batal">Periksa lagi</button>`;$('#dlg').showModal()},true);
if(!sb||(user&&ready))muatan(false);else setTimeout(()=>muatan(false),8000);
}else{const gambar=render;render=function(){const y=document.querySelector('.grid')?.scrollTop;gambar();const g=document.querySelector('.grid');if(g&&y)g.scrollTop=y};
const app=document.getElementById('app'),cek=()=>{if(app.textContent.trim()!=='Memuat…')muatan(false)};new MutationObserver(cek).observe(app,{childList:true,subtree:true,characterData:true});cek();setTimeout(()=>muatan(false),8000)}
