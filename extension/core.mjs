import {habitatDefaults,habitat,validRule,qualifies,phases,motifs} from './habitat.mjs';
import {weatherDefaults,validateWeather,defaultEffects,validateEffects} from './weather-data.mjs';
export const providers = [
 ['default','Browser default','', 'web',''],
 ['ddg','DuckDuckGo','https://duckduckgo.com/?q={query}','web','d'],
 ['google','Google','https://www.google.com/search?q={query}','web','g'],
 ['bing','Bing','https://www.bing.com/search?q={query}','web','b'],
 ['startpage','Startpage','https://www.startpage.com/sp/search?query={query}','web','sp'],
 ['brave','Brave','https://search.brave.com/search?q={query}','web','br'],
 ['yahoo','Yahoo Japan','https://search.yahoo.co.jp/search?p={query}','web','yj'],
 ['wiki','Wikipedia','https://en.wikipedia.org/w/index.php?search={query}','web','w'],
 ['youtube','YouTube','https://www.youtube.com/results?search_query={query}','web','yt'],
 ['mal','MyAnimeList','https://myanimelist.net/anime.php?q={query}','anime','mal'],
 ['anilist','AniList','https://anilist.co/search/anime?search={query}','anime','al'],
 ['anidb','AniDB','https://anidb.net/search/anime/?adb.search={query}&do.search=1','anime','adb'],
 ['kitsu','Kitsu','https://kitsu.app/anime?text={query}','anime','ki'],
 ['jisho','Jisho','https://jisho.org/search/{query}','anime','j'],
 ['weblio','Weblio','https://www.weblio.jp/content/{query}','anime','we']
].map(([id,name,template,group,bang])=>({id,name,template,group,bang}));
// The pond palette is independent of the page accent and light/dark theme.
export const pondPalettes = {
 crimson: {name:'Crimson', primary:'#dc143c', pearl:'#ffffff', ink:'#050507', gleam:'#ff5269', shade:'#81828c', leaf:'#85888c'},
 classic:{name:'Classic',primary:'#f05a39', pearl:'#e2ddd1', ink:'#eaae43', gleam:'#eabe75', shade:'#9bb17e', leaf:'#709265'},
 glacier:{name:'Glacier',primary:'#47c4fa', pearl:'#e6f9ff', ink:'#153d84', gleam:'#91f5ff', shade:'#779fc8', leaf:'#508999'},
 sakura: {name:'Sakura', primary:'#ff81aa', pearl:'#fff2ef', ink:'#60224e', gleam:'#ffccdc', shade:'#b58ca9', leaf:'#938897'},
 jade:   {name:'Jade',   primary:'#34c89d', pearl:'#f5ffeb', ink:'#0b463e', gleam:'#95fcd4', shade:'#80afa1', leaf:'#62a67c'},
 moon:   {name:'Moonlight',primary:'#a4acbd',pearl:'#ffffff',ink:'#13151b',gleam:'#e6eafa',shade:'#73798a',leaf:'#797e8b'},
 ember:  {name:'Ember',primary:'#fa633b',pearl:'#fff1ae',ink:'#842136',gleam:'#ffb336',shade:'#bf4537',leaf:'#b98945'},
 violet: {name:'Violet',primary:'#a57bff',pearl:'#fff0fc',ink:'#431e72',gleam:'#ff92cd',shade:'#9576b9',leaf:'#796590'},
 aurora: {name:'Aurora',primary:'#836aff',pearl:'#80ffbc',ink:'#193465',gleam:'#4fd9ff',shade:'#4487aa',leaf:'#4aad92'}
};

export const pondLife = {
 showKoi:'Koi', showTurtle:'Turtle', showDragonfly:'Dragonfly',
 showJellyfish:'Jellyfish', showLilies:'Water lilies',
 showManta:'Manta ray', showOctopus:'Octopus', showAxolotl:'Axolotl',
 showButterfly:'Butterfly', showDragon:'Water dragon'
};
// Store one style per species so changing a turtle in another tab does not
// overwrite an in-progress koi edit. Visibility retains its original key.
export const lifeTypes = {
 koi:       {toggle:'showKoi',       count:3, slots:['primary','pearl','ink'],   labels:['Scales','Light','Dark']},
 turtle:    {toggle:'showTurtle',    count:1, slots:['primary','pearl','shade'], labels:['Shell','Rim','Skin']},
 dragonfly: {toggle:'showDragonfly', count:1, slots:['primary','pearl','gleam'], labels:['Body','Wings','Veins']},
 jellyfish: {toggle:'showJellyfish', count:1, slots:['primary','pearl','gleam'], labels:['Bell','Rim','Tentacles']},
 lilies:    {toggle:'showLilies',    count:3, slots:['primary','pearl','leaf'],  labels:['Petals','Center','Leaves']},
 manta:     {toggle:'showManta',     count:1, slots:['primary','pearl','shade'], labels:['Wings','Spots','Back']},
 octopus:   {toggle:'showOctopus',   count:1, slots:['primary','pearl','gleam'], labels:['Mantle','Suckers','Arms']},
 axolotl:   {toggle:'showAxolotl',   count:1, slots:['primary','pearl','gleam'], labels:['Gills','Skin','Tail fin']},
 butterfly: {toggle:'showButterfly', count:1, slots:['primary','pearl','gleam'], labels:['Wings','Spots','Veins']},
 dragon:    {toggle:'showDragon',    count:1, slots:['primary','pearl','gleam'], labels:['Scales','Whiskers','Mane']}
};
export const lifeRanges = {
 count: {min:1,max:10,step:1}, size: {min:50,max:200,step:5}, speed: {min:0,max:300,step:5}
};
export const pondDefaults = {
 pondPalette:'crimson',
 ...Object.fromEntries(Object.entries(lifeTypes).flatMap(([type,{toggle,count}])=>[
  [toggle,['koi','turtle','dragonfly','lilies'].includes(type)],
  [type+'Style',{count,size:100,speed:100,palette:'pond',colors:null}]
 ]))
};

export const asciiPalettes={
 ascii:'Crimson','ascii-pond':'Follow pond','ascii-accent':'Page accent',
 ...Object.fromEntries(Object.entries(pondPalettes).filter(([id])=>id!=='crimson').map(([id,p])=>['ascii-'+id,p.name])),
 'ascii-custom':'Custom'
};
export const logoFills={shaded:'Shaded',solid:'Solid',horizontal:'Left to right',vertical:'Top to bottom',mirror:'Center out'};
export function logoColors(state,pondId=state.pondPalette){
 const {logoStyle,theme,accent}=state;
 const paper=theme==='paper';
 if(logoStyle==='ascii-custom'&&state.logoColors)return [...state.logoColors];
 if(logoStyle==='ascii-accent'){
  const end=paper?'#171719':'#ffffff';
  return [accent,blend(accent,end,.42),end];
 }
 const id=logoStyle==='ascii-pond'?pondId:logoStyle.slice(6);
 const p=pondPalettes[id]??pondPalettes.crimson;
 return [p.primary,p.gleam,paper?p.ink:p.pearl];
}
export const defaults={version:2,...habitatDefaults,smartShuffle:false,shuffleRules:[],weather:weatherDefaults,pondWeather:defaultEffects(),...pondDefaults,pondPresets:[],pondShuffle:{enabled:false,names:null},pond:true,pondMotion:'auto',showGreeting:true,greetingName:'',accent:'#dc143c',theme:'charcoal',logoMark:'pondstart',logoStyle:'ascii',logoColors:null,logoFill:'shaded',logo:'',focus:false,clock:true,hour12:false,newTab:false,provider:'ddg',animeProvider:'mal',reverseProvider:'sauce',notes:'',links:[{name:'YouTube',url:'https://www.youtube.com/'},{name:'GitHub',url:'https://github.com/'},{name:'Reddit',url:'https://www.reddit.com/'},{name:'MyAnimeList',url:'https://myanimelist.net/'}],customProviders:[]};
function parseStyle(value){
 if(!value||typeof value!=='object'||Array.isArray(value))throw Error('Invalid wildlife style.');
 for(const [field,{min,max,step}] of Object.entries(lifeRanges)){
  const n=value[field];
  if(!Number.isInteger(n)||n<min||n>max||(n-min)%step!==0)throw Error('Invalid wildlife '+field+'.');
 }
 const {count,size,speed,palette,colors}=value;
 if(typeof palette!=='string'||(!['pond','custom'].includes(palette)&&!Object.hasOwn(pondPalettes,palette)))throw Error('Invalid wildlife palette.');
 if(colors!==null||palette==='custom'){
  if(!Array.isArray(colors)||colors.length!==3||![...colors].every(c=>typeof c==='string'&&/^#[0-9a-f]{6}$/i.test(c)))throw Error('Invalid wildlife colors.');
 }
 return {count,size,speed,palette,colors:colors&&[...colors]};
}

// The pond is a strict subset of the settings. A preset cannot include
// personal data, the library itself, or device-wide playback preferences.
export function capturePond(source,inheritWeather){
 if(!source||typeof source!=='object'||Array.isArray(source))throw Error('Invalid pond preset.');
 const pondPalette=source.pondPalette;
 if(typeof pondPalette!=='string'||!Object.hasOwn(pondPalettes,pondPalette))throw Error('Invalid pond palette.');
 const snapshot={pondPalette,...habitat(source)};
 for(const [type,{toggle}] of Object.entries(lifeTypes)){
  if(typeof source[toggle]!=='boolean')throw Error('Invalid wildlife preference.');
  snapshot[toggle]=source[toggle];
  snapshot[type+'Style']=parseStyle(source[type+'Style']);
 }
 // Classics and pre-1.8 presets have no weather. Materialize the
 // current mix only when drawing or applying one of those scenes.
 const effects=Object.hasOwn(source,'pondWeather')?source.pondWeather:inheritWeather;
 if(effects!==undefined)snapshot.pondWeather=validateEffects(effects);
 return snapshot;
}

// Keep animal, environment and shuffle recipes together. A classic pond
// supplies its own lighting and season but inherits the current weather.
function scene(name,palette,animals,{light,strength,season,amounts,speed,rule,weather}){
 const settings=structuredClone(pondDefaults);
 settings.pondPalette=palette;
 for(const [type,{toggle}] of Object.entries(lifeTypes)){
  settings[toggle]=Object.hasOwn(animals,type);
  if(settings[toggle])Object.assign(settings[type+'Style'],animals[type]);
 }
 const {pondCycle,pondSeason,pondRule}=structuredClone(habitatDefaults);
 const fixed=phases.includes(light);
 Object.assign(pondCycle,{enabled:true,source:fixed?'fixed':light,strength});
 if(fixed)pondCycle.phase=light;
 Object.assign(pondSeason,{enabled:true,mode:season,speed});
 for(const id of motifs){
  if(season==='mix')pondSeason[id].enabled=Object.hasOwn(amounts,id);
  if(Object.hasOwn(amounts,id))pondSeason[id].amount=amounts[id];
 }
 Object.assign(pondRule,{enabled:true,timed:!!rule.from,...rule});
 Object.assign(settings,{pondCycle,pondSeason,pondRule});
 if(weather){
  const mix=defaultEffects();
  mix.mode='manual';
  for(const [id,layer] of Object.entries(mix.layers)){
   layer.enabled=Object.hasOwn(weather,id);
   if(layer.enabled)layer.amount=weather[id];
  }
  if(weather.rainType)mix.rainType=weather.rainType;
  if(weather.lightType)mix.lightType=weather.lightType;
  settings.pondWeather=mix;
 }
 return {name,settings:capturePond(settings)};
}

export const classicPonds=[
 scene('Dragon & Koi','crimson',{
  dragon:{speed:65},koi:{count:3},dragonfly:{count:2,size:80},lilies:{count:3}
 },{
  light:'solar',strength:65,season:'auto',speed:70,
  amounts:{petals:44,fireflies:48,leaves:42,snow:35},rule:{weight:1}
 }),
 scene('Moonlit Reef','glacier',{
  manta:{count:2,speed:65},jellyfish:{count:3,size:85,speed:60,palette:'moon'},octopus:{size:85,speed:75}
 },{
  light:'night',strength:88,season:'summer',speed:38,
  amounts:{fireflies:60},rule:{weight:3,from:'19:00',to:'06:00'}
 }),
 scene('Sakura Garden','sakura',{
  axolotl:{speed:80},butterfly:{count:2,size:90},koi:{count:2,size:85,speed:65},lilies:{count:4}
 },{
  light:'day',strength:65,season:'spring',speed:46,
  amounts:{petals:74},rule:{weight:3,from:'07:00',to:'17:00',season:'spring'}
 }),
 scene('Jade Lagoon','jade',{
  turtle:{count:2,size:115,speed:65},dragonfly:{count:2,size:80,speed:75},lilies:{count:4,size:95}
 },{
  light:'solar',strength:74,season:'summer',speed:55,
  amounts:{fireflies:52},rule:{weight:2,from:'06:00',to:'18:00'}
 }),
 scene('Golden Hour','classic',{
  koi:{count:6,size:80,speed:80},lilies:{count:2,size:105},butterfly:{count:1,size:90}
 },{
  light:'dusk',strength:93,season:'autumn',speed:74,
  amounts:{leaves:85},rule:{weight:4,from:'16:00',to:'20:00'}
 }),
 scene('After Dark','crimson',{
  manta:{palette:'glacier'},octopus:{palette:'sakura'},axolotl:{},butterfly:{palette:'classic'},dragon:{palette:'jade'}
 },{
  light:'night',strength:78,season:'mix',speed:80,
  amounts:{fireflies:105,petals:24},rule:{weight:3,from:'20:00',to:'05:00'}
 })
];

export const weatherPonds=[
 scene('Lantern Garden','crimson',{
  dragon:{speed:65},koi:{count:3},dragonfly:{count:2,size:80},lilies:{count:3}
 },{
  light:'dusk',strength:96,season:'mix',speed:60,
  amounts:{petals:86,fireflies:118},rule:{weight:4,from:'17:00',to:'23:00'},
  weather:{fog:17}
 }),
 scene('Midnight Rain','crimson',{
  dragon:{speed:65},koi:{count:3,speed:75},lilies:{count:4}
 },{
  light:'night',strength:70,season:'summer',speed:42,
  amounts:{fireflies:30},rule:{weight:5,from:'20:00',to:'05:00',weather:'rain'},
  weather:{rain:130,fog:45,wind:72,light:100,lightType:'moon'}
 }),
 scene('Frozen Sanctuary','glacier',{
  koi:{count:3,speed:60,size:90},manta:{count:2,speed:55,size:95}
 },{
  light:'night',strength:80,season:'winter',speed:40,
  amounts:{snow:38},rule:{weight:8,weather:'snow',season:'winter'},
  weather:{snow:155,wind:40,light:120,lightType:'moon'}
 }),
 scene('Sakura Spring','sakura',{
  koi:{count:3,size:90,speed:80},butterfly:{count:3,size:90},dragonfly:{count:2,size:80}
 },{
  light:'day',strength:76,season:'spring',speed:82,
  amounts:{petals:125},rule:{weight:4,from:'06:00',to:'18:00',season:'spring'},
  weather:{rain:35,rainType:'drizzle',light:115,wind:20}
 }),
 scene('Silent Marsh','jade',{
  turtle:{count:2,size:110,speed:55},lilies:{count:6,size:90},dragonfly:{count:2,speed:65}
 },{
  light:'dawn',strength:70,season:'autumn',speed:32,
  amounts:{leaves:38},rule:{weight:6,from:'05:00',to:'09:00',weather:'fog'},
  weather:{fog:135,cloud:65,wind:15}
 }),
 scene('Crimson Tempest','crimson',{
  dragon:{count:2,size:110,speed:105}
 },{
  light:'night',strength:63,season:'autumn',speed:175,
  amounts:{leaves:65},rule:{weight:10,weather:'storm'},
  weather:{rain:175,rainType:'storm',wind:135,cloud:90}
 }),
 scene('Celestial Reef','aurora',{
  jellyfish:{count:4,speed:65},manta:{count:2,size:95,speed:65},octopus:{count:2,size:80,speed:70}
 },{
  light:'night',strength:90,season:'summer',speed:35,
  amounts:{fireflies:84},rule:{weight:5,from:'22:00',to:'06:00',weather:'clear'},
  weather:{light:180,lightType:'moon',fog:25,snow:20}
 })
];
export const builtInPonds=[...classicPonds,...weatherPonds];

export const presetLimit=48;
export function validatePresets(entries){
 if(!Array.isArray(entries)||entries.length>presetLimit)throw Error('Save up to '+presetLimit+' pond presets.');
 const names=new Set(builtInPonds.map(p=>p.name.toLowerCase()));
 return Array.from(entries,entry=>{
  const name=typeof entry?.name==='string'?entry.name.trim().normalize('NFC'):'';
  if(!name||name.length>40||/[\u0000-\u001f\u007f]/.test(name))throw Error('Use a preset name of 1 to 40 characters.');
  if(names.has(name.toLowerCase()))throw Error('That preset name is already in use.');
  names.add(name.toLowerCase());
  return {name,settings:capturePond(entry.settings)};
 });
}

// A null selection follows the entire library, including future presets.
// An explicit list stays limited to the names the user selected.
export function shufflePool(state){
 const all=[...state.pondPresets,...builtInPonds];
 const {names}=state.pondShuffle;
 return names===null?all:all.filter(item=>names.includes(item.name));
}

export function validateShuffle(value,presets){
 if(!value||typeof value.enabled!=='boolean')throw Error('Invalid pond shuffle preference.');
 if(value.names===null)return {enabled:value.enabled,names:null};
 if(!Array.isArray(value.names)||value.names.length>presetLimit+builtInPonds.length||
  !Array.from(value.names).every(name=>typeof name==='string'&&name.trim()&&name.length<=40)){
  throw Error('Invalid pond shuffle selection.');
 }
 const names=shufflePool({pondPresets:presets,pondShuffle:value}).map(p=>p.name);
 return {enabled:value.enabled&&names.length>0,names};
}

export function ruleFor(state,item){
 return state.shuffleRules?.find(r=>r.name===item.name)?.rule??item.settings.pondRule??habitatDefaults.pondRule;
}
// A built-in follows the viewer's hemisphere. A saved pond can deliberately
// use the opposite calendar and keeps that choice when shared.
function hemisphereFor(state,item){
 if(builtInPonds.some(p=>p.name===item.name))return state.pondSeason.hemisphere;
 return (item.settings.pondSeason??state.pondSeason).hemisphere;
}
export function sceneSettings(state,item){
 const snapshot=capturePond(item.settings,state.pondWeather);
 if(snapshot.pondSeason)snapshot.pondSeason.hemisphere=hemisphereFor(state,item);
 return {...habitat(state),pondShare:structuredClone(habitatDefaults.pondShare),...snapshot,pondRule:validRule(ruleFor(state,item))};
}
export function choosePond(state,lastName,random=Math.random,date=new Date(),live=null){
 if(!state.pondShuffle.enabled||!state.pond)return null;
 const candidates=[];
 let total=0;
 for(const item of shufflePool(state)){
  const rule=ruleFor(state,item);
  const side=hemisphereFor(state,item);
  if(state.smartShuffle&&!qualifies(rule,date,live,side))continue;
  const weight=state.smartShuffle&&rule.enabled?rule.weight:1;
  total+=weight;
  candidates.push({item,weight});
 }
 if(!candidates.length)return null;
 // A weighted draw may repeat. Excluding the previous winner would erase
 // the difference between two weights in a two-pond pool.
 const weighted=candidates.some(c=>c.weight!==candidates[0].weight);
 const choices=weighted||candidates.length===1?candidates:candidates.filter(c=>c.item.name!==lastName);
 if(choices.length!==candidates.length)total=choices.length*choices[0].weight;
 let roll=random()*total;
 const {item}=choices.find(c=>(roll-=c.weight)<0)??choices.at(-1);
 return {name:item.name,settings:sceneSettings(state,item)};
}

function blend(a,b,t){
 const hex=[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t));
 return '#'+hex.map(n=>n.toString(16).padStart(2,'0')).join('');
}

export function lifePalette(state,type){
 const style=state[type+'Style'];
 const id=style.palette==='pond'?state.pondPalette:style.palette;
 if(id!=='custom')return pondPalettes[id];
 const [primary,pearl,detail]=style.colors;
 const palette={primary,pearl,ink:'#08080a',gleam:blend(primary,pearl,.35),shade:blend(detail,pearl,.45),leaf:detail};
 palette[lifeTypes[type].slots[2]]=detail;
 return palette;
}

export function lifeColors(state,type){
 const palette=lifePalette(state,type);
 if(type==='lilies'&&palette===pondPalettes.classic)return ['#c094eb','#f8d97e',palette.leaf];
 return lifeTypes[type].slots.map(slot=>palette[slot]);
}

export function greeting(hour, name) {
 const period = hour < 5 ? 'night' : hour < 12 ? 'morning' : hour < 18 ? 'afternoon' : 'evening';
 return 'Good ' + period + (name.trim() ? ', ' + name.trim() : '') + '.';
}
export function safeUrl(input){
 if(typeof input!=='string'||!input.trim()||input.length>4096)throw Error('Enter a valid website address.');
 let s=input.trim();
 if(/^localhost(?::\d+)?(?:\/|$)/i.test(s)||/^127\.0\.0\.1(?::\d+)?(?:\/|$)/.test(s))s='http://'+s;
 else if(/^(?:[a-z\d-]+\.)+[a-z]{2,}:\d+(?:\/|$)/i.test(s)||!(/^[a-z][a-z\d+.-]*:/i.test(s)))s='https://'+s;
 const u=new URL(s);if(!['http:','https:'].includes(u.protocol)||!u.hostname||u.username||u.password)throw Error('Only HTTP and HTTPS website addresses are supported.');return u.href;
}

// A provider gets one fixed origin. Search text belongs in the path, query or fragment.
export function providerTemplate(template,{upgrade=false}={}){
 if(typeof template!=='string'||!template.includes('{query}')||template.length>4096)
  throw Error('Use a search URL containing {query}.');
 const authority=template.match(/^https?:\/\/([^/?#]+)/i)?.[1];
 if(!authority||/[{}@\\]/.test(authority)||/[\u0000-\u001f\u007f]/.test(template))
  throw Error('Use a fixed website address and put {query} after the host.');
 const url=new URL(template.replaceAll('{query}','sample'));
 if(url.protocol==='https:'||['localhost','127.0.0.1','[::1]'].includes(url.hostname))return template;
 if(upgrade)return template.replace(/^http:/i,'https:');
 throw Error('Use HTTPS for search providers. HTTP is only available on localhost or loopback.');
}

export function backupNotice(settings){
 const choices=[...providers,...settings.customProviders];
 const destination=id=>{
  if(id==='default')return 'Browser default';
  const provider=choices.find(p=>p.id===id);
  return new URL(providerTemplate(provider.template)).origin;
 };
 const image={sauce:'saucenao.com',iqdb:'iqdb.org',ascii:'ascii2d.net',lens:'lens.google.com'};
 const lines=[
  'Replace your notes, links, presets and settings? Only restore backups you trust.',
  '',
  'Web searches go to '+destination(settings.provider),
  'Anime and language searches go to '+destination(settings.animeProvider),
  'Image searches use '+image[settings.reverseProvider]
 ];
 if(settings.customProviders.length)lines.push('Custom shortcuts can also send searches to '+[...new Set(settings.customProviders.map(p=>destination(p.id)))].join(', '));
 if(settings.weather.enabled)lines.push('Weather updates send the saved location’s coordinates to Open-Meteo.');
 return lines.join('\n');
}

export function searchTarget(text,id,custom=[]){
 let q=text.trim();if(!q)throw Error('Type something to search.');
 const list=[...providers,...custom];const bang=q.match(/^!(\S+)\s+([\s\S]+)$/);
 if(bang){const p=list.find(p=>p.bang===bang[1]||p.id===bang[1]);if(p){id=p.id;q=bang[2];}}
 if(/^[a-z][a-z\d+.-]*:\/\//i.test(q)||/^(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/.test(q)||/^(?:[a-z\d-]+\.)+[a-z]{2,}(?::\d+)?(?:\/\S*)?$/i.test(q))return safeUrl(q);
 const p=list.find(p=>p.id===id);if(!p)throw Error('Select a search provider.');if(p.id==='default')return {query:q};return providerTemplate(p.template).replaceAll('{query}',encodeURIComponent(q));
}
// Before the weather collection shipped, its titles were valid personal
// preset names. Keep those settings and rename their shuffle references too.
function migrateWeatherNames(entries,shuffle){
 const newTitles=new Set(weatherPonds.map(p=>p.name.toLowerCase()));
 const occupied=new Set(entries.map(p=>typeof p?.name==='string'?p.name.trim().toLowerCase():''));
 const renamed=new Map();
 const presets=entries.map(p=>{
  const name=typeof p?.name==='string'?p.name.trim():'';
  if(!newTitles.has(name.toLowerCase()))return p;
  if(renamed.has(name.toLowerCase()))throw Error('That preset name is already in use.');
  let copy=name+' (custom)',i=2;
  while(occupied.has(copy.toLowerCase()))copy=name+' (custom '+(i++)+')';
  occupied.add(copy.toLowerCase());
  renamed.set(name.toLowerCase(),copy);
  return {...p,name:copy};
 });
 const names=shuffle?.names;
 if(renamed.size&&Array.isArray(names)){
  shuffle={...shuffle,names:names.map(n=>typeof n==='string'?renamed.get(n.toLowerCase())??n:n)};
 }
 return {presets,shuffle};
}

// Older profiles used a retired built-in palette, logo and optional greeting.
// Keep the profile and custom uploads while migrating retired artwork to PondStart.
function upgradeBackup(input){
 const raw=structuredClone(input);
 const previousBrand=raw.logoMark??(!Object.hasOwn(pondPalettes,raw.pondPalette)?raw.pondPalette:null);
 const palette=id=>typeof id==='string'&&/^[a-z]+$/.test(id)&&!['pond','custom'].includes(id)&&!Object.hasOwn(pondPalettes,id)?'crimson':id;
 function upgrade(s){
  if(!s||typeof s!=='object')return;
  if(Object.hasOwn(s,'pondPalette'))s.pondPalette=palette(s.pondPalette);
  for(const type of Object.keys(lifeTypes)){
   const style=s[type+'Style'];
   if(style&&typeof style==='object')style.palette=palette(style.palette);
  }
 }
 upgrade(raw);
 if(Array.isArray(raw.pondPresets))for(const p of raw.pondPresets)upgrade(p?.settings);
 if(raw.logoMark!=='pondstart'&&!raw.logo){
  if(raw.logoStyle==='crimson')raw.logoStyle='ascii';
  if(typeof raw.greetingName==='string'&&raw.greetingName.toLowerCase()===previousBrand)raw.greetingName='';
 }
 raw.logoMark='pondstart';
 return raw;
}

export function validateBackup(raw){
 if(!raw||typeof raw!=='object'||Array.isArray(raw)||![1,2].includes(raw.version))throw Error('Choose a PondStart settings backup.');
 if(raw.version===1)raw=upgradeBackup(raw);
 const s=structuredClone(defaults);
 if(Object.hasOwn(raw,'logoMark')&&raw.logoMark!=='pondstart')throw Error('Invalid logo artwork.');
 Object.assign(s,habitat(raw));
 if(Object.hasOwn(raw,'smartShuffle')){
  if(typeof raw.smartShuffle!=='boolean')throw Error('Invalid smart shuffle.');
  s.smartShuffle=raw.smartShuffle;
 }
 if(Object.hasOwn(raw,'shuffleRules')){
  const names=new Set(builtInPonds.map(p=>p.name));
  if(!Array.isArray(raw.shuffleRules)||raw.shuffleRules.length>names.size)throw Error('Invalid shuffle rules.');
  s.shuffleRules=Array.from(raw.shuffleRules,x=>{
   if(!names.delete(x?.name))throw Error('Invalid preset rule.');
   return {name:x.name,rule:validRule(x.rule)};
  });
 }
 // Earlier version 1 backups have no pond or greeting preferences.
 for(const key of ['pond','showGreeting','pondMotion','greetingName',...Object.keys(pondDefaults)]){
  if(Object.hasOwn(raw,key))s[key]=raw[key];
 }
 Object.assign(s,capturePond(s));
 if(Object.hasOwn(raw,'weather'))s.weather=validateWeather(raw.weather);
 s.pondWeather=raw.pondWeather===undefined?defaultEffects(s.weather.effects):validateEffects(raw.pondWeather);
 const {presets,shuffle}=Array.isArray(raw.pondPresets)&&raw.pondPresets.length<=presetLimit
  ?migrateWeatherNames(raw.pondPresets,raw.pondShuffle)
  :{presets:raw.pondPresets,shuffle:raw.pondShuffle};
 if(Object.hasOwn(raw,'pondPresets'))s.pondPresets=validatePresets(presets);
 if(Object.hasOwn(raw,'pondShuffle'))s.pondShuffle=validateShuffle(shuffle,s.pondPresets);
 if(typeof s.pond!=='boolean'||typeof s.showGreeting!=='boolean'||!['auto','playing','paused'].includes(s.pondMotion))throw Error('Invalid pond preferences.');
 if(typeof s.greetingName!=='string'||s.greetingName.length>32)throw Error('Use a greeting name of up to 32 characters.');
 for(const k of ['focus','clock','hour12','newTab']){if(typeof raw[k]!=='boolean')throw Error('Invalid setting: '+k);s[k]=raw[k];}
 if(!/^#[0-9a-f]{6}$/i.test(raw.accent))throw Error('Invalid accent color.');s.accent=raw.accent;
 if(!['charcoal','midnight','paper'].includes(raw.theme)||typeof raw.logoStyle!=='string'||(!['crimson','original'].includes(raw.logoStyle)&&!Object.hasOwn(asciiPalettes,raw.logoStyle)))throw Error('Invalid appearance.');s.theme=raw.theme;s.logoStyle=raw.logoStyle;
 if(Object.hasOwn(raw,'logoFill')){
  if(typeof raw.logoFill!=='string'||!Object.hasOwn(logoFills,raw.logoFill))throw Error('Invalid logo fill.');
  s.logoFill=raw.logoFill;
 }
 if((Object.hasOwn(raw,'logoColors')&&raw.logoColors!==null)||raw.logoStyle==='ascii-custom'){
  if(!Array.isArray(raw.logoColors)||raw.logoColors.length!==3||![...raw.logoColors].every(c=>typeof c==='string'&&/^#[0-9a-f]{6}$/i.test(c)))throw Error('Invalid logo colors.');
  s.logoColors=[...raw.logoColors];
 }
 if(typeof raw.notes!=='string'||raw.notes.length>100000)throw Error('Notes must be text under 100,000 characters.');s.notes=raw.notes;
 if(typeof raw.logo!=='string'||raw.logo.length>2800000||raw.logo&&!/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(raw.logo))throw Error('Invalid logo image.');s.logo=raw.logo;
 if(!Array.isArray(raw.links)||raw.links.length>48)throw Error('Use up to 48 quick links.');s.links=raw.links.map(x=>{if(!x||typeof x.name!=='string'||!x.name.trim()||x.name.length>48)throw Error('Invalid link name.');return {name:x.name.trim(),url:safeUrl(x.url)};});
 if(!Array.isArray(raw.customProviders)||raw.customProviders.length>20)throw Error('Use up to 20 custom providers.');
 const ids=new Set(providers.map(p=>p.id));
 s.customProviders=raw.customProviders.map(p=>{
  if(!p||typeof p.id!=='string'||!/^[a-z0-9_-]{1,40}$/.test(p.id)||ids.has(p.id)||
     typeof p.name!=='string'||!p.name.trim()||p.name.length>40)throw Error('Use a unique provider ID and a name of up to 40 characters.');
  ids.add(p.id);
  const template=providerTemplate(p.template,{upgrade:true});
  return {id:p.id,name:p.name.trim(),template,group:'web',bang:p.id};
 });
 for(const k of ['provider','animeProvider']){if(![...providers,...s.customProviders].some(p=>p.id===raw[k]))throw Error('Invalid search provider.');s[k]=raw[k];}
 if(!['sauce','iqdb','ascii','lens'].includes(raw.reverseProvider))throw Error('Invalid reverse image provider.');s.reverseProvider=raw.reverseProvider;return s;
}
