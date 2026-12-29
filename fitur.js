// Order Management + Point of Sales
let antri=[],resv=[],plg=[],lap='hari';
const tbl=async q=>{const{data,error}=await q;if(error)gagal(error);return data||[]};
const kirimDb=async q=>{const{error}=await q;if(error)gagal(error);await load();return !error};
const loadAsli=load;
load=async function(){await loadAsli();if(!user)return;
[antri,resv,plg]=await Promise.all([tbl(sb.from('pesanan').select('*').neq('status','batal').neq('dapur','disajikan').order('id')),
tbl(sb.from('reservasi').select('*').gte('waktu',new Date(Date.now()-864e5).toISOString()).order('waktu')),tbl(sb.from('pelanggan').select('*').order('nama'))]);refresh()};
const tgl=t=>new Date(t).toLocaleString('id-ID',{dateStyle:'medium',timeStyle:'short'});
const kosong=t=>`<p class="empty">${t}</p>`;
const wa=(hp,teks)=>'https://wa.me/'+hp.replace(/\D/g,'').replace(/^0/,'62')+'?text='+encodeURIComponent(teks);

views.Pesanan=()=>`<div class="papan">${[['antri','Antrean','dimasak','Mulai masak'],['dimasak','Dimasak','siap','Tandai siap'],['siap','Siap saji','disajikan','Sudah disajikan']].map(([s,judul,next,aksi])=>{const l=antri.filter(o=>o.dapur===s);return`<section class="box"><h3>${judul} (${l.length})</h3>${l.map(o=>`<div class="line"><span><b>${esc(o.meja)}</b> <small>${tgl(o.dibuat)}</small><br>${o.items.map(i=>`${+i.q}× ${esc(i.nama)}`).join(', ')}${o.catatan?`<br><small>Catatan: ${esc(o.catatan)}</small>`:''}<br><span class="badge">${o.status==='selesai'?'lunas':'belum bayar'}</span></span><button data-f="dapur" data-v="${+o.id}" data-s="${next}">${aksi}</button></div>`).join('')||kosong('Kosong')}</section>`}).join('')}</div>`;

views.Reservasi=()=>`<div class="box"><h3>Reservasi baru</h3><div class="row">${field('rn','Nama')}${field('rh','No. WhatsApp','','tel')}${field('rw','Waktu','','datetime-local')}${field('ro','Jumlah orang','2','number')}<label>Meja<select id="rm"><option value="">Belum ditentukan</option>${meja.map(m=>`<option>${esc(m.nama)}</option>`).join('')}</select></label><button class="pri" data-f="resv">Simpan</button></div></div>
<div class="box"><h3>Jadwal</h3>${resv.map(r=>`<div class="line"><span><b>${esc(r.nama)}</b> · ${+r.orang} orang <span class="badge">${r.status}</span><br><small>${tgl(r.waktu)} · ${esc(r.meja||'tanpa meja')}</small></span><span class="row">${r.hp?`<a href="${esc(wa(r.hp,`Halo ${r.nama}, reservasi Anda di ${db.set.nama} pada ${tgl(r.waktu)} untuk ${r.orang} orang sudah kami catat.`))}" target="_blank" rel="noopener">WhatsApp</a>`:''}${r.status==='dipesan'?`<button data-f="datang" data-v="${+r.id}">Datang</button><button class="bad" data-f="batalr" data-v="${+r.id}">Batal</button>`:''}</span></div>`).join('')||kosong('Belum ada reservasi.')}</div>`;

views.Pelanggan=()=>`<div class="box"><h3>Tambah pelanggan</h3><div class="row">${field('pn','Nama')}${field('ph','No. WhatsApp','','tel')}${field('pc','Catatan (alergi, favorit)')}<button class="pri" data-f="plg">Simpan</button></div></div>
<div class="box"><h3>Data pelanggan (${plg.length})</h3>${plg.map(p=>`<div class="line"><span><b>${esc(p.nama)}</b><br><small>${esc(p.hp)}${p.catatan?' · '+esc(p.catatan):''}</small></span><button class="bad" data-f="hapusp" data-v="${+p.id}">Hapus</button></div>`).join('')||kosong('Belum ada pelanggan.')}</div>`;

function periode(){const n=new Date();return db.tx.filter(x=>{const d=new Date(x.t);return lap==='semua'||(lap==='hari'?day(x.t)===day(n):d.getMonth()===n.getMonth()&&d.getFullYear()===n.getFullYear())})}
function rekap(tx){const item={},metode={};for(const x of tx){metode[x.metode]=(metode[x.metode]||0)+x.total;for(const i of x.items){const r=item[i.nama]||=[0,0];r[0]+=i.q;r[1]+=i.q*i.harga}}return{item:Object.entries(item).sort((a,b)=>b[1][0]-a[1][0]),metode:Object.entries(metode)}}
views.Penjualan=()=>{const tx=periode(),r=rekap(tx),tot=sum(tx,x=>x.total);return`<div class="row">${[['hari','Hari ini'],['bulan','Bulan ini'],['semua','Semua']].map(([v,t])=>`<button data-f="lap" data-v="${v}" class="${lap===v?'on':''}">${t}</button>`).join('')}<button data-f="csv">Unduh CSV</button></div>
<div class="stats">${[['Penjualan',rp(tot)],['Transaksi',tx.length],['Rata-rata per transaksi',rp(tx.length?tot/tx.length:0)]].map(([a,b])=>`<div class="box">${a}<div class="total">${b}</div></div>`).join('')}</div>
<div class="box"><h3>Menu terlaris</h3>${r.item.map(([n,[q,v]])=>`<div class="line"><span>${esc(n)} · ${q} porsi</span><b>${rp(v)}</b></div>`).join('')||kosong('Belum ada penjualan.')}</div>
<div class="box"><h3>Per metode bayar</h3>${r.metode.map(([n,v])=>`<div class="line"><span>${esc(n)}</span><b>${rp(v)}</b></div>`).join('')||kosong('Belum ada data.')}</div>`};

// QRIS statis di panel kasir dan pengaturan
const kasirLama=views.Kasir,aturLama=views.Pengaturan.bind(views);
views.Kasir=()=>kasirLama()+(metode==='QRIS'?`<div class="box qris">${db.set.qris?`<h3>Pindai QRIS · ${rp(calc().total)}</h3><img alt="Kode QRIS restoran" src="${esc(db.set.qris)}"><p>Pastikan dana sudah masuk sebelum menekan Bayar.</p>`:'<p>Gambar QRIS belum diunggah di Pengaturan.</p>'}</div>`:'');
views.Pengaturan=()=>aturLama()+`<div class="box"><h3>Pembayaran digital (QRIS)</h3><label>Gambar QRIS dari bank / penyedia<input id="qf" type="file" accept="image/*"></label></div>`;

// Struk elektronik
const strukAsli=struk;
struk=function(x){strukAsli(x);$('#dlg').insertAdjacentHTML('beforeend',`<div class="noprint"><label>No. WhatsApp pelanggan<input id="swa" type="tel" list="dp"></label><datalist id="dp">${plg.map(p=>`<option value="${esc(p.hp)}">${esc(p.nama)}</option>`).join('')}</datalist><button data-f="kirimwa" data-v="${+x.t}">Kirim struk via WhatsApp</button><button data-f="cetak">Cetak</button></div>`);$('#dlg').dataset.struk=JSON.stringify(x)};

// Navigasi dikelompokkan
const renderAsli=render;
render=function(){renderAsli();const nav=$('#nav'),tombol=[...nav.children],ambil=v=>tombol.find(b=>b.dataset.v===v);
for(const[judul,isi]of[['Point of Sales',['Kasir','Penjualan','Keuangan','Pelanggan']],['Order Management',['Pesanan','Reservasi','Meja']],['Kelola',['Menu','Pengaturan']]]){const b=isi.map(ambil).filter(Boolean);if(!b.length)continue;const g=document.createElement('div');g.className='grup';g.innerHTML=`<small>${judul}</small>`;g.append(...b);nav.insertBefore(g,nav.querySelector('[data-a=keluar]'))}};

let yakin;
document.addEventListener('click',async e=>{const b=e.target.closest('[data-f]');if(!b||!user)return;const a=b.dataset.f,v=b.dataset.v,isi=id=>$('#'+id).value.trim();
if((a==='batalr'||a==='hapusp')&&yakin!==b){yakin=b;b.textContent='Yakin? Ketuk lagi';return}
if(a==='lap'){lap=v;render()}
else if(a==='dapur')kirimDb(sb.from('pesanan').update({dapur:b.dataset.s}).eq('id',v));
else if(a==='datang'||a==='batalr')kirimDb(sb.from('reservasi').update({status:a==='datang'?'datang':'batal'}).eq('id',v));
else if(a==='resv'){const nama=isi('rn'),w=isi('rw'),orang=+isi('ro');if(!nama||!w||!(orang>0))return toast('Isi nama, waktu, dan jumlah orang.');const row={nama,hp:isi('rh'),waktu:new Date(w).toISOString(),orang:Math.round(orang),meja:isi('rm')};if(await kirimDb(sb.from('reservasi').insert(row))){for(const i of['rn','rh','rw'])$('#'+i).value=''}}
else if(a==='plg'){const row={nama:isi('pn'),hp:isi('ph'),catatan:isi('pc')};if(!row.nama||!row.hp)return toast('Isi nama dan nomor.');if(await kirimDb(sb.from('pelanggan').insert(row))){for(const i of['pn','ph','pc'])$('#'+i).value=''}}
else if(a==='hapusp')kirimDb(sb.from('pelanggan').delete().eq('id',v));
else if(a==='cetak')print();
else if(a==='kirimwa'){const x=JSON.parse($('#dlg').dataset.struk),hp=isi('swa');if(!hp)return $('#swa').focus();open(wa(hp,[db.set.nama,tgl(x.t),...x.items.map(i=>`${i.q}x ${i.nama} ${rp(i.q*i.harga)}`),`Diskon ${rp(x.d)}`,`Layanan ${rp(x.s)}`,`Pajak ${rp(x.p)}`,`TOTAL ${rp(x.total)} (${x.metode})`,'Terima kasih'].join('\n')),'_blank','noopener')}
else if(a==='csv'){const aman=s=>'"'+String(s).replace(/^[=+\-@]/,"'$&").replace(/"/g,'""')+'"',l=Object.assign(document.createElement('a'),{href:URL.createObjectURL(new Blob(['\ufeff'+['Menu,Porsi,Nilai',...rekap(periode()).item.map(([n,[q,t]])=>[aman(n),q,t].join(','))].join('\n')],{type:'text/csv'})),download:'penjualan.csv'});l.click()}});
document.addEventListener('change',e=>{if(e.target.id!=='qf'||!e.target.files[0])return;const i=new Image(),u=URL.createObjectURL(e.target.files[0]);
i.onload=()=>{const k=Math.min(1,600/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=i.width*k;c.height=i.height*k;c.getContext('2d').drawImage(i,0,0,c.width,c.height);db.set.qris=c.toDataURL('image/png');e.target.value='';save();toast('Gambar QRIS disimpan.')};i.onerror=()=>toast('Gambar tidak bisa dibaca.');i.src=u});
if(user)load();
