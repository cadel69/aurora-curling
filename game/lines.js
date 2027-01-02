// Predicted lines on the overhead sheet. Pale dots are the throw left alone,
// solid mint is the same throw swept all the way, gold is what either moves.
// Every point comes from forecast(), so the real stone follows the same path.
const pale='#f6fcff',mint='#35ffd5',backing='#00163898',dotted=[.1,13];
function course(points,color,width,dash=[]){
  c.beginPath();for(const p of points)c.lineTo(SX(p),SY(p));
  c.setLineDash(dash);c.strokeStyle=color;c.lineWidth=width;c.stroke();c.setLineDash([]);
}
function ghost(stone,color,alpha){
  c.save();c.globalAlpha=alpha;drawStone(stone);c.restore();
  ring(SX(stone),SY(stone),27,'#06182f',5);ring(SX(stone),SY(stone),27,color,2.5);
}
function knocks(branches,color,dash){
  for(const route of branches){
    const a=route[0],b=route.at(-1);
    if(!a||length2(a.x-b.x,a.y-b.y)<.22)continue;
    course(route,'#07132a',7);course(route,color,4,dash);
    const tail=route.findLast(p=>length2(p.x-b.x,p.y-b.y)>.08);
    c.save();c.translate(SX(b),SY(b));c.rotate(Math.atan2(b.x-tail.x,b.y-tail.y));
    for(const [shade,w]of[['#102445',9],[color,5]])for(const sign of [-1,1])line(-17,sign*10,0,0,shade,w);
    c.restore();
  }
}
function drawPlan(board,plan,{bare,swept}){
  const shots=[{...bare,text:'no sweep',color:pale,alpha:.46}];
  if(swept)shots.push({...swept,text:'swept',color:mint,alpha:.68});
  c.save();c.lineCap=c.lineJoin='round';
  // Both backings first. The lines leave the hack as one and must both show.
  course(bare.path,backing,9);
  if(swept){course(swept.path,backing,11);course(swept.path,mint,5)}
  course(bare.path,pale,6,dotted);
  knocks(bare.branches,'#ffefb4',[.1,10]);
  if(swept)knocks(swept.branches,'#ffd23c');
  for(const {shot,color,alpha}of shots)if(!shot.out)ghost(shot,color,alpha);
  const x=SX(plan),y=SY(plan);
  for(const [color,w]of [['#062944',6],[pale,3]]){
    ring(x,y,30,color,w);
    for(let i=0;i<4;i++){
      c.save();c.translate(x,y);c.rotate(i*Math.PI/2);line(0,23,0,41,color,w);c.restore();
    }
  }
  if(swept){
    const ends=shots.map(({shot,path})=>shot.out?path.at(-1):shot),taken=[];
    shots.forEach(({text},i)=>{
      const u=SX(ends[i]),v=SY(ends[i]);
      tag(text,u,v,labelSpot(u,v,[...board,plan,...ends],taken),i);
    });
  }
  c.restore();
}
// Beside a swept stone, keep the unswept line on the ice and hold a tape
// across the gap. The tape stays put where that line ends.
function drawGap({path,shot},before,{line:gap,y,from,to}){
  const end=shot.out?path.at(-1):shot,u=SX(end),v=SY(end);
  c.save();c.lineCap=c.lineJoin='round';
  course(path,backing,9);course(path,pale,6,dotted);
  if(!shot.out)ghost(shot,pale,.42);
  tag('no sweep',u,v,labelSpot(u,v,[...before,end],[]),false);
  const x=SX({y}),a=SY({x:from}),b=SY({x:to});
  if(Math.abs(a-b)>14){
    const far=Math.min(736,Math.max(64,b+Math.sign(b-a)*48));
    for(const [color,w]of[['#06182f',7],['#fff',3]]){
      line(x,a,x,far,color,w);
      for(const mark of [a,b])line(x-9,mark,x+9,mark,color,w);
    }
    box(x-92,far-16,92,32,10,'#fff');
    label('+'+centimetres(gap),x-46,far,18,'#06213a');
  }
  c.restore();
}
