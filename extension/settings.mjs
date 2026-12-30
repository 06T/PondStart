import {providerTemplate,backupNotice,validateBackup,validateShuffle,defaults,providers,pondPalettes,pondLife,pondDefaults,lifeTypes,lifeRanges,lifeColors,asciiPalettes,logoColors,logoFills,builtInPonds} from './core.mjs';
import {store,save,replaceSettings,notify,on,el,openDialog} from './store.mjs';
import {setupWeather} from './weather.mjs';
import {drawSpecies} from './pond.mjs';
import {setupPresets} from './presets.mjs';
const $=s=>document.querySelector(s);
// Use one active tab stop. Changing a setting or returning from the pond
// leaves the selected section and any unfinished form entries intact.
function setupSettingsTabs(){
 const tabs=[...document.querySelectorAll('#settings-tabs [role=tab]')];
 const sections=new Map(tabs.map(tab=>[tab,document.getElementById(tab.getAttribute('aria-controls'))]));
 function select(target){
  for(const [button,panel] of sections){
   const selected=button===target;
   button.ariaSelected=String(selected);
   button.tabIndex=selected?0:-1;
   button.autofocus=selected;
   panel.toggleAttribute('hidden',!selected);
  }
  $('.settings-content').scrollTop=0;
  target.focus({preventScroll:true});
 }
 tabs.forEach((tab,i)=>{
  on(tab,'click',()=>select(tab));
  on(tab,'keydown',e=>{
   const move={Home:0,End:tabs.length-1,ArrowRight:i+1,ArrowLeft:i-1};
   if(!Object.hasOwn(move,e.key))return;
   e.preventDefault();
   select(tabs[(move[e.key]+tabs.length)%tabs.length]);
  });
 });
 on('#weather-widget','click',()=>{
  openDialog('settings');
  select($('#settings-tab-weather'));
 });
}

function colorEditor(prefix,setColor){
 const inputs=[0,1,2].map(i=>{
  const group=el('div',{className:'life-color'});
  const title=el('label',{for:prefix+'-color-'+i});
  const chip=el('input',{type:'color',id:prefix+'-color-'+i});
  const hex=el('input',{type:'text',maxlength:7,spellcheck:false,autocomplete:'off'});
  group.append(title,chip,hex);
  $('#'+prefix+'-colors').append(group);
  on(chip,'input',()=>setColor(i,chip.value));
  on(chip,'change',()=>save());
  on(hex,'keydown',e=>{if(e.key==='Enter'){e.preventDefault();hex.blur();}});
  on(hex,'focus',()=>hex.select());
  on(hex,'change',()=>{
   const value=hex.value.trim().replace(/^#/,'');
   if(!/^[0-9a-f]{6}$/i.test(value)){
    hex.value=chip.value;
    notify('Use six hex digits, such as #dc143c.');
    return;
   }
   setColor(i,'#'+value);
   hex.value=chip.value;
   return save();
  });
  return {group,title,chip,hex};
 });
 return (colors,labels)=>inputs.forEach(({group,title,chip,hex},i)=>{
  group.hidden=!labels[i];
  if(group.hidden)return;
  title.textContent=labels[i];
  chip.value=colors[i];
  hex.setAttribute('aria-label',labels[i]+' hex color');
  if(document.activeElement!==hex)hex.value=chip.value;
 });
}

function setupLogoControls(changed,syncPond){
 const palette=$('#logo-style'),fill=$('#logo-fill');
 const treatments=document.querySelectorAll('[data-treatment]');
 let lastAscii='ascii';
 for(const [value,label] of Object.entries(asciiPalettes))palette.append(el('option',{value},label));
 for(const [value,label] of Object.entries(logoFills))fill.append(el('option',{value},label));
 for(const button of treatments)on(button,'click',()=>{
  const id=button.dataset.treatment;
  store.state.logoStyle=id==='ascii'?lastAscii:id;
  return changed();
 });
 const colors=()=>logoColors(store.state,store.pond.pondPalette);
 on(palette,'change',()=>{
  const s=store.state;
  if(palette.value==='ascii-custom'&&!s.logoColors)s.logoColors=colors();
  s.logoStyle=palette.value;
  return changed();
 });
 on(fill,'change',()=>{store.state.logoFill=fill.value;return changed();});
 const setChips=colorEditor('logo',(index,color)=>{
  const custom=colors();
  custom[index]=color.toLowerCase();
  store.state.logoColors=custom;
  store.state.logoStyle='ascii-custom';
  sync();
  syncPond();
 });
 function sync(){
  const {logoStyle,logoFill,logo}=store.state;
  const ascii=Object.hasOwn(asciiPalettes,logoStyle);
  for(const b of treatments)b.setAttribute('aria-pressed',String(b.dataset.treatment===(ascii?'ascii':logoStyle)));
  $('#reset-logo').disabled=!logo;
  $('#ascii-options').hidden=!ascii;
  if(!ascii){
   if(lastAscii==='ascii-custom'&&!store.state.logoColors)lastAscii='ascii';
   return;
  }
  lastAscii=palette.value=logoStyle;
  fill.value=logoFill;
  const labels=logoFill==='shaded'?['Base','Midtone','Highlight']:logoFill==='solid'?['Color']:
   logoFill==='mirror'?['Center','Middle','Edges']:logoFill==='vertical'?['Top','Middle','Bottom']:['Left','Middle','Right'];
  setChips(colors(),labels);
 }
 return sync;
}

export function setupSettings(renderApp,syncPond){
 setupSettingsTabs();
 const syncLogoControls=setupLogoControls(changed,syncPond);
 const syncWeather=setupWeather(changed,syncPond);
 const pondDialog=$('#pond-dialog');
 const paletteButtons=new Map();
 const wildlifeRows=new Map();
 const editor=$('#life-editor');
 const picker=$('#life-palette');
 const preview=$('#life-preview');
 let editing=null;
 const syncPresets=setupPresets(syncPond,changed);

 function swatch(colorsList){
  const colors=el('span',{className:'pond-swatch','aria-hidden':true});
  for(const color of colorsList){
   const dot=el('i');
   dot.style.backgroundColor=color;
   colors.append(dot);
  }
  return colors;
 }
 for(const [id,palette] of Object.entries(pondPalettes)){
  const button=el('button',{'data-palette':id});
  button.append(swatch([palette.primary,palette.pearl,palette.ink]),document.createTextNode(palette.name));
  on(button,'click',()=>{store.editPond().pondPalette=id;return changed();});
  paletteButtons.set(id,button);
  $('#palettes').append(button);
 }
 const nameOf=type=>pondLife[lifeTypes[type].toggle];
 const getStyle=()=>store.pond[editing+'Style'];
 const speedText=speed=>Number((speed/100).toFixed(2))+'×';
 function showEditor(type){
  const previous=editing;
  editing=type;
  preview.dataset.type=type||'';
  editor.hidden=!type;
  $('#pond-overview').hidden=!!type;
  $('#life-back').hidden=!type;
  $('#preset-actions').hidden=$('#pond-effects').hidden=$('#pond-environment').hidden=!!type;
  if(!type)syncPresets();
  $('#pond-title').textContent=type?nameOf(type):'Pond life';
  $('#restore-pond').textContent=type?'Reset '+nameOf(type).toLowerCase():'Reset pond style';
  syncWildlife();
  syncPond();
  if(!pondDialog.open)return;
  pondDialog.scrollTop=0;
  if(type)$('#life-back').focus({preventScroll:true});
  else if(previous)wildlifeRows.get(previous).button.focus();
 }

 for(const [type,{toggle:key}] of Object.entries(lifeTypes)){
  const label=nameOf(type);
  const row=el('div',{className:'life-row'});
  const toggle=el('input',{id:key,type:'checkbox',role:'switch','aria-label':'Show '+label});
  const button=el('button',{'data-life':type,'aria-label':'Edit '+label,'aria-controls':'life-editor'});
  const summary=el('span',{className:'life-summary'});
  const dots=el('span',{className:'life-dots'});
  const portrait=el('canvas',{className:'life-portrait','aria-hidden':true});
  const info=el('span',{className:'life-info'});
  info.append(el('span',{},label),summary);
  button.append(portrait,info,dots,el('span',{className:'life-arrow','aria-hidden':true}));
  on(button,'click',()=>showEditor(type));
  on(toggle,'change',()=>{store.editPond()[key]=toggle.checked;return changed();});
  row.append(toggle,button);
  wildlifeRows.set(type,{toggle,button,summary,dots,portrait});
  $('#wildlife').append(row);
 }
 on('#life-back','click',()=>showEditor(null));
 // A repeated native dialog cancel may be non-cancelable. Handle Escape
 // while inside a species so keyboard users return to its row every time.
 function leaveEditor(e){
  if(!editing||e.defaultPrevented)return;
  e.preventDefault();
  showEditor(null);
 }
 on(pondDialog,'keydown',e=>{if(e.key==='Escape')leaveEditor(e);});
 on(pondDialog,'cancel',leaveEditor);
 on('#restore-pond','click',()=>{
  const keys=editing?[editing+'Style',lifeTypes[editing].toggle]:Object.keys(pondDefaults);
  const pond=store.editPond();
  for(const key of keys)pond[key]=structuredClone(pondDefaults[key]);
  return changed();
 });

 // Update the local canvas while dragging. Persist the completed edit once
 // when released, without rebuilding search results or moving keyboard focus.
 function previewEdit(){
  syncWildlife();
  syncPond();
 }
 const ranges={};
 for(const [field,label] of Object.entries({count:'Amount',size:'Size',speed:'Speed'})){
  const id='life-'+field;
  const row=el('div',{className:'life-range'});
  const slider=el('input',{type:'range',id,...lifeRanges[field]});
  if(field==='count')slider.min='0';
  const output=el('output',{for:id});
  row.append(el('label',{for:id},label),slider,output);
  $('#life-ranges').append(row);
  ranges[field]={slider,output};
  on(slider,'input',()=>{
   const n=slider.valueAsNumber,pond=store.editPond();
   if(field==='count')pond[lifeTypes[editing].toggle]=n!==0;
   if(field!=='count'||n!==0)getStyle()[field]=n;
   previewEdit();
  });
  on(slider,'change',()=>save());
 }
 on('#life-visible','change',e=>{
  store.editPond()[lifeTypes[editing].toggle]=e.target.checked;
  previewEdit();
  return save();
 });

 picker.append(el('option',{value:'pond'},'Follow pond'));
 for(const [id,p] of Object.entries(pondPalettes))picker.append(el('option',{value:id},p.name));
 picker.append(el('option',{value:'custom'},'Custom'));
 on(picker,'change',()=>{
  const style=store.editPond()[editing+'Style'];
  if(picker.value==='custom'&&!style.colors)style.colors=lifeColors(store.pond,editing);
  style.palette=picker.value;
  previewEdit();
  return save();
 });
 function setColor(index,color){
  const style=store.editPond()[editing+'Style'];
  const colors=lifeColors(store.pond,editing);
  colors[index]=color.toLowerCase();
  style.colors=colors;
  style.palette='custom';
  previewEdit();
 }
 const syncLifeColors=colorEditor('life',setColor);

 function syncWildlife(){
  const s=store.pond;
  for(const [type,row] of wildlifeRows){
   const style=s[type+'Style'];
   const visible=s[lifeTypes[type].toggle];
   row.toggle.checked=visible;
   const summary=visible?style.count+' shown · '+style.size+'% size · '+speedText(style.speed):'Off';
   row.summary.textContent=summary;
   row.button.setAttribute('aria-description',summary);
   row.dots.hidden=style.palette==='pond';
   const colors=lifeColors(s,type),stamp=colors.join();
   if(row.colors!==stamp){
    row.colors=stamp;
    row.dots.replaceChildren(swatch(colors));
   }
   if(pondDialog.open&&!editing&&row.rendered!==stamp){
    drawSpecies(row.portrait,s,type);
    row.rendered=stamp;
   }
  }
  if(!editing)return;
  const config=lifeTypes[editing],style=getStyle();
  const visible=s[config.toggle];
  $('#life-visible').checked=visible;
  for(const [field,{slider,output}] of Object.entries(ranges)){
   const n=field==='count'&&!visible?0:style[field];
   slider.value=String(n);
   slider.style.setProperty('--fill',100*(n-slider.min)/(slider.max-slider.min)+'%');
   output.value=field==='speed'?speedText(n):field==='size'?n+'%':String(n);
   slider.setAttribute('aria-valuetext',output.value);
  }
  picker.options[0].textContent='Follow pond · '+pondPalettes[s.pondPalette].name;
  picker.value=style.palette;
  syncLifeColors(lifeColors(s,editing),config.labels);
 }
 function openPond(){
  openDialog('pond-dialog');
  syncWildlife();
 }
 on('#open-pond','click',openPond);
 let returnToSettings;
 for(const id of ['edit-pond','settings-presets'])on('#'+id,'click',e=>{
  returnToSettings=e.currentTarget;
  $('#settings').close();
  openPond();
  if(id==='settings-presets')$('#browse-presets').click();
 });
 on('#settings-shuffle','click',()=>$('#choose-shuffle').click());
 on(pondDialog,'close',()=>{
  if(editing)showEditor(null);
  if(returnToSettings){
   openDialog('settings');
   if(store.state.pond)returnToSettings.focus();
   returnToSettings=null;
  }
 });
 function sync(){
  const s=store.state;
  $('#show-pond').checked=s.pond;
  $('#open-pond').hidden=$('#pond-tools').hidden=!s.pond;
  $('#preset-count').textContent=(builtInPonds.length+s.pondPresets.length)+' presets ›';
  $('#shuffle-state').textContent=(s.pondShuffle.enabled?(s.smartShuffle?'Smart':'On'):'Off')+' ›';
  $('#hour-row').hidden=!s.clock;
  $('#provider-count').textContent=s.customProviders.length+' / 20';
  syncLogoControls();
  syncWeather();
  if(!s.pond&&pondDialog.open)pondDialog.close();
  for(const [id,button] of paletteButtons)button.setAttribute('aria-pressed',String(id===store.pond.pondPalette));
  syncWildlife();
  if(!editing)syncPresets();
  const selected=pondPalettes[store.pond.pondPalette];
  $('#active-palette').replaceChildren(swatch([selected.primary,selected.pearl,selected.ink]),document.createTextNode(selected.name+' ›'));
  $('#motion-row').hidden=!s.pond;
  $('#pond-motion').value=s.pondMotion;
  $('#show-greeting').checked=s.showGreeting;
  $('#name-row').hidden=!s.showGreeting;
  $('#greeting-name').value=s.greetingName;
  $('#accent').value=s.accent;$('#show-clock').checked=s.clock;$('#hour12').checked=s.hour12;$('#new-tab').checked=s.newTab;for(const b of document.querySelectorAll('[data-theme-choice]'))b.setAttribute('aria-pressed',String(b.dataset.themeChoice===s.theme));const list=$('#custom-provider-list');list.replaceChildren();s.customProviders.forEach(p=>{const row=el('div',{className:'custom-provider-row'});row.append(el('span',{},p.name+'  !'+p.id+' · '+new URL(p.template).host));const remove=el('button',{className:'text-button','aria-label':'Remove '+p.name},'Remove');on(remove,'click',async()=>{store.state.customProviders=store.state.customProviders.filter(x=>x.id!==p.id);if(store.state.provider===p.id)store.state.provider=defaults.provider;if(store.state.animeProvider===p.id)store.state.animeProvider=defaults.animeProvider;await save();renderApp();sync();});row.append(remove);list.append(row);});}
 async function changed(){validateBackup(store.state);await save();renderApp();sync();$('#settings-status').textContent='Saved on this device.';}
 for(const b of document.querySelectorAll('[data-theme-choice]'))on(b,'click',async()=>{store.state.theme=b.dataset.themeChoice;await changed();});
 on('#accent','input',async e=>{store.state.accent=e.target.value;await changed();});
 on('#pond-motion','change',async e=>{store.state.pondMotion=e.target.value;await changed();});
 on('#greeting-name','input',async e=>{store.state.greetingName=e.target.value;await changed();});
 for(const [selector,key] of [['#show-pond','pond'],['#show-greeting','showGreeting'],['#show-clock','clock'],['#hour12','hour12'],['#new-tab','newTab']])on(selector,'change',async e=>{store.state[key]=e.target.checked;await changed();});
 on('#upload-logo','click',()=>$('#logo-file').click());on('#logo-file','change',async e=>{const f=e.target.files[0];if(!f)return;if(!['image/png','image/jpeg','image/webp'].includes(f.type)||f.size>2*1024*1024)throw Error('Choose a PNG, JPG or WebP under 2 MB.');const value=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=()=>reject(Error('Could not read this image.'));reader.readAsDataURL(f);});await new Promise((resolve,reject)=>{const image=new Image();image.onload=resolve;image.onerror=()=>reject(Error('This image could not be opened.'));image.src=value;});store.state.logo=value;await changed();});on('#reset-logo','click',async()=>{store.state.logo='';$('#logo-file').value='';await changed();});
 on('#provider-form','submit',async e=>{e.preventDefault();if(store.state.customProviders.length>=20)throw Error('You can save up to 20 custom providers.');const name=$('#provider-name').value.trim();let id=name.toLowerCase().replace(/[^a-z0-9]/g,'').slice(0,30);if(!id)id='custom';const taken=new Set([...providers,...store.state.customProviders].map(x=>x.id));const base=id;let n=2;while(taken.has(id))id=base+n++;const p={id,name,template:providerTemplate($('#provider-template').value.trim()),group:'web',bang:id};const next=structuredClone(store.state);next.customProviders.push(p);next.provider=id;store.state=validateBackup(next);await changed();$('#provider-form').reset();notify('Provider added. Use !'+id+' followed by a search.');});
 on('#export','click',()=>{const content=JSON.stringify(store.state,null,2);const url=URL.createObjectURL(new Blob([content],{type:'application/json'}));const a=el('a',{href:url,download:'pondstart-settings-'+new Date().toISOString().slice(0,10)+'.json'});document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),10000);notify('Backup saved as unencrypted JSON. Keep it private.');});
 on('#import','click',()=>$('#import-file').click());on('#import-file','change',async e=>{const file=e.target.files[0];e.target.value='';if(!file)return;if(file.size>4*1024*1024)throw Error('Backup files must be under 4 MB.');let raw;try{raw=JSON.parse(await file.text());}catch{throw Error('This file is not valid JSON. Current settings have not changed.');}const next=validateBackup(raw);
  // An older backup has no library to replace the local collection with.
  if(!Object.hasOwn(raw,'pondPresets'))next.pondPresets=structuredClone(store.state.pondPresets);
  if(!Object.hasOwn(raw,'pondShuffle'))next.pondShuffle=validateShuffle(store.state.pondShuffle,next.pondPresets);
  if(!Object.hasOwn(raw,'weather')){
   next.weather=structuredClone(store.state.weather);
   if(!Object.hasOwn(raw,'pondWeather'))next.pondWeather=structuredClone(store.state.pondWeather);
  }
  if(!window.confirm(backupNotice(next)))return;
  await replaceSettings(next);renderApp();sync();notify('Backup restored.');});
 sync();return sync;
}
