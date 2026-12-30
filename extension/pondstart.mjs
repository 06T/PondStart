// 126 × 28 character grid shared by the new-tab canvas and logo editor.
// Each bit is two columns and two rows of ink. The crest is drawn verbatim.
const letters={
 P:[62,51,51,62,48,48,48],
 O:[30,51,51,51,51,51,30],
 N:[51,59,59,63,55,55,51],
 D:[60,54,51,51,51,54,60],
 S:[31,48,48,30,3,3,62],
 T:[63,63,12,12,12,12,12],
 A:[30,51,51,63,51,51,51],
 R:[62,51,51,62,54,51,51]
};

export const koi=[
 '                __..--,            ',
 '   .             _/##/___          ',
 '  \\#+-.      .-+%%%######@%+-.     ',
 '   \\###\\_.-+##%%%@@@##%@@%####\\    ',
 '    >###%####%%%@@@@##%@@@###o#>   ',
 '   /###/  -+%%%@@@@%##%@@%###-/    ',
 '  /#.-       -+%@@@%######+-       ',
 '  -             --+%@@\\--          ',
 '                    -+%\\           '
];

export function pondStartMark(){
 const cells=[];
 function ink(x,y,ch,tone,coverage=1){
  if(ch!==' ')cells.push({x:(x+.5)*8,y:(y+.5)*12,ch,tone,coverage});
 }
 koi.forEach((row,y)=>[...row].forEach((ch,x)=>
  ink(x+45,y+1,ch,'@%o'.includes(ch)?.9:ch==='#'?.17:.44)));
 for(const side of [-1,1]){
  for(let x=0;x<41;x++){
   const at=side===1?83+x:42-x;
   const fade=1-x/45;
   ink(at,6,x%8<5?'~':'-',.45,fade);
   if(x<26)ink(at,8,x%7<4?'-':'.',.8,fade*.6);
   if(x<14)ink(at,4,'.',.8,fade*.65);
  }
 }
 [...'PONDSTART'].forEach((letter,i)=>{
  const rows=letters[letter];
  for(let y=0;y<14;y++)for(let x=0;x<12;x++){
   if(!(rows[y>>1]&(32>>(x>>1))))continue;
   const edge=y===0||!(rows[(y-1)>>1]&(32>>(x>>1)));
   const ch=edge?'=':'@#%#'[(x+3*y+i)%4];
   ink(1+i*14+x,11+y,ch,i<4?.92:edge||y<3?.4:.18);
  }
 });
 return cells;
}
