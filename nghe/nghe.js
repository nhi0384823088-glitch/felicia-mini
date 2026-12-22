/* Listens on the device itself: Silero VAD finds the speech, Whisper tiny.en writes it down (sherpa-onnx, Apache-2.0).
   No sound leaves the phone. */
const FILES=[['wasm.gz',3130324],['data.0',33554432],['data.1',28626922]], TOTAL=FILES.reduce((n,f)=>n+f[1],0), CACHE='felicia-nghe-1';
const say=(k,v)=>postMessage({k,...v});
let cloud=false, vad=null, rec=null, gen=0, rest=new Float32Array(0), talking=false, got=0;
async function part([name,size]){
  let c=null; try{ c=await caches.open(CACHE); const hit=await c.match(name); if(hit){ const b=await hit.arrayBuffer(); if(b.byteLength===size){ got+=size; say('load',{p:got/TOTAL}); return new Uint8Array(b); } } }catch{}
  const r=await fetch(name); if(!r.ok) throw Error('http '+r.status);
  const out=new Uint8Array(size), rd=r.body.getReader(); let n=0;
  for(;;){ const {done,value}=await rd.read(); if(done) break; if(n+value.length>size) throw Error('size'); out.set(value,n); n+=value.length; got+=value.length; say('load',{p:got/TOTAL}); }
  if(n!==size) throw Error('size');
  try{ if(c) await c.put(name,new Response(out)); }catch{}
  return out;
}
const unzip=bits=>new Response(new Blob(bits).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
async function boot(){
  const [w,a,b]=await Promise.all(FILES.map(part)); say('load',{p:1});
  const wasm=await unzip([w]), data=await unzip([a,b]);
  await new Promise((ok,no)=>{ self.Module={wasmBinary:wasm,getPreloadedPackage:()=>data,print(){},printErr(){},onAbort:no,onRuntimeInitialized:ok}; importScripts('may.js','asr.js','vad.js'); });
  vad=createVad(Module,{sileroVad:{model:'./silero_vad.onnx',threshold:.5,minSilenceDuration:.8,minSpeechDuration:.2,maxSpeechDuration:20,windowSize:512},tenVad:{model:'',threshold:.5,minSilenceDuration:.5,minSpeechDuration:.25,maxSpeechDuration:20,windowSize:256},sampleRate:16000,numThreads:1,provider:'cpu',debug:0,bufferSizeInSeconds:30});
  rec=new OfflineRecognizer({modelConfig:{debug:0,tokens:'./tokens.txt',whisper:{encoder:'./whisper-encoder.onnx',decoder:'./whisper-decoder.onnx'}}},Module);
  ['/whisper-encoder.onnx','/whisper-decoder.onnx'].forEach(f=>{ try{ FS.unlink(f); }catch{} }); // give the memory back
  say('ready');
}
function drain(){
  while(!vad.isEmpty()){ const s=vad.front().samples; vad.pop(); say('writing',{gen}); if(cloud){ say('voice',{gen,x:new Float32Array(s)}); continue; }
    write(s,gen); }
}
function write(s,gen){ {
    const st=rec.createStream(), x=new Float32Array(s.length+4800); x.set(s,1600); // a little silence around the words helps short answers
    st.acceptWaveform(16000,x); rec.decode(st); const t=rec.getResult(st).text; st.free();
    say('text',{gen,text:t.replace(/\[[^\]]*\]|\([^)]*\)|[*♪]/g,' ').replace(/\s+/g,' ').trim()}); }
}
const down=(x,rate)=>{ if(rate===16000) return x; const k=rate/16000, n=Math.floor(x.length/k), y=new Float32Array(n); for(let i=0;i<n;i++){ const a=Math.floor(i*k), b=Math.max(a+1,Math.floor((i+1)*k)); let s=0; for(let j=a;j<b;j++) s+=x[j]; y[i]=s/(b-a); } return y; };
onmessage=e=>{ const m=e.data; if(!vad) return;
  if(m.k==='reset'){ gen=m.gen; vad.reset(); while(!vad.isEmpty()) vad.pop(); rest=new Float32Array(0); talking=false; }
  else if(m.k==='cloud') cloud=m.on;
  else if(m.k==='write') write(m.x,m.gen); // the online ear did not answer
  else if(m.k==='flush'){ vad.flush(); drain(); say('flushed'); }
  else if(m.k==='sound'&&m.gen===gen){ const y=down(m.x,m.rate), z=new Float32Array(rest.length+y.length); z.set(rest); z.set(y,rest.length); let i=0;
    for(;i+512<=z.length;i+=512) vad.acceptWaveform(z.subarray(i,i+512)); rest=z.slice(i);
    const d=!!vad.isDetected(); if(d!==talking){ talking=d; if(d) say('hearing',{gen}); } drain(); } };
boot().catch(e=>say('fail',{why:String(e&&e.message||e)}));
