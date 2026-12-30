import {capturePond} from './core.mjs';
import {store,on,notify} from './store.mjs';
import {habitatDefaults,habitatKeys,habitat,activeMotifs,sunlight,calendar,motifs} from './habitat.mjs';
import {exportPond} from './pond-files.mjs';
import {drift} from './current.mjs';

const $=s=>document.querySelector(s);
const keys={cycle:'pondCycle',season:'pondSeason',rule:'pondRule',share:'pondShare'};
const titles={dawn:'Dawn',day:'Midday',dusk:'Sunset',night:'Night',spring:'Spring',summer:'Summer',autumn:'Autumn',winter:'Winter',mix:'Custom mix'};
const seasonOf=s=>s.mode==='auto'?calendar(new Date(),s.hemisphere):s.mode;
export function habitatSummary(settings){
 const {pondCycle:c,pondSeason:s,pondRule:r,pondShare:h}=settings;
 return [c?.enabled&&(c.source==='fixed'?titles[c.phase]:'Day cycle'),
  s?.enabled&&titles[seasonOf(s)],r?.enabled&&('Weight '+r.weight+'×'),h?.enabled&&'Export on'].filter(Boolean).join(' · ')||'Environment off';
}

function landscape(scene){
 const {pondCycle:cycle,pondSeason:season}=scene;
 const canvas=$('#env-scene'),ctx=canvas.getContext('2d');
 const light=sunlight(cycle,new Date(),store.observation);
 const phase=light?.phase??'plain';
 const [top,sky,water]=({
  plain:['#162629','#637572','#1b3138'],dawn:['#525082','#ffbaa6','#493855'],
  day:['#236879','#f5db98','#175567'],dusk:['#422044','#fc885c','#472640'],
  night:['#101932','#375494','#111f41']
 })[phase];
 const glow=phase==='night'?'#dbedff':'#ffedc3';
 ctx.save();ctx.scale(2,2);
 const bg=ctx.createLinearGradient(0,0,0,91);
 bg.addColorStop(0,top);bg.addColorStop(.61,sky);bg.addColorStop(.62,water);bg.addColorStop(1,top);
 ctx.fillStyle=bg;ctx.fillRect(0,0,372,91);
 const glyph=(x,y,ch,color,opacity)=>{ctx.globalAlpha=opacity;ctx.fillStyle=color;ctx.fillText(ch,x,y);};
 ctx.font='bold 9px Consolas,monospace';ctx.textAlign='center';ctx.textBaseline='middle';
 const u=phase==='dawn'?96:270,v=phase==='dusk'||phase==='dawn'?41:22;
 for(let col=0;col<75;col++){
  const x=col*5,h=10+10*Math.cos(.039*x)+6*Math.sin(.11*x)+7*Math.cos(.07*x);
  for(let y=3;y<=90;y+=6){
   const d=Math.hypot(x-u,y-v);
   if(y<56){
    if(d<15&&phase!=='plain'&&(phase!=='night'||Math.hypot(x-u-6,y-v+3)>13))glyph(x,y,d>12?'+':'#',glow,.95);
    else if((col*31+y)%53===3)glyph(x,y,'.',glow,.64);
    if(y>55-h)glyph(x,y,y<61-h?'^':'#',top,.9);
   }else if((col+y)%4===0)glyph(x,y,'~~',glow,cycle.reflections&&light&&Math.abs(x-u)<27?.79:.19);
  }
 }
 ctx.globalAlpha=1;
 if(season.enabled)drift({ctx,width:372,height:91,noise:(a,b)=>Math.abs(Math.sin(a*5+b)*131.7)%1,glyph,season,active:activeMotifs(season,new Date()),ticks:1.8,light});
 ctx.restore();
 $('#env-status').textContent=[light?titles[phase]:'Natural light',season.enabled&&titles[seasonOf(season)]].filter(Boolean).join(' · ');
 return light;
}

export function setupEnvironment(syncPond,changed){
 const dialog=$('#environment'),tabs=$('#env-tabs'),body=$('.env-body');
 let config,scene,page,previous;
 const bindings=[];
 for(const [name,field] of Object.entries(keys)){
  for(const prop of Object.keys(habitatDefaults[field])){
   if(motifs.includes(prop)&&field==='pondSeason'){
    for(const key of ['enabled','amount'])bindings.push({id:prop+'-'+key,field,prop,key});
   }else bindings.push({id:name+'-'+prop,field,prop});
  }
 }
 function refresh(){
  for(const {id,field,prop,key} of bindings){
   const node=$('#'+id),v=key?scene[field][prop][key]:scene[field][prop];
   if(node.type==='checkbox')node.checked=v;
   else if(node.value!==String(v))node.value=v;
   if(node.type==='range'){
    const unit=id==='rule-weight'?'×':'%';
    node.style.setProperty('--fill',100*(v-node.min)/(node.max-node.min)+'%');
    node.nextElementSibling.value=v+unit;
    node.setAttribute('aria-valuetext',v+unit);
   }
  }
  for(const [name,field] of Object.entries(keys)){
   const group=$('#env-'+name);
   group.hidden=page!==name;
   group.querySelector('fieldset').disabled=!scene[field].enabled;
   tabs.querySelector('[data-env="'+name+'"]').setAttribute('aria-pressed',String(page===name));
  }
  const {pondCycle:c,pondSeason:s,pondRule:r}=scene;
  const light=landscape(scene);
  $('#env-view').hidden=page==='rule'||page==='share';
  $('#cycle-phase').closest('label').hidden=c.source!=='fixed';
  $('#sun-credit').hidden=!light?.solar;
  $('#cycle-note').textContent=c.source==='solar'?
   (light?.solar?'Following sunrise and sunset in your weather town.':'Uses your device clock until fresh town daylight times are available.'):
   c.source==='fixed'?'Keep one time of day in this pond.':'Light changes gradually with your device clock. Dawn is at 6 am and sunset is at 6 pm.';
  for(const [i,id] of motifs.entries()){
   $('#'+id+'-amount').disabled=!s[id].enabled;
   $('[data-motif="'+id+'"]').hidden=s.mode!=='mix'&&['spring','summer','autumn','winter'][i]!==seasonOf(s);
  }
  $('#rule-time').hidden=!r.timed;
  $('#rule-note').textContent=config.ruleOnly?'Weights set the relative chance among matching presets. Save your selection to keep these rules.':'Save the pond and turn on Smart shuffle in Choose presets to use this rule. A weight of 3× gives three times the chance of 1×.';
  if(!config.ruleOnly&&!config.exportOnly)syncPond.preview?.(scene);
 }
 for(const {id,field,prop,key} of bindings){
  const node=$('#'+id);
  on(node,node.type==='range'?'input':'change',()=>{
   if(node.type==='time'&&!node.value){refresh();return;}
   const value=node.type==='checkbox'?node.checked:node.type==='range'?node.valueAsNumber:node.value;
   if(key)scene[field][prop][key]=value;
   else scene[field][prop]=value;
   refresh();
  });
 }
 function open(options={}){
  config=options;
  previous=options.preview;
  page=options.page??'cycle';
  scene={...structuredClone(habitatDefaults),...capturePond(options.settings??store.pond)};
  tabs.hidden=!!config.ruleOnly||!!config.exportOnly;
  $('#env-reset').hidden=!!config.exportOnly;
  $('#env-reset').textContent=config.defaultRule?'Restore preset rule':'Reset tab';
  $('#env-save').hidden=!!config.commit;
  $('#environment-title').textContent=config.ruleOnly?config.name:config.exportOnly?'Share '+config.name:'Pond environment';
  $('#env-apply').textContent=config.exportOnly?'Close':config.commit?'Done':'Apply';
  refresh();
  dialog.showModal();
  body.scrollTop=0;
 }
 for(const tab of tabs.querySelectorAll('button'))on(tab,'click',()=>{
  page=tab.dataset.env;refresh();body.scrollTop=0;
 });
 on('#env-reset','click',()=>{
  const key=keys[page];scene[key]=structuredClone(config.defaultRule??habitatDefaults[key]);refresh();
 });
 on('#download-pond','click',()=>{
  const name=config.name||$('#active-preset').textContent||'My pond';
  const file=exportPond(name,scene);
  const url=URL.createObjectURL(new Blob([JSON.stringify(file,null,2)],{type:'application/json'}));
  const link=document.createElement('a');
  link.href=url;
  link.download=(name.replace(/[^\p{L}\p{N} _-]+/gu,'').trim()||'PondStart')+'.pond.json';
  link.click();setTimeout(()=>URL.revokeObjectURL(url),5000);
  notify('Pond file downloaded. Your personal settings stayed here.');
 });
 async function apply(savePreset){
  const next=habitat(scene);
  if(config.commit)config.commit(next);
  else{
   const target=store.editPond();
   for(const key of habitatKeys)target[key]=next[key];
   await changed();
  }
  dialog.close();
  if(savePreset)$('#save-preset').click();
 }
 on('#env-apply','click',()=>apply(false));
 on('#env-save','click',()=>apply(true));
 on(dialog,'close',()=>{if(!config.ruleOnly)syncPond.preview?.(previous);});
 for(const id of ['pond-environment','settings-env'])on('#'+id,'click',()=>open());
 return open;
}
