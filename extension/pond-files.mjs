import {capturePond,builtInPonds,validatePresets} from './core.mjs';

export const maxPondBytes=32768;
const format='pondstart.pond';
export function exportPond(name,source){
 const settings=capturePond(source);
 const share=settings.pondShare;
 if(!share?.enabled)throw Error('Enable file sharing for this pond first.');
 // Only the chosen visual fields and optional rule can cross this boundary.
 delete settings.pondShare;
 if(!share.weather)delete settings.pondWeather;
 if(!share.cycle)delete settings.pondCycle;
 if(!share.season)delete settings.pondSeason;
 if(!share.rule)delete settings.pondRule;
 return {format,version:1,name:validName(name),settings};
}

function validName(name){
 if(typeof name!=='string'||!name.trim()||name.length>40||/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/.test(name))throw Error('Use a valid pond name of 1 to 40 characters.');
 return name.trim().normalize('NFC');
}
export function importPond(file,existing){
 if(file?.format!==format||file.version!==1||Object.keys(file).some(key=>!['format','name','version','settings'].includes(key)))
  throw Error('Choose one PondStart .pond.json file. Full backups belong in Customize → Backup.');
 const settings=capturePond(file.settings);
 if(settings.pondShare||Object.keys(file.settings).some(key=>!Object.hasOwn(settings,key)))throw Error('Unexpected fields in this pond file.');
 const original=validName(file.name);
 const taken=new Set([...builtInPonds,...existing].map(p=>p.name.toLowerCase()));
 let name=original;
 for(let i=2;taken.has(name.toLowerCase());i++){
  const suffix=' ('+i+')';
  name=original.slice(0,40-suffix.length).replace(/[\uD800-\uDBFF]$/,'').trimEnd()+suffix;
 }
 return validatePresets([...existing,{name,settings}]).at(-1);
}
