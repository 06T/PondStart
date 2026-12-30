// Open-Meteo's current endpoint returns temperatures in °C, winds in km/h
// and WMO condition codes. Store one reading so changing units is instant.
export const weatherDefaults={enabled:false,place:null,unit:'F',effects:true};
export const refreshMs=15*60*1000;
const coordinate=(n,max)=>Number.isFinite(n)&&Math.abs(n)<=max;
function validPlace(p){
 return p&&typeof p.name==='string'&&!!p.name.trim()&&p.name.length<=160&&
  coordinate(p.lat,90)&&coordinate(p.lon,180);
}
export function validateWeather(value){
 if(typeof value?.enabled!=='boolean'||typeof value.effects!=='boolean'||!['C','F'].includes(value.unit)||
    (value.place===null?value.enabled:!validPlace(value.place)))throw Error('Invalid weather settings.');
 const {enabled,effects,unit,place}=value;
 return {enabled,place:place&&{name:place.name,lat:place.lat,lon:place.lon},unit,effects};
}
export function locationURL(input){
 const query=input.trim().replace(/^(\d{5})-\d{4}$/,'$1');
 const url=new URL('https://geocoding-api.open-meteo.com/v1/search');
 url.search=new URLSearchParams({name:query,count:6,language:'en',format:'json'});
 if(/^\d{5}$/.test(query))url.searchParams.set('countryCode','US');
 return url;
}
export function locations(data){
 if(!Array.isArray(data?.results))return [];
 const result=[];
 for(const {name,admin1,country_code,latitude:lat,longitude:lon} of data.results){
  if(!validPlace({name,lat,lon}))continue;
  const label=[...new Set([name,admin1,country_code].filter(x=>typeof x==='string'&&x))].join(', ');
  if(result.some(p=>p.name===label))continue;
  result.push({name:label.slice(0,160),lat:+lat.toFixed(3),lon:+lon.toFixed(3)});
 }
 return result.slice(0,6);
}
export function currentURL(place){
 const url=new URL('https://api.open-meteo.com/v1/forecast');
 url.search=new URLSearchParams({latitude:place.lat,longitude:place.lon,
  current:'temperature_2m,weather_code,is_day,wind_speed_10m,wind_direction_10m',timeformat:'unixtime',timezone:'auto',daily:'sunrise,sunset',forecast_days:1});
 return url;
}

// Only these visual preferences go into pond presets. A location, a cached
// temperature and permission to fetch weather always belong to the page.
export const weatherLayers={
 rain:'Rain',snow:'Snow',fog:'Fog',cloud:'Clouds',wind:'Wind',light:'Sunlight'
};
export const rainTypes={drizzle:'Drizzle',rain:'Rain',storm:'Storm'};
export const lightTypes={sun:'Sunlight',moon:'Moonlight'};

export function defaultEffects(live=true){
 return {
  mode:live?'live':'off',intensity:100,rainType:'rain',lightType:'sun',
  layers:Object.fromEntries(Object.keys(weatherLayers).map(id=>[id,{enabled:id==='rain',amount:100}]))
 };
}

export function validateEffects(value){
 const amount=n=>Number.isInteger(n)&&n>=1&&n<=200;
 if(!['live','manual','off'].includes(value?.mode)||!amount(value.intensity)||
    typeof value.rainType!=='string'||!Object.hasOwn(rainTypes,value.rainType)||
    typeof value.lightType!=='string'||!Object.hasOwn(lightTypes,value.lightType)){
  throw Error('Invalid pond weather.');
 }
 const {mode,intensity,rainType,lightType}=value;
 const layers={};
 for(const id of Object.keys(weatherLayers)){
  const layer=value.layers?.[id];
  if(typeof layer?.enabled!=='boolean'||!amount(layer.amount))throw Error('Invalid weather layer.');
  layers[id]={enabled:layer.enabled,amount:layer.amount};
 }
 return {mode,intensity,rainType,lightType,layers};
}

export function layerName(effects,id){
 if(id==='rain')return rainTypes[effects.rainType];
 if(id==='light')return lightTypes[effects.lightType];
 return weatherLayers[id];
}
export function effectsSummary(effects,compact=false){
 if(!effects)return 'Keep current weather';
 if(effects.mode==='off')return 'Weather off';
 if(effects.mode==='live')return 'Live weather · '+effects.intensity+'%';
 const enabled=Object.keys(weatherLayers).filter(id=>effects.layers[id].enabled);
 if(!enabled.length)return 'No active effects';
 if(compact&&enabled.length>1)return layerName(effects,enabled[0])+' + '+(enabled.length-1)+' more';
 return enabled.map(id=>layerName(effects,id)+' '+effects.layers[id].amount+'%').join(' · ');
}

// Resolve once per edit or observation, outside the animation loop.
export function pondSky(effects,live){
 if(effects.mode==='off')return null;
 if(effects.mode==='manual'){
  const power=id=>effects.layers[id].enabled?effects.layers[id].amount/100:0;
  const rain=power('rain'),snow=power('snow'),fog=power('fog'),cloud=power('cloud');
  const wind=power('wind'),light=power('light');
  if(!rain&&!snow&&!fog&&!cloud&&!wind&&!light)return null;
  const storm=rain&&effects.rainType==='storm';
  const day=light?effects.lightType==='sun':!storm;
  return {kind:effects.rainType,day,heavy:!!storm,wind:wind*34,angle:265,
   rain,snow,fog,cloud,windLines:wind,light,manual:true};
 }
 if(!live)return null;
 const strength=effects.intensity/100;
 const {kind,code,wind}=live;
 return {...live,
  rain:['drizzle','rain','storm'].includes(kind)?strength:0,
  snow:kind==='snow'?strength:0,
  fog:kind==='fog'?strength:0,cloud:kind==='cloud'?strength:0,
  windLines:wind>10||kind==='fog'||kind==='storm'?strength:0,
  light:kind==='clear'||code===2?strength:0
 };
}

const skyCodes=[
 [[0], 'Clear','clear'],
 [[1], 'Mainly clear','clear'],
 [[2], 'Partly cloudy','cloud'],
 [[3], 'Overcast','cloud'],
 [[45,48], 'Fog','fog'],
 [[51,53,55], 'Drizzle','drizzle'],
 [[56,57], 'Freezing drizzle','drizzle'],
 [[61], 'Light rain','rain'],
 [[63], 'Rain','rain'],
 [[65], 'Heavy rain','rain'],
 [[66,67], 'Freezing rain','rain'],
 [[71], 'Light snow','snow'],
 [[73,77], 'Snow','snow'],
 [[75], 'Heavy snow','snow'],
 [[80,81,82], 'Rain showers','rain'],
 [[85,86], 'Snow showers','snow'],
 [[95,97], 'Thunderstorm','storm'],
 [[96,99], 'Storm with hail','storm']
];

export function reading(data,now=Date.now()){
 const {temperature_2m:c,weather_code:code,is_day:day,wind_speed_10m:wind,wind_direction_10m:angle,time}=data?.current||{};
 const match=skyCodes.find(([codes])=>codes.includes(code));
 if(!match||!coordinate(c,110)||![0,1].includes(day)||!Number.isFinite(wind)||wind<0||wind>550||
    !coordinate(angle,360)||angle<0||!Number.isFinite(time)||time*1000>now+refreshMs||now-time*1000>2*60*60*1000)
  throw Error('No recent weather available.');
 const [,label,kind]=match;
 const heavy=[55,57,65,67,75,82,86,95,96,97,99].includes(code);
 const up=data?.daily?.sunrise?.[0],down=data?.daily?.sunset?.[0];
 const sun=Number.isFinite(up)&&Number.isFinite(down)&&up<down&&down-up<86400&&Math.abs(up-time)<86400?[up,down]:null;
 return {c,code,day,wind,angle,time,kind,label,heavy,sun};
}
export function temperature(c,unit){
 return Math.round(unit==='F'?c*1.8+32:c)+'°'+unit;
}
