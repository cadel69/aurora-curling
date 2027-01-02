// What the side panel and the banner say about finished stones: the grade with
// its reason, the brush work, every mark in the end, then the measure.
function badge(mark){return '<b class="mark '+mark+'">'+mark+'</b>'}
function bannerHTML({team,mark,why}){
  return badge(mark)+'<span><small style="color:'+colors[team]+'">'+names[team].toUpperCase()+'</small>— '+why+'</span>';
}
function recapHTML(m,{ranked,points}){
  const rows=[],grade=m.grades.at(-1);
  const row=(name,html)=>rows.push('<div><span class="name">'+name+'</span>'+html+'</div>');
  if(grade){
    rows.push('<div class="graded">'+badge(grade.mark)+'<span>— '+grade.why+'</span></div>');
    const brush=brushEffect(m.frames,m.frames.length-1,m.unswept);
    if(brush.reach>.005)rows.push('<div class="brushed">'+brushText(brush)+'</div>');
    if(m.grades.length>1)row('Grades',names.map((name,i)=>
      name+' '+(m.grades.filter(g=>g.team===i).map(g=>g.mark).join(' ')||'–')).join(' · '));
  }
  if(!m.puzzle&&m.history.length)row('Ends',m.history.map(v=>v.join('–')).join(' · '));
  if(!ranked.length)return rows.join('')+'<div>House empty</div>';
  row('Nearest',names[ranked[0].team]+' · '+(ranked[0].d*100).toFixed(1)+' cm');
  // Two stones can tie for the pin to the micron, and then nobody scores.
  if(!points)return rows.join('');
  rows.push('<div class="rank">'+ranked.map((stone,j)=>
    '<span class="'+(j<points?'counted':'')+'" style="--t:'+colors[stone.team]+'">'+(j+1)+'</span>').join('')+'</div>');
  const rival=ranked[points];
  if(rival)rows.push('<div class="margin">Scoring margin '+((rival.d-ranked[points-1].d)*100).toFixed(1)+' cm</div>');
  return rows.join('');
}
