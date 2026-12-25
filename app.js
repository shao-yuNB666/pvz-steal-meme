const $ = (s) => document.querySelector(s);
const base = new Image();
const diamond = new Image();
base.src = 'assets/base.jpg';
diamond.src = 'assets/diamond.png';
const cropCanvas = $('#cropCanvas');
const cropCtx = cropCanvas.getContext('2d');
const preview = $('#previewCanvas');
const pctx = preview.getContext('2d');
const rowsEl = $('#rows');
const state = { source: null, imageName: 'diamond', crop: { x: 0, y: 0, size: 1 }, zoom: 1 };
const OUT_W = 1424, OUT_H = 1648;
const DIAMOND = { x: 151, y: 800, size: 673 };
function toast(text) { const el=$('#toast'); el.textContent=text; el.classList.add('show'); setTimeout(()=>el.classList.remove('show'),2200); }
function clamp(n,a,b){return Math.max(a,Math.min(b,n));}
function addRow(){
  rowsEl.innerHTML=''; const r=document.createElement('div'); r.className='row';
  r.innerHTML='<span class="num"></span><input class="diamond-number" inputmode="numeric" placeholder="可不填" value=""><input class="caption" placeholder="可不填，建议 2–16 字" value=""><span></span>';
  r.querySelectorAll('input').forEach(i=>i.addEventListener('input',drawPreview)); rowsEl.appendChild(r);
}
function values(){const r=rowsEl.querySelector('.row');return {number:r?.querySelector('.diamond-number').value.trim()||'',caption:r?.querySelector('.caption').value.trim()||''};}
function fitCrop(){ if(!state.source)return; const w=state.source.naturalWidth,h=state.source.naturalHeight; const size=Math.min(w,h)/state.zoom; state.crop.size=size; state.crop.x=(w-size)/2; state.crop.y=(h-size)/2; drawCrop(); }
function drawCrop(){ cropCtx.clearRect(0,0,300,300); cropCtx.fillStyle='#e9efeb'; cropCtx.fillRect(0,0,300,300); if(!state.source){$('#emptyCrop').style.display='grid';$('#cropBox').style.display='none';return;} $('#emptyCrop').style.display='none';$('#cropBox').style.display='block';cropCtx.drawImage(state.source,state.crop.x,state.crop.y,state.crop.size,state.crop.size,0,0,300,300); }
function getCroppedCanvas(){const c=document.createElement('canvas');c.width=DIAMOND.size;c.height=DIAMOND.size;const ctx=c.getContext('2d');if(state.source)ctx.drawImage(state.source,state.crop.x,state.crop.y,state.crop.size,state.crop.size,0,0,c.width,c.height);else ctx.drawImage(diamond,0,0,c.width,c.height);return c;}
function fitText(ctx,text,maxWidth,size){let s=size;ctx.font=`${s}px Arial, "Microsoft YaHei", sans-serif`;while(ctx.measureText(text).width>maxWidth&&s>14){s-=1;ctx.font=`${s}px Arial, "Microsoft YaHei", sans-serif`;}return s;}
function render(item){const c=document.createElement('canvas');c.width=OUT_W;c.height=OUT_H;const ctx=c.getContext('2d');ctx.drawImage(base,0,0,OUT_W,OUT_H);const icon=getCroppedCanvas();ctx.save();ctx.beginPath();ctx.rect(DIAMOND.x,DIAMOND.y,DIAMOND.size,DIAMOND.size);ctx.clip();ctx.drawImage(icon,DIAMOND.x,DIAMOND.y,DIAMOND.size,DIAMOND.size);ctx.restore();const size=Math.max(18,Math.min(160,Number($('#fontSize').value)||72));ctx.textAlign='center';ctx.textBaseline='alphabetic';ctx.fillStyle='#fff';if(item.number){const fs=fitText(ctx,item.number,DIAMOND.size-36,size);ctx.font=`${fs}px Arial, "Microsoft YaHei", sans-serif`;ctx.fillText(item.number,DIAMOND.x+DIAMOND.size/2,DIAMOND.y+DIAMOND.size-30);}ctx.fillStyle='#fff';ctx.fillRect(0,1473,OUT_W,OUT_H-1473);if(item.caption){const capSize=fitText(ctx,item.caption,OUT_W-140,74);ctx.font=`${capSize}px "Microsoft YaHei", Arial, sans-serif`;ctx.fillStyle='#121212';ctx.fillText(item.caption,OUT_W/2,1598);}return c;}
function drawPreview(){const c=render(values());preview.width=OUT_W;preview.height=OUT_H;pctx.clearRect(0,0,OUT_W,OUT_H);pctx.drawImage(c,0,0);$('#previewHint').textContent='单张图片';}
function downloadCanvas(c,name){c.toBlob(blob=>{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name+'.png';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);},'image/png');}
$('#fileInput').addEventListener('change',e=>{const f=e.target.files[0];if(!f)return;const img=new Image();img.onload=()=>{state.source=img;state.imageName=f.name.replace(/\.[^.]+$/,'');fitCrop();drawPreview();toast('图片已载入，可拖动方框调整构图');};img.src=URL.createObjectURL(f);});
$('#uploadZone').addEventListener('dragover',e=>e.preventDefault());
$('#uploadZone').addEventListener('drop',e=>{e.preventDefault();const f=e.dataTransfer.files[0];if(f){const dt=new DataTransfer();dt.items.add(f);$('#fileInput').files=dt.files;$('#fileInput').dispatchEvent(new Event('change'));}});
$('#zoom').addEventListener('input',e=>{state.zoom=Number(e.target.value);fitCrop();});
$('#zoomIn').onclick=()=>{$('#zoom').value=clamp(Number($('#zoom').value)+.1,1,3);$('#zoom').dispatchEvent(new Event('input'));};
$('#zoomOut').onclick=()=>{$('#zoom').value=clamp(Number($('#zoom').value)-.1,1,3);$('#zoom').dispatchEvent(new Event('input'));};
$('#resetCrop').onclick=()=>{$('#zoom').value=1;state.zoom=1;fitCrop();};
let drag=false,start={};$('#cropStage').addEventListener('pointerdown',e=>{if(!state.source)return;drag=true;$('#cropStage').setPointerCapture(e.pointerId);start={x:e.clientX,y:e.clientY,cx:state.crop.x,cy:state.crop.y};});
$('#cropStage').addEventListener('pointermove',e=>{if(!drag)return;const rect=$('#cropStage').getBoundingClientRect(),scale=state.crop.size/rect.width,w=state.source.naturalWidth,h=state.source.naturalHeight;state.crop.x=clamp(start.cx+(e.clientX-start.x)*scale,0,w-state.crop.size);state.crop.y=clamp(start.cy+(e.clientY-start.y)*scale,0,h-state.crop.size);drawCrop();drawPreview();});
$('#cropStage').addEventListener('pointerup',()=>drag=false);
$('#downloadOne').onclick=()=>downloadCanvas(render(values()),`${state.imageName||'diamond'}-01`);
$('#exportBtn').onclick=()=>{downloadCanvas(render(values()),`${state.imageName||'diamond'}-01`);toast('图片已开始下载');};
$('#fontSize').addEventListener('input',drawPreview);
addRow();
Promise.all([new Promise(r=>base.onload=r),new Promise(r=>diamond.onload=r)]).then(()=>drawPreview());
