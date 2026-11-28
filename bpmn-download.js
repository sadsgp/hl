(() => {
 const host=document.querySelector('#bpmn-canvas'), toolbar=document.querySelector('.bpmn-toolbar');
 if(!host||!toolbar)return;
 const ns='http://www.w3.org/2000/svg';
 const blobOf=(canvas,type,quality)=>new Promise((ok,no)=>canvas.toBlob(b=>b?ok(b):no(Error('encoding')),type,quality));
 // Single-page PDF, retaining the diagram's aspect ratio and full raster resolution.
 async function pdf(canvas){
  const jpeg=await blobOf(canvas,'image/jpeg',.98), w=canvas.width,h=canvas.height, pw=w/2,ph=h/2;
  const parts=[], offsets=[0];let size=0;
  function add(v){const b=typeof v==='string'?new Blob([v]):v;parts.push(b);size+=b.size;}
  function object(i,s){offsets[i]=size;add(`${i} 0 obj\n${s}\nendobj\n`);}
  add('%PDF-1.4\n');object(1,'<< /Type /Catalog /Pages 2 0 R >>');object(2,'<< /Type /Pages /Kids [3 0 R] /Count 1 >>');object(3,`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pw} ${ph}] /Resources << /XObject << /Im 4 0 R >> >> /Contents 5 0 R >>`);
  offsets[4]=size;add(`4 0 obj\n<< /Type /XObject /Subtype /Image /Width ${w} /Height ${h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.size} >>\nstream\n`);add(jpeg);add('\nendstream\nendobj\n');const cmd=`q ${pw} 0 0 ${ph} 0 0 cm /Im Do Q`;object(5,`<< /Length ${cmd.length} >>\nstream\n${cmd}\nendstream`);const x=size;add('xref\n0 6\n0000000000 65535 f \n'+offsets.slice(1).map(n=>String(n).padStart(10,'0')+' 00000 n \n').join('')+`trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${x}\n%%EOF`);return new Blob(parts,{type:'application/pdf'});
 }
 async function snapshot(){
  await document.fonts.ready;
  const svg=host.querySelector('svg.djs-svg')||host.querySelector('.djs-container > svg'), view=svg?.querySelector('.viewport');if(!view)throw Error('not ready');
  const bbox=view.getBBox(), x=Math.floor(bbox.x)-15,y=Math.floor(bbox.y)-15,w=Math.ceil(bbox.width)+30,h=Math.ceil(bbox.height)+30;
  const copy=svg.cloneNode(true);copy.querySelector('.viewport').removeAttribute('transform');copy.setAttribute('viewBox',`${x} ${y} ${w} ${h}`);copy.setAttribute('width',w);copy.setAttribute('height',h);copy.removeAttribute('style');
  copy.querySelectorAll('foreignObject,.djs-hit,.djs-outline,.djs-bendpoint,.djs-resizer,.djs-connection-preview').forEach(e=>e.remove());
  let text=new XMLSerializer().serializeToString(copy).replace(/url\(["']?[^)#]*#([^)'"\s]+)["']?\)/g,'url(#$1)');
  const url=URL.createObjectURL(new Blob([text],{type:'image/svg+xml;charset=utf-8'}));const img=new Image();img.src=url;
  const c=document.createElement('canvas');c.width=w;c.height=h;const ctx=c.getContext('2d');try{await img.decode();ctx.fillStyle='#fff';ctx.fillRect(0,0,w,h);ctx.drawImage(img,0,0);}finally{URL.revokeObjectURL(url);}
  const inv=view.getScreenCTM().inverse();
  for(const f of view.querySelectorAll('foreignObject')){
   const d=f.firstElementChild;if(!d?.textContent.trim())continue;const style=getComputedStyle(d), m=inv.multiply(f.getScreenCTM());ctx.save();ctx.setTransform(m.a,m.b,m.c,m.d,m.e-x,m.f-y);const fx=+f.getAttribute('x'),fy=+f.getAttribute('y'),fw=+f.getAttribute('width'),fh=+f.getAttribute('height'),font=parseFloat(style.fontSize);ctx.font=`${style.fontWeight} ${font}px ${style.fontFamily}`;ctx.direction='rtl';ctx.textAlign='center';ctx.textBaseline='middle';const lines=[];let line='';for(const word of d.textContent.trim().split(/\s+/)){const next=line?line+' '+word:word;if(line&&style.whiteSpace!=='nowrap'&&ctx.measureText(next).width>fw-7){lines.push(line);line=word;}else line=next;}lines.push(line);const lh=font*(d.querySelector('span')?1.35:1.55);lines.forEach((s,i)=>{const cx=fx+fw/2,cy=fy+fh/2+(i-(lines.length-1)/2)*lh;if(d.matches('.bpmn-flow-condition')){ctx.fillStyle='white';const tw=ctx.measureText(s).width+8;ctx.fillRect(cx-tw/2,cy-lh/2,tw,lh);}ctx.fillStyle=style.color;ctx.fillText(s,cx,cy,fw);});ctx.restore();
  }return c;
 }
 const buttons=[];for(const [ext,title] of [['png','ذخیره تصویر (PNG)'],['pdf','ذخیره PDF']]){const b=document.createElement('button');b.className='btn';b.type='button';b.id='bpmn-download-'+ext;b.textContent=title;toolbar.append(b);buttons.push(b);b.onclick=async()=>{buttons.forEach(k=>k.disabled=true);try{const c=await snapshot(),blob=ext==='pdf'?await pdf(c):await blobOf(c,'image/png');c.width=c.height=1;const a=document.createElement('a'),url=URL.createObjectURL(blob);a.href=url;a.download='housing-workflow.'+ext;a.click();setTimeout(()=>URL.revokeObjectURL(url),60000);}catch(error){console.error(error);document.querySelector('#bpmn-status').textContent='ذخیره انجام نشد؛ پس از نمایش کامل نمودار دوباره تلاش کنید.';}finally{buttons.forEach(k=>k.disabled=false);}};}
})();
