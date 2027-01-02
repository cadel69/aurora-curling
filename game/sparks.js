// Short effects in real seconds: a ring, a nudge and a beat of slow motion when
// the thrown stone makes contact, and sparkles on the stones that score. The
// physics never sees them. Reduced motion keeps a still ring and still sparkles.
const calm=matchMedia('(prefers-reduced-motion: reduce)');
const ringTime=.55,shakeTime=.26,slowTime=.6,slowRate=.35,starTime=3;
const effects={rings:[],stars:[],shake:0,slow:0,force:0};
// From above, metres map straight to pixels. The ice camera has its own map.
const overhead=(x,y)=>({x:SX({y}),y:SY({x}),scale:unit,tilt:1});
function strike({x,y,power},slowMotion){
  effects.force=Math.min(1,power);
  effects.rings.push({x,y,age:0,size:.24+.36*effects.force});
  if(calm.matches)return;
  effects.shake=shakeTime;
  if(slowMotion)effects.slow=slowTime;
}
function sparkle(stones){
  const rng=randomSource(417);
  effects.stars=stones.flatMap(({x,y})=>Array.from({length:18},(_,i)=>(
    {x,y,turn:(i+rng())*TAU/18,far:.19+rng()*.2,size:6+rng()*8,late:rng()*1.6,age:0})));
}
function clearEffects(){
  effects.rings=[];effects.stars=[];effects.shake=effects.slow=0;
  canvas.style.transform='';
}
// Returns true while there is something to draw, including the clean last frame.
function stepEffects(dt){
  if(!effects.rings.length&&!effects.stars.length&&!effects.shake&&!effects.slow)return false;
  for(const spark of [...effects.rings,...effects.stars])spark.age+=dt;
  effects.rings=effects.rings.filter(r=>r.age<ringTime);
  effects.stars=effects.stars.filter(s=>s.age<starTime);
  effects.slow=Math.max(0,effects.slow-dt);
  effects.shake=Math.max(0,effects.shake-dt);
  const reach=5*effects.force*effects.shake/shakeTime;
  canvas.style.transform=effects.shake?'translate('+(Math.sin(effects.shake*95)*reach).toFixed(1)+'px,'+
    (Math.cos(effects.shake*80)*reach*.7).toFixed(1)+'px) scale(1.01)':'';
  return true;
}
function drawEffects(project){
  c.save();c.lineCap='round';
  for(const r of effects.rings){
    const t=r.age/ringTime,p=project(r.x,r.y,0);
    if(!(p.scale>0))continue;
    const size=r.size*(calm.matches?.8:.3+.7*Math.sqrt(t))*p.scale;
    c.globalAlpha=1-t*t;
    for(const [grow,color,width]of[[1,'#06213a',10],[1,'#fff',5],[.62,'#ffe27a',4]]){
      c.beginPath();c.ellipse(p.x,p.y,size*grow,size*grow*p.tilt,0,0,TAU);
      c.strokeStyle=color;c.lineWidth=width;c.stroke();
    }
    for(let k=0;k<12;k++){
      const u=Math.cos(k*TAU/12+.2),v=Math.sin(k*TAU/12+.2)*p.tilt;
      line(p.x+u*size*1.12,p.y+v*size*1.12,p.x+u*size*1.34,p.y+v*size*1.34,'#fff',4);
    }
  }
  c.globalAlpha=1;c.lineJoin='round';
  for(const s of effects.stars){
    const t=calm.matches?.5:(s.age-s.late)/1.3;
    if(t<=0||t>=1)continue;
    const far=s.far+.12*t,p=project(s.x+Math.sin(s.turn)*far,s.y+Math.cos(s.turn)*far,0);
    if(!(p.scale>0))continue;
    const size=s.size*Math.sin(Math.PI*t)*Math.min(2.2,p.scale/unit);
    c.beginPath();
    for(let k=0;k<8;k++){
      const d=k%2?size*.3:size;
      c.lineTo(p.x+Math.cos(k*TAU/8)*d,p.y+Math.sin(k*TAU/8)*d);
    }
    c.closePath();
    c.strokeStyle='#8a5200';c.lineWidth=3;c.stroke();c.fillStyle='#fff6bd';c.fill();
  }
  c.restore();
}
