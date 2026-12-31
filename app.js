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
const assets = { base: false, diamond: false };
const MAX_FILE = 20 * 1024 * 1024, MAX_PIXELS = 36e6;
const OUT_W = 1424, OUT_H = 1648;
const DIAMOND = { x: 151, y: 800, size: 673 };
function toast(text) { const el=$('#toast'); el.textContent=text; el.classList.add('show'); setTimeout(()=>el.classList.remove('show'),2200); }
function clamp(n,a,b){return Math.max(a,Math.min(b,n));}
function safeName(s){return String(s).replace(/[\\/:*?"<>|\r\n\t]+/g,'_').replace(/\s+/g,' ').trim().slice(0,60);}
function assetsReady(){return assets.base&&assets.diamond;}
base.onload=()=>{assets.base=true;checkAssets();};
diamond.onload=()=>{assets.diamond=true;checkAssets();};
base.onerror=diamond.onerror=()=>{assets.base=assets.diamond=false;$('#exportBtn').disabled=true;$('#previewHint').textContent='素材加载失败';toast('模板素材加载失败，请检查网络后刷新页面');};
function checkAssets(){ if(assetsReady()) drawPreview(); }
function addRow(){
  rowsEl.innerHTML=''; const r=document.createElement('div'); r.className='row';
  r.innerHTML='<span class="num"></span><input class="diamond-number" inputmode="numeric" placeholder="不填写则不显示" value=""><input class="caption" placeholder="不填写则留白" value=""><span></span>';
  r.querySelectorAll('input').forEach(i=>i.addEventListener('input',drawPreview)); rowsEl.appendChild(r);
}
function values(){const r=rowsEl.querySelector('.row');return {number:r?.querySelector('.diamond-number').value.trim()||'',caption:r?.querySelector('.caption').value.trim()||''};}
function fitCrop(){ if(!state.source)return; const w=state.source.naturalWidth,h=state.source.naturalHeight; const size=Math.min(w,h)/state.zoom; state.crop.size=size; state.crop.x=(w-size)/2; state.crop.y=(h-size)/2; drawCrop(); }
function drawCrop(){ cropCtx.clearRect(0,0,300,300); cropCtx.fillStyle='#e9efeb'; cropCtx.fillRect(0,0,300,300); if(!state.source){$('#emptyCrop').style.display='grid';$('#cropBox').style.display='none';return;} $('#emptyCrop').style.display='none';$('#cropBox').style.display='block';cropCtx.drawImage(state.source,state.crop.x,state.crop.y,state.crop.size,state.crop.size,0,0,300,300); }
function getCroppedCanvas(){const c=document.createElement('canvas');c.width=DIAMOND.size;c.height=DIAMOND.size;const ctx=c.getContext('2d');if(state.source)ctx.drawImage(state.source,state.crop.x,state.crop.y,state.crop.size,state.crop.size,0,0,c.width,c.height);else ctx.drawImage(diamond,0,0,c.width,c.height);return c;}
function fitText(ctx,text,maxWidth,size){let s=size;ctx.font=`${s}px Arial, "Microsoft YaHei", sans-serif`;while(ctx.measureText(text).width>maxWidth&&s>14){s-=1;ctx.font=`${s}px Arial, "Microsoft YaHei", sans-serif`;}return s;}
function render(item){const c=document.createElement('canvas');c.width=OUT_W;c.height=OUT_H;const ctx=c.getContext('2d');ctx.drawImage(base,0,0,OUT_W,OUT_H);const icon=getCroppedCanvas();ctx.save();ctx.beginPath();ctx.rect(DIAMOND.x,DIAMOND.y,DIAMOND.size,DIAMOND.size);ctx.clip();ctx.drawImage(icon,DIAMOND.x,DIAMOND.y,DIAMOND.size,DIAMOND.size);ctx.restore();const size=Math.max(18,Math.min(160,Number($('#fontSize').value)||72));ctx.textAlign='center';ctx.textBaseline='alphabetic';ctx.fillStyle='#fff';if(item.number){const fs=fitText(ctx,item.number,DIAMOND.size-36,size);ctx.font=`${fs}px Arial, "Microsoft YaHei", sans-serif`;ctx.fillText(item.number,DIAMOND.x+DIAMOND.size/2,DIAMOND.y+DIAMOND.size-30);}ctx.fillStyle='#fff';ctx.fillRect(0,1473,OUT_W,OUT_H-1473);if(item.caption){const capSize=fitText(ctx,item.caption,OUT_W-140,74);ctx.font=`${capSize}px "Microsoft YaHei", Arial, sans-serif`;ctx.fillStyle='#121212';ctx.fillText(item.caption,OUT_W/2,1598);}return c;}
function drawPreview(){const c=render(values());preview.width=OUT_W;preview.height=OUT_H;pctx.clearRect(0,0,OUT_W,OUT_H);pctx.drawImage(c,0,0);$('#previewHint').textContent='单张图片';}
function downloadCanvas(c,name){const jpg=settings.format==='jpg';c.toBlob(blob=>{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name+(jpg?'.jpg':'.png');a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);},jpg?'image/jpeg':'image/png',0.92);}
function loadFile(f){
  if(!f)return;
  if(!f.type||!f.type.startsWith('image/')){toast('只支持图片文件（JPG、PNG、WEBP）');return;}
  if(f.size>MAX_FILE){toast('图片过大（超过 20MB），请压缩后再试');return;}
  const url=URL.createObjectURL(f); const img=new Image();
  img.onload=()=>{URL.revokeObjectURL(url);
    if(!img.naturalWidth||!img.naturalHeight){toast('图片读取失败，文件可能已损坏');return;}
    if(img.naturalWidth*img.naturalHeight>MAX_PIXELS){toast('图片分辨率过高，请缩小后再试');return;}
    state.source=img; state.imageName=safeName(f.name.replace(/\.[^.]+$/,''))||'diamond'; fitCrop(); drawPreview(); toast('图片已载入，可拖动方框调整构图');};
  img.onerror=()=>{URL.revokeObjectURL(url);toast('图片读取失败，文件可能已损坏或格式不受支持');};
  img.src=url;
}
$('#fileInput').addEventListener('change',e=>loadFile(e.target.files[0]));
$('#uploadZone').addEventListener('dragover',e=>e.preventDefault());
$('#uploadZone').addEventListener('drop',e=>{e.preventDefault();loadFile(e.dataTransfer.files[0]);});
$('#zoom').addEventListener('input',e=>{state.zoom=Number(e.target.value);fitCrop();});
$('#zoomIn').onclick=()=>{$('#zoom').value=clamp(Number($('#zoom').value)+.1,1,3);$('#zoom').dispatchEvent(new Event('input'));};
$('#zoomOut').onclick=()=>{$('#zoom').value=clamp(Number($('#zoom').value)-.1,1,3);$('#zoom').dispatchEvent(new Event('input'));};
$('#resetCrop').onclick=()=>{$('#zoom').value=1;state.zoom=1;fitCrop();};
let dragId=false,start={};
$('#cropStage').addEventListener('pointerdown',e=>{if(!state.source||!e.isPrimary)return;e.preventDefault();dragId=e.pointerId;try{$('#cropStage').setPointerCapture(e.pointerId);}catch(_){}start={x:e.clientX,y:e.clientY,cx:state.crop.x,cy:state.crop.y};});
$('#cropStage').addEventListener('pointermove',e=>{if(dragId!==e.pointerId)return;const rect=$('#cropStage').getBoundingClientRect(),scale=state.crop.size/rect.width,w=state.source.naturalWidth,h=state.source.naturalHeight;state.crop.x=clamp(start.cx+(e.clientX-start.x)*scale,0,w-state.crop.size);state.crop.y=clamp(start.cy+(e.clientY-start.y)*scale,0,h-state.crop.size);drawCrop();drawPreview();});
function endDrag(e){ if(dragId===e.pointerId||dragId!==false){dragId=false;} }
$('#cropStage').addEventListener('pointerup',endDrag);
$('#cropStage').addEventListener('pointercancel',endDrag);
$('#exportBtn').onclick=()=>{ if(!assetsReady()){toast('素材尚未加载完成，请稍候或刷新页面');return;} downloadCanvas(render(values()),safeName(settings.prefix)||safeName(state.imageName)||'diamond');toast('图片已开始下载'); };
const SETTINGS_KEY='pvz-meme-settings';
const DEFAULT_SETTINGS={theme:'green',format:'png',prefix:''};
let settings={...DEFAULT_SETTINGS};
try{Object.assign(settings,JSON.parse(localStorage.getItem(SETTINGS_KEY)||'{}'));}catch(_){}
function saveSettings(){try{localStorage.setItem(SETTINGS_KEY,JSON.stringify(settings));}catch(_){}}
function renderSettings(){document.documentElement.dataset.theme=settings.theme;[...document.querySelectorAll('#themeSeg button')].forEach(b=>b.classList.toggle('on',b.dataset.v===settings.theme));[...document.querySelectorAll('#formatSeg button')].forEach(b=>b.classList.toggle('on',b.dataset.v===settings.format));$('#setPrefix').value=settings.prefix;}
$('#settingsBtn').onclick=()=>$('#settingsOverlay').classList.add('open');
$('#settingsClose').onclick=()=>$('#settingsOverlay').classList.remove('open');
$('#settingsOverlay').addEventListener('click',e=>{if(e.target===e.currentTarget)e.currentTarget.classList.remove('open');});
document.addEventListener('keydown',e=>{if(e.key==='Escape')$('#settingsOverlay').classList.remove('open');});
$('#themeSeg').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;settings.theme=b.dataset.v;saveSettings();renderSettings();});
$('#formatSeg').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;settings.format=b.dataset.v;saveSettings();renderSettings();});
$('#setPrefix').addEventListener('input',e=>{settings.prefix=e.target.value;saveSettings();});
$('#settingsReset').onclick=()=>{settings={...DEFAULT_SETTINGS};saveSettings();renderSettings();toast('已恢复默认设置');};
renderSettings();
$('#fontSize').addEventListener('input',drawPreview);
addRow();
