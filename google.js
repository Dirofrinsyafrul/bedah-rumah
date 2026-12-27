// Penyimpanan ke Google milik tiap pengguna. Harus dimuat sebelum kode utama di index.html.
// Izin: drive.file, yaitu hanya berkas yang dibuat atau dibuka lewat aplikasi ini.
{
const IZIN='https://www.googleapis.com/auth/drive.file';
const DRIVE='https://www.googleapis.com/drive/v3/files',UNGGAH='https://www.googleapis.com/upload/drive/v3/files',SHEETS='https://sheets.googleapis.com/v4/spreadsheets';
const FOLDER='application/vnd.google-apps.folder';
const baca=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
let token='',habis=0,klien=null,akun=baca('br:akun',null),st=null,dengar=[],dengarProfil=[],sibuk=false,ulang=0,jeda=5000,info='',tautan='';
const kosong=()=>({recs:{},kotor:{},id:{}});          // kotor = perubahan yang belum sampai ke Spreadsheet
const muat=()=>{st=akun?baca('br:'+akun.id,null)||kosong():null};
const catat=()=>{try{localStorage.setItem('br:'+akun.id,JSON.stringify(st));return true}catch{info='Memori perangkat penuh. Jangan tutup aplikasi sebelum tersambung ke Google.';return false}};
const adaToken=()=>token&&Date.now()<habis;

// ---- masuk ----
const bar=document.createElement('div');bar.id='gbar';
bar.innerHTML='<div class="in"><span role="status"></span> <a target="_blank" rel="noopener" hidden></a> <button></button> <button hidden>Pasang aplikasi</button> <button class="x">Keluar</button></div>';
const gaya=document.createElement('style');
gaya.textContent='#gbar{border-bottom:1.5px solid var(--line);font-size:14px}#gbar .in{display:flex;flex-wrap:wrap;align-items:center;gap:6px 12px;padding-block:8px}#gbar span{flex:1 1 180px}#gbar a{color:var(--btn)}#gbar button{font-size:14px;min-height:44px;padding:8px 12px}#gbar [hidden]{display:none}#cetak{display:none}@page{size:A4;margin:10mm}@media print{body>*{display:none!important}body>#cetak{display:block!important}}';
document.head.append(gaya);document.body.prepend(bar);
const [bMasuk,bPasang,bKeluar]=bar.querySelectorAll('button'),aDoc=bar.querySelector('a');
function status(){
  const n=st?Object.keys(st.kotor).length:0;
  bar.querySelector('span').textContent=info||(!window.BR_CLIENT_ID?'Client ID Google belum diisi di config.js.':!akun?'Masuk dengan Google untuk mulai. Data disimpan di Drive kamu sendiri.':n?n+' catatan belum terkirim ke Google.'+(adaToken()?'':' Sambungkan lagi untuk mengirim.'):adaToken()?'Tersimpan di Google Drive kamu.':'Tersimpan di perangkat ini. Sambungkan untuk memuat data terbaru.');
  bMasuk.hidden=adaToken()||!window.BR_CLIENT_ID;bMasuk.textContent=akun?'Sambungkan':'Masuk dengan Google';bMasuk.className=akun?'':'p';
  bKeluar.hidden=!akun;aDoc.hidden=!tautan;if(tautan){aDoc.href=tautan;aDoc.textContent='Buka Google Docs'}
}
function siapkanKlien(){
  if(klien||!window.google?.accounts?.oauth2||!window.BR_CLIENT_ID)return klien;
  klien=google.accounts.oauth2.initTokenClient({client_id:window.BR_CLIENT_ID,scope:IZIN,
    callback:async r=>{
      if(r.error||!google.accounts.oauth2.hasGrantedAllScopes(r,IZIN)){info='Izin Google Drive belum diberikan. Tekan tombol dan centang izinnya.';return status()}
      token=r.access_token;habis=Date.now()+(+r.expires_in-60)*1e3;info='';
      setTimeout(status,Math.max(0,habis-Date.now())+50);
      try{const u=(await api('https://www.googleapis.com/drive/v3/about?fields=user(permissionId,emailAddress)')).user;
        if(akun?.id!==u.permissionId){akun={id:u.permissionId,email:u.emailAddress};localStorage.setItem('br:akun',JSON.stringify(akun));muat();kabari()}
        masukSelesai();await sinkron(true)
      }catch(e){info=e.message;status()}
    },
    error_callback:()=>{info='Jendela Google tertutup atau diblokir. Coba tekan lagi.';status()}});
  return klien}
bMasuk.onclick=()=>{info='';if(!siapkanKlien()){info='Google belum termuat. Periksa internet, lalu coba lagi.';return status()}klien.requestAccessToken(akun?{prompt:'',login_hint:akun.email}:{})};
let yakin=false;
bKeluar.onclick=()=>{
  if(Object.keys(st.kotor).length&&!yakin){yakin=true;info='Ada catatan yang belum terkirim dan akan hilang. Tekan Keluar sekali lagi jika yakin.';return status()}
  localStorage.removeItem('br:'+akun.id);localStorage.removeItem('br:akun');localStorage.removeItem(KUNCI);token='';location.reload()};
let masukSelesai;const sudahMasuk=new Promise(y=>masukSelesai=y);

// ---- panggilan Google ----
async function api(url,o={}){
  if(!adaToken())throw Object.assign(Error('Sambungan Google habis. Tekan Sambungkan.'),{kode:401});
  let r;try{r=await fetch(url,{...o,headers:{Authorization:'Bearer '+token,...(o.json?{'Content-Type':'application/json'}:{}),...o.headers},body:o.json?JSON.stringify(o.json):o.body})}
  catch{throw Error('Tidak ada internet. Catatan aman di perangkat ini.')}
  if(r.status==401)token='';
  if(!r.ok){let a='';try{a=(await r.json()).error?.message||''}catch{}
    throw Object.assign(Error(r.status==401?'Sambungan Google habis. Tekan Sambungkan.':r.status==429?'Google sedang sibuk. Akan dicoba lagi.':`Google menolak permintaan (${r.status}). ${a}`),{kode:r.status})}
  return o.blob?r.blob():r.status==204?null:r.json()}
async function berkas(jenis,nama,mime,induk){ // cari berkas milik aplikasi, buat jika belum ada
  if(st.id[jenis])try{const f=await api(`${DRIVE}/${st.id[jenis]}?fields=id,trashed`);if(!f.trashed)return f.id}catch(e){if(e.kode!=404)throw e}
  const q=encodeURIComponent(`appProperties has { key='br' and value='${jenis}' } and trashed=false`);
  let id=(await api(`${DRIVE}?q=${q}&fields=files(id)&orderBy=createdTime`)).files[0]?.id;
  if(!id)id=(await api(DRIVE+'?fields=id',{method:'POST',json:{name:nama,mimeType:mime,appProperties:{br:jenis},...(induk?{parents:[induk]}:{})}})).id;
  st.id[jenis]=id;catat();return id}
const folder=()=>berkas('folder','Bedah Rumah',FOLDER);
async function sheet(){
  const id=await berkas('sheet','Buku Bedah Rumah','application/vnd.google-apps.spreadsheet',await folder());
  if(st.id.siap!==id){
    const L=(await api(`${SHEETS}/${id}?fields=sheets.properties(sheetId,title)`)).sheets.map(s=>s.properties),req=[];
    if(!L.some(s=>s.title=='Rekap'))req.push(L.length==1&&L[0].title!='Data'?{updateSheetProperties:{properties:{sheetId:L[0].sheetId,title:'Rekap'},fields:'title'}}:{addSheet:{properties:{title:'Rekap'}}});
    if(!L.some(s=>s.title=='Data'))req.push({addSheet:{properties:{title:'Data'}}});
    if(req.length)await api(`${SHEETS}/${id}:batchUpdate`,{method:'POST',json:{requests:req}});
    await api(`${SHEETS}/${id}/values/Data!A1:C1?valueInputOption=RAW`,{method:'PUT',json:{values:[['id (jangan diubah)','isi','diubah']]}});
    st.id.siap=id;catat()}
  return id}
async function baris(id){const v=(await api(`${SHEETS}/${id}/values/Data!A2:B`)).values||[];
  return v.map(([k,j],i)=>{let d=null;try{d=JSON.parse(j)}catch{}return{k,d,n:i+2}}).filter(x=>x.k)}

// ---- sinkron ----
function kabari(){
  const D=Object.entries(st?.recs||{}).filter(([k])=>k[0]!='_').map(([id,v])=>({id,data:()=>v}));
  for(const f of dengar)f({docs:D,metadata:{fromCache:false}});
  for(const [k,f] of dengarProfil){const p=st?.recs[k];f({exists:!!p,data:()=>p})}}
async function sinkron(tarik){
  if(sibuk||!st||!adaToken()){status();return}
  sibuk=true;clearTimeout(ulang);const milik=akun.id;
  try{
    const id=await sheet();
    if(tarik||Object.keys(st.kotor).length){
      const B=await baris(id),peta=new Map(B.map(b=>[b.k,b]));
      const kirim=Object.entries(st.kotor),adaKirim=kirim.length;
      const ubahan=[],tambah=[],terkirim=[],besar=[];
      for(const [k,p] of kirim){
        const b=peta.get(k);
        if(p._hapus){if(b)ubahan.push({range:`Data!A${b.n}:C${b.n}`,values:[['','','']]});peta.delete(k)}
        else{const d={...(b?.d||{}),...(b?p:st.recs[k]||p)},isi=JSON.stringify(d);
          if(isi.length>49000){besar.push(d.nama||k);continue}
          const v=[k,isi,new Date().toLocaleString('id-ID')];
          if(b)ubahan.push({range:`Data!A${b.n}:C${b.n}`,values:[v]});else tambah.push(v);
          peta.set(k,{k,d})}
        terkirim.push([k,p])}
      if(ubahan.length)await api(`${SHEETS}/${id}/values:batchUpdate`,{method:'POST',json:{valueInputOption:'RAW',data:ubahan}});
      if(tambah.length)await api(`${SHEETS}/${id}/values/Data!A1:C1:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`,{method:'POST',json:{values:tambah}});
      for(const [k,p] of terkirim)if(st.kotor[k]===p)delete st.kotor[k];
      catat();
      const baru={};for(const [k,b] of peta)if(b.d)baru[k]=b.d;
      for(const [k,p] of Object.entries(st.kotor)){if(p._hapus)delete baru[k];else baru[k]=st.recs[k]}
      st.recs=baru;catat();kabari();
      if(BR.rekap&&(adaKirim||tarik)){
        const R=BR.rekap(Object.entries(st.recs).filter(([k])=>k[0]!='_').map(x=>x[1]).sort((a,b)=>(a.dibuat||0)-(b.dibuat||0)));
        await api(`${SHEETS}/${id}/values/Rekap!A:P:clear`,{method:'POST',json:{}});
        await api(`${SHEETS}/${id}/values/Rekap!A1?valueInputOption=RAW`,{method:'PUT',json:{values:R}})}
      if(besar.length)throw Error(`Catatan terlalu besar untuk Spreadsheet: ${besar.join(', ')}. Kurangi isian teksnya.`)
    }
    info='';jeda=5000;
  }catch(e){info=e.kode==401?'':e.message;if(adaToken()){ulang=setTimeout(sinkron,jeda);jeda=Math.min(jeda*2,3e5)}}
  sibuk=false;status();
  if(akun.id===milik&&!info&&Object.keys(st.kotor).length&&adaToken()){clearTimeout(ulang);ulang=setTimeout(sinkron,1500)}}
function ubah(k,p){
  if(!st)throw Error('Belum masuk');
  if(p._hapus)delete st.recs[k];else st.recs[k]={...st.recs[k],...p};
  st.kotor[k]=p._hapus?p:{...(st.kotor[k]?._hapus?{}:st.kotor[k]),...p};
  yakin=false;const ok=catat();status();clearTimeout(ulang);ulang=setTimeout(sinkron,1500);
  if(!ok&&!adaToken())throw Error(info)}

// ---- antarmuka yang dipakai kode utama ----
const kunci=x=>x.startsWith('setelan/')?'_'+x.split('/')[1]:x.split('/')[1];
const db={doc:x=>{const k=kunci(x);return{set:async v=>ubah(k,v),update:async v=>ubah(k,v),delete:async()=>ubah(k,{_hapus:1}),
    onSnapshot:f=>{dengarProfil.push([k,f]);const p=st?.recs[k];f({exists:!!p,data:()=>p})}}},
  collection:()=>({onSnapshot:f=>{dengar.push(f);kabari()}})};
async function unggah(meta,isi,tipe){
  const f=new FormData;f.append('metadata',new Blob([JSON.stringify(meta)],{type:'application/json'}));f.append('file',isi instanceof Blob?isi:new Blob([isi],{type:tipe}));
  return api(UNGGAH+'?uploadType=multipart&fields=id,webViewLink',{method:'POST',body:f})}
const assets={
  upload:async b=>{const p=await berkas('foto','Foto',FOLDER,await folder());return unggah({name:'foto-'+new Date().toISOString().replace(/[:.]/g,'-')+'.jpg',parents:[p]},b)},
  delete:async id=>{await api(`${DRIVE}/${encodeURIComponent(id)}`,{method:'PATCH',json:{trashed:true}})}};
const downloads={save:async({filename,data})=>{const a=document.createElement('a');a.href=URL.createObjectURL(data);a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),6e4)}};
const simpanFoto=new Map;
const foto=id=>{if(!simpanFoto.has(id)){const p=api(`${DRIVE}/${encodeURIComponent(id)}?alt=media`,{blob:1});p.catch(()=>simpanFoto.delete(id));simpanFoto.set(id,p)}return simpanFoto.get(id)};
const lembar=D=>'Isi '+D.l.replace(/ \(.*/,'');
async function siapkan(IM){ // satu lembar isian per jenis data, kolom nomor diformat sebagai teks
  const id=await sheet(),ada=(await api(`${SHEETS}/${id}?fields=sheets.properties(sheetId,title)`)).sheets.map(s=>s.properties.title),req=[],data=[];let n=0;
  for(const D of Object.values(IM)){const t=lembar(D);if(ada.includes(t))continue;const sid=Math.floor(Math.random()*1e9)+ ++n;
    req.push({addSheet:{properties:{title:t,sheetId:sid,gridProperties:{rowCount:500,columnCount:D.k.length,frozenRowCount:1}}}},{repeatCell:{range:{sheetId:sid,startRowIndex:0,endRowIndex:1},cell:{userEnteredFormat:{textFormat:{bold:true}}},fields:'userEnteredFormat.textFormat.bold'}});
    D.k.forEach((k,c)=>{const range={sheetId:sid,startRowIndex:1,startColumnIndex:c,endColumnIndex:c+1};
      if(k[2]=='digit')req.push({repeatCell:{range,cell:{userEnteredFormat:{numberFormat:{type:'TEXT'}}},fields:'userEnteredFormat.numberFormat'}});
      if(Array.isArray(k[2]))req.push({setDataValidation:{range,rule:{condition:{type:'ONE_OF_LIST',values:k[2].map(userEnteredValue=>({userEnteredValue}))},showCustomUi:true,strict:false}}})});
    data.push({range:`'${t}'!A1`,values:[D.k.map(k=>k[1])]})}
  if(req.length){await api(`${SHEETS}/${id}:batchUpdate`,{method:'POST',json:{requests:req}});await api(`${SHEETS}/${id}/values:batchUpdate`,{method:'POST',json:{valueInputOption:'RAW',data}})}
  return 'https://docs.google.com/spreadsheets/d/'+id+'/edit'}
async function ambil(IM){await siapkan(IM);const id=await sheet(),J=Object.entries(IM);
  const v=(await api(`${SHEETS}/${id}/values:batchGet?valueRenderOption=UNFORMATTED_VALUE&${J.map(([,D])=>'ranges='+encodeURIComponent(`'${lembar(D)}'`)).join('&')}`)).valueRanges;
  return Object.fromEntries(J.map(([j],i)=>[j,v[i].values||[]]))}
// Mencetak satu dokumen: isi dokumen ditaruh di lapisan terpisah, lalu dialog cetak HP/laptop dibuka (bisa Simpan sebagai PDF).
async function cetak(nama,html){
  document.getElementById('cetak')?.remove();const d=new DOMParser().parseFromString(html,'text/html'),w=document.createElement('div');w.id='cetak';
  const css=[...d.querySelectorAll('style')].map(x=>x.textContent).join('').replace('body{',':host{');
  // Aturan ukuran kertas hanya berlaku di tingkat halaman, jadi dipindah dari lapisan dokumen (misalnya lembar mendatar).
  let atur=document.getElementById('aturkertas');if(!atur){atur=document.createElement('style');atur.id='aturkertas';document.head.append(atur)}atur.textContent=(css.match(/@page[^}]*}/g)||[]).join('');
  const s=w.attachShadow({mode:'open'});s.innerHTML='<style>'+css+'</style>'+d.body.innerHTML;document.body.append(w);
  await Promise.all([...s.querySelectorAll('img')].map(i=>i.decode().catch(()=>{})));
  const judul=document.title;document.title=nama;addEventListener('afterprint',()=>{document.title=judul},{once:true});window.print()}
// Laporan Excel: satu berkas per periode. Membuat lagi periode yang sama mengganti isi berkas itu, tidak menambah salinan.
async function simpanExcel(nama,isi,kunci,map){
  const XL='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',b=new Blob([isi],{type:XL}),induk=await berkas(map.replace(/\W/g,''),map,FOLDER,await folder());
  const q=encodeURIComponent(`appProperties has { key='br' and value='${kunci}' } and trashed=false`),ada=(await api(`${DRIVE}?q=${q}&fields=files(id)&orderBy=createdTime`)).files[0]?.id;
  const f=ada?await api(`${UNGGAH}/${ada}?uploadType=media&fields=id,webViewLink`,{method:'PATCH',body:b}):await unggah({name:nama,mimeType:XL,parents:[induk],appProperties:{br:kunci}},b);
  return f.webViewLink||''}

// ---- AI pembaca denah: Gemini dengan kunci milik pengguna ----
// Kunci hanya ada di perangkat ini, tidak ikut ke Drive atau Spreadsheet, dan dihapus saat Keluar.
const GEM='https://generativelanguage.googleapis.com/v1beta/models',KUNCI='br:gemini';
const galat=(code,pesan)=>Object.assign(Error(pesan||code),{code});
async function gemini(url,kunci,o={}){
  let r;try{r=await fetch(url,{...o,headers:{'x-goog-api-key':kunci,...(o.body?{'Content-Type':'application/json'}:{})}})}catch(e){if(e.name=='AbortError')throw galat('cancelled');throw galat('network','Tidak ada internet.')}
  const j=await r.json().catch(()=>({}));if(r.ok)return j;
  const tolak=r.status==401||r.status==403||(j.error?.details||[]).some(d=>d.reason=='API_KEY_INVALID');
  throw galat(tolak?'kunci':r.status==429?'rate_limited':'server',tolak?'Kunci ditolak Google. Salin ulang dari Google AI Studio.':r.status==429?'Jatah AI sedang habis. Coba lagi nanti.':`Gemini gagal menjawab (${r.status}).`)}
const ai={tanya:false,model:()=>baca(KUNCI,{}).m||'',sudah:()=>!!baca(KUNCI,{}).setuju,
  setuju(){ai.tanya=false;localStorage.setItem(KUNCI,JSON.stringify({...baca(KUNCI,{}),setuju:1}))},
  hapus(){ai.tanya=false;localStorage.removeItem(KUNCI)},
  // Kunci diperiksa dengan meminta daftar model, sekaligus memilih model Flash stabil yang terbaru.
  async simpan(k){const j=await gemini(GEM+'?pageSize=1000',k),v=(j.models||[]).filter(m=>(m.supportedGenerationMethods||[]).includes('generateContent')).map(m=>/^models\/(gemini-(\d+(?:\.\d+)?)-flash)$/.exec(m.name)).filter(Boolean).sort((a,b)=>b[2].split('.')[0]-a[2].split('.')[0]||(b[2].split('.')[1]||0)-(a[2].split('.')[1]||0));
    localStorage.setItem(KUNCI,JSON.stringify({k,m:v[0]?.[1]||'gemini-flash-latest'}))},
  pakai(){if(!baca(KUNCI,{}).k)return null;return{limits:async()=>({images:{maxCount:6}}),json:async(p,{images=[],signal}={})=>{const{k,m}=baca(KUNCI,{});if(!k)throw galat('kunci');
    const G=await Promise.all(images.map(async b=>{const u=new Uint8Array(await b.arrayBuffer());let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));return{inlineData:{mimeType:b.type||'image/jpeg',data:btoa(s)}}}));
    const j=await gemini(`${GEM}/${m}:generateContent`,k,{method:'POST',signal,body:JSON.stringify({contents:[{role:'user',parts:[...G,{text:p}]}],generationConfig:{responseMimeType:'application/json'}})});
    const t=(j.candidates?.[0]?.content?.parts||[]).filter(x=>!x.thought).map(x=>x.text||'').join('');
    try{return JSON.parse(t.replace(/^\s*```(?:json)?|```\s*$/g,''))}catch{throw galat('invalid_json')}}}}};
const BR=window.BR={foto,siapkan,ambil,cetak,simpanExcel,ai,keDocs:async(nama,html)=>{
  const f=await unggah({name:nama,mimeType:'application/vnd.google-apps.document',parents:[await folder()]},html,'text/html');
  tautan=/^https:\/\/docs\.google\.com\//.test(f.webViewLink)?f.webViewLink:'';status();
  const m=document.getElementById('msg');m.innerHTML='<p>Google Docs sudah dibuat di folder Bedah Rumah. </p>';
  if(tautan){const a=document.createElement('a');a.href=tautan;a.target='_blank';a.rel='noopener';a.textContent='Buka';a.style.color='inherit';m.firstChild.append(a)}
  setTimeout(()=>{if(m.textContent.startsWith('Google Docs'))m.innerHTML=''},15000)}};
new MutationObserver(()=>{for(const i of document.querySelectorAll('img[data-foto]:not([src]):not([data-coba])')){i.dataset.coba=1;foto(i.dataset.foto).then(b=>i.src=URL.createObjectURL(b)).catch(()=>{i.alt='Foto belum termuat. Sambungkan ke Google lalu buka ulang bagian ini.'})}}).observe(document.getElementById('app'),{childList:true,subtree:true});
muat();if(akun)masukSelesai();
window.claude={use:async n=>{if(n=='downloads')return downloads;await sudahMasuk;return{db,assets}[n]??null}};
status();
if(!akun){BR.pesan='Catat calon penerima, Rentek, RAB, PTT, pencairan, foto progres, dan LPD. Masuk dengan Google untuk mulai.';sudahMasuk.then(()=>BR.pesan='')}
const g=document.createElement('script');g.src='https://accounts.google.com/gsi/client';g.async=true;g.onload=siapkanKlien;document.head.append(g);
addEventListener('online',()=>sinkron());
document.addEventListener('visibilitychange',()=>{if(!document.hidden)sinkron(true)});
// Tombol pasang muncul di Chrome Android serta Chrome/Edge laptop selama aplikasi belum terpasang.
let tawaran=null;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();tawaran=e;bPasang.hidden=false});
addEventListener('appinstalled',()=>{tawaran=null;bPasang.hidden=true});
bPasang.onclick=async()=>{if(!tawaran)return;const t=tawaran;tawaran=null;bPasang.hidden=true;await t.prompt()};
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
}
