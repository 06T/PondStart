import {setupEffects} from './effects.mjs';
import {store,on,el} from './store.mjs';
import {currentURL,locationURL,locations,reading,temperature,refreshMs} from './weather-data.mjs';

const $=s=>document.querySelector(s);
const cacheKey='pondstart:conditions';
const paths={
 wind:'M2 8h10a3 3 0 1 0-3-3M2 12h17a3 3 0 1 0-3-3M4 16h10a3 3 0 1 1-3 3',
 sun:'M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.5 1.5m13 13L20 20M4 20l1.5-1.5m13-13L20 4M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0',
 moon:'M20 15A9 9 0 0 1 9 3a9 9 0 1 0 11 12Z',
 cloud:'M6 18a4.5 4.5 0 1 1 .8-9A6.5 6.5 0 0 1 19 10a4 4 0 0 1 0 8Z',
 fog:'M5 13A4 4 0 1 1 6 6a6 6 0 0 1 11 2 4 4 0 0 1 2 5M2 17h16M7 21h14',
 rain:'M6 14a4 4 0 1 1 0-8 6.5 6.5 0 0 1 12 1 3.5 3.5 0 0 1 0 7M8 17l-2 4m7-5-2 5m7-4-2 4',
 storm:'M6 14a4 4 0 1 1 0-8 6.5 6.5 0 0 1 12 1 3.5 3.5 0 0 1 0 7M13 11l-4 6h5l-3 5',
 snow:'M12 2v20M3 7l18 10M3 17 21 7M9 4l3 3 3-3M9 20l3-3 3 3M3 10l4-1-1-4m15 9-4 1 1 4M6 19l1-4-4-1m15-9-1 4 4 1'
};
function symbol(host,sky){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 const path=document.createElementNS(svg.namespaceURI,'path');
 const kind=sky.kind==='clear'?(sky.day?'sun':'moon'):sky.kind;
 path.setAttribute('d',paths[kind]||paths.rain);
 svg.setAttribute('viewBox','0 0 24 24');
 svg.append(path);
 host.replaceChildren(svg);
}

async function request(url,signal){
 const res=await fetch(url,{signal:AbortSignal.any([signal,AbortSignal.timeout(9000)]),
  credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',redirect:'error'});
 if(!res.ok)throw Error('Weather service unavailable.');
 return res.json();
}

// A draw that needs the real sky can use the same observation as the widget.
// Don't hold up new tabs when offline or when only visual effects are in use.
export async function shuffleWeather(prefs){
 if(!prefs.enabled||!prefs.place)return null;
 const key=prefs.place.lat+','+prefs.place.lon;
 try{
  const item=JSON.parse(localStorage.getItem(cacheKey));
  if(item?.key===key&&Date.now()>=item.at&&Date.now()-item.at<refreshMs){
   const result=reading(item.data);
   if(Date.now()-result.time*1000<2*refreshMs)return result;
  }
 }catch{/* fetch below */}
 try{
  const data=await request(currentURL(prefs.place),AbortSignal.timeout(1200));
  const result=reading(data);
  if(Date.now()-result.time*1000>2*refreshMs)return null;
  try{localStorage.setItem(cacheKey,JSON.stringify({key,at:Date.now(),data:{current:data.current,daily:data.daily}}));}catch{}
  return result;
 }catch{return null;}
}

export function setupWeather(changed,syncPond){
 const widget=$('#weather-widget'),query=$('#place-query'),results=$('#place-results');
 const message=$('#place-message'),status=$('#weather-status'),refresh=$('#refresh-weather');
 const prefs=()=>store.state.weather;
 const syncEffects=setupEffects(changed,syncPond,symbol);
 let search,forecast,key,sky,lastUpdate=0,failed=false,timer,visual;
 function clearSearch(){
  search?.abort();
  message.textContent='';
  results.replaceChildren();
  results.hidden=true;
 }
 on(query,'input',clearSearch);
 on('#weather-form','submit',async e=>{
  e.preventDefault();
  clearSearch();
  if(query.value.trim().length<2){message.textContent='Enter a city or ZIP code.';return;}
  search=new AbortController();
  const {signal}=search;
  message.textContent='Finding places…';
  try{
   const places=locations(await request(locationURL(query.value),signal));
   if(signal.aborted)return;
   message.textContent=places.length?'Select your town below to turn on weather.':'No matches. Try a nearby city, or add a state or country.';
   for(const place of places){
    const button=el('button',{type:'button'});
    button.append(el('span',{},place.name),el('span',{'aria-hidden':true},'Select ›'));
    on(button,'click',async()=>{
     clearSearch();
     query.value='';
     Object.assign(prefs(),{enabled:true,place});
     await changed();
     $('#show-weather').focus();
    });
    results.append(button);
   }
   results.hidden=!places.length;
  }catch{
   if(!signal.aborted)message.textContent='Location search unavailable. Check your connection and try again.';
  }
 });
 on('#remove-place','click',()=>{
  clearSearch();
  query.value='';
  Object.assign(prefs(),{enabled:false,place:null});
  query.focus();
  return changed();
 });
 on('#weather-units','change',e=>{prefs().unit=e.target.value;return changed();});
 on('#show-weather','change',e=>{prefs().enabled=e.target.checked;return changed();});
 on(refresh,'click',()=>update(true));

 function display(){
  const {enabled,unit,place}=prefs();
  $('#weather-detail').hidden=!place;
  $('#weather-location').textContent=place?.name||'';
  $('#weather-units').value=unit;
  $('#show-weather').checked=enabled;
  $('#refresh-weather').hidden=!enabled;
  refresh.disabled=!!forecast;
  widget.hidden=!enabled;
  const stale=sky&&(failed||Date.now()-sky.time*1000>2*refreshMs);
  const temp=sky?temperature(sky.c,unit):'';
  const time=sky?new Date(sky.time*1000).toLocaleTimeString([],{hour:'numeric',minute:'2-digit'}):'';
  const description=sky?temp+' · '+sky.label+' · '+(stale?'Last known ':'')+time:
   failed?'Weather unavailable. Try Refresh.':'Updating weather…';
  status.textContent=enabled?description:'Weather is off.';
  const label=enabled?place.name+' · '+description:'';
  widget.title=label;
  widget.setAttribute('aria-label',label+' Open weather settings');
  $('#weather-temp').textContent=sky?temp+(stale?'*':''):failed?'Offline':'Weather…';
  $('#weather-short').textContent=sky?(stale?'Last known':sky.label):'';
  for(const host of [$('#sky-symbol'),$('#weather-icon')]){
   if(sky)symbol(host,sky);
   else host.replaceChildren();
  }
  syncEffects();
  const next=enabled&&!stale?sky:null;
  store.observation=next;
  if(next!==visual){visual=next;syncPond.weather?.(next);}
 }

 // Cache only the active place's latest response. Share it between tabs,
 // outside of settings and exports. One visible tab refreshes per interval.
 function cached(){
  try{
   const item=JSON.parse(localStorage.getItem(cacheKey));
   if(item?.key!==key||!Number.isFinite(item.at)||item.at>Date.now())return;
   sky=reading(item.data);
   lastUpdate=item.at;
   failed=false;
  }catch{/* A missing, stale or invalid entry simply needs a new reading. */}
 }
 function schedule(){
  clearTimeout(timer);
  if(!key||document.hidden)return;
  timer=setTimeout(()=>update(),failed?5*60*1000:Math.max(1000,lastUpdate+refreshMs-Date.now()));
 }
 async function update(force=false){
  if(!key||forecast||(!force&&document.hidden))return;
  const controller=new AbortController();
  const {signal}=controller;
  forecast=controller;
  clearTimeout(timer);
  const get=async()=>{
   if(signal.aborted)return;
   if(!force){
    cached();
    if(sky&&Date.now()-lastUpdate<refreshMs&&Date.now()-sky.time*1000<2*refreshMs)return;
   }
   display();
   const data=await request(currentURL(prefs().place),signal);
   if(signal.aborted)return;
   sky=reading(data);
   lastUpdate=Date.now();
   failed=false;
   try{localStorage.setItem(cacheKey,JSON.stringify({key,at:lastUpdate,data:{current:data.current,daily:data.daily}}));}catch{/* caching optional */}
  };
  try{
   if(navigator.locks)await navigator.locks.request(cacheKey,{signal},get);
   else await get();
  }catch{
   if(signal.aborted)return;
   failed=true;
   if(sky&&Date.now()-sky.time*1000>2*60*60*1000)sky=null;
  }finally{
   if(!signal.aborted){forecast=null;display();schedule();}
  }
 }
 on(document,'visibilitychange',()=>document.hidden?clearTimeout(timer):update());
 on(window,'online',()=>update());
 on(window,'storage',e=>{
  if(key&&e.key===cacheKey&&e.newValue){cached();display();schedule();}
 });
 return ()=>{
  const {enabled,place}=prefs();
  const next=enabled?place.lat+','+place.lon:'';
  if(next!==key){
   if(key||!enabled)try{localStorage.removeItem(cacheKey);}catch{/* caching optional */}
   forecast?.abort();
   clearTimeout(timer);
   key=next;
   forecast=sky=null;
   failed=false;
   lastUpdate=0;
   if(key){cached();update();}
  }
  display();
 };
}
