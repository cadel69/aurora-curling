function chooseShot(board,side,seed){
  const target=measureHouse(board).ranked.find(s=>s.team!==side);
  let best=-Infinity,choice;
  for(const curl of [-1,0,1]){
    const calls=[[0,0,0],[.32,-.15,0],[-.32,-.15,0],[0,-.39,0]];
    if(target)for(const weight of [.85,2.6])calls.push([target.x,target.y,weight]);
    for(const [x,y,weight] of calls){
      const plan={x,y,weight,curl};
      const {ranked,winner,points}=measureHouse(forecast(board,side,plan).rocks);
      const us=ranked.filter(s=>s.team===side), them=ranked.filter(s=>s.team!==side);
      const value=(winner===side?3:-3)*points+.3*(us.length-them.length)
        -(us[0]?.d??2)+.35*(them[0]?.d??2);
      if(value>best){choice=plan;best=value}
    }
  }
  choice.x+=.074*Math.sin(seed*3.71);
  choice.y+=.12*Math.cos(seed*2.17);
  return choice;
}
