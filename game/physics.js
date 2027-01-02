// Metres from the pin, x across the sheet, y along it. The delivery
// begins with 5.4 m left. Integrate the last partial step exactly.
const radius=.145, drag=.42, start=5.4, hz=120, length2=Math.hypot;
// Swept ice has 17% less friction and 36% less curl. The brush comes down
// 35 cm out, so a tap on Throw never sweeps, and lifts at the tee line.
const sweptDrag=.83, sweptCurl=.64, brushDown=.35-start;
// run counts the metres a stone has travelled.
function granite(team,x,y){
  return {team,x,y,vx:0,vy:0,bend:0,spin:0,angle:x*4+y*3,run:0};
}
function deliver(team,{x,y,curl,weight}){
  // Solve a circular arc through the intended draw point, then add
  // optional running distance beyond it for raises or takeouts.
  const chord=length2(x,y+start), bend=curl*.172;
  const half=Math.asin(chord*bend/2);
  const heading=Math.atan2(x,y+start)-half;
  const speed=Math.sqrt(2*drag*((bend?2*half/bend:chord)+weight));
  return {...granite(team,0,-start),bend,spin:curl,angle:0,
    vx:Math.sin(heading)*speed,vy:Math.cos(heading)*speed};
}
function moveRock(s,swept){
  const speed=length2(s.vx,s.vy);
  if(!speed)return;
  const friction=drag*(swept?sweptDrag:1);
  const next=Math.max(0,speed-friction/hz);
  const travel=(speed+next)*.5*Math.min(1/hz,speed/friction);
  const heading=Math.atan2(s.vx,s.vy);
  const turn=travel*s.bend*(swept?sweptCurl:1);
  s.x+=travel*Math.sin(heading+turn*.5);
  s.y+=travel*Math.cos(heading+turn*.5);
  s.angle+=travel*s.spin*1.24;
  s.run+=travel;
  s.vx=next*Math.sin(heading+turn);
  s.vy=next*Math.cos(heading+turn);
}
function impact(a,b){
  const x=b.x-a.x,y=b.y-a.y,d=length2(x,y);
  if(d>=2*radius)return 0;
  const u=d?x/d:1,v=d?y/d:0, overlap=radius-d/2;
  a.x-=overlap*u; a.y-=overlap*v;
  b.x+=overlap*u; b.y+=overlap*v;
  // Equal mass granite, normal restitution .94. Preserve tangential motion.
  const impulse=.97*((a.vx-b.vx)*u+(a.vy-b.vy)*v);
  if(impulse<=0)return 0;
  a.vx-=impulse*u; a.vy-=impulse*v;
  b.vx+=impulse*u; b.vy+=impulse*v;
  a.bend=b.bend=0;
  a.hit=b.hit=true;
  return impulse;
}
// One tick for every stone. The thrown stone is last. shock is the loudest
// contact, clash the hardest one that involved the thrown stone.
function advance(rocks,brush){
  const shooter=rocks.at(-1);
  shooter.swept=!!(brush&&!shooter.hit&&!shooter.out&&shooter.y>brushDown&&shooter.y<0);
  for(const s of rocks)if(!s.out) moveRock(s,s===shooter&&s.swept);
  let shock=0,clash=null;
  for(let i=0;i<rocks.length;i++)for(let j=i+1;j<rocks.length;j++){
    const a=rocks[i],b=rocks[j];
    if(a.out||b.out)continue;
    const power=impact(a,b);
    shock=Math.max(shock,power);
    if(b===shooter&&power>(clash?.power??0))clash={x:(a.x+b.x)/2,y:(a.y+b.y)/2,power};
  }
  let rolling=false;
  for(const s of rocks){
    if(Math.abs(s.x)+radius>=2.375||s.y-radius>1.83||s.y< -start-radius)s.out=true;
    if(!s.out&&(s.vx||s.vy))rolling=true;
  }
  return {rolling,shock,clash};
}
// Run the same ticks ahead of time. With brush the stone is swept all the way.
function forecast(board,side,plan,trace=false,brush=false){
  const shot=deliver(side,plan), rocks=[...board.map(r=>({...r})),shot], path=[];
  const branches=board.map(()=>[]);
  for(let tick=0;tick<1800;tick++){
    if(trace&&tick%4===0&&!shot.hit&&!shot.out) path.push({...shot});
    const result=advance(rocks,brush);
    if(trace&&tick%4===0)for(let i=0;i<board.length;i++){
      if(rocks[i].hit&&!rocks[i].out)branches[i].push({...rocks[i]});
    }
    if(!result.rolling)break;
  }
  return {path,branches,rocks:rocks.filter(s=>!s.out),shot};
}
