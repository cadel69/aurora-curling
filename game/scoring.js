function measureHouse(board){
  const ranked=board.filter(s=>!s.out).map(s=>({...s,d:Math.hypot(s.x,s.y)}))
    .filter(s=>s.d<=1.83+radius).sort((a,b)=>a.d-b.d);
  const first=ranked[0]?.team;
  const cut=ranked.find(s=>s.team!==first)?.d??Infinity;
  const points=ranked.filter(s=>s.team===first&&s.d<cut-.000001).length;
  return {ranked,points,winner:points?first:-1};
}
function finishEnd(m){
  const {points,winner}=measureHouse(m.board);
  m.history.push([winner===0?points:0,winner===1?points:0]);
  if(points)m.score[winner]+=points;
  m.nextHammer=points?1-winner:m.hammer;
  if(m.puzzle)return winner===0&&points>=m.puzzle.goal?'cleared':'retry';
  return m.end>=3&&m.score[0]!==m.score[1]?'final':'between';
}
