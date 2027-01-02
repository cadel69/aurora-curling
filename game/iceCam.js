// Perspective ice camera. Scan the overhead sheet at constant depth per
// row. Project the granite profile and rotating handle in the same space.
function polarNight(){
  const sky=surface(1280,800),rng=randomSource(3890);
  c=sky.getContext('2d');
  box(0,0,1280,800,0,gradient(0,0,0,355,'#040926','#102764','#4067a4','#ffaa91'));
  for(let i=0;i<550;i++)disc(rng()*1280,rng()*280,rng()*1.3,'#ffffffcf');
  c.globalCompositeOperation='lighter';
  for(let band=0;band<3;band++)for(let x=0;x<1280;x++){
    const y=90+band*38+42*Math.sin(x*.007+band)+25*Math.sin(x*.015+band*.5)+rng()*2;
    const shift=-(x-640)*.08+30;
    const col=band===1?'#14ff8d':'#5525b9';
    const top=y-120-rng()*75;
    line(x,y,x+shift,top,gradient(x,y,x+shift,top,col+'08',col+'72',col+'43',col+'18',col+'00'),1.25);
  }
  c.globalCompositeOperation='source-over';
  disc(998,111,33,'#f3ffff');disc(1008,103,30,'#618ec0');
  for(let j=0;j<2;j++){
    for(let x=-80;x<1350;x+=87){
      const y=132+rng()*91+j*60;
      c.fillStyle=j?'#123255':'#37518e';
      c.beginPath();c.moveTo(x-155,335);c.lineTo(x,y);c.lineTo(x+171,335);c.fill();
      c.fillStyle=j?'#6595bb':'#a1d4fb';
      c.beginPath();c.moveTo(x,y);c.lineTo(x+74,y+(335-y)*.435);
      c.lineTo(x+30,y+29);c.lineTo(x+38,y+47);c.lineTo(x+7,y+16);c.lineTo(x-15,y+39);c.fill();
    }
  }
  for(let x=0;x<1300;x+=5){
    const y=223+rng()*80;
    for(let j=0;j<4;j++){
      const r=5+j*4;
      c.fillStyle='#051d39';c.beginPath();c.moveTo(x-r,y+21+j*15);c.lineTo(x,y+j*15);c.lineTo(x+r,y+21+j*15);c.fill();
    }
  }
  for(let x=0;x<1300;x+=16){
    const y=262+26*Math.abs(Math.sin(x*Math.PI/320));
    c.shadowColor='#ffbb49';c.shadowBlur=10;disc(x,y,2.4,'#ffeba6');
  }
  c.shadowBlur=0;
  const mist=surface(1280,190),mc=mist.getContext('2d');
  mc.filter='blur(4px)';mc.drawImage(sky,0,0);
  c.save();c.globalAlpha=.61;c.drawImage(mist,0,0);c.restore();
  c=ctx;return sky;
}
const sky=polarNight(),floorMap=surface(800,1280);
{
  const b=floorMap.getContext('2d');b.translate(0,1280);b.rotate(-Math.PI/2);b.drawImage(ice,0,0);
}
function graniteTexture(){
  const img=surface(320,220),rng=randomSource(76);
  c=img.getContext('2d');
  for(let i=0;i<14500;i++)disc(rng()*320,rng()*220,rng()*1.8,i%2?'#06133385':'#e1f2ff9e');
  c=ctx;
  return img;
}
const graniteMap=graniteTexture();
function granite3D(s,project){
  const o=project(s.x,s.y,0);
  const scale=o.scale;
  c.save();
  c.shadowColor='#03173899';c.shadowBlur=scale*.038;
  disc(o.x,o.y,scale*.153,'#091733b0',scale*.057);
  c.shadowBlur=0;
  const profile=[[0,.105],[.012,.13],[.038,.145],[.068,.145],[.091,.133],[.108,.114],[.111,.098],[.122,.097],[.13,.077],[.133,0]];
  const point=(i,t)=>project(s.x+profile[i][1]*Math.sin(t),s.y-profile[i][1]*Math.cos(t),profile[i][0]);
  const faces=[],wall=new Path2D();
  for(let i=0;i<profile.length-1;i++)for(let j=0;j<56;j++){
    const t=j*TAU/56+s.angle,u=t+TAU/56;
    const p=[point(i,t),point(i,u),point(i+1,u),point(i+1,t)];
    const area=(p[1].x-p[0].x)*(p[2].y-p[0].y)-(p[1].y-p[0].y)*(p[2].x-p[0].x);
    if(area<0)faces.push({i,t,p,z:p.reduce((a,b)=>a+b.scale,0)});
  }
  faces.sort((a,b)=>a.z-b.z);
  for(const {i,t,p}of faces){
    const bright=Math.cos(t+.83)*.24+.68+.16*Math.sin(t*3)+.3*Math.pow(Math.max(0,Math.cos(t-.8)),30);
    const l=[22,39,67,45,56,68,45,58,55][i]*bright;
    const col=i>=6?'hsl('+(s.team?42:355)+' 98% '+Math.max(29,l)+'%)':'hsl(216 17% '+l+'%)';
    c.beginPath();for(const a of p)c.lineTo(a.x,a.y);c.closePath();
    c.fillStyle=c.strokeStyle=col;c.lineWidth=1.1;c.fill();c.stroke();
    if(i<6){
      wall.moveTo(p[0].x,p[0].y);
      for(const v of p)wall.lineTo(v.x,v.y);
      wall.closePath();
    }
  }
  c.save();c.globalAlpha=.78;c.clip(wall);
  c.drawImage(graniteMap,o.x-scale*.21,o.y-scale*.23,scale*.42,scale*.32);
  c.restore();
  const handle=(a,h)=>project(s.x+a*Math.cos(s.angle),s.y+a*Math.sin(s.angle),h);
  c.lineCap='round';c.lineJoin='round';
  for(const [w,col,offset]of [[.033,s.team?'#b75d00':'#840523',0],[.028,colors[s.team],.003],[.008,s.team?'#fff291':'#ff9791',.012]]){
    c.beginPath();
    for(const [a,h] of [[-.059,.131],[-.059,.17],[-.047,.18],[.065,.18]]){
      const p=handle(a,h+offset);c.lineTo(p.x,p.y);
    }
    c.strokeStyle=col;c.lineWidth=scale*w;c.stroke();
  }
  c.restore();
}
function iceCamera(rocks,focus,trail){
  const eyeX=focus.x-.21,eyeY=focus.y-1.18,F=825,height=.54,horizon=269;
  // tilt is how far a circle on the ice is foreshortened at that depth.
  function project(x,y,h){
    const scale=F/(y-eyeY);
    return {x:640+(x-eyeX)*scale,y:horizon+(height-h)*scale,scale,tilt:height*scale/F};
  }
  c.drawImage(sky,0,0);
  const back=project(0,2.55,0).y;
  box(0,back-51,1280,800,0,'#0b2140');
  for(let x=0;x<1300;x+=227){
    label('▲  A U R O R A',x+100,back-26,18,'#adfaff');
    box(x,back-4,223,3,0,'#36ffde');
  }
  for(let row=Math.ceil(back);row<800;row++){
    const scale=(row-horizon)/height,z=F/scale;
    const v=1280-pin-(z+eyeY)*unit;
    c.drawImage(floorMap,0,v,800,Math.max(1,unit*z/(row-horizon)),640-(mid/unit+eyeX)*scale,row,800/unit*scale,1);
  }
  c.save();c.globalAlpha=.1;
  c.translate(0,back*2);c.scale(1,-1.7);c.translate(0,back*(1/1.7-1));c.drawImage(sky,0,0);
  c.restore();
  if(trail){
    for(let i=0;i<trail.length;i+=2){
      const s=trail[i].at(-1);
      if(s.swept&&s.y>eyeY+.7){
        const p=project(s.x,s.y,0);disc(p.x,p.y,.14*p.scale,'#6dfff948',8);
      }
    }
  }
  for(const s of rocks.filter(s=>!s.out&&s.y>eyeY+.58).sort((a,b)=>b.y-a.y)){
    granite3D(s,project);
  }
  return project;
}
