import {importPond,maxPondBytes} from './pond-files.mjs';
import {setupEnvironment,habitatSummary} from './environment.mjs';
import {habitatDefaults,activeMotifs} from './habitat.mjs';
import {effectsSummary,layerName,weatherLayers} from './weather-data.mjs';
import {setupShuffle} from './shuffle.mjs';
import {validateShuffle,builtInPonds, sceneSettings,capturePond, lifeTypes, pondLife, pondPalettes, validatePresets} from './core.mjs';
import {store, el, on, notify} from './store.mjs';
import {drawPondCover} from './pond.mjs';

const $=s=>document.querySelector(s);
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const labels={turtle:'turtles',dragonfly:'dragonflies',butterfly:'butterflies',axolotl:'axolotls',
 manta:'manta rays',dragon:'water dragons',octopus:'octopuses',lilies:'water lilies'};
const visibleTypes=s=>Object.keys(lifeTypes).filter(type=>s[lifeTypes[type].toggle]);
function describe(s,compact=false){
 const names=visibleTypes(s).map(type=>{
  const count=s[type+'Style'].count;
  const single=type==='lilies'?'water lily':pondLife[lifeTypes[type].toggle].toLowerCase();
  return count+' '+(count===1?single:labels[type]||single);
 });
 if(!names.length)return 'Open water';
 return compact?names.map(n=>n.replaceAll(' ','\u00a0')).join(', '):names.join(' · ');
}

// Each cover is composed from actual ASCII samples, in a 240 by 120 frame.
const covers={
 'Lantern Garden':[['dragon',106,35,.77],['lilies',45,86,.67],['koi',146,86,.64],['dragonfly',202,61,.48]],
 'Midnight Rain':[['dragon',112,38,.73],['lilies',62,84,.7],['koi',158,86,.65]],
 'Frozen Sanctuary':[['manta',74,51,1.04],['koi',163,79,.71]],
 'Sakura Spring':[['koi',100,73,.86],['butterfly',180,37,.62],['dragonfly',47,33,.58]],
 'Silent Marsh':[['turtle',98,57,1.16],['lilies',178,83,.78],['dragonfly',173,31,.62]],
 'Crimson Tempest':[['dragon',105,36,.71],['dragon',135,84,.7,3.3]],
 'Celestial Reef':[['jellyfish',52,47,.72],['manta',142,37,.75],['octopus',167,84,.64]],
 'Dragon & Koi':[['dragon',111,41,.72],['koi',146,88,.56],['dragonfly',36,85,.53]],
 'Moonlit Reef':[['manta',78,47,1.06],['jellyfish',182,63,.93]],
 'Sakura Garden':[['butterfly',177,40,.67],['axolotl',85,82,.66]],
 'Jade Lagoon':[['turtle',82,66,1.25],['dragonfly',180,43,.91]],
 'Golden Hour':[['koi',87,40,.76],['koi',147,86,.65,1.12],['lilies',199,33,.66]],
 'After Dark':[['octopus',53,47,.78],['butterfly',171,39,.62],['dragon',139,91,.54]]
};
const lightNames={dawn:'Dawn',day:'Midday',dusk:'Sunset',night:'Night',solar:'Solar cycle',clock:'Day cycle'};
const effectNames={petals:'Blossoms',fireflies:'Fireflies',leaves:'Autumn leaves',snow:'Snowflakes'};
function environmentLabel({pondCycle:c,pondSeason:s}){
 const lighting=lightNames[c.source==='fixed'?c.phase:c.source];
 const effects=activeMotifs(s,new Date()).map((id,i)=>i?effectNames[id].toLowerCase():effectNames[id]);
 return [lighting,effects.join(' & ')].filter(Boolean).join(' · ');
}
function customCover(settings){
 const types=visibleTypes(settings).sort((a,b)=>Number(b==='dragon')-Number(a==='dragon'));
 const first=types[0];
 const long=['dragon','koi','axolotl'];
 if(!first)return [];
 if(types.length===1)return [[first,120,58,first==='dragon' ? .86:1]];
 const second=types[1];
 if(long.includes(first)||long.includes(second)){
  return [[first,92,36,long.includes(first) ? .66:.58],[second,148,83,long.includes(second) ? .66:.58]];
 }
 return [[first,68,53,.91],[second,169,66,.82]];
}

export function setupPresets(syncPond,changed){
 const openEnvironment=setupEnvironment(syncPond,changed);
 const syncShuffle=setupShuffle(changed,openEnvironment);
 const library=$('#preset-dialog'), editor=$('#preset-editor');
 const input=$('#preset-name'), replace=$('#replace-preset');
 const error=$('#preset-error'),includeWeather=$('#include-weather');
 let pending=null, original=null, atOpen=null, libraryStamp, incoming, edits;
 const resolved=item=>sceneSettings({...store.state,...store.pond},item);
 const observer=new IntersectionObserver(entries=>{
  for(const {target,isIntersecting} of entries){
   if(!isIntersecting||!target.isConnected)continue;
   observer.unobserve(target);
   const item=all().find(p=>p.name===target.dataset.cover);
   if(item)drawPondCover(target,resolved(item),item.layout||customCover(item.settings));
  }
 },{root:library,rootMargin:'80px'});
 const builtins=builtInPonds.map(item=>({...item,layout:covers[item.name]}));
 const all=()=>[...store.state.pondPresets,...builtins];

 function tile(item,custom){
  const {name,settings}=item;
  const card=el('div',{className:name==='Lantern Garden'?'preset-card featured-pond':'preset-card'});
  const button=el('button',{className:'preset-pick','data-preset':name,'aria-label':'Preview '+name});
  const canvas=el('canvas',{'aria-hidden':true,'data-cover':name});
  const weather=settings.pondWeather?effectsSummary(settings.pondWeather,true):'';
  const lighting=custom?'':environmentLabel(resolved(item));
  const detail=[describe(settings),lighting,weather&&effectsSummary(settings.pondWeather)].filter(Boolean).join(' · ');
  const cover=el('span',{className:'preset-art'});
  if(visibleTypes(settings).length){
   cover.append(canvas);
   observer.observe(canvas);
  }else cover.append(el('span',{'aria-hidden':true},'~   ~ ~   ~'));
  const check=el('span',{className:'preset-check','aria-hidden':true},'✓');
  cover.append(check);
  const title=el('span',{className:'preset-label',title:name},name);
  const n=visibleTypes(settings).length;
  const atmosphere=settings.pondCycle?.enabled||settings.pondSeason?.enabled;
  const caption=custom?(atmosphere?habitatSummary(settings).split(' · ').slice(0,2).join(' · '):weather||(n>1?pondPalettes[settings.pondPalette].name+' · '+n+' types':describe(settings,true))):describe(settings,true);
  const info=el('span',{className:'preset-caption',title:detail},caption);
  button.append(cover,title,info);
  if(lighting)button.append(el('span',{className:'preset-lighting'},lighting));
  if(weather&&!custom){
   const sky=settings.pondWeather;
   const names=Object.keys(weatherLayers).filter(id=>sky.layers[id].enabled).map(id=>layerName(sky,id));
   button.append(el('span',{className:'preset-sky',title:effectsSummary(sky)},names.join('\u00a0· ')));
  }
  button.setAttribute('aria-description',detail);
  on(button,'click',()=>preview(item));
  card.append(button);
  if(custom){
   const edit=el('button',{className:'preset-edit','aria-label':'Edit '+name,title:'Edit preset'},'•••');
   on(edit,'click',()=>openEditor(item));
   card.append(edit);
  }
  return card;
 }

 function preview(item){
  pending=item;
  syncPond.preview?.(item?resolved(item):undefined);
  selection();
 }
 function selection(){
  const current=capturePond(store.pond);
  const matches=item=>same(capturePond(resolved(item)),current);
  const match=all().find(p=>p.name===store.pick?.name&&matches(p))||all().find(matches);
  const active=$('#active-preset');
  active.hidden=!match;
  active.textContent=match?.name||'';
  if(!library.open)return;
  const selected=pending||match;
  const different=pending&&!matches(pending);
  $('#share-current span').textContent=different?'Share preview':'Share current pond';
  for(const button of library.querySelectorAll('[data-preset]')){
   button.setAttribute('aria-pressed',String(button.dataset.preset===selected?.name));
  }
  $('#apply-preset').disabled=!different;
  $('#preset-current').textContent=different?'Cancel preview':'+ Save current';
  const detail=$('#preset-detail');
  detail.replaceChildren();
  if(selected){
   detail.append(el('strong',{},(different?'Preview · ':'Current · ')+selected.name),
    el('span',{},describe(selected.settings)+' · '+effectsSummary(selected.settings.pondWeather)));
  }else detail.textContent='Select a preset to preview it in your pond.';
 }

 function sync(){
  syncShuffle();
  if(!store.state.pond){
   editor.close();
   library.close();
  }
  if(library.open){
   const now=new Date();
   const stamp=JSON.stringify([store.state.pondPresets,store.pond.pondSeason.hemisphere,
    store.pond.pondWeather,now.getMonth(),now.getHours()]);
   if(stamp!==libraryStamp){
    libraryStamp=stamp;
    if(pending&&!all().some(item=>item.name===pending.name&&same(item.settings,pending.settings))){
     pending=null;
     syncPond.preview?.();
    }
    observer.disconnect();
    $('#personal-ponds').hidden=!store.state.pondPresets.length;
    $('#custom-ponds').replaceChildren(...store.state.pondPresets.map(item=>tile(item,true)));
    $('#weather-ponds').replaceChildren(...builtins.filter(p=>p.settings.pondWeather).map(item=>tile(item,false)));
    $('#built-in-ponds').replaceChildren(...builtins.filter(p=>!p.settings.pondWeather).map(item=>tile(item,false)));
   }
  }
  selection();
 }

 on('#browse-presets','click',()=>{
  library.showModal();
  library.scrollTop=0;
  sync();
 });
 on(library,'close',()=>{
  pending=null;
  syncPond.preview?.();
 });
 on('#preset-current','click',()=>{
  if(!$('#apply-preset').disabled)preview(null);
  else openEditor();
 });
 on('#apply-preset','click',async()=>{
  if(!pending)return;
  const previous=capturePond(store.state), previousPick=store.pick;
  const applied=resolved(pending);
  Object.assign(store.editPond(),applied);
  try{await changed();}
  catch(e){
   Object.assign(store.state,previous);
   store.pick=previousPick;
   sync();
   throw e;
  }
  library.close();
 });

 function editorSettings(){
  const base=incoming?.settings??(original&&!replace.checked?original.settings:atOpen);
  const settings=capturePond({...base,...edits},atOpen.pondWeather);
  if(incoming&&!settings.pondShare)settings.pondShare=structuredClone(habitatDefaults.pondShare);
  if(!includeWeather.checked)delete settings.pondWeather;
  return settings;
 }
 function summarize(){
  const s=editorSettings();
  $('#preset-environment').textContent=habitatSummary(s);
  $('#preset-summary').textContent=pondPalettes[s.pondPalette].name+' · '+describe(s);
  $('#preset-weather').textContent=s.pondWeather?effectsSummary(s.pondWeather):'Applying this preset will leave the weather unchanged.';
 }
 function openEditor(item=null,imported=null){
  incoming=imported;
  edits={};
  original=item;
  atOpen=capturePond(store.pond);
  input.value=imported?.name??item?.name??'';
  error.hidden=true;
  replace.checked=false;
  includeWeather.checked=imported?!!imported.settings.pondWeather:!item||!!item.settings.pondWeather;
  $('#import-review').hidden=!incoming;
  $('#replace-row').hidden=$('#delete-preset').hidden=!item;
  $('#preset-edit-title').textContent=incoming?'Review imported pond':item?'Edit preset':'Save pond preset';
  $('#confirm-preset').textContent=incoming?'Import copy':item?'Save changes':'Save preset';
  summarize();
  editor.showModal();
  input.select();
 }

 function options(page){
  const settings=editorSettings();
  openEnvironment({settings,page,name:input.value.trim()||'My pond',preview:pending?resolved(pending):undefined,
   commit:next=>{edits=next;summarize();}});
 }
 on('#preset-options','click',()=>options('cycle'));
 on('#preset-share','click',()=>options('share'));
 on('#share-current','click',()=>{
  const settings=pending?resolved(pending):capturePond(store.pond);
  openEnvironment({page:'share',name:pending?.name||$('#active-preset').textContent||'My pond',
   settings,preview:pending?settings:undefined,commit:()=>{},exportOnly:true});
 });
 on('#import-pond','click',()=>$('#pond-file').click());
 on('#pond-file','change',async e=>{
  const file=e.target.files[0];e.target.value='';
  if(!file)return;
  if(file.size>maxPondBytes)throw Error('Pond files must be under 32 KB.');
  let data;
  try{data=JSON.parse(await file.text());}catch{throw Error('This pond file is not valid JSON.');}
  const copy=importPond(data,store.state.pondPresets);
  preview(null);
  openEditor(null,copy);
 });

 async function commit(remove){
  const previous=store.state.pondPresets;
  const next=[...previous];
  const index=original?next.findIndex(item=>same(item,original)):0;
  if(index<0)throw Error('This preset changed in another tab. Close and reopen the editor.');
  if(remove)next.splice(index,1);
  else{
   const settings=editorSettings();
   next.splice(index,original?1:0,{name:input.value,settings});
  }
  const presets=validatePresets(next);
  const oldShuffle=store.state.pondShuffle;
  let names=oldShuffle.names;
  if(original&&names){
   names=remove?names.filter(n=>n!==original.name):
    names.map(n=>n===original.name?presets[index].name:n);
  }
  store.state.pondShuffle=validateShuffle({...oldShuffle,names},presets);
  store.state.pondPresets=presets;
  try{await changed();}
  catch(e){
   store.state.pondPresets=previous;
   store.state.pondShuffle=oldShuffle;
   throw e;
  }
  editor.close();
  if(library.open){
   library.scrollTop=0;
   library.querySelector('.preset-pick')?.focus({preventScroll:true});
  }
  notify(remove?'Preset deleted.':'Preset saved.');
 }

 async function submit(remove){
  const buttons=editor.querySelectorAll('button');
  for(const b of buttons)b.disabled=true;
  try{await commit(remove);}
  catch(e){
   error.textContent=e.message;
   error.hidden=false;
   input.focus();
  }finally{
   for(const b of buttons)b.disabled=false;
  }
 }
 for(const id of ['#save-preset','#save-weather-preset'])on(id,'click',()=>openEditor());
 on(includeWeather,'change',summarize);
 on(replace,'change',()=>{
  edits={};
  includeWeather.checked=replace.checked||!!original.settings.pondWeather;
  summarize();
 });
 on(input,'input',()=>{error.hidden=true;});
 on('#preset-form','submit',e=>{e.preventDefault();return submit(false);});
 on('#delete-preset','click',()=>{
  if(original&&window.confirm('Delete “'+original.name+'”? Your current pond will stay the same.'))return submit(true);
 });
 return sync;
}
