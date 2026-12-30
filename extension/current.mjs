// PondStart's water surface, koi and plants. Draw every cell upright, with
// the animal's geometry evaluated in a local frame along its swimming path.
const {PI,cos,sin,atan2,abs,min,max,hypot,sqrt,floor}=Math;
const turn=2*PI;

export function water({ctx,width:w,height:h,glyph,noise,time:t,light,palette,ripples}){
 ctx.save();
 if(light){
  const {gold,night,x,strength,reflections}=light;
  const color='#'+[255,228,168].map((day,i)=>{
   const base=day*(1-night)+[124,160,255][i]*night;
   return Math.round(base*(1-gold)+[255,173,96][i]*gold).toString(16).padStart(2,'0');
  }).join('');
  const wash=ctx.createLinearGradient(0,0,w*.2,h);
  wash.addColorStop(0,'#5576e6');wash.addColorStop(1,'#241658');
  ctx.globalAlpha=.13*night*strength;
  ctx.fillStyle=wash;ctx.fillRect(0,0,w,h);
  const cx=w*x,cy=h*.22;
  const glow=ctx.createRadialGradient(cx,cy,0,cx,cy,max(w,h)*.55);
  glow.addColorStop(0,color);glow.addColorStop(.48,color+'5a');glow.addColorStop(1,color+'00');
  ctx.globalAlpha=(.17+gold*.16)*strength;
  ctx.fillStyle=glow;ctx.fillRect(0,0,w,h);
  if(reflections){
   ctx.font='12px Consolas, monospace';
   for(let i=0;i<96;i++){
    const r=noise(i,18),j=noise(32,i);
    const px=cx+w*.32*(j-.5)*(.25+r)+sin(t*.8+i)*11;
    const py=h*(.04+r*.57)+sin(t*.7+i*4)*4;
    glyph(px,py,i%3?'~~':'-=--',color,strength*(.32+.2*sin(t*1.6+i))*(1-r));
   }
  }
 }
 ctx.font='11px Consolas, monospace';
 for(let i=0;i<min(100,w*h/12000);i++){
  const row=noise(i,7);
  const px=w*noise(i,10)+sin(t*.22+i)*19;
  const py=row*h+cos(px*.023+t*.35)*4;
  glyph(px,py,i%4?'..':'-  -',palette.pearl,.055+.035*sin(i+t));
 }
 for(const wave of ripples){
  const age=t-wave.born;
  if(age>=2.4)continue;
  const x=wave.u*w,y=wave.v*h;
  for(const lag of [0,.34,.7]){
   if(age<lag)continue;
   const radius=12+84*Math.sqrt(age-lag);
   for(let a=0;a<turn;a+=10/radius){
    glyph(x+radius*cos(a),y+.62*radius*sin(a),abs(cos(a))>.85?'·':'~',palette.pearl,(1-age/2.4)*.57);
   }
  }
 }
 ctx.restore();
}

export function koi(scene){
 const {layer,width:w,height:h,unit,portrait,sample,grid,glyph,submerge}=scene;
 const {primary,pearl,ink,gleam,shade}=layer.palette;
 for(let i=0;i<(sample?1:layer.count);i++){
  const t=layer.time;
  const offset=layer.count===3?[.15,.59,scene.hasDragon?-.34:-.06][i]:.29;
  const a=turn*(i/max(1,layer.count))+offset+t*(.064+.009*(i%4));
  const u=sample?0:.35+.055*sin(a*3+i*4);
  const v=sample?0:.355+.035*cos(a*2+i);
  const x=w*(.5+u*cos(a)),y=h*(.5+v*sin(a));
  const theta=sample?-.03:atan2(h*(v*cos(a)-.07*sin(2*a+i)*sin(a)),w*(.165*cos(3*a+i*4)*cos(a)-u*sin(a)));
  const c=cos(theta),s=sin(theta);
  const length=unit*(sample?1.14:portrait?1.05:.9+.09*cos(i*4));
  const beat=2.75*t+i*1.72;
  submerge(x,y,theta,length*.55,length*.17,.85);
  // Longitudinal position q goes from the nose (0) to the fork (1).
  grid(x,y,length*(.56*abs(c)+.31*abs(s)),length*(.56*abs(s)+.31*abs(c)),(px,py,dx,dy)=>{
   const q=.48-(dx*c+dy*s)/length;
   if(q<0||q>1)return;
   const bend=(.013+.112*q*q)*sin(beat-6.2*q);
   const d=(dy*c-dx*s)/length-bend,side=abs(d);
   const z=q/.82;
   const thick=q<=.82?.167*sqrt(max(0,4*z*(1-z)))*(1-.79*z)+.012:0;
   const flank=side/max(thick,.001);
   const fin=q>.23&&q<.46&&side<.103+.098*sin((q-.23)*PI/.23)*(.85+.13*sin(beat));
   const tail=(q-.715)/.285;
   const fan=tail>0&&side<.02+tail*.132&&side>max(0,(tail-.53)*.235);
   if(flank>1&&!(fin||fan))return;
   const emit=(letter,color,alpha)=>glyph(px,py,letter,color,alpha);
   if(flank>1){
    const ray=fan?side/(.12+tail):side-q*.39;
    emit(d>0?'/':'\\',cos(ray*172)>.3?gleam:pearl,.46+.28*cos(ray*110));
    return;
   }
   if(hypot((q-.092)*1.1,side-.061)<.021){emit('@',ink,1);return;}
   const pigment=sin(19*q+3*i)+cos(34*d+q*9)+.48*sin(47*q-24*d);
   const stripe=abs(q-.35)<.16&&sin(d*61+i)>0;
   const spot=pigment>.15||q<.14&&side<.045;
   const color=flank>.89?shade:spot?(flank<.42?gleam:primary):stripe?ink:pearl;
   const letter=flank>.89?'.':flank>.68?'+':spot?'#':q<.18?'@':flank<.24?'O':'o';
   emit(letter,color,.96-.24*flank);
  });
 }
}

export function lilies({layer,width:w,height:h,unit,grid,glyph,sample,submerge,hasDragon}){
 const {leaf,primary,pearl,gleam}=layer.palette;
 for(let i=0;i<(sample?1:layer.count);i++){
  const a=hasDragon&&i<4?[1.58,.7,3.37,5.61][i]:i*2.4-1.75;
  const x=w*(sample?.5:.5+.36*cos(a))+(sample?0:6*sin(layer.time*.34+i));
  const y=h*(sample?.5:.5+.35*sin(a))+3*cos(layer.time*.47+i);
  const r=unit*(sample?.38:.23+.045*cos(5*i));
  submerge(x,y,0,r*1.11,r*.93,.64);
  grid(x,y,r,r*.82,(px,py,dx,dy)=>{
   const p=dx/r,q=dy/(r*.82),d=hypot(p,q);
   const angle=atan2(q,p)+a+.09*sin(layer.time*.51+i);
   const f=hypot(p-.24,q+.2),b=atan2(q+.2,p-.24);
   if(f<.08)glyph(px,py,'*',pearl,1);
   else if(f<.23+.16*cos(4*b)**2)glyph(px,py,f<.19?'@':'+',f<.22?gleam:primary,.97);
   else if(d<.97+.025*sin(angle*13)&&cos(angle)<.91)
    glyph(px,py,d>.9?'o':sin(6*angle)>.86?'+':'.',leaf,.44+.34*d);
  });
 }
}

// Seasonal particles share the pond's playback clock. Stable seeds avoid
// popping when strength changes or a paused pond is redrawn.
export function drift({ctx,width:w,height:h,noise,glyph,season,active,ticks,light}){
 const wrap=(x,range)=>(x%range+range)%range;
 ctx.save();ctx.textAlign='center';ctx.textBaseline='middle';
 for(const id of active){
  const power=season[id].amount/100;
  const count=Math.ceil(min(135,max(23,w*h/17500))*power);
  const t=ticks,glow=id==='fireflies';
  const colors={petals:['#ff94bc','#ffcedd'],leaves:['#f17b43','#efb957'],snow:['#eefaff','#c4e0ff'],fireflies:['#cfff73','#ffdf85']}[id];
  for(let i=0;i<count;i++){
   const seed=i+id.charCodeAt(0)*301+id.length*71;
   const r=noise(seed,4),speed=.6+noise(77,seed);
   const phase=t*speed+seed;
   const y=glow?noise(seed,10)*h+22*cos(phase*.62):wrap(h*noise(seed,10)+t*(id==='snow'?33:24)*speed,h+48)-24;
   const x=wrap(w*r+sin(phase*.53)*22+(glow?42*cos(phase*.17):t*9),w+48)-24;
   const tint=colors[i%2];
   const edge=h>400?min(1,max(.12,(min(y,h-y)-26)/54)):1;
   const focus=h>400?max(.06,min(1,(hypot(x/w-.5,(y/h-.5)*.72)-.15)*5)):1;
   const opacity=(.59+speed*.21)*focus*edge*min(1,sqrt(power));
   if(glow){
    const flash=.16+.84*(.5+.5*cos(phase*1.65))**3;
    const gradient=ctx.createRadialGradient(x,y,0,x,y,14);
    gradient.addColorStop(0,tint+'bd');gradient.addColorStop(1,tint+'00');
    ctx.fillStyle=gradient;ctx.globalAlpha=flash*opacity*.62;ctx.fillRect(x-14,y-14,28,28);
    ctx.font='bold 12px Consolas, monospace';
    glyph(x,y,flash>.82?'*':'o',tint,opacity*flash*(light?.night===undefined?1:.62+.5*light.night));
   }else{
    const side=sin(phase)>.04;
    ctx.font=(9+floor(speed*3))+'px Consolas, monospace';
    if(id==='snow')glyph(x,y,i%4?'+':'*',tint,opacity*.77);
    if(id==='petals')glyph(x,y,side?"'o":'o,',tint,opacity);
    if(id==='leaves')glyph(x,y,side?'<//':'\\\\>',tint,opacity);
   }
  }
 }
 ctx.restore();
}
