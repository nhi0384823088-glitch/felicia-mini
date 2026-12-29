/* IPA chart: tap a sound to hear it, see where the mouth goes, then train the ear with word pairs that Vietnamese speakers mix up. */
{
const V=1, KHO='felicia-mini:ipa', app=document.getElementById('app');
const el=(t,c,x)=>{ const e=document.createElement(t); if(c) e.className=c; if(x!=null) e.textContent=x; return e; };
const btn=(x,f,c)=>{ const b=el('button',c,x); b.type='button'; b.onclick=f; return b; };
const anh=(s,a='')=>{ const i=el('img'); i.src='anh/'+s; i.alt=a; return i; };
const get=(k,d)=>{ try{ return JSON.parse(localStorage.getItem(k))??d; }catch{ return d; } };
const nguoi=get('felicia-mini:profile',{}).char, ME=['felicia','tao','ech','mun'].includes(nguoi)?nguoi:'felicia';
const LOI={
 felicia:{vao:'Mỗi ô là một âm. Bấm vô là anh đọc cho bé nghe. Học ô màu kem trước, dễ lắm.',doan:'Anh đọc một từ, bé đoán coi là từ nào nha.',dung:['Đúng rồi! Tai bé thính ghê.','Chuẩn luôn bé ơi!','Giỏi quá trời!'],sai:'Hụt rồi bé. Bấm từng từ nghe lại cho khác nhau nha.',het:['Nghe thêm vài lần nữa là quen à bé.','Được đó bé! Ráng thêm chút nữa.','Trời, tai bé xịn quá!']},
 tao:{vao:'Mỗi ô là một âm. Em bấm vô là cô đọc cho nghe. Mình học ô màu kem trước nha em.',doan:'Cô đọc một từ, em đoán xem là từ nào nha.',dung:['Đúng rồi em!','Em nghe giỏi lắm!','Chính xác luôn!'],sai:'Chưa đúng, không sao đâu em. Bấm từng từ nghe lại nha.',het:['Em nghe thêm vài lần nữa là quen thôi.','Tốt lắm em, thêm chút nữa nha.','Cô tự hào về em lắm!']},
 ech:{vao:'Mỗi ô là một âm. Bấm vô tao đọc cho nghe. Học ô màu kem trước đi, dễ ẹc.',doan:'Tao đọc một từ, mày đoán coi từ nào.',dung:['Ủa đúng luôn?','Ghê ta!','Được, tao nể.'],sai:'Trật lất! Bấm từng từ nghe lại đi.',het:['Lãng tai hả? Làm lại đi mày.','Cũng được á, ráng chút nữa.','Dữ vậy trời! Tao chịu thua.']},
 mun:{vao:'Mỗi ô là một âm. Bấm vào để nghe. Bắt đầu từ ô màu kem.',doan:'Tôi đọc một từ. Cô chọn từ đã nghe.',dung:['Đúng.','Chính xác.','Tốt.'],sai:'Sai rồi. Bấm từng từ, nghe lại cho kỹ.',het:['Chưa đạt. Làm lại.','Chấp nhận được.','Xuất sắc. Tôi ghi nhận.']}}[ME];
const DE=['','Giống tiếng Việt','Hơi khác một chút','Tiếng Việt không có'];
let kho={nghe:{},sai:{},...get(KHO,{})}, D=null, AM={}, TU={}, S={tab:'bang',loc:0}; const luu=()=>{ try{ localStorage.setItem(KHO,JSON.stringify(kho)); }catch{} };

/* ---------- playing: every clip sits in one file, so a tap only has to jump ---------- */
const loa=new Audio(); loa.preload='auto'; let dongHo=0, xongPhat=null;
try{ if(navigator.audioSession) navigator.audioSession.type='playback'; }catch{}
const tep=()=>fetch(`ipa/giong.mp3?v=${V}`).then(r=>{ if(!r.ok) throw Error(r.status); return r.blob(); }).then(b=>{ loa.src=URL.createObjectURL(b); return new Promise((ok,no)=>{ loa.addEventListener('loadedmetadata',ok,{once:true}); loa.addEventListener('error',no,{once:true}); loa.load(); }); });
let san=null; const cho=()=>san??=tep().catch(e=>{ san=null; throw e; });
function dung(){ clearInterval(dongHo); loa.pause(); const f=xongPhat; xongPhat=null; if(f) f(false); }
async function phat(k,toc=1){ dung(); const [a,b]=D.giay[k]; let ok; const p=new Promise(r=>ok=r); xongPhat=ok;
  document.querySelectorAll('.on').forEach(e=>e.classList.remove('on')); document.querySelectorAll(`[data-k="${k}"]`).forEach(e=>e.classList.add('on'));
  const het=v=>{ if(xongPhat!==ok) return; clearInterval(dongHo); xongPhat=null; loa.pause(); document.querySelectorAll('.on').forEach(e=>e.classList.remove('on')); ok(v); };
  try{ await cho(); if(xongPhat!==ok) return p; loa.preservesPitch=true; loa.defaultPlaybackRate=loa.playbackRate=toc; loa.currentTime=a-.03; await loa.play(); }
  catch(e){ if(xongPhat===ok&&e.name!=='AbortError'){ const l=document.getElementById('loi')||app.insertBefore(el('p','card'),app.firstChild); l.id='loi'; l.textContent='Chưa phát được tiếng. Kiểm tra mạng rồi bấm lại nha.'; } het(false); return p; }
  if(xongPhat!==ok) return p; dongHo=setInterval(()=>{ if(loa.currentTime>=b+.05||loa.ended) het(true); },20); return p; }

/* ---------- drawings ---------- */
const MUC='#241c18'; let so=0;
/* mouth from the front: half width, half height of the opening */
const MOI={'ɪ':[26,8],'e':[25,13],'æ':[32,19],'ʌ':[21,15],'ɒ':[16,19],'ʊ':[13,9],'ə':[20,8],'iː':[35,6],'ɑː':[23,25],'ɔː':[13,16],'uː':[7,7],'ɜː':[22,10],a:[26,22]};
const DOI={'eɪ':['e','ɪ'],'aɪ':['a','ɪ'],'ɔɪ':['ɔː','ɪ'],'aʊ':['a','ʊ'],'əʊ':['ə','ʊ'],'ɪə':['ɪ','ə'],'eə':['e','ə'],'ʊə':['ʊ','ə']};
function truoc(k,r=118){ const [w,h]=MOI[k], c='m'+(++so); return `<svg viewBox="0 0 110 90" width="${r}" height="${r*9/11}" aria-hidden="true"><path d="M${55-w-13} 45Q${55-w*.55} ${45-h-15} ${55} ${45-h-8}Q${55+w*.55} ${45-h-15} ${55+w+13} 45Q${55+w*.6} ${45+h+17} 55 ${45+h+16}Q${55-w*.6} ${45+h+17} ${55-w-13} 45Z" fill="#d8786a" stroke="${MUC}" stroke-width="3.5" stroke-linejoin="round"/><clipPath id="${c}"><ellipse cx="55" cy="45" rx="${w}" ry="${h}"/></clipPath><g clip-path="url(#${c})"><rect width="110" height="90" fill="#4c1a17"/><ellipse cx="55" cy="${45+h+3}" rx="${w*.8}" ry="${h*.85}" fill="#ec9a92"/><rect x="${55-w}" y="${45-h}" width="${w*2}" height="${Math.min(8,h*.75)}" fill="#fffaf0"/></g><ellipse cx="55" cy="45" rx="${w}" ry="${h}" fill="none" stroke="${MUC}" stroke-width="3"/></svg>`; }
/* head from the side: tongue tip, tongue top, lips, where it touches, where the air goes */
const NGHI={dau:[55,91],lung:[80,80]}, NUOU={dau:[53,73],lung:[82,80]}, CUONG={dau:[56,93],lung:[98,63]};
const CHO={p:{...NGHI,moi:'mim',cham:[33,79]},t:{...NUOU,cham:[53,71]},k:{...CUONG,cham:[99,60]},f:{...NGHI,moi:'can',cham:[43,79]},'θ':{dau:[23,80],lung:[78,80]},s:{dau:[52,79],lung:[80,76],cham:[52,72]},'ʃ':{dau:[58,76],lung:[82,70],moi:'chu',cham:[61,65]},'tʃ':{dau:[57,71],lung:[82,71],moi:'chu',cham:[57,67]},h:{...NGHI,cham:[106,104]},l:{...NUOU,cham:[53,71]},r:{dau:[64,71],lung:[88,82],moi:'chu'},j:{dau:[56,88],lung:[74,65],cham:[74,60]},w:{dau:[58,93],lung:[96,69],moi:'chu',cham:[27,79]}};
for(const [a,b] of [['b','p'],['m','p'],['d','t'],['n','t'],['g','k'],['ŋ','k'],['v','f'],['ð','θ'],['z','s'],['ʒ','ʃ'],['dʒ','tʃ']]) CHO[a]=CHO[b];
const MUI=['m','n','ŋ'];
function ngang(k){ const c=CHO[k], [tx,ty]=c.dau, [bx,by]=c.lung, mui=MUI.includes(k), m=c.moi, dx=m==='chu'?-6:0, duoi=k==='θ'||k==='ð'?[34,93]:m==='mim'?[33,83]:m==='can'?[41,85]:[35+dx,89], tren=[33+dx,m==='mim'?75:72];
  const luoi=`<path d="M57 107Q${Math.min(tx+1,50)} ${Math.min(103,ty+16)} ${tx} ${ty+5}Q${tx-3} ${ty-2} ${tx+5} ${ty-1}Q${(tx+bx)/2} ${Math.min(ty,by)+(k==='r'?16:4)} ${bx-6} ${by}Q${bx+10} ${by-3} 103 ${Math.max(by+18,92)}Q105 104 99 112L97 107Z" fill="#ec8f88" stroke="${MUC}" stroke-width="2.5" stroke-linejoin="round"/>`, the=c===CHO['θ'];
  return `<svg viewBox="8 14 122 112" width="150" height="138" aria-hidden="true"><path d="M66 10C54 22 52 32 42 40L20 55Q17 62 33 63L33 97Q34 116 56 116L82 119L84 130L140 134L140 10Z" fill="#f4cda6" stroke="${MUC}" stroke-width="3.5" stroke-linejoin="round"/>
<path d="M32 58Q52 42 80 43Q108 46 112 66L112 ${mui?84:66}L104 ${mui?76:62}Q92 53 76 53Q52 52 44 60Z" fill="${mui?'#9cc4dc':'#c98a78'}"/>
<path d="M30 76L48 72Q56 57 76 57Q96 57 104 68Q112 76 112 92L112 130L98 130L97 106L56 107Q47 104 46 90L30 85Z" fill="#6b2a25"/>
${the?'':luoi}
<path d="M42 64L49 64L47 77L42 77Z M43 ${m==='can'?93:87}L48 ${m==='can'?93:87}L50 99L43 99Z" fill="#fffaf0" stroke="${MUC}" stroke-width="2" stroke-linejoin="round"/>
<ellipse cx="${tren[0]}" cy="${tren[1]}" rx="${m==='chu'?9:7}" ry="5.5" fill="#d8786a" stroke="${MUC}" stroke-width="2.5"/><ellipse cx="${duoi[0]}" cy="${duoi[1]}" rx="${m==='chu'?9:7.5}" ry="6" fill="#d8786a" stroke="${MUC}" stroke-width="2.5"/>
${the?luoi:''}${c.cham?`<circle cx="${c.cham[0]}" cy="${c.cham[1]}" r="8" fill="none" stroke="#fff" stroke-width="6"/><circle cx="${c.cham[0]}" cy="${c.cham[1]}" r="8" fill="none" stroke="#c0281c" stroke-width="3.5"/>`:''}</svg>`; }
const VO=['p','t','k','f','θ','s','ʃ','tʃ','h'], laNguyen=k=>!!(MOI[k]||DOI[k]);
const CHAN='<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="#fffaf0" stroke="#241c18" stroke-width="1.8"><ellipse cx="12" cy="16" rx="5.6" ry="4.6"/><circle cx="5" cy="10" r="2.5"/><circle cx="10" cy="6" r="2.6"/><circle cx="15.5" cy="6.3" r="2.6"/><circle cx="19.6" cy="11" r="2.4"/></g></svg>';
/* a word's IPA with the sound of the lesson picked out */
function phien(w,k){ const s=el('span','ipa'), t=TU[w], i=k?t.indexOf(k):-1; if(i<0){ s.textContent=`/${t}/`; return s; } s.append('/'+t.slice(0,i),el('em','',k),t.slice(i+k.length)+'/'); return s; }

/* ---------- chart ---------- */
const seg=()=>{ const s=el('div','seg'); for(const [k,x] of [['bang','Bảng âm'],['doan','Nghe đoán']]){ const b=btn(x,()=>{ dung(); S.tab=k; nha(); }); b.setAttribute('aria-pressed',S.tab===k); s.append(b); } return s; };
const thuTu=()=>[1,2,3].flatMap(d=>Object.values(AM).filter(a=>a.de===d&&(!S.loc||S.loc===d)));
function nha(){ dung(); S.am=null; S.q=null; document.body.className='co-nav'; app.replaceChildren(); const t=el('div','top'), c=el('div','card'), n=Object.keys(kho.nghe).filter(k=>AM[k]).length;
  c.append(el('h1','','Bảng IPA'),el('p','',S.tab==='bang'?LOI.vao:LOI.doan)); t.append(anh(`${ME}-${S.tab==='bang'?'vui':'ngau'}.webp`),c); app.append(t,seg());
  if(S.tab==='doan'){ const o=el('div','card'); o.append(el('h2','','10 câu, mỗi câu 2 từ gần giống nhau'),el('p','','Từ nào bé hay nhầm thì mèo hỏi lại nhiều hơn.'.replace('bé',{felicia:'bé',tao:'em',ech:'mày',mun:'cô'}[ME]))); const b=btn('',batDau,'main'); b.append(anh('i-sound.webp'),'Bắt đầu'); app.append(o,b); return; }
  const l=el('div','card loc'); for(const d of [1,2,3]){ const a=Object.values(AM).filter(x=>x.de===d), b=btn('',()=>{ S.loc=S.loc===d?0:d; const y=scrollY; nha(); scrollTo(0,y); },'m'+d); b.setAttribute('aria-pressed',S.loc===d); b.append(el('i'),el('span','',DE[d]),el('b','',`${a.filter(x=>kho.nghe[x.k]).length}/${a.length}`)); l.append(b); } app.append(l);
  const ds=thuTu(), tiep=ds.find(a=>!kho.nghe[a.k])||ds[0], h=btn('',()=>mo(tiep.k,ds.map(a=>a.k)),'main'); h.append(anh('i-sound.webp'),n?`Học tiếp /${tiep.k}/`:'Học từ âm dễ nhất'); app.append(h);
  for(const g of D.nhom){ app.append(el('h2','lv',g.ten)); const o=el('div','o'); for(const a of g.am){ const b=btn('',()=>mo(a.k,D.nhom.flatMap(x=>x.am.map(y=>y.k))),'m'+a.de+(S.loc&&S.loc!==a.de?' mo':'')); b.append(el('span','ipa',a.k),el('small','',a.tu[0][0])); b.setAttribute('aria-label',`Âm ${a.k}, như trong ${a.tu[0][0]}. ${DE[a.de]}${kho.nghe[a.k]?'. Đã học':''}`); if(kho.nghe[a.k]) b.insertAdjacentHTML('beforeend',CHAN); o.append(b); } app.append(o); }
}

/* ---------- one sound ---------- */
function mo(k,ds){ if(!S.am) S.y=scrollY; S.am=k; S.ds=ds; kho.nghe[k]=1; luu(); ve(); scrollTo(0,0); phat('/'+k); }
const ve1=(w,k,vi)=>{ const b=btn('',()=>phat(w,.9)); b.dataset.k=w; const s=el('span'); s.append(el('b','',w),' ',phien(w,k)); b.append(anh('i-sound.webp'),s); if(vi) b.append(el('small','',vi)); return b; };
function ve(){ const k=S.am, a=AM[k], i=S.ds.indexOf(k), ng=laNguyen(k); document.body.className='hoc'; app.replaceChildren();
  const bar=el('div','bar'); bar.append(btn('Về bảng',()=>{ const y=S.y; nha(); scrollTo(0,y); }),el('b','',DE[a.de]));
  const c=el('section','card am'), h=el('div','hm'), hinh=el('div'), p=el('p','',a.mieng); c.append(el('h1','ipa to',`/${k}/`),el('p','giong',a.giong));
  hinh.innerHTML=DOI[k]?truoc(DOI[k][0],78)+`<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M2 10H16M11 4L17 10L11 16" fill="none" stroke="${MUC}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`+truoc(DOI[k][1],78):ng?truoc(k):ngang(k);
  if(!ng){ const v=!VO.includes(k); p.append(el('br'),el('span','co'+(v?' r':''),v?'Rung cổ họng':'Chỉ có hơi')); } h.append(hinh,p); c.append(h); if(!ng&&k!=='ŋ') c.append(el('p','kem','Bấm nghe thì mèo đọc kèm “ơ” cho rõ, trong từ thì không có “ơ”.'));
  const t=el('section','card'), tu=el('div','tu'); for(const [w,,vi] of a.tu) tu.append(ve1(w,k,vi)); t.append(el('h2','','Nghe trong từ'),tu); const v=el('p','viet','Hay viết là: '); v.append(el('b','',a.viet)); t.append(v); app.append(bar,c,t);
  const cs=D.cap.filter(x=>x[0]===k||x[1]===k).slice(0,3); if(cs.length){ const o=el('section','card'); o.append(el('h2','','Dễ nhầm, nghe thử cho khác')); for(const x of cs){ const d=el('div','cap'), l=x[0]===k?[[x[2],x[0]],[x[3],x[1]]]:[[x[3],x[1]],[x[2],x[0]]]; for(const y of l) d.append(ve1(...y)); o.append(d); } app.append(o); }
  const f=el('div','foot'), lui=btn('Trước',()=>mo(S.ds[i-1],S.ds)), toi=btn('Sau',()=>mo(S.ds[i+1],S.ds)), m=btn('',()=>phat('/'+k),'main'); lui.disabled=i<1; toi.disabled=i>=S.ds.length-1; m.append(anh('i-sound.webp'),'Nghe âm'); f.append(lui,m,toi); app.append(f); }

/* ---------- listening game ---------- */
const tron=a=>{ for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; }, ten=c=>c[2]+'/'+c[3];
function batDau(){ const ds=tron([...D.cap]).sort((a,b)=>(kho.sai[ten(b)]||0)-(kho.sai[ten(a)]||0)), cu=ds.filter(c=>kho.sai[ten(c)]).slice(0,5); // at most half are old mistakes
  S.q=tron([...cu,...tron(ds.filter(c=>!cu.includes(c)))].slice(0,10)).map(c=>({c,dap:c[2+(Math.random()<.5?0:1)]})); S.i=0; S.diem=0; S.chon=null; cau(true); }
function cau(moi){ const {c,dap}=S.q[S.i], ch=S.chon; document.body.className='hoc'; app.replaceChildren(); if(moi) scrollTo(0,0);
  const bar=el('div','bar'); bar.append(btn('Nghỉ',nha),el('b','',`Câu ${S.i+1} trên 10, đúng ${S.diem}`));
  const o=el('section','card doan'), l=btn('',()=>phat(dap),'loa'); l.append(anh('i-sound.webp','Nghe lại')); o.append(el('h2','',ch?`Mèo đọc “${dap}”`:'Bé nghe ra từ nào?'.replace('Bé',{felicia:'Bé',tao:'Em',ech:'Mày',mun:'Cô'}[ME])),l);
  const h=el('div','hai'); [[c[2],c[0]],[c[3],c[1]]].forEach(([w,k])=>{ const b=btn('',()=>{ if(S.chon){ phat(w,.9); return; } S.chon=w; const t=ten(c); if(w===dap){ S.diem++; if(kho.sai[t]) kho.sai[t]--; } else kho.sai[t]=Math.min(3,(kho.sai[t]||0)+1); if(!kho.sai[t]) delete kho.sai[t]; luu(); S.loi=w===dap?LOI.dung[Math.floor(Math.random()*3)]:LOI.sai; cau(); if(w!==dap) phat(dap); },ch?(w===dap?'dung':w===ch?'sai':''):''); b.append(el('b','',w),phien(w,k)); if(ch){ b.append(el('br'),el('small','',w===dap?'Đáp án':'Bấm để nghe')); } h.append(b); });
  app.append(bar,o,h); if(ch){ const n=el('div','noi'); const p=el('p','',S.loi); p.setAttribute('role','status'); n.append(anh(`${ME}-${ch===dap?'haha':'soc'}.webp`),p); const f=el('div','foot mot'); f.append(btn(S.i<9?'Câu tiếp':'Xem điểm',()=>{ S.i++; S.chon=null; S.i<10?cau(true):het(); },'main')); app.append(n,f); }
  if(moi) phat(dap); }
function het(){ dung(); document.body.className='co-nav'; app.replaceChildren(); const m=S.diem>8?2:S.diem>5?1:0, t=el('div','top'), c=el('div','card'); c.append(el('p','diem',`${S.diem}/10`),el('p','',LOI.het[m])); t.append(anh(`${ME}-${['do','vui','tim'][m]}.webp`),c); app.append(t);
  const s=D.cap.filter(x=>kho.sai[ten(x)]).slice(0,4); if(s.length){ const o=el('section','card'); o.append(el('h2','','Mấy cặp cần nghe lại')); for(const x of s){ const d=el('div','cap'); d.append(ve1(x[2],x[0]),ve1(x[3],x[1])); o.append(d); } app.append(o); }
  app.append(btn('Chơi lại',batDau,'main'),btn('Về bảng',()=>{ S.tab='bang'; nha(); })); scrollTo(0,0); }

fetch(`ipa/ipa.json?v=${V}`).then(r=>{ if(!r.ok) throw Error(r.status); return r.json(); }).then(d=>{ D=d; TU={...d.phien}; for(const g of d.nhom) for(const a of g.am){ AM[a.k]=a; for(const [w,p] of a.tu) TU[w]=p; } nha(); cho().catch(()=>{}); })
 .catch(()=>{ app.replaceChildren(el('p','card','Chưa tải được bảng. Kiểm tra mạng nha.'),btn('Thử lại',()=>location.reload(),'main')); });
}
