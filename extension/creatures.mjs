// Draw directly in screen-space text cells. Each animal has a local coordinate
// system for its anatomy; the letters stay upright as it turns. Long thin
// features are traced along their centerlines so they survive small sizes.
const {abs, atan2, cos, hypot, max, min, PI, round, sin, sqrt} = Math;
const tau = 2 * PI;
const clamp = x => min(1, max(0, x));

function artist(scene, cx, cy, angle, length, resolution, depth = 1) {
  const {ctx, grid, glyph, density, sample} = scene;
  const c = cos(angle), s = sin(angle);
  const dx = max(sample ? 1.34 : 2.35, length / resolution) * density;
  const dy = dx * 1.45;
  ctx.font = dx * 1.81 + 'px Consolas, monospace';

  function fill(rx, ry, shade) {
    const w = length*(abs(c)*rx + abs(s)*ry);
    const h = length*(abs(s)*rx + abs(c)*ry);
    grid(cx, cy, w, h, (x,y,u,v)=>{
      const a = (u*c + v*s)/length, b = (v*c - u*s)/length;
      if (abs(a) <= rx && abs(b) <= ry) {
        shade(a,b,(ch,color,alpha)=>glyph(x,y,ch,color,alpha*depth));
      }
    },dx,dy);
  }

  function trace(distance, point, shade) {
    const steps = max(3, Math.ceil(distance*length*1.45/dx));
    let prevX, prevY;
    for (let i=0; i<=steps; i++) {
      const t = i/steps, [a,b] = point(t);
      const x = round((cx + length*(a*c - b*s))/dx)*dx;
      const y = round((cy + length*(a*s + b*c))/dy)*dy;
      if (x === prevX && y === prevY) continue;
      const mark = y === prevY ? '-' : x === prevX ? '|' : (x>prevX)===(y>prevY) ? '\\' : '/';
      const [ch,color,alpha] = shade(t,mark);
      glyph(x,y,ch || mark,color,alpha*depth);
      prevX=x;
      prevY=y;
    }
  }
  return {fill,trace,cell:dx/length};
}

// The long axis follows the tangent of the orbit. The tips fold in on the
// upstroke and trail the shoulders by a fraction of the wing beat.
function manta(scene, time, phase) {
  const {width:w,height:h,unit,layer,sample,submerge,noise} = scene;
  const {primary,pearl,shade} = layer.palette;
  const a = 3.67 + phase + time*.083;
  const length = sample ? unit : unit*.90;
  const rx = min(w*.36,max(0,w/2-length*.43));
  const ry = min(h*.34,max(0,h/2-length*.43));
  const x = sample ? w/2 : w/2 + rx*cos(a);
  const y = sample ? h/2 : h/2 + ry*sin(a);
  const heading = sample ? -PI/2 : atan2(ry*cos(a),-rx*sin(a));
  const stroke = time*1.54;
  submerge(x,y,heading,length*.56,length*.65);
  const {fill,trace} = artist(scene,x,y,heading,length,71);
  trace(.55,t=>[-.16-.48*t,.084*t*sin(stroke-4*t)],
    (t,mark)=>[t<.14?'o':mark,t<.26?shade:pearl,.84-.5*t]);

  fill(.43,.59,(u,v,dot)=>{
    const b = abs(v);
    const tip = b/(.52+.054*sin(stroke-b*2.6));
    if (tip>1) return;
    const sweep = tip*tip*(.067*cos(stroke-2*tip) - .045);
    const front = .231 - .199*tip**1.58 + sweep;
    const rear = -.212 + .244*tip**.74 + sweep - .036*sin(tip*tau);
    const lobe = (u-.19)/.176;
    if (lobe>0 && lobe<1 && abs(b-(.084+.022*sin(PI*lobe))) < .043-.027*lobe) {
      return dot(lobe>.76?'o':'#',lobe>.48?pearl:primary,.88);
    }
    if (u>front || u<rear) return;
    const edge = min(front-u,u-rear);
    const eye = hypot(u-.172,b-.127);
    if (eye<.031) return dot(eye<.016?'@':'O',eye<.016?primary:pearl,1);
    if (edge<.016 || tip>.95) return dot('o',pearl,.74);
    const d = (front-u)/(front-rear);
    const saddle = abs(b-.037-.084*clamp((.13-u)*4.6));
    const fleck = noise(round(u*45),round(b*45));
    const light = .86+.13*cos(stroke-tip*3.5);
    if (u<.136 && u>-.12 && saddle<.018) return dot('O',pearl,.93);
    if (tip<.27 && u<.16) return dot(b<.016?'+':'%',shade,.68+.25*fleck);
    if (fleck>.85 && d>.27 && tip<.81) return dot('o',pearl,.88);
    const ray = abs(sin(36*tip+6*d));
    return dot(ray<.25?'=':d<.34?'#':'%',d<.16||ray<.22?shade:primary,light*(1-.19*d));
  });
}

// Perched swallowtail silhouette. The forewings pivot faster than the hind
// wings. The marginal spots, veins and eyespots use the same wing coordinates.
function butterfly(scene,time,phase) {
  const {unit,layer,sample,submerge,width:w,height:h,portrait} = scene;
  const {primary,pearl,gleam} = layer.palette;
  const length = sample ? unit : unit*.59;
  const a = -.76 + phase + .4*sin(.46*time);
  const x = sample ? w/2 : w*(.5+.39*cos(a)+.028*sin(1.13*time));
  const y = sample ? h/2 : h*(.5+(portrait ? .388:.348)*sin(a)+.023*cos(1.42*time));
  const flutter = 6.15*time+.64*sin(time*2.83);
  const angle = sample ? -.07 : .36*sin(time*.8)+.34*cos(.32*time)+phase;
  submerge(x,y,angle,length*.62,length*.49);
  const {fill,trace} = artist(scene,x,y,angle,length,69);
  for (const side of [-1,1]) {
    trace(.205,t=>[side*(.013+.061*t+.049*t*t),-.158-.149*t+.017*t**4],
      (t,mark)=>[t>.87?'o':mark,pearl,.78]);
  }
  fill(.59,.43,(u,v,dot)=>{
    const b = abs(u);
    if (hypot(u,v+.16)<.044) return dot('@',pearl,.92);
    if (v>-.14 && v<.239 && b<.032+.009*cos(12*v)-.072*max(0,v)) {
      return dot(cos(v*86)>.24?'#':'o',v<.02?pearl:gleam,.97);
    }
    const wing = .78+.21*cos(flutter-.85*max(0,v)-b*.85);
    const f = b/wing;
    if (f>.55) return;
    const fore = v<.066-.214*f;
    let rim, t;
    if (fore) {
      const top = -.088 - .33*sin(f*3.37)**.79;
      const bottom = .066-.214*f;
      const edge = .544-.122*((v+.298)/.265)**2;
      if (v<top || f>edge) return;
      rim = min(edge-f,v-top,bottom-v);
      t = (v-top)/(bottom-top);
    } else {
      // Scalloped fans and a pair of long, tapering tails.
      const tail = (v-.19)/.224;
      if (tail>0 && tail<1 && abs(f-.226-.057*tail)<.038-.026*tail) {
        return dot(tail>.86?'o':'/',tail>.75?pearl:gleam,.8);
      }
      const r = hypot((f-.202)/.21,(v-.117)/.206);
      const a = atan2(v-.117,f-.202);
      rim = (1+.042*sin(a*14)-r)*.21;
      if (rim<0) return;
      const spot = hypot(f-.272,v-.177);
      if (spot<.066) return dot(spot<.03?'@':'o',spot<.032?pearl:gleam,.95);
      t = (a+PI)/tau;
    }
    const light = .72+.22*wing;
    if (rim<.017) return dot('o',gleam,light);
    if (rim<.064) {
      const seed = fore ? 64*f+33*v : 48*t;
      if (cos(seed)>.14) return dot('O',pearl,light);
      return dot('+',gleam,.4);
    }
    const vein = abs(sin(fore ? 13*t+3*f : 16*atan2(v+.02,f)));
    if (vein<.29) return dot(u<0?'\\':'/',gleam,.9);
    return dot(vein>.7?'%':'#',primary,light*(.83+rim*1.52));
  });
}

// Each pair emerges at a different angle. The inner arms hang low, while
// the outer arms can curl back towards the mantle.
function octopus(scene,time,phase) {
  const {unit,layer,sample,submerge,width:w,height:h,noise} = scene;
  const {primary,pearl,gleam} = layer.palette;
  const pulse = sin(2*time);
  const a = .61 + phase + time*.033;
  const length = sample ? unit : unit*.79;
  const x = sample ? w/2 : w/2+min(w*.353,w/2-length*.414)*cos(a);
  const y = sample ? h/2 : h/2+min(h*.329,h/2-length*.44)*sin(a)-.026*unit*pulse;
  const roll = .075*cos(time*.69);
  submerge(x,y,roll,length*.53,length*.54);
  const {fill,trace,cell} = artist(scene,x,y,roll,length,77);
  for (let arm=3;arm>=0;arm--) {
    for (const side of [-1,1]) {
      const offset = arm*1.57 + side*.83;
      const sway = 1.7*time + offset;
      const reach = .44 + .048*cos(sway*.51);
      const curl = (.63+.34*sin(sway*.68))*(arm%2 ? 1 : -1);
      const path = [[side*(.019+.035*arm),-.032]];
      // Integrate tangent angles to keep each segment attached as it bends.
      const steps = 48;
      for (let i=1;i<=steps;i++) {
        const f = i/steps, prev = path[i-1];
        const angle = .115+.353*arm + .41*sin(7.3*f-sway) + curl*5.8*f**4;
        path.push([prev[0]+side*sin(angle)*reach/steps, prev[1]+cos(angle)*reach/steps]);
      }
      const ribbons = max(1,round(.045/cell));
      for (let k=-ribbons;k<=ribbons;k++) {
        const strip = k/ribbons;
        trace(reach*1.32,t=>{
          const index=min(steps-1,Math.floor(t*steps));
          const [u,v]=path[index], [p,q]=path[index+1];
          const thickness = strip*(.043*(1-t)**1.3+.004)*steps/reach;
          const mix=t*steps-index;
          return [u+mix*(p-u)+side*thickness*(q-v),v+mix*(q-v)-side*thickness*(p-u)];
        },(t,mark)=>{
          const suckers = k===ribbons && cos(56*t+arm)>.01;
          const alpha = (1-.41*t) * (.91-.062*arm);
          if (suckers) return ['o',pearl,alpha];
          return [t>.76?mark:abs(strip)<.41?'%':'+',strip<-.48?primary:gleam,alpha];
        });
      }
    }
  }
  fill(.22,.46,(u,v,dot)=>{
    const b=abs(u);
    const bulb=hypot(u/(.183+.008*pulse),(v+.238)/(.211-.009*pulse));
    const face=hypot(u/.158,(v+.078)/.109);
    const eye=hypot((b-.093)/.047,(v+.096)/.045);
    if (eye<1) {
      if (eye<.68 && abs(v+.096)<.018) return dot('=',primary,1);
      return dot(eye>.82?'o':'@',pearl,.99);
    }
    if (min(bulb,face)>1) return;
    const grain=noise(round(64*u),round(64*v));
    if (face<1 && v>-.094) return dot(v>-.007?'o':'#',v>-.007?gleam:primary,.83);
    if (bulb>.925) return dot('o',gleam,.88);
    if (grain>.78 && (b>.102||v<-.324)) return dot('o',pearl,.81);
    const shine=clamp(1-hypot(u+.046,v+.31)*4.2);
    return dot(grain>.41?'%':'O',grain+shine*.57>.93?gleam:primary,.72+.29*shine+.14*grain);
  });
}

// Profile swimmers dip below the surface as they turn at the ends of
// their paths. Keep the editor sample fully visible, even during the turn.
function depthAtTurn(sample, angle) {
  if (sample) return 1;
  const t = clamp(abs(sin(angle)) / .133);
  return t*t*(3-2*t);
}

// A broad smiling face, feathery gill stalks and four splayed feet. A wave
// travels into the broad translucent dorsal fin towards the tip of the tail.
function axolotl(scene,time,phase) {
  const {unit,layer,sample,submerge,width:w,height:h,noise} = scene;
  const {primary,pearl,gleam,ink} = layer.palette;
  const a=2.39+phase-.081*time;
  const length=sample ? unit : unit*.90;
  const x=sample ? w/2 : w/2+min(w*.342,w/2-length*.38)*cos(a);
  const y=sample ? h/2 : h*(.5+.35*sin(a)+.021*sin(time*1.26));
  const dir=sample||sin(a)>0?1:-1;
  const angle=sample?0:-.115*cos(a)*dir+.039*sin(time*1.6);
  const beat=time*2.9;
  const depth=depthAtTurn(sample,a);
  submerge(x,y,angle,length*.65,length*.38,depth);
  const {fill,trace}=artist(scene,x,y,angle,length,84,depth);
  for (const side of [-1,1]) {
    for (const front of [true,false]) {
      const kick=sin(beat)*side*(front?1:-1);
      const u=(front ? .141:-.133)+side*.032, v=side<0 ? .051:.066;
      const reach=(front ? .049:-.087)+.03*kick;
      const leg=t=>[dir*(u+reach*t-.032*sin(t*PI)),v+.113*t+.022*side-.015*t*kick];
      for (const shift of [-.013,0,.013]) {
        trace(.156,t=>{const [p,q]=leg(t);return [p+shift,q];},
          ()=>['o',side<0?gleam:pearl,side<0 ? .52:.81]);
      }
      const [p,q]=leg(1);
      for (let toe=-1;toe<=1;toe++) {
        trace(.048,t=>[p+dir*t*(toe*.031+.013),q+t*(.046-.015*abs(toe))],()=>['+',pearl,.82]);
      }
    }
    for (let i=0;i<3;i++) {
      const fan=side*(.43+.68*i+.081*sin(beat+i));
      const base=.302+side*.122, stalk=.183-.014*i;
      const frill=t=>[dir*(base+stalk*t*sin(fan)+.015*sin(beat-3*t)*t),-.068-stalk*t*cos(fan)];
      trace(stalk,frill,()=>['#',primary,1]);
      for (let j=3;j<10;j+=2) {
        const [p,q]=frill(j/10);
        const length=.012+.024*sin(j*PI/10);
        for (const sign of [-1,1]) {
          trace(length,t=>[p+dir*length*t*sin(fan+sign*.95),q-length*t*cos(fan+sign*.95)],
            t=>[t>.72?'o':'%',t>.85?gleam:primary,1-.31*t]);
        }
      }
    }
  }
  fill(.65,.25,(u,v,dot)=>{
    u*=dir;
    const b=abs(u-.302);
    const face=hypot(b/.181,(v+.004)/.143);
    const grain=noise(round(u*60),round(v*60));
    if (face<=1) {
      const eye=hypot(b-.099,v+.021);
      if (eye<.031) return dot(eye<.021?'@':'o',eye<.021?ink:primary,1);
      if (b<.079 && abs(v-.057+2.9*b*b)<.009) return dot('_',primary,1);
      if (hypot(b-.131,v-.019)<.025) return dot('o',primary,.93);
      if (face>.90) return dot('o',gleam,.9);
      return dot(grain>.66?'%':'O',pearl,.76+.17*grain-v*.56);
    }
    if (u>.28 || u<-.622) return;
    const f=(.28-u)/.902;
    const tail=clamp((f-.34)/.66);
    const bend=.007+.114*tail**1.42*sin(beat-4.8*tail);
    const d=v-bend;
    const radius=.107*(1-tail**1.13)**.8;
    if (abs(d)<radius) {
      const highlight=abs(d)/radius;
      return dot(grain>.5?'o':'%',grain>.84||highlight>.84?gleam:pearl,.82-.3*highlight);
    }
    const edge=sin(PI*tail)**.8;
    if (abs(d)<radius+(d<0 ? .085:.042)*edge) return dot(grain>.25?'/':'+',gleam,.61);
  });
}

// Water dragon in profile. The body wave runs from nape to tail. Limbs,
// whiskers, antlers and mane all attach to that same moving spine.
function dragon(scene,time,phase) {
  const {unit,layer,sample,submerge,width:w,height:h,noise} = scene;
  const {primary,pearl,gleam,ink} = layer.palette;
  const a = -1.51+phase+.083*time;
  const length = sample ? unit : unit*1.15;
  const dir = sample||sin(a)<0 ? 1 : -1;
  const rx = max(0,min(w*.356,w/2-length*.52));
  const x = sample ? w/2 : w/2+rx*cos(a);
  const y = sample ? h/2 : h*(.5+.346*sin(a));
  const roll = sample ? -.036 : .24*cos(a)*dir;
  const wave = 2.28*time;
  const head = -.049+.028*sin(wave);
  const spine = u=>{
    const t = .325-u;
    return head*clamp(1-6*t)+sin(wave-13*t)*.113*clamp(t*6.5);
  };
  const face=(u,v)=>[dir*u,v+head];
  const depth=depthAtTurn(sample,a);
  submerge(x,y,roll,length*.74,length*.275,depth);
  const {fill,trace} = artist(scene,x,y,roll,length,102,depth);
  // Flame-shaped tail fan.
  for (let i=-3;i<=3;i++) {
    trace(.184,t=>[dir*(-.535-.152*t+.014*abs(i)*t),spine(-.535)+i*.018*t+.055*t*sin(wave-3*t-10+i*.16)],
      (t,mark)=>[t>.72?mark:'o',i===0?pearl:i%2?primary:gleam,.95-.47*t]);
  }
  for (const anchor of [-.27,.142]) {
    const kick=sin(wave-13*(.325-anchor));
    const elbow=anchor>.1?1:-1;
    const root=spine(anchor);
    const foot=anchor+.043*elbow+.035*kick;
    for (const side of [-1,0,1]) {
      trace(.174,t=>[dir*(anchor+(foot-anchor)*t-.044*sin(t*PI)+.011*side),
        root+.136*t+.019*t*kick],
        (t,mark)=>[t>.89?mark:'o',side?primary:gleam,.91]);
      trace(.055,t=>[dir*(foot+.041*t),root+.136+.019*kick+.026*t*side+.009*sin(t*PI)],
        ()=>['+',pearl,.88]);
    }
  }
  for (const side of [-1,1]) {
    const horn = t=>face(.36+side*.041-.13*t,-.05-.104*t-.035*t*t+.011*sin(7*t));
    trace(.22,horn,(t,mark)=>[t>.65?mark:'O',pearl,.9]);
    for (const start of [.33,.68]) {
      const [p,q]=horn(start);
      trace(.062,t=>[p-dir*t*.011,q-.06*t],()=>['+',pearl,.83]);
    }
  }
  for (let i=0;i<9;i++) {
    const base=i*.02-.096;
    trace(.179,t=>face(.348-.154*t+.009*cos(i),base+.047*t*sin(i*.46-t*4+wave)+base*t*.44),
      (t,mark)=>[t>.78?mark:'%',i%3===1?primary:gleam,1-.53*t]);
  }
  fill(.57,.235,(u,v,dot)=>{
    u*=dir;
    const b=v-head;
    const brow=hypot((u-.369)/.106,b/.096);
    const snout=hypot((u-.46)/.099,(b-.029)/.061);
    const grain=noise(round(u*91),round(v*82));
    if (min(brow,snout)<1) {
      const eye=hypot(u-.403,b+.015);
      if (eye<.027) return dot(eye<.012?'@':'O',eye<.012?ink:pearl,1);
      if (u>.354 && u<.432 && abs(b+.047-.48*(u-.39))<.012) return dot('#',pearl,.99);
      if (hypot(u-.512,b-.007)<.015) return dot('@',ink,1);
      if (u>.416 && abs(b-.052+.048*(u-.45))<.009) return dot('=',pearl,.9);
      if (b>.056) return dot('o',pearl,.72);
      return dot(grain>.55?'O':'#',snout<1||grain>.75?gleam:primary,.97);
    }
    if (u<-.558 || u>.361) return;
    const t=clamp((.325-u)/.883);
    const dy=v-spine(u);
    const radius=(.066-.048*t**1.88)*(1+.2*abs(cos(wave-11.48*t)));
    const d=dy/radius;
    if (d< -1 && d> -1.66+.32*sin(127*u+18*v)) {
      return dot(d< -1.4?'/':'o',gleam,.79);
    }
    if (abs(d)>1) return;
    if (d>.48) return dot(sin(169*u)<0?'=':'o',pearl,.83-.13*t);
    const scale=cos(167*u+sin(6*d));
    if (scale<-.58 || d<-.78) return dot('o',gleam,.86);
    return dot(grain>.6?'%':'#',primary,1-.12*t);
  });
  for (const side of [-1,1]) {
    trace(.29,t=>face(.49+.149*sin(t*3.51)-.02*t,.027+side*(.021+.138*t)+.047*t*sin(7*t-wave)),
      (t,mark)=>[t<.15?'o':mark,pearl,.97-.27*t]);
  }
}

const creatures = {manta,octopus,axolotl,butterfly,dragon};
export function drawCreature(scene) {
  const count = scene.sample ? 1 : scene.layer.count;
  const draw = creatures[scene.type];
  scene.ctx.save();
  for (let i=0;i<count;i++) {
    draw(scene,scene.layer.time+i*1.71,tau*i/count);
  }
  scene.ctx.restore();
}
