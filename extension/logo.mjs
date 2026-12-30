import {pondStartMark} from './pondstart.mjs';
import {store,on} from './store.mjs';
import {asciiPalettes,logoColors} from './core.mjs';

// Sample the actual supplied mark, including its transparent cutouts. Use
// several pixels per letter so narrow highlights and pointed tips survive.
const cols=126,rows=28,cellW=8,cellH=12;
function readMark(image){
 const map=document.createElement('canvas');
 map.width=cols*4;
 map.height=rows*4;
 const ctx=map.getContext('2d',{willReadFrequently:true});
 const fit=Math.min(cols*cellW/image.naturalWidth,rows*cellH/image.naturalHeight);
 const w=image.naturalWidth*fit*4/cellW,h=image.naturalHeight*fit*4/cellH;
 ctx.imageSmoothingQuality='high';
 ctx.drawImage(image,(map.width-w)/2,(map.height-h)/2,w,h);
 const data=ctx.getImageData(0,0,map.width,map.height).data;
 const cells=[];
 for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
  let a=0,light=0,shine=0,diagonal=0;
  for(let v=0;v<4;v++)for(let u=0;u<4;u++){
   const pos=4*((4*y+v)*map.width+4*x+u);
   const alpha=data[pos+3]/255;
   const value=(data[pos]*.35+data[pos+1]*.5+data[pos+2]*.15)/255;
   a+=alpha;
   light+=alpha*value;
   shine=Math.max(shine,alpha*value);
   diagonal+=alpha*(.35+value)*(u-1.5)*(v-1.5);
  }
  if(a<5)continue;
  const coverage=a/16;
  const tone=light/a*.78+shine*.22;
  const edge=diagonal>0?'\\':'/';
  const ch=coverage<.45?edge:
   Math.abs(diagonal)>3.8?edge:'+#%#@@WW'[Math.min(7,Math.floor(tone*11+coverage))];
  cells.push({x:(x+.5)*cellW,y:(y+.5)*cellH,ch,tone,coverage});
 }
 return cells;
}

function drawMark(canvas,cells,colors,fill){
 canvas.width=cols*cellW;
 canvas.height=rows*cellH;
 const ctx=canvas.getContext('2d');
 ctx.textAlign='center';
 ctx.textBaseline='middle';
 ctx.font='bold 14px Consolas, monospace';
 if(fill==='solid')ctx.fillStyle=colors[0];
 else if(fill!=='shaded'){
  const {width:w,height:h}=canvas;
  const gradient=fill==='vertical'?ctx.createLinearGradient(0,0,0,h):
   ctx.createLinearGradient(0,0,w,0);
  const stops=fill==='mirror'?[colors[2],colors[1],colors[0],colors[1],colors[2]]:colors;
  stops.forEach((color,i)=>gradient.addColorStop(i/(stops.length-1),color));
  ctx.fillStyle=gradient;
 }
 for(const {x,y,ch,tone,coverage} of cells){
  ctx.globalAlpha=Math.min(1,.26+coverage*.84);
  if(fill==='shaded')ctx.fillStyle=colors[tone>.50?2:tone>.29?1:0];
  ctx.fillText(ch,x,y);
 }
}

export function setupLogo(){
 const image=document.querySelector('#brand-logo');
 const original=image.getAttribute('src');
 const canvas=document.querySelector('#brand-ascii');
 const fallback=document.querySelector('#brand-fallback');
 const sample=document.querySelector('#logo-sample');
 // Reuse the loaded mark, including the embedded source in the offline page.
 const photo=image.cloneNode(false);
 photo.id='logo-photo';
 photo.alt='Logo preview';
 sample.before(photo);
 const mark=image.closest('.brand');
 let source=null,cells,artKey,lastPhase,time=0,paletteId='crimson',style;
 function showAscii(shown){
  image.hidden=shown;
  canvas.hidden=!shown;
  sample.hidden=!shown;
  photo.hidden=shown;
  mark.classList.toggle('ascii',shown);
  fallback.hidden=true;
 }
 function render(){
  const settings=store.state;
  if(settings.logo!==source){
   source=settings.logo;
   const title=source?'Personal logo':'PondStart';
   image.alt=fallback.textContent=title;
   canvas.setAttribute('aria-label',title+' in ASCII');
   const url=source||original;
   if(image.getAttribute('src')!==url)photo.src=image.src=url;
   cells=artKey=null;
   showAscii(false);
  }
  if(style!==settings.logoStyle){
   style=settings.logoStyle;
   mark.classList.toggle('original',style==='original');
   showAscii(false);
   artKey=null;
  }
  photo.classList.toggle('mono',style==='original');
  if(!Object.hasOwn(asciiPalettes,style))return;
  if(!image.complete||!image.naturalWidth)return;
  const key=paletteId+settings.theme+settings.logoFill+settings.accent+settings.logoColors;
  if(key!==artKey){
   try{
    cells??=!source?pondStartMark():readMark(image);
    if(!cells.length){artKey=key;return;}
    drawMark(sample,cells,logoColors(settings,paletteId),settings.logoFill);
    for(const node of [sample,canvas])node.classList.toggle('exact-colors',style==='ascii-custom');
    canvas.width=sample.width;
    canvas.height=sample.height;
    if(!canvas.getContext('2d'))return;
    showAscii(true);
   }catch{
    showAscii(false);
    return;
   }
   artKey=key;
   lastPhase=null;
  }
  // Reuse the pond clock. A faint glint travels across the letters, with
  // no extra timer and no animation when playback is paused.
  const phase=Math.min(1,(time%10)/2.4);
  if(canvas.hidden||phase===lastPhase)return;
  lastPhase=phase;
  const ctx=canvas.getContext('2d');
  ctx.clearRect(0,0,canvas.width,canvas.height);
  ctx.drawImage(sample,0,0);
  if(phase>0&&phase<1){
   const x=phase*(canvas.width+260)-130;
   const glint=ctx.createLinearGradient(x-60,0,x+60,48);
   glint.addColorStop(0,'#ffffff00');
   glint.addColorStop(.5,'#ffffffa0');
   glint.addColorStop(1,'#ffffff00');
   ctx.globalCompositeOperation='source-atop';
   ctx.fillStyle=glint;
   ctx.fillRect(0,0,canvas.width,canvas.height);
   ctx.globalCompositeOperation='source-over';
  }
 }
 on(image,'load',()=>{cells=artKey=null;showAscii(false);render();});
 on(image,'error',()=>{showAscii(false);image.hidden=true;fallback.hidden=false;});
 return (seconds,id)=>{time=seconds;paletteId=id;render();};
}
