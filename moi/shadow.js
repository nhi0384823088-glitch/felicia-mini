/* Shadowing: hear a line, say it right after (or along with) the cat, see which words came through.
   The voice is recorded here and written down on the device by ../nghe/nghe.js. No sound leaves the phone. */
{
const app=document.getElementById('app'), V=1, KHO='felicia-mini:shadow', TAI='felicia-mini:nghe';
const el=(t,c,x)=>{ const e=document.createElement(t); if(c) e.className=c; if(x!=null) e.textContent=x; return e; };
const btn=(x,f,c)=>{ const b=el('button',c,x); b.type='button'; b.onclick=f; return b; };
const get=(k,d)=>{ try{ return JSON.parse(localStorage.getItem(k))??d; }catch{ return d; } }, put=(k,v)=>{ try{ localStorage.setItem(k,JSON.stringify(v)); }catch{} };
const nguoi=get('felicia-mini:profile',{}).char, ME=['felicia','tao','ech','mun'].includes(nguoi)?nguoi:'felicia';
const hinh=(m,c=ME)=>`anh/${c}-${m}.webp`;
const LOI={
 felicia:{vao:'Nghe anh nói, rồi bé nói y chang ngay sau đó. Bắt chước luôn chỗ lên giọng xuống giọng nha.',cau:'Bấm nút cam. Nghe xong là tới bé liền đó.',nghe:'Nghe kỹ nha, chưa cần nói.',duoi:'Đeo tai nghe vô, rồi nói chồng lên giọng mẫu, trễ nửa nhịp thôi.',toi:'Tới bé! Nói đi.',cham:'Để anh nghe lại coi…',gioi:'Trời, y chang luôn! Bé của anh giỏi quá.',kha:'Được đó bé. Mấy từ màu đỏ thì thử lại nha.',yeu:'Nói gì vậy bé? Nghe lại câu mẫu rồi nói chậm thôi.',im:'Anh không nghe gì hết. Nói to lên chút nha bé.'},
 tao:{vao:'Em nghe cô nói, rồi nói y như vậy ngay sau đó. Để ý chỗ lên giọng xuống giọng nha em.',cau:'Em bấm nút cam. Nghe xong là tới lượt em.',nghe:'Em nghe kỹ nha, chưa cần nói đâu.',duoi:'Em đeo tai nghe rồi nói chồng lên giọng mẫu, trễ nửa nhịp thôi.',toi:'Tới em nè! Nói đi em.',cham:'Để cô nghe lại nha…',gioi:'Giống lắm luôn! Cô tự hào về em.',kha:'Tốt rồi đó em. Mình thử lại mấy từ màu đỏ nha.',yeu:'Không sao đâu em. Nghe lại rồi nói chậm từng cụm nha.',im:'Cô chưa nghe thấy gì. Em nói to hơn chút nha.'},
 ech:{vao:'Nghe tao nói rồi nhại lại y chang. Nhại luôn cái điệu nha, đừng đọc như robot.',cau:'Bấm nút cam đi. Nghe xong là tới mày.',nghe:'Nghe đi đã, khoan nói.',duoi:'Đeo tai nghe vô rồi nói chồng lên luôn, trễ nửa nhịp thôi.',toi:'Tới mày đó! Nói lẹ.',cham:'Để tao nghe lại…',gioi:'Ủa nói hay dữ vậy? Tao nể.',kha:'Cũng được á. Mấy từ đỏ đỏ làm lại đi.',yeu:'Nói cái gì vậy trời? Nghe lại rồi nói chậm thôi.',im:'Ê có nói hông đó? Tao hông nghe gì hết.'},
 mun:{vao:'Nghe tôi nói, rồi cô lặp lại đúng như vậy. Đúng cả nhịp lẫn giọng.',cau:'Bấm nút cam. Nghe xong thì tới cô.',nghe:'Nghe trước. Chưa cần nói.',duoi:'Đeo tai nghe, nói chồng lên giọng mẫu, trễ nửa nhịp.',toi:'Tới cô. Nói đi.',cham:'Để tôi nghe lại…',gioi:'Rất giống. Tôi không có gì để chê.',kha:'Chấp nhận được. Làm lại mấy từ màu đỏ.',yeu:'Chưa đạt. Nghe lại rồi nói chậm hơn.',im:'Tôi không nghe thấy gì. Nói to lên.'}}[ME];
let kho={diem:{},ngay:{},nhanh:1,...get(KHO,{})}, BAI=[], luc=0, S=null; // S: the open lesson
const luu=()=>put(KHO,kho);
function ghiGio(){ const n=Date.now(), d=new Date(), k=[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-'), o=kho.ngay[k]||{giay:0,luot:0};
  o.giay+=luc?Math.min(120,(n-luc)/1000):15; o.luot++; luc=n; kho.ngay[k]=o; luu(); }

/* ---------- playing ---------- */
const loa=new Audio(), giongBe=new Audio(); loa.preload='auto';
const phien=t=>{ try{ if(navigator.audioSession) navigator.audioSession.type=t; }catch{} }; // iPhone: full volume when playing, microphone when recording
const tep={}; const layTep=id=>tep[id]??=fetch(`shadow/${id}.mp3?v=${V}`).then(r=>{ if(!r.ok) throw Error(r.status); return r.blob(); }).then(b=>URL.createObjectURL(b)).catch(e=>{ delete tep[id]; throw e; });
let phatXong=null, dongHo=0;
function dung(){ clearInterval(dongHo); loa.pause(); giongBe.pause(); const f=phatXong; phatXong=null; if(f) f(false); }
/* play from a to b seconds; resolves true when it got to the end */
function phat(a,b,toc,moi){ dung(); return new Promise((ok,no)=>{ phatXong=ok; loa.preservesPitch=true; loa.defaultPlaybackRate=loa.playbackRate=toc;
  let chay=false; const xong=()=>{ if(phatXong!==ok) return; clearInterval(dongHo); loa.pause(); phatXong=null; ok(true); };
  const batDau=()=>{ if(phatXong!==ok) return; loa.currentTime=a; const p=loa.play(); (p||Promise.resolve()).then(()=>{ chay=true; }).catch(e=>{ if(phatXong===ok){ clearInterval(dongHo); phatXong=null; no(e); } }); };
  if(loa.readyState>=1) batDau(); else loa.addEventListener('loadedmetadata',batDau,{once:true});
  dongHo=setInterval(()=>{ if(!chay) return; const t=loa.currentTime; if(moi) moi(t); if(t>=b||loa.ended) xong(); },30); }); }
function phatBe(moi){ dung(); if(!S.be) return Promise.resolve(false); return new Promise(ok=>{ phatXong=ok; phien('playback'); if(giongBe.src!==S.be.url) giongBe.src=S.be.url; giongBe.currentTime=0; const g=()=>{ if(phatXong!==ok) return; clearInterval(dongHo); phatXong=null; ok(true); }; giongBe.onended=g; giongBe.play().catch(g); dongHo=setInterval(()=>moi&&moi(giongBe.currentTime/(giongBe.duration||1)),30); }); }

/* ---------- recording ---------- */
const AC=self.AudioContext||self.webkitAudioContext;
const Mic={ctx:null,on:false,
  san(){ if(this.ctx) return; this.ctx=new AC(); this.ctx.resume().catch(()=>{}); }, // must happen inside the tap
  async mo(o){ // o: {im: stop by itself after silence, toi: longest seconds, muc: called with loudness}
    this.san(); const c=this.ctx, me=this.lan=(this.lan||0)+1; phien('play-and-record');
    let s; try{ s=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:!!o.vong,noiseSuppression:true,autoGainControl:true}}); }catch(e){ this.dong(); throw e; }
    if(me!==this.lan){ s.getTracks().forEach(t=>t.stop()); throw {name:'huy'}; }
    await c.resume().catch(()=>{}); const src=c.createMediaStreamSource(s), node=c.createScriptProcessor(2048,1,1), khuc=[]; let dai=0, nen=.004, noi=0, im=0;
    this.s=s; this.on=true; const kq=new Promise(r=>this.xong=r);
    node.onaudioprocess=e=>{ if(!this.on||me!==this.lan) return; const x=new Float32Array(e.inputBuffer.getChannelData(0)); khuc.push(x); const d=x.length/c.sampleRate; dai+=d;
      let q=0; for(const v of x) q+=v*v; q=Math.sqrt(q/x.length); if(o.muc) o.muc(q);
      if(q<nen*2) nen=nen*.95+q*.05; const to=q>Math.max(.012,nen*3); if(to){ noi+=d; im=0; } else im+=d;
      if(dai>o.toi||(o.im&&((noi>.25&&im>o.im)||(noi<=.25&&dai>7)))) this.dung(); };
    src.connect(node); node.connect(c.destination);
    this.dung=()=>{ if(!this.on||me!==this.lan) return; this.on=false; node.onaudioprocess=null; src.disconnect(); node.disconnect(); const x=new Float32Array(khuc.reduce((n,k)=>n+k.length,0)); let i=0; for(const k of khuc){ x.set(k,i); i+=k.length; } const r=c.sampleRate; this.dong(); this.xong({x:ha(x,r)}); };
    return {kq}; },
  dung(){}, dong(){ if(this.s) this.s.getTracks().forEach(t=>t.stop()); this.s=null; if(this.ctx) this.ctx.close().catch(()=>{}); this.ctx=null; phien('playback'); },
  huy(){ this.lan=(this.lan||0)+1; const was=this.on||this.ctx; this.on=false; if(was) this.dong(); if(this.xong) this.xong(null); this.xong=null; }};
const ha=(x,r)=>{ if(r===16000) return x; const k=r/16000, n=Math.floor(x.length/k), y=new Float32Array(n); for(let i=0;i<n;i++){ const a=Math.floor(i*k), b=Math.max(a+1,Math.floor((i+1)*k)); let s=0; for(let j=a;j<b;j++) s+=x[j]; y[i]=s/(b-a); } return y; };
/* cut the silence at both ends; null when nobody spoke */
function got(x){ const N=320, m=[]; for(let i=0;i+N<=x.length;i+=N){ let s=0; for(let j=i;j<i+N;j++) s+=x[j]*x[j]; m.push(Math.sqrt(s/N)); } const max=Math.max(0,...m), sap=[...m].sort((a,b)=>a-b)[Math.floor(m.length*.1)]||0, ng=Math.max(.008,sap*2.5,max*.08);
  const co=m.map((v,i)=>v>ng&&((m[i-1]||0)>ng||(m[i+1]||0)>ng)); const a=co.indexOf(true), b=co.lastIndexOf(true); if(a<0||co.filter(Boolean).length<8) return null;
  const y=x.slice(Math.max(0,(a-6)*N),Math.min(x.length,(b+10)*N)); let p=0; for(const v of y) p=Math.max(p,Math.abs(v)); const g=Math.min(12,.85/(p||1)); for(let i=0;i<y.length;i++) y[i]*=g; return {y,giay:(b-a+1)*N/16000}; }
function song(y,n){ const k=y.length/n, o=[]; for(let i=0;i<n;i++){ let s=0,c=0; for(let j=Math.floor(i*k);j<Math.floor((i+1)*k);j++){ s+=y[j]*y[j]; c++; } o.push(Math.sqrt(s/(c||1))); } const m=Math.max(...o)||1; return o.map(v=>Math.round(v/m*99)); }
function wav(y){ const b=new DataView(new ArrayBuffer(44+y.length*2)), T=(o,s)=>[...s].forEach((c,i)=>b.setUint8(o+i,c.charCodeAt(0))); T(0,'RIFF'); b.setUint32(4,36+y.length*2,true); T(8,'WAVEfmt '); b.setUint32(16,16,true); b.setUint16(20,1,true); b.setUint16(22,1,true); b.setUint32(24,16000,true); b.setUint32(28,32000,true); b.setUint16(32,2,true); b.setUint16(34,16,true); T(36,'data'); b.setUint32(40,y.length*2,true); for(let i=0;i<y.length;i++) b.setInt16(44+i*2,Math.max(-1,Math.min(1,y[i]))*32767,true); return new Blob([b.buffer],{type:'audio/wav'}); }

/* ---------- the ear: writes down what was said ---------- */
const Tai={w:null,san:false,hong:false,p:0,cho:{},n:0,
  mo(){ if(this.w) return; this.hong=false; this.p=0; const w=this.w=new Worker('../nghe/nghe.js?v=2');
    w.onmessage=e=>{ const m=e.data; if(m.k==='load') this.p=m.p; else if(m.k==='ready'){ this.san=true; put(TAI,1); this.day(); } else if(m.k==='fail') return this.gay(); else if(m.k==='text'&&this.cho[m.gen]){ this.cho[m.gen].ok(m.text); delete this.cho[m.gen]; } veTai(); };
    w.onerror=()=>this.gay(); veTai(); },
  gay(){ if(this.w) this.w.terminate(); this.w=null; this.san=false; this.hong=true; for(const k in this.cho) this.cho[k].no(Error('tai')); this.cho={}; veTai(); },
  day(){ for(const k in this.cho){ const c=this.cho[k]; if(!c.gui){ c.gui=true; this.w.postMessage({k:'write',gen:Number(k),x:c.x}); } } },
  viet(x){ return new Promise((ok,no)=>{ if(!this.w) return no(Error('tai')); this.cho[++this.n]={x,ok,no}; if(this.san) this.day(); }); },
  get bat(){ return !!this.w; }};

/* ---------- comparing ---------- */
const SO={0:'zero',1:'one',2:'two',3:'three',4:'four',5:'five',6:'six',7:'seven',8:'eight',9:'nine',10:'ten',11:'eleven',12:'twelve',100:'hundred'};
const TACH={"won't":['will','not'],"can't":['can','not'],cannot:['can','not'],"let's":['let','us'],gonna:['going','to'],wanna:['want','to'],gotta:['got','to'],alright:['all','right'],ok:['okay']};
function manh(w){ w=w.toLowerCase().replace(/[’‘]/g,"'").replace(/[^a-z0-9']/g,'').replace(/^'+|'+$/g,''); if(!w) return []; if(TACH[w]) return TACH[w]; if(SO[w]) return [SO[w]];
  const m=w.match(/^([a-z]+)(n't|'ll|'ve|'re|'m|'s|'d)$/); return m?[m[1],{"n't":'not',"'ll":'will',"'ve":'have',"'re":'are',"'m":'am'}[m[2]]||m[2]]:[w]; }
const chu=t=>t.replace(/[’‘]/g,"'").replace(/[-–—]/g,' ').split(/\s+/).flatMap(manh);
const DOI={"'s":['is','has'],"'d":['would','had'],have:['of']}, bang=(a,b)=>a===b||!!(DOI[a]&&DOI[a].includes(b))||!!(DOI[b]&&DOI[b].includes(a));
function xa(a,b){ const d=[...Array(b.length+1).keys()]; for(let i=1;i<=a.length;i++){ let p=d[0]; d[0]=i; for(let j=1;j<=b.length;j++){ const t=d[j]; d[j]=Math.min(d[j]+1,d[j-1]+1,p+(a[i-1]!==b[j-1])); p=t; } } return d[b.length]; }
const giong=(a,b)=>bang(a,b)?1:Math.max(a.length,b.length)>3&&1-xa(a,b)/Math.max(a.length,b.length)>=.6?.5:0;
/* one mark for each word shown: 1 heard, .5 close, 0 missed */
function so(cau,nghe){ const W=cau.split(' ').map(chu), A=W.flatMap((t,i)=>t.map(x=>[x,i])), B=chu(nghe), n=A.length, m=B.length, D=Array.from({length:n+1},()=>new Float32Array(m+1));
  for(let i=1;i<=n;i++) for(let j=1;j<=m;j++) D[i][j]=Math.max(D[i-1][j],D[i][j-1],D[i-1][j-1]+giong(A[i-1][0],B[j-1]));
  const g=Array(n).fill(0); for(let i=n,j=m;i&&j;){ const s=giong(A[i-1][0],B[j-1]); if(s&&D[i][j]===D[i-1][j-1]+s){ g[i-1]=s; i--; j--; } else if(D[i][j]===D[i-1][j]) i--; else j--; }
  const kq=W.map((t,i)=>{ const k=A.map((a,x)=>a[1]===i?g[x]:null).filter(x=>x!=null); if(!k.length) return 1; const tb=k.reduce((a,b)=>a+b)/k.length; return tb===1?1:tb>=.4?.5:0; });
  return {tu:kq,diem:Math.round(kq.reduce((a,b)=>a+b,0)/kq.length*100)}; }

/* ---------- list of lessons ---------- */
const nut=(id,x)=>{ const e=document.getElementById(id); if(e) e.textContent=x; };
const tb=b=>{ const d=(kho.diem[b.id]||{}).cau||[], c=d.filter(x=>x!=null); return c.length?{n:c.length,d:Math.round(c.reduce((a,x)=>a+x,0)/c.length)}:null; };
function nha(){ tat(); S=null; document.body.className='co-nav'; app.replaceChildren();
  const t=el('div','top'), i=el('img'), c=el('div','card'); i.src=hinh('vui'); i.alt=''; c.append(el('h1',null,'Shadowing (demo)'),el('p',null,LOI.vao)); t.append(i,c); app.append(t);
  [[1,'Dễ'],[2,'Vừa'],[3,'Khó']].forEach(([lv,ten])=>{ const d=el('div','ds'); app.append(el('h2','lv',ten),d);
    BAI.filter(b=>b.lv===lv).forEach(b=>{ const x=btn('',()=>mo(b),'bai'), a=el('img'), s=el('span'), k=tb(b), full=k&&k.n===b.cau.length; a.src=hinh('mat',b.meo); a.alt=''; s.append(el('b',null,b.ten),el('small',null,b.canh),el('small',null,`${b.cau.length} câu, ${Math.round(b.dai)} giây`)); x.append(a,s);
      if(k){ const e=el('span','d'+(full?' x':''),full?k.d+'%':k.n+'/'+b.cau.length); e.setAttribute('aria-label',full?'Trung bình '+k.d+' phần trăm':'Đã nói '+k.n+' trên '+b.cau.length+' câu'); x.append(e); } d.append(x); }); });
  scrollTo(0,0); }

/* ---------- one lesson ---------- */
function tat(){ dung(); Mic.huy(); if(S){ S.luot++; S.tt='nghi'; } }
async function mo(b){ S={b,che:'cau',i:0,tt:'nghi',luot:0,be:null,kq:null}; const me=S; if(get(TAI,0)) Tai.mo(); document.body.className='hoc'; ve(); scrollTo(0,0);
  const d=(kho.diem[b.id]||{}).cau||[], k=b.cau.findIndex((_,i)=>d[i]==null); if(k>0){ S.i=k; ve(); }
  try{ const u=await layTep(b.id); if(S===me){ loa.src=u; loa.load(); S.san=true; ve(); } }catch{ if(S===me) noi('Chưa tải được giọng mẫu. Coi lại mạng rồi mở bài lại nha.','khoc'); } }
function chuyen(che){ tat(); S.che=che; S.be=S.kq=null; S.loi=null; ve(); }
function sang(i){ tat(); S.i=i; S.be=S.kq=null; S.loi=null; ve(); scrollTo(0,0); }
function noi(t,m){ S.loi=[t,m]; nut('loi',t); const a=document.getElementById('mat'); if(a&&m) a.src=hinh(m); }
function tu(l,j,kq){ // the words of a line; a tap plays that word slowly
  const p=el('p','cau'); p.lang='en'; l.en.split(' ').forEach((w,k)=>{ const m=kq&&kq[k], b=btn(w,()=>{ if(S.tt!=='nghi'||!S.san) return; b.classList.add('on'); phien('playback'); phat(l.a+l.w[k][0]-.03,l.a+l.w[k][1]+.06,.75).catch(()=>{}).then(()=>b.classList.remove('on')); },'w'+(m==null?'':m===1?' ok':m?' gan':' sai')); b.dataset.t=j+'-'+k; if(m!=null) b.setAttribute('aria-label',w+(m===1?', đúng':m?', gần đúng':', chưa nghe ra')); p.append(b,' '); }); return p; }
function sangTu(t){ // light up the word being spoken
  let k=''; S.b.cau.forEach((l,j)=>{ if(t>=l.a-.02&&t<=l.b+.05) l.w.forEach((x,i)=>{ if(t>=l.a+x[0]-.03) k=j+'-'+i; }); }); if(k===S.den) return; S.den=k;
  document.querySelectorAll('.w.on').forEach(e=>e.classList.remove('on')); const e=k&&document.querySelector(`[data-t="${k}"]`); if(e) e.classList.add('on');
  if(S.che!=='cau'){ const d=e&&e.closest('.dong'); document.querySelectorAll('.dong.nay').forEach(x=>x!==d&&x.classList.remove('nay')); if(d&&!d.classList.contains('nay')){ d.classList.add('nay'); d.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'}); } } }
const tatTu=()=>{ S.den=''; document.querySelectorAll('.w.on,.dong.nay').forEach(e=>e.classList.remove('on','nay')); };
const veSong=(p,c)=>{ const v=el('div','ve '+c); v.setAttribute('aria-hidden','true'); p.forEach(h=>{ const i=el('i'); i.style.height=Math.max(6,h)+'%'; v.append(i); }); return v; };
const to=(c,f)=>{ const k=document.querySelectorAll(c+' i'); k.forEach((e,i)=>e.classList.toggle('q',i/k.length<f)); };
function hopTai(){ // the ear is a one-time download, so ask first
  if(Tai.san||kho.khoi&&!Tai.bat) return null; const h=el('div','card tai'); h.id='tai';
  if(Tai.bat){ h.append(el('p',null,'Đang tải tai mèo. Bé cứ nói trước, tải xong mèo chấm liền.')); const g=el('div','prog'), i=el('i'); i.id='taiP'; i.style.width=Tai.p*100+'%'; g.append(i); h.append(g); return h; }
  h.append(el('p',null,Tai.hong?'Chưa tải được tai mèo. Bé coi lại mạng rồi thử lại nha.':'Tải tai mèo một lần để được chấm từng từ. Nặng 62 MB, nên dùng wifi. Giọng bé chỉ nằm trong máy.'));
  const r=el('div','hang'); r.append(btn(Tai.hong?'Tải lại':'Tải để chấm',()=>Tai.mo(),'nang'),btn('Khỏi chấm',()=>{ kho.khoi=1; luu(); ve(); })); h.append(r); return h; }
function veTai(){ if(!S) return; const c=document.getElementById('taiP'); if(c&&Tai.bat&&!Tai.san){ c.style.width=Tai.p*100+'%'; return; } const o=document.getElementById('tai'), n=S.che==='nghe'?null:hopTai(); if(o&&n) o.replaceWith(n); else if(o) o.remove(); }
function ketQua(){ // score, rhythm and what the colours mean
  const k=S.kq, h=el('div'); if(!k) return h; const c=el('div','cham'), p=el('p'); if(k.diem!=null) c.append(el('b',null,k.diem+'%')); p.textContent=[k.diem!=null?`Mèo nghe ra ${k.tu.filter(x=>x===1).length} trên ${k.tu.length} từ.`:'',k.nhip||''].filter(Boolean).join(' '); c.append(p); h.append(c);
  if(k.diem==null&&!Tai.bat) h.append(btn('Bật chấm từng từ',()=>{ kho.khoi=0; luu(); ve(); },'bat'));
  if(k.diem!=null&&k.diem<100){ const l=el('div','chu'); [['#4d9a3a','nghe rõ'],['#c98a12','gần đúng'],['#c0392b','chưa nghe ra']].forEach(([m,t])=>{ const s=el('span'), i=el('i'); i.style.background=m; s.append(i,t); l.append(s); }); h.append(l); } return h; }
function ve(){ const {b,che,i}=S, l=b.cau[i], bar=el('div','bar'), seg=el('div','seg'), n=el('div','noi'), im=el('img'), lo=el('p'), foot=el('div','foot'); app.replaceChildren();
  bar.append(btn('◂ Bài khác',nha),el('b',null,b.ten)); [['nghe','Nghe'],['cau','Từng câu'],['duoi','Nói đuổi']].forEach(([k,t])=>{ const x=btn(t,()=>chuyen(k)); x.setAttribute('aria-pressed',k===che); seg.append(x); });
  const [t,m]=S.loi||[LOI[che],'do']; im.id='mat'; im.src=hinh(m||'do'); im.alt=''; lo.id='loi'; lo.setAttribute('role','status'); lo.textContent=t; n.append(im,lo); app.append(bar,seg,n);
  const ht=che==='nghe'?null:hopTai();
  const tenToc=()=>'Tốc độ '+String(kho.nhanh).replace('.',',')+'x', toc=btn(tenToc(),()=>{ if(S.tt!=='nghi') return; kho.nhanh=kho.nhanh===1?.85:kho.nhanh===.85?.7:1; luu(); toc.textContent=tenToc(); });
  const chinh=btn('',bam,'main'); chinh.id='chinh'; const im2=el('img'), tx=el('span'); im2.alt=''; tx.id='chinhT'; chinh.append(im2,tx);
  if(che==='cau'){ const c=el('div','card'); c.append(tu(l,i,S.kq&&S.kq.tu),el('p','vi',l.vi)); const g=el('p','meo-day'); g.append(el('b',null,'Mẹo: '),l.tip); c.append(g);
    const s=el('div','song'); s.append(btn('Mẫu',ngheMau),veSong(l.p,'mau')); if(S.be) s.append(btn('Của bé',()=>nghe1()),veSong(S.be.p,'be')); c.append(s,ketQua()); if(S.kq) app.append(c); else app.append(c); if(ht) app.append(ht);
    const h=el('div','hai'), tr=btn('◂ Trước',()=>sang(i-1)), sa=btn(i+1<b.cau.length?'Tiếp ▸':'Nói đuổi ▸',()=>i+1<b.cau.length?sang(i+1):chuyen('duoi')); tr.disabled=!i; if(S.kq&&(S.kq.diem==null||S.kq.diem>=70)) sa.className='nang'; h.append(tr,toc,sa); foot.append(h,chinh); bar.lastChild.textContent=`Câu ${i+1} trên ${b.cau.length}`; }
  else { const c=el('div','card'); let k=0; if(che==='duoi'&&(S.be||S.kq)){ c.append(ketQua()); if(S.be){ const s=el('div','song'); s.append(btn('Của bé',()=>nghe1()),veSong(S.be.p,'be')); s.style.marginBottom='14px'; c.append(s); } }
    b.cau.forEach((x,j)=>{ const d=el('div','dong'), N=x.w.length; d.append(tu(x,j,S.kq&&S.kq.tu&&S.kq.tu.slice(k,k+N)),el('p','vi',x.vi)); k+=N; c.append(d); }); if(ht) app.append(ht); app.append(c); foot.append(toc,chinh); }
  app.append(foot); veNut(); }
function veNut(){ const e=document.getElementById('chinh'); if(!e) return; const t=S.tt, k=S.che; e.disabled=!S.san||t==='cham'; e.classList.toggle('thu',t==='thu'||t==='mau'); e.firstChild.src=t==='thu'||k!=='nghe'&&t==='nghi'?'anh/nav-mic.svg':'anh/nav-loa.svg';
  nut('chinhT',!S.san?'Đang lấy giọng mẫu…':t==='cham'?'Đang chấm…':t==='mau'?(k==='cau'?'Đang đọc mẫu, bấm để dừng':'Dừng lại'):t==='mo'?'Đang mở micro…':t==='thu'?(k==='cau'?'Bé nói đi, xong thì bấm':'Dừng lại'):k==='nghe'?'Nghe cả bài':k==='cau'?(S.kq||S.be?'Nói lại câu này':'Nghe rồi nói theo'):(S.kq||S.be?'Nói đuổi lần nữa':'Bắt đầu nói đuổi')); }
const tt=t=>{ S.tt=t; veNut(); };

/* ---------- actions ---------- */
async function ngheMau(){ if(!S.san||S.tt==='cham'||S.tt==='thu'||S.tt==='mo') return; if(S.tt==='mau'){ tat(); tatTu(); return veNut(); } const l=S.b.cau[S.i], me=S; phien('playback'); tt('mau'); try{ await phat(l.a-.05,l.b+.08,kho.nhanh,t=>{ sangTu(t); to('.ve.mau',(t-l.a)/(l.b-l.a)); }); }catch{} if(S!==me||S.tt!=='mau') return; tatTu(); to('.ve.mau',0); tt('nghi'); }
async function nghe1(){ if(S.tt!=='nghi') return; const me=S; await phatBe(f=>to('.ve.be',f)); if(S===me) to('.ve.be',0); }
function micLoi(e){ if(e&&e.name==='huy') return; noi(e&&(e.name==='NotAllowedError'||e.name==='SecurityError')?'Máy chưa cho dùng micro. Vào cài đặt của trình duyệt, cho phép micro ở trang này rồi bấm lại nha.':e&&e.name==='NotFoundError'?'Máy này chưa có micro. Cắm micro hoặc tai nghe có mic rồi thử lại nha.':'Chưa mở được micro. Tắt app khác đang dùng micro rồi thử lại nha.','khoc'); }
function bam(){ if(!S.san) return;
  if(S.tt==='thu'){ if(S.che==='duoi') dung(); Mic.dung(); return; }
  if(S.tt==='mau'||S.tt==='mo'){ tat(); tatTu(); S.loi=null; ve(); return; } if(S.tt!=='nghi') return;
  if(S.che==='nghe') return caBai(); if(!navigator.mediaDevices||!AC) return micLoi(); Mic.huy(); Mic.san(); S.che==='cau'?tungCau():noiDuoi(); }
async function caBai(){ const me=S, n=++S.luot, C=S.b.cau; phien('playback'); tt('mau'); try{ await phat(0,C[C.length-1].b+.15,kho.nhanh,sangTu); }catch{} if(S!==me||n!==S.luot) return; tatTu(); tt('nghi'); }
async function tungCau(){ const me=S, n=++S.luot, l=S.b.cau[S.i], con=()=>S===me&&n===S.luot; S.be=S.kq=null; S.loi=null; ve(); tt('mau');
  try{ await phat(l.a-.05,l.b+.05,kho.nhanh,t=>{ sangTu(t); to('.ve.mau',(t-l.a)/(l.b-l.a)); }); }catch{} if(!con()) return; tatTu(); to('.ve.mau',0); tt('mo');
  const v=veSong(Array(48).fill(0),'be'), s=document.querySelector('.song'); s.append(el('span','vi','Của bé'),v); let k=0;
  try{ const {kq}=await Mic.mo({im:1.2,toi:Math.max(8,(l.b-l.a)*4),muc:q=>{ v.children[k++%48].style.height=Math.min(100,6+q*420)+'%'; }}); if(!con()) return; noi(LOI.toi,'soc'); tt('thu'); const r=await kq; if(!con()||!r) return; await xem(r.x,l.en,(l.b-l.a)/kho.nhanh,con); }
  catch(e){ if(con()){ tt('nghi'); micLoi(e); } } }
async function noiDuoi(){ const me=S, n=++S.luot, C=S.b.cau, het=C[C.length-1].b, con=()=>S===me&&n===S.luot; S.be=S.kq=null; S.loi=null; ve(); tt('mo');
  try{ const {kq}=await Mic.mo({vong:true,toi:het/kho.nhanh+4}); if(!con()) return; tt('thu'); let r=null; kq.then(x=>r=x);
    const du=await phat(0,het+.1,kho.nhanh,sangTu); if(!con()) return; if(du){ await new Promise(f=>setTimeout(f,1300)); if(!con()) return; } Mic.dung(); r=await kq; if(!con()||!r) return; tatTu(); await xem(r.x,C.map(x=>x.en).join(' '),(het-C[0].a)/kho.nhanh,con); }
  catch(e){ if(con()){ Mic.huy(); dung(); tatTu(); tt('nghi'); micLoi(e); } } }
async function xem(x,cau,mau,con){ const g=got(x); if(!g){ tt('nghi'); S.loi=[LOI.im,'xin']; return ve(); } ghiGio();
  if(S.be) URL.revokeObjectURL(S.be.url); S.be={url:URL.createObjectURL(wav(g.y)),p:song(g.y,48)}; const f=g.giay/mau, nhip=S.che==='duoi'?'':f>1.35?`Bé nói chậm hơn mẫu ${f.toFixed(1).replace('.',',')} lần, thử nối các từ lại.`:f<.75?'Bé nói nhanh hơn mẫu, thả chậm lại chút.':'Nhịp khớp với mẫu.'; S.kq={tu:null,diem:null,nhip};
  if(!Tai.bat){ S.loi=['Bấm "Của bé" rồi bấm "Mẫu" để so hai giọng nha.','vui']; if(S.che==='duoi') S.loi[0]='Bấm "Của bé" để nghe lại mình nói nha.'; tt('nghi'); return ve(); }
  S.loi=[Tai.san?LOI.cham:'Tải xong tai mèo là chấm liền nha.','do']; S.tt=Tai.san?'cham':'nghi'; ve();
  let t=''; try{ const doan=chia(g.y); for(const d of doan) t+=' '+await Tai.viet(d); }catch{ if(con()){ S.loi=['Chưa chấm được lần này. Bé vẫn nghe lại giọng mình được.','xin']; tt('nghi'); ve(); } return; }
  if(!con()) return; const k=so(cau,t); S.kq={...k,nhip,nghe:t}; const o=kho.diem[S.b.id]??={cau:[]}; if(S.che==='cau') o.cau[S.i]=Math.max(o.cau[S.i]||0,k.diem); else o.duoi=Math.max(o.duoi||0,k.diem); luu();
  S.loi=k.diem>=90?[LOI.gioi,'tim']:k.diem>=55?[LOI.kha,'vui']:[LOI.yeu,'xin']; tt('nghi'); ve(); }
/* the ear hears at most 30 seconds at once: a longer recording is cut at its quietest point */
function chia(y){ const G=28*16000; if(y.length<=G) return [y.slice()]; let v=1e9, c=0; for(let i=Math.floor(y.length*.35);i<Math.min(G,y.length*.65);i+=1600){ let s=0; for(let j=i;j<i+3200;j++) s+=Math.abs(y[j]||0); if(s<v){ v=s; c=i+1600; } } return [...chia(y.slice(0,c)),...chia(y.slice(c))]; }

document.addEventListener('visibilitychange',()=>{ if(document.hidden&&S&&S.tt!=='nghi'&&S.tt!=='cham'){ tat(); tatTu(); S.loi=null; ve(); } });
addEventListener('keydown',e=>{ if(e.code==='Space'&&S&&!e.repeat&&!e.target.closest('button,a')){ e.preventDefault(); bam(); } });
self.dangNoi=()=>!!S&&S.tt!=='nghi';
fetch(`shadow/bai.json?v=${V}`).then(r=>r.json()).then(j=>{ BAI=j; nha(); }).catch(()=>{ app.replaceChildren(el('p','card','Chưa tải được bài. Bé coi lại mạng nha.'),btn('Tải lại',()=>location.reload(),'nang')); });
}
