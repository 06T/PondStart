import {providers,greeting,searchTarget,safeUrl,validateBackup} from './core.mjs';
import {store,load,save,notify,on,el,openDialog,navigate,subscribe} from './store.mjs';
import {startShuffle} from './shuffle.mjs';
import {setupLogo} from './logo.mjs';
import {setupPond} from './pond.mjs';
import {setupSettings} from './settings.mjs';
const $=s=>document.querySelector(s);
let mode='web',editingIndex=null,selectedFile=null,previewUrl=null;
const reverse=[{id:'sauce',name:'SauceNAO',url:'https://saucenao.com/'},{id:'iqdb',name:'IQDB',url:'https://iqdb.org/'},{id:'ascii',name:'ASCII2D',url:'https://ascii2d.net/'},{id:'lens',name:'Google Lens',url:'https://lens.google/'}];
await load();
await startShuffle();
const syncLogo=setupLogo();
const syncPond=setupPond($('#pond'), $('#motion'),syncLogo);
const shortcutIcons = new Map([
 ['youtube.com','assets/icons/youtube.svg'],
 ['github.com','assets/icons/github.svg'],
 ['reddit.com','assets/icons/reddit.svg'],
 ['search.brave.com','assets/icons/brave.svg']
]);

function shortcutIcon(link) {
 const host=new URL(link.url).hostname.replace(/^www\./,'');
 const src=shortcutIcons.get(host);
 const badge=el('span',{className:'link-icon','aria-hidden':true});
 if(src){
  badge.append(el('img',{src,alt:'',className:host==='github.com'?'ink-icon':''}));
 } else if(host==='myanimelist.net'){
  badge.classList.add('mal');
  badge.textContent='MAL';
 } else {
  badge.classList.add('monogram');
  badge.textContent=Array.from(link.name).slice(0,2).join('').toUpperCase();
 }
 return badge;
}

function currentProvider(){return mode==='anime'?store.state.animeProvider:store.state.provider;}
function renderProviders(){
 const isImage=mode==='reverse';
 const picker=$(isImage?'#image-provider':'#search-provider');
 const options=isImage?reverse:[...providers,...store.state.customProviders].filter(p=>p.group===mode);
 const selected=isImage?store.state.reverseProvider:currentProvider();
 picker.replaceChildren(...options.map(p=>el('option',{value:p.id},p.name)));
 picker.value=selected;
 picker.title=options.find(p=>p.id===selected)?.name||'Select provider';
}
on('#search-provider','change',e=>{
 store.state[mode==='anime'?'animeProvider':'provider']=e.target.value;
 e.target.title=e.target.selectedOptions[0].textContent;
 $('#query').focus();
 return save();
});
on('#image-provider','change',e=>{
 store.state.reverseProvider=e.target.value;
 e.target.title=e.target.selectedOptions[0].textContent;
 updateImageInfo();
 return save();
});
const narrow=matchMedia('(max-width: 520px)');
function searchHints(){
 const anime=mode==='anime';
 $('#query').placeholder=narrow.matches
  ? (anime?'Anime or word':'Search or enter URL')
  : (anime?'Find an anime, title, or Japanese word':'Search the web or enter a URL');
 $('#image-url').placeholder=narrow.matches?'Image URL':'Paste an image URL';
}
on(narrow,'change',searchHints);
searchHints();

function setMode(next){
 mode=next;
 for(const tab of document.querySelectorAll('[data-mode]')){
  const active=tab.dataset.mode===mode;
  tab.setAttribute('aria-selected',active);
  tab.tabIndex=active?0:-1;
 }
 $('#text-search').hidden=mode==='reverse';
 $('#image-search').hidden=mode!=='reverse';
 $('#text-search').setAttribute('aria-labelledby',mode==='anime'?'tab-anime':'tab-web');
 searchHints();
 renderProviders();
}
for(const button of document.querySelectorAll('[data-mode]')){on(button,'click',()=>{setMode(button.dataset.mode);});on(button,'keydown',e=>{const keys=['ArrowLeft','ArrowRight','Home','End'];if(!keys.includes(e.key))return;e.preventDefault();const modes=['web','anime','reverse'];const index=modes.indexOf(mode);const next=e.key==='Home'?0:e.key==='End'?2:(index+(e.key==='ArrowLeft'?2:1))%3;setMode(modes[next]);$(`#tab-${modes[next]}`).focus();});}
on('#search-form','submit',async e=>{e.preventDefault();const result=searchTarget($('#query').value,currentProvider(),store.state.customProviders);if(typeof result==='object'){if(!globalThis.chrome?.search?.query){notify('Browser default search is available after installing the extension. Choose a provider for the preview.');return;}await chrome.search.query({text:result.query,disposition:store.state.newTab?'NEW_TAB':'CURRENT_TAB'});}else navigate(result);});
function renderClock(){
 const now=new Date();
 const line=greeting(now.getHours(),store.state.greetingName);
 $('#greeting').hidden=!store.state.showGreeting;
 if($('#greeting').textContent!==line)$('#greeting').textContent=line;
 $('#clock').hidden=!store.state.clock;$('#time').textContent=new Intl.DateTimeFormat(undefined,{hour:'2-digit',minute:'2-digit',hour12:store.state.hour12}).format(now);$('#time').dateTime=now.toISOString();$('#date').textContent=new Intl.DateTimeFormat(undefined,{weekday:'short',month:'short',day:'numeric',year:'numeric'}).format(now);}
function renderAppearance(){
 document.documentElement.dataset.pond=String(store.state.pond);
 document.documentElement.dataset.theme=store.state.theme;document.documentElement.style.setProperty('--accent',store.state.accent);const hex=store.state.accent.slice(1);const rgb=[0,2,4].map(i=>parseInt(hex.slice(i,i+2),16)/255).map(c=>c<=.04045?c/12.92:((c+.055)/1.055)**2.4);const lum=rgb[0]*.2126+rgb[1]*.7152+rgb[2]*.0722;document.documentElement.style.setProperty('--on-accent',lum>.45?'#171719':'#ffffff');document.body.classList.toggle('focus-mode',store.state.focus);$('#focus-toggle').setAttribute('aria-pressed',String(store.state.focus));
 syncPond();
 renderClock();
}
function renderLinks(){
 const root=$('#links'),list=$('#link-list');
 root.replaceChildren();
 list.replaceChildren();
 $('#add-link').disabled=store.state.links.length>=48;
 for(const [index,link] of store.state.links.entries()){
  const a=el('a',{className:'quick-link',href:link.url,'aria-label':link.name,title:link.name});
  if(store.state.newTab){a.target='_blank';a.rel='noopener noreferrer';}
  a.append(shortcutIcon(link));
  root.append(a);

  const row=el('div',{className:'link-row'});
  const edit=el('button',{className:'edit-link',title:'Edit '+link.name});
  const text=el('span');
  text.append(el('span',{},link.name),el('small',{},link.url));
  edit.append(shortcutIcon(link),text);
  on(edit,'click',()=>editLink(index));
  row.append(edit);
  for(const [delta,arrow,label] of [[-1,'↑','earlier'],[1,'↓','later']]){
   const name='Move '+link.name+' '+label;
   const button=el('button',{className:'icon-button','aria-label':name,title:name},arrow);
   const target=index+delta;
   button.disabled=target<0||target>=store.state.links.length;
   on(button,'click',()=>{
    const links=store.state.links;
    [links[index],links[target]]=[links[target],links[index]];
    renderLinks();
    const moved=list.children[target];
    const next=moved.children[delta===-1?1:2];
    (next.disabled?moved.firstElementChild:next).focus();
    return save();
   });
   row.append(button);
  }
  list.append(row);
 }
 if(!store.state.links.length){
  const add=el('button',{className:'text-button'},'+ Add your first link');
  on(add,'click',()=>editLink(null));
  root.append(add);
  list.append(el('p',{className:'muted'},'No quick links yet.'));
 }
}
function editLink(index){if(index===null&&store.state.links.length>=48){notify('You can save up to 48 quick links.');return;}editingIndex=index;$('#link-dialog-title').textContent=index===null?'Add quick link':'Edit quick link';$('#link-name').value=index===null?'':store.state.links[index].name;$('#link-url').value=index===null?'':store.state.links[index].url;$('#delete-link').hidden=index===null;openDialog('link-dialog');}
on('#edit-links','click',()=>openDialog('links-dialog'));
on('#add-link','click',()=>editLink(null));
on('#link-form','submit',async e=>{e.preventDefault();const link={name:$('#link-name').value.trim(),url:safeUrl($('#link-url').value)};if(!link.name)throw Error('Give your link a name.');const next=structuredClone(store.state);if(editingIndex===null)next.links.push(link);else next.links[editingIndex]=link;validateBackup(next);store.state=next;await save();$('#link-dialog').close();renderLinks();});
on('#delete-link','click',async()=>{if(editingIndex===null)return;store.state.links.splice(editingIndex,1);await save();$('#link-dialog').close();renderLinks();});
on('#open-notes','click',()=>openDialog('notes-dialog'));
function noteIndicator(){
 $('#open-notes').classList.toggle('has-note',!!store.state.notes.trim());
}
let noteRevision=0;
on('#notes','input',async()=>{const revision=++noteRevision;store.state.notes=$('#notes').value;noteIndicator();$('#note-status').textContent='Saving…';try{await save();if(revision===noteRevision)$('#note-status').textContent='Saved on this device';}catch{if(revision===noteRevision)$('#note-status').textContent='Not saved';}});
on('#focus-toggle','click',()=>{store.state.focus=!store.state.focus;renderAppearance();save();});
on('#customize','click',()=>{syncSettings();openDialog('settings');});on('#help-open','click',()=>openDialog('help'));
for(const button of document.querySelectorAll('[data-close]'))on(button,'click',()=>document.getElementById(button.dataset.close).close());
for(const dialog of document.querySelectorAll('dialog'))on(dialog,'click',e=>{if(e.target!==dialog)return;const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();});
function renderBangs(){const root=$('#bang-list');root.replaceChildren();for(const p of [...providers,...store.state.customProviders].filter(p=>p.bang)){const row=el('span');row.append(el('kbd',{},'!'+p.bang),document.createTextNode(p.name));root.append(row);}}
function updateImageInfo(){
 const provider=reverse.find(x=>x.id===store.state.reverseProvider);
 const manual=['ascii','lens'].includes(provider.id);
 const info=provider.id==='ascii'?'ASCII2D opens its search page. Paste the copied image URL there.':
  manual?'Image URLs search directly. Choose local files on the provider’s upload page.':
  'Search image sends the original file to '+provider.name+'. It may contain location or camera metadata.';
 $('#image-info').textContent=info;
 $('#upload-image').textContent=manual?'Open upload page':'Search image';
}
function clearImage(){selectedFile=null;if(previewUrl)URL.revokeObjectURL(previewUrl);previewUrl=null;$('#image-preview')?.remove();$('#image-actions').hidden=true;$('#drop-label').textContent='Drop an image here, paste one, or choose a file';$('#image-file').value='';}
function chooseImage(file){if(!file)return;if(!['image/png','image/jpeg','image/webp','image/gif'].includes(file.type))throw Error('Choose a PNG, JPG, WebP or GIF image.');if(file.size>10*1024*1024)throw Error('Choose an image under 10 MB. Providers may have smaller limits.');clearImage();selectedFile=file;previewUrl=URL.createObjectURL(file);$('#dropzone').prepend(el('img',{id:'image-preview',src:previewUrl,alt:'Selected image preview'}));$('#image-actions').hidden=false;$('#image-name').textContent=file.name||'Clipboard image';$('#drop-label').textContent='Image ready. Click to choose another.';setMode('reverse');updateImageInfo();}
on('#dropzone','click',()=>$('#image-file').click());on('#dropzone','keydown',e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();$('#image-file').click();}});on('#image-file','change',e=>chooseImage(e.target.files[0]));on('#clear-image','click',clearImage);
on(document,'dragover',e=>{if(e.dataTransfer?.types.includes('Files')&&!document.querySelector('dialog[open]')){e.preventDefault();$('#dropzone').classList.add('dragover');}});on(document,'dragleave',e=>{if(!e.relatedTarget)$('#dropzone').classList.remove('dragover');});on(document,'drop',e=>{if(document.querySelector('dialog[open]'))return;$('#dropzone').classList.remove('dragover');if(e.dataTransfer?.files.length){e.preventDefault();chooseImage(e.dataTransfer.files[0]);}});
on(document,'paste',e=>{if(document.querySelector('dialog[open]')||e.target===$('#notes'))return;const f=Array.from(e.clipboardData?.files||[]).find(x=>x.type.startsWith('image/'));if(f){e.preventDefault();chooseImage(f);}});
on('#image-url-form','submit',async e=>{e.preventDefault();const input=$('#image-url').value.trim();if(!input)throw Error('Paste a public image URL first.');const url=safeUrl(input);if(store.state.reverseProvider==='ascii'){let copied=false;try{await navigator.clipboard.writeText(url);copied=true;}catch{}navigate('https://ascii2d.net/',true);notify(copied?'Image URL copied. Paste it into ASCII2D’s URL search.':'Paste the image URL into ASCII2D’s URL search.');return;}const encoded=encodeURIComponent(url);const targets={sauce:'https://saucenao.com/search.php?url='+encoded,iqdb:'https://iqdb.org/?url='+encoded,lens:'https://lens.google.com/uploadbyurl?url='+encoded};navigate(targets[store.state.reverseProvider]);});
on('#upload-image','click',()=>{if(!selectedFile)throw Error('Choose an image first.');const id=store.state.reverseProvider;if(['ascii','lens'].includes(id)){navigate(reverse.find(p=>p.id===id).url,true);notify('Choose the image on the provider’s upload page.');return;}const form=el('form',{method:'POST',enctype:'multipart/form-data',action:id==='sauce'?'https://saucenao.com/search.php':'https://iqdb.org/'});if(store.state.newTab){form.target='_blank';form.rel='noopener noreferrer';}const input=el('input',{type:'file',name:'file'});const transfer=new DataTransfer();transfer.items.add(selectedFile);input.files=transfer.files;form.append(input);form.hidden=true;document.body.append(form);form.submit();setTimeout(()=>form.remove(),1000);});
on(document,'keydown',e=>{if(document.querySelector('dialog[open]'))return;const typing=e.target.closest?.('input,textarea,select,[contenteditable=true]');if(e.key==='Escape'){document.activeElement.blur();return;}if(e.altKey&&!e.ctrlKey&&!e.metaKey&&['1','2','3'].includes(e.key)){e.preventDefault();setMode(['web','anime','reverse'][Number(e.key)-1]);return;}if(typing||e.ctrlKey||e.metaKey)return;if(e.altKey&&e.key.toLowerCase()==='f'){e.preventDefault();$('#focus-toggle').click();}else if(e.key==='/'){e.preventDefault();$(mode==='reverse'?'#image-url':'#query').focus();}else if(e.key==='?'){e.preventDefault();openDialog('help');}});
function renderAll(){renderAppearance();renderProviders();renderLinks();renderBangs();noteIndicator();if($('#notes').value!==store.state.notes)$('#notes').value=store.state.notes;updateImageInfo();}
const syncSettings=setupSettings(renderAll,syncPond);subscribe(()=>{renderAll();syncSettings();});renderAll();setInterval(renderClock,1000);document.body.classList.add('ready');
