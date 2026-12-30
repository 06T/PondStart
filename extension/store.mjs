import {defaults,validateBackup} from './core.mjs';
// A random draw belongs to this document only. Unrelated saves, backups
// and updates from other tabs still use the manually configured pond.
export const store={
 state:structuredClone(defaults),
 pick:null,
 get pond(){return this.pick?.settings??this.state;},
 editPond(){
  if(this.pick){
   Object.assign(this.state,this.pick.settings);
   this.pick=null;
  }
  return this.state;
 }
};
const extension=!!globalThis.chrome?.storage?.local;
const prefix='pondstart:';
const keys=Object.keys(defaults);
let writes=Promise.resolve(),baseline=structuredClone(defaults);
const listeners=new Set();
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export function notify(message){
 const el=document.querySelector('#toast');
 el.textContent=message;
 el.hidden=false;
 // Keep validation feedback visible above the open link or settings dialog.
 if(el.showPopover){
  el.hidePopover();
  el.showPopover();
 }
 clearTimeout(notify.timer);
 notify.timer=setTimeout(()=>{el.hidePopover?.();el.hidden=true;},5000);
}
export async function load(){
 try{
  const recognized=k=>keys.includes(k.split(':')[1]);
  const stored=extension?await chrome.storage.local.get(null):Object.fromEntries(
   Object.keys(localStorage).filter(k=>recognized(k)||/^[a-z]{5}$/.test(k)).map(k=>{
    try{return [k,JSON.parse(localStorage.getItem(k))];}catch{return [k,null];}
   })
  );
  // The first generation used one short namespace in this extension's origin.
  // Keep that storage in place for older installs, migrate into a new prefix once.
  const names=Object.keys(stored);
  const old=names.find(k=>/^[a-z]{5}:/.test(k)&&recognized(k))?.split(':')[0];
  const legacyBlob=names.find(k=>/^[a-z]{5}$/.test(k)&&stored[k]?.version===1&&Array.isArray(stored[k].links));
  const migrate=!names.some(k=>k.startsWith(prefix))&&!!(old||legacyBlob);
  const source=migrate?old+':':prefix;
  const raw={...structuredClone(defaults),pondWeather:undefined,...(migrate?stored[legacyBlob]:{})};
  for(const key of keys)if(Object.hasOwn(stored,source+key))raw[key]=stored[source+key];
  if(migrate){
   raw.version=1;
   raw.logoMark=stored[source+'logoMark']??stored[legacyBlob]?.logoMark;
  }
  store.state=validateBackup(raw);
  baseline=structuredClone(store.state);
  // Persist migrated remote HTTP templates once without touching unrelated preferences.
  if(raw.customProviders.some((p,i)=>p.template!==store.state.customProviders[i].template)){
   baseline.customProviders=raw.customProviders;
   notify('Older remote search providers now use HTTPS. Review them in Customize → Search.');
  }
  if(raw.pondPresets.some((p,i)=>p.name!==store.state.pondPresets[i].name)){
   baseline.pondPresets=raw.pondPresets;
   baseline.pondShuffle=raw.pondShuffle;
  }
  await save(migrate).catch(()=>{});
 }catch{notify('Saved settings could not be read. Your stored copy has been left intact.');}
 return store.state;
}
export function save(force=false){
 const snapshot=structuredClone(store.state);
 const changed=keys.filter(key=>force||!same(snapshot[key],baseline[key]));
 if(!changed.length)return writes;
 // The preview receives one storage event per key. Write the colors before
 // enabling Custom, and switch away from Custom before clearing its colors.
 if(!extension&&changed.includes('logoStyle')&&changed.includes('logoColors')){
  const first=snapshot.logoStyle==='ascii-custom'?'logoColors':'logoStyle';
  changed.splice(changed.indexOf(first),1);
  changed.unshift(first);
 }
 const patch=Object.fromEntries(changed.map(key=>[prefix+key,snapshot[key]]));
 const write=async()=>{
  if(extension)await chrome.storage.local.set(patch);
  else for(const [key,value] of Object.entries(patch))localStorage.setItem(key,JSON.stringify(value));
  for(const key of changed)baseline[key]=structuredClone(snapshot[key]);
 };
 writes=writes.catch(()=>{}).then(write);
 writes.catch(()=>notify('Could not save on this device. Export a backup before closing this tab.'));
 return writes;
}
export async function replaceSettings(next){const previous=store.state;store.state=validateBackup(next);try{await save(true);store.pick=null;}catch(e){store.state=previous;throw e;}}
export function subscribe(listener){listeners.add(listener);return ()=>listeners.delete(listener);}
function receive(changes){const incoming=structuredClone(store.state);let changed=false,conflict=false;const nextBaseline=structuredClone(baseline);for(const key of keys){const change=changes[prefix+key];if(!change)continue;const value=Object.hasOwn(change,'newValue')?change.newValue:defaults[key];if(same(store.state[key],baseline[key])){incoming[key]=structuredClone(value);if(!same(store.state[key],value))changed=true;}else if(key==='notes'&&!same(store.state[key],value)&&!same(value,baseline[key]))conflict=true;nextBaseline[key]=structuredClone(value);}try{const valid=validateBackup(incoming);baseline=nextBaseline;if(changed){store.state=valid;for(const listener of listeners)listener();}if(conflict)notify('Notes changed in another tab. Your local draft is kept; export a backup if you need both versions.');}catch{notify('Settings from another tab could not be applied. Your current page is unchanged.');}}
if(extension)chrome.storage.onChanged.addListener((changes,area)=>{if(area==='local')receive(changes);});
else globalThis.addEventListener?.('storage',event=>{if(event.key?.startsWith(prefix)){try{receive({[event.key]:{newValue:event.newValue===null?defaults[event.key.slice(prefix.length)]:JSON.parse(event.newValue)}});}catch{}}});
export function on(element,event,handler){const el=typeof element==='string'?document.querySelector(element):element;el.addEventListener(event,e=>{try{Promise.resolve(handler(e)).catch(err=>notify(err?.message||'Could not finish that action. Try again.'));}catch(err){notify(err?.message||'Could not finish that action. Try again.');}});}
export function el(tag,props={},text){const node=document.createElement(tag);for(const [key,value] of Object.entries(props)){if(key==='className')node.className=value;else node.setAttribute(key,String(value));}if(text!==undefined)node.textContent=text;return node;}
export function openDialog(id){const dialog=document.getElementById(id);if(!dialog.open)dialog.showModal();}
export function navigate(url,newTab=store.state.newTab){if(newTab){const w=window.open(url,'_blank','noopener,noreferrer');return w;}window.location.assign(url);}
