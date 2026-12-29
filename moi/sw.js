/* Hey Feli: only shows the daily reminder. It stores no pages, so the app always loads fresh. */
const CAU={
 felicia:{ten:'Feli',chua:(p,m)=>p?`Mới ${p} phút à bé! Còn ${m-p} phút nữa, vào nói tiếp với anh.`:`Con bé đâuuu, hôm nay chưa học phút nào! Vào học đủ ${m} phút nha.`,du:m=>`Đủ ${m} phút rồi. Giỏi lắm bé, anh thương!`},
 tao:{ten:'Bông',chua:(p,m)=>p?`Em học được ${p} phút rồi, ráng thêm ${m-p} phút nữa nha em.`:`Cô chờ em nãy giờ nè. Mình học ${m} phút nha em.`,du:m=>`Em học đủ ${m} phút rồi, cô tự hào về em!`},
 ech:{ten:'Khoai',chua:(p,m)=>p?`Ê, ${p} phút mà đòi nghỉ hả? Còn ${m-p} phút, vô lẹ!`:`Mày trốn học đúng hông? Vô học đủ ${m} phút lẹ!`,du:m=>`Đủ ${m} phút luôn, tao nể mày ghê!`},
 mun:{ten:'Mực',chua:(p,m)=>p?`${p} trên ${m} phút. Chưa đạt chỉ tiêu, vào làm tiếp.`:`Hôm nay chưa thấy cô vào học. Chỉ tiêu là ${m} phút.`,du:m=>`Đủ ${m} phút. Chấp nhận được.`}};
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('push',e=>e.waitUntil((async()=>{
  let t={}; try{ const r=await (await caches.open('hey-hoc')).match('trangthai'); if(r) t=await r.json(); }catch{}
  let k=''; try{ k=e.data.json().k; }catch{}
  const d=new Date(), nay=[d.getFullYear(),d.getMonth()+1,d.getDate()].join('-'), c=CAU[t.meo]||CAU.felicia, muc=t.muc||10, p=t.ngay===nay?t.phut||0:0;
  await self.registration.showNotification(c.ten,{body:k==='chao'?'Bật xong rồi nè! Mỗi ngày tới giờ là có thông báo.':p>=muc?c.du(muc):c.chua(p,muc),tag:'nhac',icon:'icon-192.png'}); // always show one: iPhone turns the permission off for silent pushes
})()));
self.addEventListener('notificationclick',e=>{ e.notification.close(); e.waitUntil((async()=>{ try{ await (await caches.open('hey-hoc')).put('meo',new Response(JSON.stringify({t:Date.now()}))); }catch{} // the app meows when it sees this
  const l=await self.clients.matchAll({type:'window',includeUncontrolled:true}); for(const w of l) if('focus' in w){ w.postMessage('meo'); return w.focus(); } return self.clients.openWindow('./'); })()); });
