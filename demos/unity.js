async function startDemo(canvas,config){
 const urls=[],fill=document.querySelector('#fill'),loader=document.querySelector('#loader'),message=fill.parentElement.previousElementSibling;
 const progress=[0,0,0];
 try{
  if (!document.createElement('canvas').getContext('webgl2')) throw Error('webgl');
  await Promise.all([['data','application/octet-stream'],['code','application/wasm'],['framework','application/javascript']].map(async ([key,mime],index)=>{
   const res=await fetch(key+'.bin');
   if(!res.ok)throw Error('network');
   const total=Number(res.headers.get('Content-Length'));
   const reader=res.body.getReader(),parts=[];let count=0;
   while(true){
    const {done,value}=await reader.read();if(done)break;
    parts.push(value);count+=value.byteLength;
    progress[index]=total?Math.min(count/total,1):0;
    const pct=Math.round(70*(progress[0]*.48+progress[1]*.48+progress[2]*.04));
    fill.style.width=pct+'%';message.textContent='กำลังโหลดเกม '+pct+'%';
   }
   let blob=new Blob(parts,{type:mime});parts.length=0;
   if(typeof DecompressionStream==='function'){
     blob=await new Response(blob.stream().pipeThrough(new DecompressionStream('gzip')),{headers:{'Content-Type':mime}}).blob();
   }
   const url=URL.createObjectURL(blob);urls.push(url);config[key+'Url']=url;
  }));
  config.cacheControl=()=> 'no-store';
  return await createUnityInstance(canvas,config,p=>{const pct=Math.round(70+30*p);fill.style.width=pct+'%';message.textContent='กำลังเปิดเกม '+pct+'%'});
 }catch(e){
  message.textContent=e.message==='webgl'?'เกมนี้ต้องใช้ WebGL 2 กรุณาเปิดใน Safari หรือ Chrome บนอุปกรณ์ที่รองรับ':'เปิดเกมไม่สำเร็จ กรุณาตรวจสอบอินเทอร์เน็ตแล้วลองอีกครั้ง';
  const retry=document.createElement('button');retry.textContent='ลองอีกครั้ง';retry.style='padding:12px 24px;margin:20px;font:inherit';retry.onclick=()=>location.reload();fill.parentElement.replaceWith(retry);throw e;
 }finally{urls.forEach(u=>URL.revokeObjectURL(u))}
}
