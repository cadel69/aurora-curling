const canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d');
const unit=165,pin=837,mid=400,TAU=Math.PI*2;
const SX=s=>pin+s.y*unit,SY=s=>mid+s.x*unit;
const colors=['#ff4148','#ffbf13'],names=['Ember','Solar'];
let c=ctx;
function surface(w,h){
  const b=document.createElement('canvas');
  b.width=w;b.height=h;return b;
}
function randomSource(seed){
  return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
}
function gradient(x,y,u,v,...stops){
  const g=c.createLinearGradient(x,y,u,v);
  stops.forEach((s,i)=>g.addColorStop(i/(stops.length-1),s));return g;
}
function disc(x,y,r,fill,ry=r){
  c.beginPath();c.ellipse(x,y,r,ry,0,0,TAU);c.fillStyle=fill;c.fill();
}
function ring(x,y,r,stroke,w=1){
  c.beginPath();c.arc(x,y,r,0,TAU);c.strokeStyle=stroke;c.lineWidth=w;c.stroke();
}
function line(x,y,u,v,color,w=1){
  c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=color;c.lineWidth=w;c.stroke();
}
function box(x,y,w,h,r,color){
  c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=color;c.fill();
}
function label(t,x,y,size,color,weight=800){
  c.textAlign='center';c.textBaseline='middle';c.fillStyle=color;
  c.font=weight+' '+size+'px Segoe UI';c.fillText(t,x,y);
}
function pebbles(rng,strength){
  const im=c.getImageData(0,0,c.canvas.width,c.canvas.height);
  for(let i=0;i<im.data.length;i+=4){
    const n=(rng()+rng()-1)*strength;
    for(let j=0;j<3;j++)im.data[i+j]+=n;
  }
  c.putImageData(im,0,0);
}
function paintSheet(){
  const ice=surface(1280,800),rnd=randomSource(398);
  c=ice.getContext('2d');
  box(0,0,1280,800,0,gradient(0,0,0,800,'#4986a9','#c8edfc','#f1faff','#e1f5ff','#bde1f5','#528eb4'));
  for(let j=0;j<300;j++){
    disc(rnd()*1280,rnd()*800,30+rnd()*120,rnd()>.5?'#4386bc08':'#ffffff1c',10+rnd()*50);
  }
  for(const side of [-1,1]){
    c.save();c.translate(0,side<0?0:800);c.scale(1,-side);
    for(let i=0;i<2;i++)for(let x=-120;x<1350;x+=52){
      const h=42+rnd()*105-i*32;
      c.fillStyle=i?'#22548938':'#4882a32e';
      c.beginPath();c.moveTo(x-88,0);c.lineTo(x,h);c.lineTo(x+110,0);c.fill();
    }
    for(let x=0;x<1280;x+=11){
      const h=20+rnd()*50;
      for(let j=1;j<5;j++){
        c.fillStyle='#0c477330';c.beginPath();c.moveTo(x-3*j,h-j*10);c.lineTo(x,h-j*6+13);c.lineTo(x+j*3,h-j*10);c.fill();
      }
    }
    box(0,0,1280,18,0,'#071732');
    for(let j=0;j<1280;j+=80)box(j,9,76,4,2,'#66ebff');
    line(0,22,1280,22,'#e3ffff',3);c.restore();
  }
  const blue=gradient(580,138,1020,701,'#1887e8','#1249b4','#092971','#1462ca');
  const white=gradient(680,215,980,540,'#fafcff','#c8e7fc','#f7ffff');
  const red=gradient(728,299,941,510,'#ff5a5d','#f51a3b','#bb0c2a');
  for(const [r,col]of [[1.83,blue],[1.22,white],[.61,red],[.245,white]]){
    disc(pin,mid,r*unit,col);ring(pin,mid,r*unit,'#183e7044',2);
  }
  ring(pin,mid,305,'#fff9',2);
  line(0,mid,1280,mid,'#16395888',2);
  line(pin,20,pin,780,'#112a5688',2);
  line(1139,20,1139,780,'#1e486e99',2);
  for(let i=0;i<120;i++){
    c.save();c.translate(pin,mid);c.rotate(i*TAU/120);
    line(0,286+(i%5?6:0),0,297,'#c5f5ff80',i%5?1:3);c.restore();
  }
  for(let j=0;j<6;j++){
    c.save();c.translate(pin,mid);c.rotate(j*TAU/6);
    line(0,0,0,27,'#1e518c',3);
    for(const k of [-1,1])line(0,18,k*8,11,'#1e518c',3);
    c.restore();
  }
  c.save();c.translate(1200,400);c.rotate(Math.PI*.5);
  label('A U R O R A    /    C U R L I N G',0,0,24,'#25578788');c.restore();
  for(let i=0;i<5300;i++){
    const x=rnd()*1280,y=rnd()*800,d=rnd()*100,a=rnd()*Math.PI;
    line(x,y,x+Math.cos(a)*d,y+Math.sin(a)*d,rnd()<.7?'#ffffff30':'#154b7317',rnd()*.85);
  }
  for(let i=0;i<500;i++)disc(rnd()*1280,rnd()*800,rnd()*2,'#fff7');
  pebbles(rnd,13);c=ctx;
  return ice;
}
function stoneSprite(team){
  const spr=surface(144,144),rng=randomSource(761);
  c=spr.getContext('2d');c.translate(72,70);
  disc(0,2,60,'#101832');
  disc(0,-1,59,gradient(-37,-54,37,54,'#edfaff','#79899e','#1c2940','#748097','#303c52','#0b1831'));
  for(let j=0;j<2700;j++){
    const t=rng()*TAU,r=41+rng()*17;
    disc(Math.sin(t)*r,Math.cos(t)*r,rng()*1.7,rng()<.5?'#f3f9ff99':'#05132899');
  }
  ring(0,0,56,'#e1f3ff88',1.6);ring(0,0,44,'#02132a',5);
  const hi=team?'#ffed76':'#ff7370',lo=team?'#cd6400':'#930020';
  disc(0,0,43,gradient(-28,-32,30,32,hi,colors[team],lo));
  ring(0,0,39,colors[team],3);
  disc(0,0,29,lo);disc(0,-2,28,colors[team]);
  c=ctx;return spr;
}
const ice=paintSheet(), stones=[stoneSprite(0),stoneSprite(1)];
function drawStone(s){
  const x=SX(s),y=SY(s),t=s.team;
  c.save();c.translate(x,y);
  c.shadowColor='#020c26bb';c.shadowBlur=9;c.shadowOffsetY=6;c.shadowOffsetX=3;
  c.drawImage(stones[t],-29,-30,58,58);
  c.shadowBlur=3;c.shadowOffsetX=0;c.shadowOffsetY=3;
  c.rotate(s.angle);
  box(-16,-5,32,10,5,gradient(0,-5,0,6,'#fff',t?'#ffec68':'#ff8885',colors[t],t?'#cc6000':'#8a0912'));
  c.shadowColor='transparent';
  line(-11,-3,10,-3,'#ffffffb0',1.6);disc(-11,0,1.6,'#771b16');
  c.restore();
}
// Find clear ice for a label beside a point, away from stones and other labels.
function labelSpot(x,y,rocks,taken){
  let u=x,v=y;
  for(let k=0;k<24;k++){
    const a=k*.785+(y<mid?-1:1)*Math.PI/2,far=34*Math.floor(k/8);
    u=x+Math.cos(a)*(60+far);v=y+Math.sin(a)*(48+far);
    if(v>86&&v<710&&rocks.every(s=>Math.abs(SX(s)-u)>74||Math.abs(SY(s)-v)>40)
     &&taken.every(p=>Math.abs(p.u-u)>103||Math.abs(p.v-v)>35))break;
  }
  taken.push({u,v});
  return {u,v};
}
// A pill joined to the stone it names. Mint when it is the one that matters.
function tag(text,x,y,{u,v},lit){
  const d=length2(u-x,v-y);
  line(x+30*(u-x)/d,y+30*(v-y)/d,u,v,'#081a39',2);
  box(u-49,v-16,98,32,10,lit?'#6affdf':'#071c38');
  label(text,u,v,17,lit?'#061a35':'#fff');
}
function drawMeasures(board){
  const {ranked,points}=measureHouse(board);
  ranked.forEach((s,i)=>{
    const x=SX(s),y=SY(s),col=i<points?'#70ffdd':'#effaff';
    c.save();c.setLineDash([5,5]);line(pin,mid,x,y,'#021632',4);line(pin,mid,x,y,col,2);c.restore();
    ring(x,y,29,'#061629',6);ring(x,y,29,col,3);
  });
  const taken=[];
  ranked.forEach((s,i)=>{
    const x=SX(s),y=SY(s);
    tag((s.d*100).toFixed(1)+' cm',x,y,labelSpot(x,y,ranked,taken),i<points);
  });
}
