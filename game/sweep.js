// Everything the brush leaves on the overhead sheet: the polished wake behind
// the stone, the fresh lane ahead of it and the pair of sweepers.
function brushWake(frames,count){
  const rng=randomSource(253),path=[];
  for(let i=0;i<=count;i+=2){
    const s=frames[i].at(-1);
    if(s.hit||s.out)break;
    path.push({x:SX(s),y:SY(s),swept:s.swept});
  }
  c.save();c.lineCap='round';c.lineJoin='round';
  function stroke(offset,width,col,onlySwept){
    c.beginPath();let pen=false;
    for(const p of path){
      if(onlySwept&&!p.swept){pen=false;continue}
      if(pen)c.lineTo(p.x,p.y+offset);
      else c.moveTo(p.x,p.y+offset);
      pen=true;
    }
    c.lineWidth=width;c.strokeStyle=col;c.stroke();
  }
  stroke(0,43,'#2e71bb40',false);
  stroke(0,55,'#00649c88',true);
  stroke(0,48,'#05cbe6ca',true);
  stroke(0,30,'#39fff5c9',true);
  for(const off of [-23,-16,-8,1,11,18,24])stroke(off,1+rng()*3,'#f7ffffaa',true);
  // Sheen: light off the wet ice, strongest just behind the stone.
  const head=path.at(-1).x,shine=gradient(head-620,0,head,0,'#ffffff00','#ffffff80','#fffffff5');
  stroke(-11,10,shine,true);stroke(9,4,shine,true);
  for(const p of path)if(p.swept){
    const side=rng()>.5?1:-1;
    const y=p.y+side*(16+rng()*18);
    line(p.x,y,p.x-8-rng()*20,y+side*6,'#f4ffffbf',1+rng()*2);
    disc(p.x,y+side*rng()*10,1+rng()*2,'#fff');
  }
  c.restore();
}
// The lane the brushes are polishing, 66 cm along the line the stone is about
// to take. Curl depends on distance, not speed, so a faster copy finds it.
function brushLane(s,tick){
  const speed=length2(s.vx,s.vy);
  if(!s.swept||s.hit||s.out||!speed)return;
  const lead={...s,vx:s.vx/speed*2,vy:s.vy/speed*2},lane=[];
  while(lead.run<s.run+.66){
    lane.push({x:SX(lead),y:SY(lead)});
    for(let i=0;i<3;i++)moveRock(lead,true);
  }
  const near=lane[0],far=lane.at(-1);
  c.save();c.lineCap=c.lineJoin='round';
  for(const [width,bright,clear]of[[60,'#00c8eab8','#00c8ea00'],[46,'#a6fff6f2','#a6fff600'],[22,'#ffffff','#ffffff00']]){
    c.beginPath();for(const p of lane)c.lineTo(p.x,p.y);
    c.strokeStyle=gradient(near.x,near.y,far.x,far.y,bright,bright,clear);c.lineWidth=width;c.stroke();
  }
  // Glints slide down the lane, away from the stone.
  for(let i=0;i<4;i++){
    const p=lane[Math.floor((i/4+tick*.011)%1*lane.length)];
    line(p.x-7,p.y+17,p.x+7,p.y-17,'#ffffffd8',2.5);
  }
  c.restore();
}
// A moving pair of sweepers in a local frame along the rock's tangent.
function drawSweepers(s,tick){
  if(s.hit||s.out||s.y>=0)return;
  c.save();c.translate(SX(s),SY(s));c.rotate(Math.atan2(s.vx,s.vy));
  const rng=randomSource(131+tick),hot=s.swept;
  c.lineCap='round';
  for(const side of [-1,1]){
    c.save();c.scale(1,side);c.translate(side===1?70:37,0);
    const step=Math.sin(tick*.091+side),swing=hot?Math.sin(tick*.25)*20:15;
    const dark='#081938',snow='#eefaff',jersey=colors[s.team],shade=s.team?'#bb6005':'#a40729';
    function limb(a,b,x,y,r,col){
      line(a,b,x,y,dark,r+3);line(a,b,x,y,col,r);
    }
    c.shadowColor='#07193488';c.shadowOffsetY=6;c.shadowBlur=7;
    const back=93+4*step;
    for(const k of [-1,1]){
      const heel=-42+step*25*k,foot=back+k*17;
      limb(heel-7,foot,heel+11,foot+3,14,snow);
      limb(heel-7,foot,heel+9,foot,13,'#12213c');
      limb(heel,foot,-14+step*18*k,back+14*k,16,'#172e50');
      limb(-14+step*18*k,back+14*k,-6,back,18,'#1e3553');
      line(heel,foot-6,heel+8,foot-4,'#bacde0',2);
    }
    c.shadowBlur=4;
    limb(-11,back+4,7,back-28,40,shade);
    limb(-7,back+1,6,back-27,36,jersey);
    line(-21,back-9,9,back+4,snow,4);
    line(-21,back-15,10,back-2,shade,3);
    const pad=hot?swing:31;
    line(0,pad,-36,119,dark,6);line(0,pad,-36,119,'#bdedff',2.5);
    for(const k of [-1,1]){
      const x=k*20+6,y=back-24+k*4,armY=pad+(k===1?37:67);
      const hand=-36*(armY-pad)/(119-pad);
      limb(x,y,x+k*6,armY+12,15,jersey);
      line(x+k*3,(y+armY+12)/2,x+k*4,(y+armY+12)/2-3,snow,15);
      limb(x+k*6,armY+12,hand,armY,11,shade);
      disc(hand,armY,8,dark);
    }
    box(-7,pad-17,14,34,5,dark);box(-5,pad-14,10,28,4,hot?'#3dffea':'#ffde4b');
    line(0,pad-10,0,pad+10,snow,2);
    c.shadowColor='transparent';
    disc(8,back-34,17,dark);disc(10,back-40,13,'#ffc58c');
    disc(8,back-36,15,gradient(-1,back-50,19,back-27,'#4d6686','#1b3050','#06142b'));
    line(-4,back-43,21,back-40,snow,4);line(-4,back-39,21,back-36,jersey,3);
    disc(6,back-31,6,snow);
    if(hot)for(let i=0;i<33;i++)disc(rng()*34-22,pad+rng()*55-27,rng()*2.6,'#fffe');
    c.restore();
  }
  c.restore();
}
