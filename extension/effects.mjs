import {store,el,on,openDialog} from './store.mjs';
import {defaultEffects,weatherLayers,layerName,rainTypes,lightTypes,effectsSummary} from './weather-data.mjs';

const $=s=>document.querySelector(s);

function setRange(slider,output,value){
 slider.value=String(value);
 slider.style.setProperty('--fill',100*(value-slider.min)/(slider.max-slider.min)+'%');
 output.value=value+'%';
 slider.setAttribute('aria-valuetext',output.value);
}

export function setupEffects(changed,syncPond,symbol){
 const dialog=$('#effects-dialog');
 const modes=[...dialog.querySelectorAll('[data-weather-mode]')];
 const intensity=$('#live-intensity');
 const rows=new Map();
 const edit=()=>store.editPond().pondWeather;
 function preview(){
  sync();
  syncPond();
 }

 for(const id of Object.keys(weatherLayers)){
  const row=el('div',{className:'effect-row life-range'});
  const icon=el('span',{className:'effect-icon','aria-hidden':true});
  const toggle=el('input',{id:'effect-'+id,type:'checkbox',role:'switch'});
  const slider=el('input',{id:'intensity-'+id,type:'range',min:0,max:200});
  const output=el('output',{for:slider.id});
  const variants=id==='rain'?rainTypes:id==='light'?lightTypes:null;
  let title;
  if(variants){
   title=el('select',{'aria-label':id==='rain'?'Rain style':'Reflected light',id:'variant-'+id});
   for(const [value,name] of Object.entries(variants))title.append(el('option',{value},name));
   on(title,'change',()=>{
    const state=edit();
    state[id+'Type']=title.value;
    state.layers[id].enabled=true;
    return changed();
   });
  }else title=el('label',{for:toggle.id},weatherLayers[id]);
  row.append(icon,title,output,toggle,slider);
  $('#weather-layers').append(row);
  rows.set(id,{icon,toggle,slider,output,title,variants});
  on(toggle,'change',()=>{
   edit().layers[id].enabled=toggle.checked;
   return changed();
  });
  on(slider,'input',()=>{
   const layer=edit().layers[id];
   layer.enabled=slider.valueAsNumber>0;
   if(layer.enabled)layer.amount=slider.valueAsNumber;
   preview();
  });
  on(slider,'change',()=>changed());
 }

 on(intensity,'input',()=>{
  edit().intensity=intensity.valueAsNumber;
  preview();
 });
 on(intensity,'change',()=>changed());
 for(const button of modes)on(button,'click',()=>{
  if(store.pond.pondWeather.mode===button.dataset.weatherMode)return;
  edit().mode=button.dataset.weatherMode;
  return changed();
 });
 on('#clear-effects','click',()=>{
  for(const layer of Object.values(edit().layers))layer.enabled=false;
  return changed();
 });
 on('#reset-effects','click',()=>{
  const {layers,rainType,lightType}=defaultEffects();
  Object.assign(edit(),{layers,rainType,lightType});
  return changed();
 });
 on('#enable-pond','click',()=>{store.state.pond=true;return changed();});
 for(const id of ['#pond-effects','#weather-effects'])on(id,'click',()=>{
  openDialog('effects-dialog');
  sync();
  dialog.scrollTop=0;
  $('#weather-modes [aria-pressed=true]').focus({preventScroll:true});
 });

 function sync(){
  const state=store.pond.pondWeather;
  const {mode}=state;
  const summary=mode==='live'&&!store.state.weather.enabled?'Live · Inactive':effectsSummary(state,true);
  $('#weather-mode-summary').textContent=(mode==='manual'?'Manual · ':'')+summary+' ›';
  $('#pond-effects').title=summary;
  if(!dialog.open)return;
  for(const b of modes)b.setAttribute('aria-pressed',String(mode===b.dataset.weatherMode));
  $('#effects-pond-off').hidden=store.state.pond;
  $('#save-weather-preset').disabled=!store.state.pond;
  $('#live-effects').hidden=mode!=='live';
  $('#manual-effects').hidden=mode!=='manual';
  const note=$('#effects-note');
  if(mode==='off'){
   note.textContent='Pond effects are off. Your custom mix and local weather display stay as you set them.';
   return;
  }
  if(mode==='live'){
   const weather=store.state.weather;
   note.textContent=weather.enabled?$('#weather-status').textContent:
    weather.place?'Turn on Show weather in Customize → Weather to use live effects.':'Choose a town in Customize → Weather, or use Manual without a location.';
   setRange(intensity,$('#live-effects output'),state.intensity);
   return;
  }
  note.textContent=store.state.weather.enabled?'The temperature still shows local conditions.':'Combine effects or drag a slider to turn one on.';
  for(const [id,{icon,toggle,slider,output,title,variants}] of rows){
   const layer=state.layers[id],name=layerName(state,id);
   const kind=variants?state[id+'Type']:id;
   if(icon.dataset.kind!==kind){
    icon.dataset.kind=kind;
    symbol(icon,{kind});
   }
   if(variants)title.value=kind;
   toggle.checked=layer.enabled;
   toggle.setAttribute('aria-label','Show '+name);
   slider.setAttribute('aria-label',name+' intensity');
   setRange(slider,output,layer.enabled?layer.amount:0);
  }
  $('#clear-effects').disabled=!Object.values(state.layers).some(layer=>layer.enabled);
 }
 return sync;
}
