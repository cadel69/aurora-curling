// What the brush has done to a delivery, against the same throw left alone.
// line: gap to the unswept path at the same distance down the ice, measured
// for as long as that path runs. reach: how much further the stone will go.
function lineAt(path,y){
  const k=Math.max(1,path.findIndex(p=>p.y>=y)),a=path[k-1],b=path[k]??a;
  return b.y>a.y?a.x+(b.x-a.x)*(y-a.y)/(b.y-a.y):a.x;
}
function brushEffect(frames,count,{path}){
  const stone=i=>frames[i].at(-1);
  // After a contact the stone is no longer on its own line.
  let i=count;
  while(i>0&&stone(i).hit)i--;
  // Metres run so far plus the glide left if the brush lifts on this frame.
  const coast=s=>s.run+(s.vx*s.vx+s.vy*s.vy)/(2*drag);
  const reach=coast(stone(i))-coast(stone(0));
  while(i>0&&stone(i).y>path.at(-1).y)i--;
  const {x:to,y}=stone(i),from=lineAt(path,y);
  return {line:Math.abs(to-from),reach,y,from,to};
}
function centimetres(d){return Math.round(Math.max(0,d)*100)+' cm'}
function brushText({line,reach}){
  return 'Line bent +'+centimetres(line)+' · reach +'+centimetres(reach);
}
