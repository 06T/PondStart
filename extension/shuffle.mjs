import {shuffleWeather} from './weather.mjs';
import {ruleFor,builtInPonds,classicPonds,weatherPonds,choosePond,shufflePool,validateShuffle,lifeTypes,lifeColors} from './core.mjs';
import {store,on,el,notify} from './store.mjs';

const $=s=>document.querySelector(s);

function ruleSummary(rule){
 if(!rule.enabled)return 'No active rule';
 const hours=rule.timed&&rule.from!==rule.to?rule.from+'–'+rule.to:'All day';
 const season=rule.season==='any'?'':rule.season[0].toUpperCase()+rule.season.slice(1);
 const weather=$('#rule-weather option[value="'+rule.weather+'"]').textContent;
 return [hours,weather,season].filter(Boolean).join(' · ');
}

// Keep the draw out of the shared settings and backup. This single local
// hint avoids consecutive repeats even across separate new-tab documents.
export async function startShuffle(){
 const state=store.state;
 if(!state.pondShuffle.enabled||!state.pond)return;
 const key='pondstart:last-pond';
 const needsWeather=state.smartShuffle&&shufflePool(state).some(item=>{
  const rule=ruleFor(state,item);return rule.enabled&&rule.weather!=='any';
 });
 const live=needsWeather?await shuffleWeather(state.weather):null;
 function draw(){
  let last;
  try{last=JSON.parse(localStorage.getItem(key));}catch{/* storage is optional */}
  store.pick=choosePond(state,last,Math.random,new Date(),live);
  if(store.pick){
   try{localStorage.setItem(key,JSON.stringify(store.pick.name));}catch{/* allow repeats */}
  }
 }
 if(navigator.locks){
  try{await navigator.locks.request(key,draw);return;}catch{/* restricted origin */}
 }
 draw();
}

export function setupShuffle(changed,openEnvironment){
 const dialog=$('#shuffle-dialog'),toggle=$('#shuffle-toggle'),enabled=$('#shuffle-enabled');
 const list=$('#shuffle-list'),save=$('#shuffle-save');
 const smart=$('#shuffle-smart');
 let stamp;
 const edits=new Map();
 function mode(){
  list.classList.toggle('smart',smart.checked);
  $('#smart-note').hidden=!smart.checked;
  $('#shuffle-note').hidden=smart.checked;
 }
 on(smart,'change',()=>{if(smart.checked)enabled.checked=true;mode();});
 const options=()=>Array.from(list.querySelectorAll('input'));
 const selected=()=>options().filter(input=>input.checked).map(input=>input.value);
 function summarize(){
  const count=selected().length;
  $('#shuffle-summary').textContent=count?count+' of '+options().length+' selected':'Select at least one preset';
  save.disabled=!count;
 }
 function group(title,items,selectedNames,custom=false){
  if(!items.length)return;
  const section=el('section');
  section.append(el('h3',{},title));
  for(const {name,settings} of items){
   const label=el('label',{className:'shuffle-option'});
   const input=el('input',{type:'checkbox',value:name});
   input.checked=selectedNames.has(name);
   const dots=el('span',{className:'pond-swatch','aria-hidden':true});
   const visible=Object.keys(lifeTypes).filter(type=>settings[lifeTypes[type].toggle]);
   const colors=visible.map(type=>lifeColors(settings,type));
   const swatches=new Set([...colors.map(c=>c[0]),...colors.flat()]);
   for(const color of [...swatches].slice(0,3)){
    const dot=el('i');
    dot.style.backgroundColor=color;
    dots.append(dot);
   }
   const description=el('small',{className:'shuffle-conditions'});
   const caption=el('span',{},name);
   caption.append(description);
   label.append(input,caption,dots);
   const row=el('div',{className:'shuffle-item'});
   const edit=el('button',{className:'text-button rule-button','aria-label':'Rules for '+name});
   const rule=()=>edits.get(name)??ruleFor(store.state,{name,settings});
   const render=()=>{
    const r=rule();
    edit.textContent=r.enabled?r.weight+'× · Rules':'Rules';
    edit.title=description.textContent=ruleSummary(r);
    edit.setAttribute('aria-description',edit.title+' · '+(r.enabled?r.weight:1)+'×');
   };
   render();
   on(edit,'click',()=>openEnvironment({ruleOnly:true,defaultRule:custom?null:settings.pondRule,page:'rule',name,settings:{...settings,pondRule:rule()},
    commit:next=>{edits.set(name,next.pondRule);render();}}));
   row.append(label,edit);
   section.append(row);
  }
  list.append(section);
 }
 function populate(){
  edits.clear();
  smart.checked=store.state.smartShuffle;mode();
  const names=new Set(shufflePool(store.state).map(item=>item.name));
  list.replaceChildren();
  group('My presets',store.state.pondPresets,names,true);
  group('Weather presets',weatherPonds,names);
  group('Classic presets',classicPonds,names);
  enabled.checked=store.state.pondShuffle.enabled;
  summarize();
 }
 function open(turnOn=false){
  populate();
  if(turnOn)enabled.checked=true;
  dialog.showModal();
  dialog.scrollTop=0;
 }
 function sync(){
  const state=store.state;
  const current=JSON.stringify([state.pondShuffle,state.pondPresets,state.smartShuffle,state.shuffleRules]);
  if(!state.pond)dialog.close();
  if(stamp===current)return;
  stamp=current;
  toggle.checked=state.pondShuffle.enabled;
  $('#shuffle-count').textContent=shufflePool(state).length+' / '+(builtInPonds.length+state.pondPresets.length);
  if(dialog.open){
   populate();
   notify('Presets changed in another tab. Check your selection.');
  }
 }
 async function update(next){
  const previous=store.state.pondShuffle;
  store.state.pondShuffle=validateShuffle(next,store.state.pondPresets);
  try{await changed();}
  catch(e){
   store.state.pondShuffle=previous;
   toggle.checked=previous.enabled;
   throw e;
  }
 }
 on(toggle,'change',()=>{
  if(toggle.checked&&!shufflePool(store.state).length){
   toggle.checked=false;
   return open(true);
  }
  return update({...store.state.pondShuffle,enabled:toggle.checked});
 });
 on('#choose-shuffle','click',()=>open());
 on(list,'change',summarize);
 for(const id of ['shuffle-all','shuffle-none']){
  on('#'+id,'click',()=>{
   for(const input of options())input.checked=id==='shuffle-all';
   summarize();
  });
 }
 on(save,'click',async()=>{
  const names=selected();
  if(!names.length)return;
  const next={enabled:enabled.checked,names:names.length===options().length?null:names};
  const s=store.state;
  const before={pondPresets:s.pondPresets,shuffleRules:s.shuffleRules,smartShuffle:s.smartShuffle};
  s.smartShuffle=smart.checked;
  s.pondPresets=s.pondPresets.map(p=>edits.has(p.name)?{name:p.name,settings:{...p.settings,pondRule:edits.get(p.name)}}:p);
  const rules=new Map(s.shuffleRules.map(r=>[r.name,r.rule]));
  for(const {name,settings} of builtInPonds){
   if(!edits.has(name))continue;
   const rule=edits.get(name);
   if(JSON.stringify(rule)===JSON.stringify(settings.pondRule))rules.delete(name);
   else rules.set(name,rule);
  }
  s.shuffleRules=Array.from(rules,([name,rule])=>({name,rule}));
  dialog.close();
  try{await update(next);}
  catch(e){Object.assign(s,before);throw e;}
 });
 return sync;
}
