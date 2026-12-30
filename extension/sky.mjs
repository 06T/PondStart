// Weather is a separate layer of the water. Use the pond clock and glyph
// scale so still frames, play/pause and reduced motion all agree.
export function drawSky({ctx,width:w,height:h,glyph,noise,sky,time:t,dx}){
 const {min,max,round,sin,cos,PI,abs}=Math;
 const {kind,day,wind,angle,heavy,code,rain,snow,fog,cloud,light,windLines,manual}=sky;
 const storm=rain>0&&kind==='storm',drizzle=kind==='drizzle';
 // Distribute intensity across density and opacity. This keeps a light
 // shower sparse while limiting glyph counts at the highest settings.
 const density=n=>Math.sqrt(n),alpha=n=>Math.min(1.6,Math.sqrt(n));
 const span=min(w,h),scale=min(1.5,max(.85,dx/4));
 const breeze=min(1,wind/42);
 // Wind direction is the bearing the wind comes from.
 const vx=-sin(angle*PI/180)*breeze,vy=cos(angle*PI/180)*breeze;
 const wrap=(x,size)=>(x%size+size)%size;
 const color=day?'#c2deed':'#abc9ee';
 const area=min(2.3,max(.3,w*h/1050000));
 const margin=(x,y)=>min(1,max(.12,Math.hypot((x/w-.5)*2,(y/h-.5)*2)*1.65-.42));
 ctx.save();
 ctx.font=(10*scale)+'px Consolas, monospace';

 // Broken reflections on open water, warm by day and silver at night.
 if(light){
  const tint=day?'#ffdd93':'#abcaff';
  const cx=w*(day?.76:.24),cy=h*.22;
  const glow=ctx.createRadialGradient(cx,cy,0,cx,cy,span*.49);
  glow.addColorStop(0,tint+'27');glow.addColorStop(1,tint+'00');
  ctx.fillStyle=glow;
  ctx.globalAlpha=min(1,light*(code===2?.44:.76));
  ctx.fillRect(0,0,w,h);
  for(let i=0;i<65*area*density(light);i++){
   const d=noise(i,2);
   const x=cx+(noise(i,73)-.5)*span*(.14+d*.32)+10*scale*sin(i+t*1.2);
   const y=cy+span*(d*.52-.1)+4*cos(i+t);
   const shine=(.5+.5*sin(i*8+t*(1.3+breeze)))**3;
   glyph(x,y,shine>.94?'+':'_'.repeat(2+round(6*noise(i,5))),tint,
    (.12+shine*.45)*(1-d)*(code===2?.62:1)*alpha(light));
  }
 }
 function veil(opacity,high){
  if(!opacity)return;
  for(let i=0;i<7;i++){
   const x=w*(noise(i,8)+.13*sin(t*.075+i));
   const y=h*noise(i,9)*(high?.66:1)+span*.05*sin(i+t*.13);
   ctx.save();ctx.translate(x,y);ctx.scale(1,high?.52:.28);
   const haze=ctx.createRadialGradient(0,0,0,0,0,w*.48);
   haze.addColorStop(0,color);haze.addColorStop(1,color+'00');
   ctx.fillStyle=haze;ctx.globalAlpha=min(.44,opacity);
   ctx.fillRect(-w*.5,-w*.5,w,w);ctx.restore();
  }
 }
 veil(fog*.18,false);
 veil(cloud*(code===2?.044:.08)+(storm?rain*.11:0),true);
 if(windLines||fog){
  const level=max(windLines,fog);
  for(let i=0;i<55*area*density(level);i++){
   const x=wrap(w*noise(i,55)+t*(vx*70+6),w+110)-55;
   const y=wrap(h*noise(21,i)+vy*18*t,h);
   const a=margin(x,y)*(.5+.45*sin(t*1.2+i))*(fog?.23:manual?.38:breeze*.16);
   glyph(x,y,'~'.repeat(2+round(noise(i,2)*6)),color,a*alpha(level));
  }
 }
 if(snow){
  for(let i=0;i<(!manual&&heavy?155:code===71?54:92)*area*density(snow);i++){
   const z=.45+noise(5,i);
   const y=wrap(h*noise(i,42)+t*(35+9*vy)*z,h+20)-10;
   const x=wrap(w*noise(i,59)+sin(i+t*.95)*14+vx*t*z*58,w+20)-10;
   glyph(x,y,i%7===0?'*':i%3===0?'+':'.','#edf6ff',z*.51*margin(x,y)*alpha(snow));
  }
 }
 if(rain){
  const amount=drizzle?42:heavy?136:code===61?60:90;
  for(let i=0;i<amount*area*density(rain);i++){
   const cycle=t*(.54+noise(i,27)*.54)*(storm?1.22:1)+noise(i,44);
   const n=Math.floor(cycle),age=cycle-n;
   const x=w*noise(i+4,n+7),y=h*noise(n+1,i+9);
   const opacity=margin(x,y)*(drizzle?.32:storm?.68:.5)*alpha(rain);
   if(age<.42){
    const fall=(.42-age)*span*(drizzle?.46:.82);
    const xx=x-fall*vx*.48,yy=y-fall;
    const stroke=drizzle?"'":abs(vx)<.2?'|':vx>0?'\\':'/';
    glyph(xx,yy,stroke,color,opacity);
    if(heavy||rain>1.4)glyph(xx-4*vx,yy-9,stroke,color,opacity*.52);
   }else{
    // Each drop lands at the center of its own expanding ellipse.
    const u=(age-.42)/.58;
    const r=scale*(drizzle?13:heavy?33:23)*Math.sqrt(u);
    const steps=6+round(r*.48);
    for(let j=0;j<steps;j++){
     const a=j*2*PI/steps;
     glyph(x+cos(a)*r,y+sin(a)*r*.46,abs(sin(a))>.65?'-':'.',color,opacity*(1-u));
    }
   }
  }
 }
 ctx.restore();
}
