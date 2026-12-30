// Presets contain only portable appearance preferences and their own draw rule.
export const seasons=['spring','summer','autumn','winter'];
export const conditions=['any','clear','cloud','fog','rain','drizzle','storm','snow','wind'];
export const phases=['dawn','day','dusk','night'];
export const habitatDefaults={
 pondCycle:{enabled:false,source:'clock',phase:'dusk',strength:70,reflections:true,activity:true},
 pondSeason:{enabled:false,mode:'auto',hemisphere:'north',speed:100,
  petals:{enabled:true,amount:85},fireflies:{enabled:true,amount:80},
  leaves:{enabled:true,amount:75},snow:{enabled:true,amount:65}},
 pondRule:{enabled:false,weight:1,timed:false,from:'18:00',to:'06:00',weather:'any',season:'any'},
 pondShare:{enabled:false,weather:true,cycle:true,season:true,rule:false}
};
export const habitatKeys=Object.keys(habitatDefaults);
export const motifs=['petals','fireflies','leaves','snow'];
const ranges={amount:[1,200],speed:[0,200],strength:[1,100],weight:[1,10]};
const choices={source:['clock','solar','fixed'],phase:phases,mode:['auto','mix',...seasons],
 hemisphere:['north','south'],season:['any',...seasons],weather:conditions};
function checked(value,shape){
 if(!value||typeof value!=='object'||Array.isArray(value))throw Error('Invalid environment.');
 const clean={};
 for(const [key,example] of Object.entries(shape)){
  const v=value[key];
  if(typeof example==='object'){clean[key]=checked(v,example);continue;}
  if(typeof v!==typeof example||
    (typeof v==='number'&&(!Number.isInteger(v)||v<ranges[key][0]||v>ranges[key][1]))||
    (typeof v==='string'&&!(choices[key]?choices[key].includes(v):/^([01]\d|2[0-3]):[0-5]\d$/.test(v))))
   throw Error('Invalid environment setting ('+key+').');
  clean[key]=v;
 }
 return clean;
}
export function habitat(source){
 const out={};
 for(const key of habitatKeys)if(Object.hasOwn(source,key))out[key]=checked(source[key],habitatDefaults[key]);
 return out;
}
export const validRule=value=>checked(value,habitatDefaults.pondRule);
export function calendar(date,side){
 return seasons[(Math.floor(((date.getMonth()+10)%12)/3)+(side==='south'?2:0))%4];
}
export function activeMotifs(config,date){
 if(!config.enabled)return [];
 const selected=config.mode==='auto'?calendar(date,config.hemisphere):config.mode;
 return motifs.filter((id,i)=>config[id].enabled&&(selected==='mix'||selected===seasons[i]));
}
export function qualifies(rule,date,live,side){
 if(!rule.enabled)return true;
 const hhmm=date.toTimeString().slice(0,5);
 const {from,to,weather,season}=rule;
 if(rule.timed&&from!==to&&!(from<to?hhmm>=from&&hhmm<to:hhmm>=from||hhmm<to))return false;
 if(season!=='any'&&season!==calendar(date,side))return false;
 return weather==='any'||(weather==='wind'?live?.wind>=20:live?.kind===weather);
}

// Four smoothly blended lighting stops. Solar times are Unix seconds for
// the selected town. Without a fresh observation use the device clock.
export function sunlight(config,date,live){
 if(!config.enabled)return null;
 let hour=date.getHours()+date.getMinutes()/60;
 const solar=config.source==='solar'&&live?.sun;
 if(solar){
  const [up,down]=solar,now=date.getTime()/1000;
  const elapsed=((now-up)%86400+86400)%86400;
  hour=elapsed<=down-up?6+12*elapsed/(down-up):18+12*(elapsed-down+up)/(86400-down+up);
 }else if(config.source==='fixed')hour=6*(1+phases.indexOf(config.phase));
 const angle=(hour-6)*Math.PI/12;
 const daylight=Math.sin(angle);
 const gold=Math.pow(Math.abs(Math.cos(angle)),10);
 const night=(1-daylight)/2;
 const phase=gold>.45?(Math.cos(angle)>0?'dawn':'dusk'):(daylight>=0?'day':'night');
 return {phase,gold,night,strength:config.strength/100,reflections:config.reflections,
  solar:!!solar,activity:config.activity?1+(0.15-.47*night)*config.strength/100:1,
  x:.5-.32*Math.cos(angle)};
}
