// Four still scenes for screenshots, index.html?shot=1 to ?shot=4. Each plays
// the opening delivery through the real match, stops it on a mark and holds
// until the first click or key. Without the parameter nothing here runs.
{
  const scene=Number(new URLSearchParams(location.search).get('shot'));
  // Throw the opening call and sweep until the stone is y metres from the tee.
  const sweepTo=y=>{
    match.release(plan);
    while(match.phase==='live'&&match.board.at(-1).y<y)match.tick(true);
  };
  const scenes={
    1:()=>{},
    2:()=>sweepTo(-.9),
    3:()=>{sweepTo(-.12);closeUp=true},
    4:()=>{sweepTo(Infinity);settle(false);stepEffects(1.1)}
  };
  if(scenes[scene]){
    document.documentElement.dataset.shot=scene;
    scenes[scene]();
    refresh();draw();
    frozen=true;
    for(const input of ['pointerdown','keydown']){
      window.addEventListener(input,()=>{frozen=false},{capture:true,once:true});
    }
  }
}
