import { water, koi, lilies, drift } from './current.mjs';
import { sunlight, activeMotifs } from './habitat.mjs';
import { pondPalettes, lifeTypes, lifePalette } from './core.mjs';
import { pondSky } from './weather-data.mjs';
import { drawSky } from './sky.mjs';
import { drawCreature } from './creatures.mjs';
import { drawWildlife } from './wildlife.mjs';
import { store, on, save } from './store.mjs';

// Positions are stable across frames and independent of the number of
// other effects. Quantize fractional inputs to keep nearby samples distinct.
function noise(a,b){
  const seed=Math.imul(Math.round(a*997),1597334677)^Math.imul(Math.round(b*991),3812015801);
  const mixed=Math.imul(seed^(seed>>>16),0x45d9f3b);
  return ((mixed^(mixed>>>16))>>>0)/4294967296;
}

// Both the pond and the editor sample use the actual glyph renderer.
function createSurface(canvas, sample = false) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  const {min, max, round} = Math;
  let width, height, dx, dy, unit, baseUnit;
  const previewSize = {koi:198, turtle:142, dragonfly:148, jellyfish:114, lilies:155,
    manta:98, octopus:111, axolotl:169, butterfly:121, dragon:187};
  const glyph=(px,py,letter,tint,alpha)=>{
    if(alpha<=0)return;
    ctx.fillStyle=tint;
    ctx.globalAlpha=Math.min(alpha,1);
    ctx.fillText(letter,px,py);
  };

  // Iterate integer cell indices for the intersection of an object's bounds
  // and the viewport. All species share the same grid origin.
  function grid(x,y,halfW,halfH,visit,pitch=dx,lineHeight=dy){
    const left=max(0,Math.ceil((x-halfW)/pitch));
    const top=max(0,Math.ceil((y-halfH)/lineHeight));
    const cols=Math.floor(min(width,x+halfW)/pitch);
    const rows=Math.floor(min(height,y+halfH)/lineHeight);
    for(let row=top;row<=rows;row++){
      const py=row*lineHeight;
      for(let col=left;col<=cols;col++){
        const px=col*pitch;
        visit(px,py,px-x,py-y);
      }
    }
  }

  // Let lower layers recede around a passing animal. A feathered mask on
  // the transparent canvas works against both paper and dark page themes.
  let maskStride = 1, pass = 0;
  function submerge(x, y, angle, rx, ry, opacity = 1) {
    // Give only the foreground animals a clear outline in a dense shoal.
    // Keep the same depth order from frame to frame.
    if (pass++ % maskStride !== 0) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(rx, ry);
    ctx.globalCompositeOperation = 'destination-out';
    ctx.globalAlpha = opacity;
    const fade = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    fade.addColorStop(0, '#000');
    fade.addColorStop(.58, '#000e');
    fade.addColorStop(1, '#0000');
    ctx.fillStyle = fade;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
  }

  // Keep wave origins in pond coordinates so they follow a resized surface.
  const ripples = [];
  let nextWave = 0;
  function disturb(pointer, time) {
    const bounds = canvas.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    const u = (pointer.clientX - bounds.left) / bounds.width;
    const v = (pointer.clientY - bounds.top) / bounds.height;
    if (u < 0 || v < 0 || u > 1 || v > 1) return;
    ripples[nextWave] = {u, v, born:time};
    nextWave = (nextWave + 1) % 4;
  }
  function paint(layers, time, palette, selected, density, stride = 1, sky, habitat) {
    ctx.clearRect(0, 0, width, height);
    const portrait = !sample && width < 700 && height > width;
    pass = 0;
    maskStride = stride;
    for (const type of ['manta','koi','octopus','axolotl','dragon','lilies','jellyfish','turtle','dragonfly','butterfly']) {
      const layer = layers[type];
      if (sample ? type !== selected : !layer.count) continue;
      // Keep the close-up readable at both ends of the size slider.
      unit = sample ? previewSize[type]*Math.cbrt(layer.size) : baseUnit*layer.size;
      // Scale the letter grid with each animal to preserve detail without
      // quadrupling the drawing cost when size is doubled.
      const cells = sample ? 64 : 60;
      dx = density * max(sample ? 2 : 2.75, unit / cells);
      dy = dx * 1.6;
      ctx.font = (dy + dx * .2) + 'px Consolas, monospace';
      {
        const draw = type==='koi'?koi:type==='lilies'?lilies:
          ['turtle','dragonfly','jellyfish'].includes(type) ? drawWildlife : drawCreature;
        draw({type, layer, ctx, grid, glyph, noise, submerge, width, height, unit, portrait, sample, density,
          hasDragon:!sample && layers.dragon.count>0});
      }
    }
    // Fill the water behind the shoal so the wildlife masks leave daylight intact.
    if (!sample) {
      ctx.save();
      ctx.globalCompositeOperation='destination-over';
      water({ctx,width,height,glyph,noise,time,palette,ripples,light:habitat.light});
      ctx.restore();
    }
    // Draw weather above the water. Animal masks must not punch holes
    // in fog banks or erase a reflection as a fish passes underneath.
    if(!sample&&sky)drawSky({ctx,width,height,glyph,noise,sky,time,dx:max(3.5,baseUnit/60)});
    if(!sample&&habitat.active.length)drift({ctx,width,height,glyph,noise,...habitat});
  }

  function resize() {
    width = sample ? 352 : innerWidth;
    height = sample ? 144 : innerHeight;
    // Size the shoal by available area and keep a margin on narrow screens.
    const span = Math.sqrt(width * height) * .29;
    baseUnit = min(width * .36, height * .4, max(184, span));
    const ratio = sample ? 2 : min(devicePixelRatio, 2);
    const pixels=[round(width*ratio),round(height*ratio)];
    [canvas.width,canvas.height]=pixels;
    ctx.setTransform(canvas.width/width,0,0,canvas.height/height,0,0);
    Object.assign(ctx,{textAlign:'center',textBaseline:'middle'});
  }
  return {paint, resize, disturb};
}

// Reuse a single editor surface. Fit narrow and wide silhouettes into the
// same row without stretching the glyphs or retaining ten full-size canvases.
let specimen;
export function drawSpecies(canvas,settings,type){
  if(!specimen){
    const image=document.createElement('canvas');
    const surface=createSurface(image,true);
    if(!surface)return;
    surface.resize();
    specimen={image,surface};
  }
  const ctx=canvas.getContext('2d');
  if(!ctx)return;
  const {image,surface}=specimen;
  const palette=lifePalette(settings,type);
  surface.paint({[type]:{count:1,size:1,time:0,palette}},0,pondPalettes[settings.pondPalette],type,1.45);
  const long=['koi','dragon','axolotl'].includes(type);
  const width=long?536:378,height=long?310:224;
  const y=type==='manta'?170:140;
  canvas.width=188;
  canvas.height=110;
  ctx.imageSmoothingQuality='high';
  // Two passes keep the fine ASCII strokes visible at this scale.
  for(let pass=0;pass<2;pass++)
    ctx.drawImage(image,(image.width-width)/2,y-height/2,width,height,0,0,canvas.width,canvas.height);
}

// Use the editor renderer for still, illustrative covers. The large pond
// itself previews the exact counts, sizes and motion when a card is selected.
export function drawPondCover(canvas, settings, layout) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const sample = document.createElement('canvas');
  const surface = createSurface(sample, true);
  if (!surface) return;
  surface.resize();
  canvas.width = 480;
  canvas.height = 240;
  ctx.scale(2,2);
  const palette = pondPalettes[settings.pondPalette];
  for (const [type,x,y,scale,time=0] of layout) {
    const layer = {count:1,size:1,time,palette:lifePalette(settings,type)};
    surface.paint({[type]:layer},time,palette,type,1);
    ctx.drawImage(sample,x-176*scale,y-72*scale,352*scale,144*scale);
  }
  if(settings.pondCycle?.enabled||settings.pondSeason?.enabled){
    const date=new Date(),season=settings.pondSeason;
    const light=settings.pondCycle&&sunlight(settings.pondCycle,date,null);
    const glyph=(x,y,ch,color,a)=>{
      ctx.globalAlpha=Math.min(1,Math.max(0,a));ctx.fillStyle=color;ctx.fillText(ch,x,y);
    };
    ctx.save();
    ctx.scale(.4,.4);
    const view={ctx,glyph,noise,width:600,height:300,light};
    if(light)water({...view,time:1.8,palette,ripples:[]});
    if(season)drift({...view,season,active:activeMotifs(season,date),ticks:1.8});
    ctx.restore();
  }
  // A frozen sky at thumbnail scale, independent of live weather and playback.
  const sky = settings.pondWeather?.mode === 'manual' && pondSky(settings.pondWeather, null);
  if (sky) {
    const scale = .38;
    ctx.save();
    ctx.scale(scale,scale);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const glyph = (x,y,ch,color,opacity) => {
      ctx.globalAlpha = Math.min(1,Math.max(0,opacity));
      ctx.fillStyle = color;
      ctx.fillText(ch,x,y);
    };
    drawSky({ctx,width:240/scale,height:120/scale,glyph,noise,sky,time:1.5,dx:5});
    ctx.restore();
  }
}

// Device changes affect only the automatic mode. A manual choice survives
// changes to the system preference and follows the saved setting across tabs.
function motionControl(button, refresh) {
  const device = window.matchMedia('(prefers-reduced-motion: no-preference)');
  const playing = () => ({auto:device.matches, playing:true, paused:false})[store.state.pondMotion];
  on(device, 'change', () => {
    if (store.state.pondMotion === 'auto') refresh();
  });
  on(button, 'click', () => {
    store.state.pondMotion = playing() ? 'paused' : 'playing';
    refresh();
    return save();
  });
  return () => {
    const run = playing();
    const action = run ? 'Pause' : 'Play';
    button.dataset.action = action.toLowerCase();
    button.title = action + ' pond animation';
    button.ariaLabel = button.title;
    return run;
  };
}

export function setupPond(canvas, control, syncLogo) {
  const pond = createSurface(canvas);
  if (!pond) { control.hidden = true; return () => syncLogo(0,store.pond.pondPalette); }
  const preview = document.querySelector('#life-preview');
  const sample = createSurface(preview, true);
  sample?.resize();
  const layers = {};
  let environment, ticks=0;
  let time = 0, density = 1, stride = 1, selected, draft, sky, live;
  function paint() {
    const palette = pondPalettes[(draft || store.pond).pondPalette];
    syncLogo(time,(draft || store.pond).pondPalette);
    pond.paint(layers, time, palette, null, density, stride, sky, {...environment,ticks});
    if (selected) sample?.paint(layers, time, palette, selected, 1);
  }

  const updateMotion = motionControl(control, sync);
  let enabled=false,paused=true,animation;
  function playback(){
    if(animation!==undefined)cancelAnimationFrame(animation);
    if(!enabled||paused||document.hidden){animation=undefined;return;}
    // Advance activity in real seconds. A deadline avoids drift when display
    // refresh is not an even multiple of the target frame rate.
    let stamp=performance.now(),deadline=stamp;
    const interval=1000/24;
    function advance(now){
      animation=requestAnimationFrame(advance);
      if(now<deadline)return;
      const elapsed=Math.max(0,Math.min(.2,(now-stamp)*.001));
      stamp=now;
      deadline=now+interval-((now-deadline)%interval);
      time+=elapsed;
      if(environment.active.length)ticks+=elapsed*environment.season.speed/100;
      const swim=elapsed*(environment.light?.activity??1);
      for(const layer of Object.values(layers))layer.time+=swim*layer.speed;
      paint();
    }
    animation=requestAnimationFrame(advance);
  }

  let appearance;
  function sync() {
    const wasEnabled = enabled, wasPaused = paused;
    const state = draft || store.pond;
    selected = preview.dataset.type;
    let total = 0;
    for (const [type,config] of Object.entries(lifeTypes)) {
      const style = state[type+'Style'];
      const count = state[config.toggle] ? style.count : 0;
      total += count;
      layers[type] = {
        count, size:style.size/100, speed:style.speed/100,
        palette:lifePalette(state,type), time:layers[type]?.time ?? 0
      };
    }
    // Keep crowded ponds responsive and soften the area behind controls
    // without changing the selected number or size of any animal.
    density = Math.max(1, Math.pow(total/13, .38));
    stride = Math.max(1, Math.floor(total/15));
    canvas.classList.toggle('busy',total>10 || Object.values(layers).some(layer=>layer.count && layer.size>1.1));
    enabled = store.state.pond;
    canvas.hidden = control.hidden = !enabled;
    paused = !updateMotion();
    // A still scene should reflect palette edits without resuming animation.
    sky = pondSky(state.pondWeather ?? store.pond.pondWeather, live);
    const date=new Date(),season=state.pondSeason??store.pond.pondSeason;
    const light=sunlight(state.pondCycle??store.pond.pondCycle,date,live);
    environment={light,season,active:activeMotifs(season,date)};
    const next = JSON.stringify([state.pondPalette, selected, sky, environment, ...Object.entries(lifeTypes).map(
      ([type,config])=>[state[config.toggle],state[type+'Style']]
    )]);
    if (enabled && !wasEnabled) pond.resize();
    if (enabled && (!wasEnabled || next !== appearance)) paint();
    else syncLogo(time,state.pondPalette);
    appearance = next;
    if (enabled !== wasEnabled || paused !== wasPaused) playback();
  }

  on(document,'visibilitychange',()=>{if(!document.hidden)sync();playback();});
  setInterval(()=>{if(enabled&&!document.hidden&&!paused)sync();},30000);
  on(window, 'resize', () => { if (enabled) { pond.resize(); paint(); } });
  on(document, 'pointerdown', pointer => {
    if (!enabled || paused || !pointer.isPrimary || pointer.button !== 0) return;
    const occupied = pointer.composedPath().some(node =>
      node.matches?.('a, button, input, textarea, select, label, dialog, .search-space, .quicklinks')
    );
    if (!occupied) pond.disturb(pointer, time);
  });
  // Preview a preset without persisting it or touching the live settings.
  // Ordinary redraws, including media queries, respect the pending preview.
  sync.weather = next => { live=next; sync(); };
  sync.preview = settings => { draft = settings; sync(); };
  return sync;
}
