const $=s=>document.querySelector(s), panel=$('dialog'), slider=$('input');
const turnButtons=[...document.querySelectorAll('#turn button')];
const progressKey='aurora.last-stone.cleared.v1';
const cleared=new Set();
try{
  const saved=JSON.parse(sessionStorage.getItem(progressKey)??'[]');
  if(Array.isArray(saved))lastStones.forEach((_,i)=>{if(saved.includes(i))cleared.add(i)});
}catch{
  // Some browsers deny storage to local files. The in-memory set still works.
}
function recordWin(level){
  if(cleared.has(level))return;
  cleared.add(level);
  try{sessionStorage.setItem(progressKey,JSON.stringify([...cleared]))}catch{}
}
let match,plan,preview,closeUp=false,measure=false,dragging=false,holding=false;
let debt=0,last=0,wait=0,notice=0,dirty=true,frozen=false,audioCtx,muted=false;
const rolling=()=>['live','replay'].includes(match.phase);
function fit(){
  $('main').style.transform='translate(-50%,-50%) scale('+Math.min(innerWidth/1280,innerHeight/800)+')';
}
fit();window.addEventListener('resize',fit);
function sound(intensity){
  if(!audioCtx||muted)return;
  const a=audioCtx,t=a.currentTime;
  for(const f of [340,1320,2890]){
    const oscillator=a.createOscillator(),gain=a.createGain();
    oscillator.frequency.value=f;
    gain.gain.setValueAtTime(.075*Math.min(1,intensity),t);
    gain.gain.exponentialRampToValueAtTime(.0001,t+.096);
    oscillator.connect(gain).connect(a.destination);oscillator.start();oscillator.stop(t+.1);
  }
}
function enableAudio(){
  if(!audioCtx&&window.AudioContext)audioCtx=new AudioContext();
  if(audioCtx?.state==='suspended')audioCtx.resume();
}
function reset(mode,level){
  match=new CurlingMatch(mode,level);
  holding=dragging=closeUp=measure=false;debt=0;
  panel.close();hush();prepare();
}
function prepare(){
  wait=1.65;
  plan=match.cpu?chooseShot(match.board,match.side,match.end*8+match.played):
    {x:0,y:0,curl:match.puzzle?0:1,weight:0,...match.puzzle?.call};
  predict();
}
// The two limits of a throw: never swept and swept all the way. The AI
// does not sweep, so its plan has only the one line.
function predict(){
  const {board,side}=match;
  preview={bare:forecast(board,side,plan,true),
    swept:match.cpu?null:forecast(board,side,plan,true,true)};
  const release=preview.bare.path[0];
  slider.value=Math.round(plan.weight*100);
  $('output').textContent=(plan.weight>=1.8?'Takeout':plan.weight?'Tap':plan.y< -1.97?'Guard':'Draw')+' · '+length2(release.vx,release.vy).toFixed(2)+' m/s';
  turnButtons.forEach((b,i)=>{
    const selected=plan.curl===i-1;
    b.classList.toggle('on',selected);
    b.setAttribute('aria-pressed',String(selected));
  });
  refresh();
}
function refresh(){
  dirty=true;
  const m=match,p=m.phase,replay=p==='replay',moving=rolling(),aim=p==='aim',over=!moving&&!aim;
  $('aside').classList.toggle('live',moving);
  const shot=moving?m.visible.at(-1):null;
  const who=moving?shot.team:m.side,bot=m.mode==='ai'&&who===1;
  const stats=measureHouse(m.board),level=m.level,goal=m.puzzle?.goal;
  const challenge='LAST STONE   /   '+(level+1)+' OF 3';
  const mode=goal?challenge:m.mode==='ai'?'VS SKIP AI':'LOCAL DUEL';
  const situation=stats.points?names[stats.winner]+' +'+stats.points:'Blank end';
  const totals=m.score.slice();
  if(replay&&m.played===8)for(let i=0;i<2;i++)totals[i]-=m.history.at(-1)[i];
  $('#teams').innerHTML=names.map((name,i)=>
    '<div class="row" style="--t:'+colors[i]+';--bg:'+(i?'#875008':'#ad152e')+'"><div class="rock"></div>'+name.toUpperCase()+
    (m.hammer===i?'<small><svg width="18" height="18" viewBox="0 0 18 18"><path fill="#071938" d="M1 15L9 7L6 4L10 0L18 8L14 12L11 9L3 17Z"/></svg>HAMMER</small>':'')+'<strong>'+totals[i]+'</strong></div>').join('');
  $('#ends').innerHTML='END '+m.end+(m.end>3?' • OT':' / 3')+'<span>STONE '+Math.min(8,m.played+(replay?0:1))+' / 8</span>';
  $('#cam').textContent=closeUp?'◈   Overhead　C':'◈   Ice cam　C';
  $('#measure').disabled=moving;
  $('#measure').classList.toggle('on',measure);
  $('#replay').disabled=!m.frames.length||moving;
  $('#planner').hidden=!aim||bot||measure;
  $('#meter').hidden=!moving;
  $('#bend').hidden=bot;
  $('#results').hidden=!(over||measure);
  $('#eyebrow').textContent=replay?'REPLAY   /   HALF SPEED':mode;
  $('#headline').textContent=moving?(replay?'Shot replay':names[who]+' on ice'):
    measure&&!over?'House • '+situation:aim?(m.puzzle?.name??names[who]+(bot?' is planning':' to throw')):
    p==='cleared'?'Challenge won!':p==='retry'?'Try again':p==='final'?names[+(totals[1]>totals[0])]+' wins!':situation;
  $('#tip').textContent=moving?(replay?'Watch the line or change camera.':bot?'Watch the opposing skip’s delivery.':'Sweep for more reach and less curl.'):
    measure&&!over?'Distances from the pin. Mint rings score.':aim?(bot?'Reading the house…':goal?'Score '+goal+' • '+m.puzzle.tip:'Drag on the ice to aim. Set curl and weight.'):
    (goal?'Target '+goal+' • ':'End '+m.end+' • ')+situation;
  if(over||measure)$('#results').innerHTML=recapHTML(m,stats);
  $('#go').textContent=replay?'End replay':moving?bot?'Skip AI':'Hold to sweep　SPACE':aim?measure?'Back to aim':bot?'Skip AI':closeUp?'Aim from above':'Throw　SPACE':
    p==='retry'?'Retry　↵':p==='cleared'?(level===2?'Choose mode':'Next challenge　↵'):p==='between'?'Next end　↵':'Rematch　↵';
  $('#go').disabled=bot&&(aim||moving)&&!replay;
}
function meter(brush){
  const s=match.visible.at(-1),v=length2(s.vx,s.vy);
  $('#bend').textContent=brushText(brush);
  $('#bend').classList.toggle('idle',brush.reach<.005);
  $('#speed').textContent=(s.out?0:v).toFixed(2)+' m/s';
  $('#state').textContent=s.out?'OUT':s.hit?'CONTACT':s.swept?'SWEEPING':s.y>=0?'SETTLING':'GLIDING';
  $('progress').value=match.phase==='replay'?match.cursor/(match.frames.length-1):v/3.3;
  if(match.phase==='live'&&!match.cpu)$('#go').textContent=s.swept?'Sweeping':s.hit||s.out||s.y>=0?'Sweep closed':'Hold to sweep　SPACE';
}
// The grade of the stone that has just stopped, on screen for a few seconds.
function announce(grade){
  const banner=$('#grade');
  banner.innerHTML=bannerHTML(grade);
  banner.hidden=true;void banner.offsetWidth;banner.hidden=false;
  notice=3.6;
}
function hush(){notice=0;$('#grade').hidden=true;clearEffects()}
function action(){
  const m=match;
  if(m.phase==='live')return;
  if(m.phase==='replay'){m.phase=m.resume;measure=m.phase!=='aim';closeUp=false;refresh();return}
  if(m.phase==='aim'){
    if(m.cpu)return;
    if(measure||closeUp){measure=closeUp=false;refresh();return}
    m.release(plan);refresh();return;
  }
  if(m.phase==='between'){m.next();measure=closeUp=false;hush();prepare();return}
  if(m.phase==='cleared'&&m.level===2){menu();return}
  reset(m.mode,m.phase==='cleared'?m.level+1:m.level);
}
function replayLast(){
  if(!match.frames.length||rolling())return;
  match.replay();measure=false;holding=false;hush();refresh();
}
function camera(){closeUp=!closeUp;measure=false;refresh()}
function ruler(){if(!rolling()){measure=!measure;closeUp=false;refresh()}}
function menu(){
  holding=dragging=false;
  $('article').innerHTML='<h2>Bend the Ice: Last Stone Curling</h2><p id="progress">Last Stone　•　'+cleared.size+' / '+lastStones.length+' cleared</p>'+
    lastStones.map((q,i)=>{
      const badge=cleared.has(i)?'<span class="won" role="img" aria-label="Completed">✓</span>':'';
      return '<button data-level="'+i+'">0'+(i+1)+'　'+q.name+'　•　+'+q.goal+badge+'</button>';
    }).join('')+
    '<p>Three ends　/　Four stones per team</p><button id="solo">Play against the AI</button><button id="duel">Two players • local</button><button id="audio">Effects • '+(muted?'Off':'On')+'</button>';
  document.querySelectorAll('[data-level]').forEach(b=>b.onclick=()=>reset('challenge',+b.dataset.level));
  $('#solo').onclick=()=>reset('ai');$('#duel').onclick=()=>reset('duel');
  $('#audio').onclick=()=>{
    muted=!muted;
    $('#audio').textContent='Effects • '+(muted?'Off':'On');
  };
  if(!panel.open)panel.showModal();
}
function help(){
  holding=dragging=false;
  $('article').innerHTML='<h2>Bend the ice</h2><p>Drag the crosshair or use arrows to aim. Q / W / E set left, straight or right curl. Pale dots show the throw with no sweep, solid mint the same throw swept all the way. Brush for part of the run to stop between the two faded stones. Gold arrows show the stones each line would move.</p><p>At Draw weight the target is your stop without sweeping. Use + / − or the slider to run further for a tap or takeout. Press Space or Throw to release and keep it held to sweep. Sweeping closes on contact or at the centre line.</p><p>Each stone is graded S, A, B or C for what it did to the end. Only stones touching the house count. Score one for each closer than the nearest rival. The hammer throws last and passes to the other team when you score. Blank ends keep the hammer. Ties get extra ends.</p><p>C camera　M measure　R replay<br>Esc pause / resume　Enter continue</p>';
  panel.showModal();
}
$('#close').onclick=()=>panel.close();
$('#help').onclick=help;$('#menu').onclick=menu;
$('#cam').onclick=camera;$('#replay').onclick=replayLast;$('#measure').onclick=ruler;
let sweepPress=false;
$('#go').onclick=e=>{if(match.phase!=='live'&&(!sweepPress||!e.detail))action();sweepPress=false};
function press(e){
  if(match.phase==='live'){holding=true;e.currentTarget.setPointerCapture(e.pointerId)}
}
// Like Space, pressing Throw delivers at once and keeping it down sweeps.
$('#go').onpointerdown=e=>{
  if(!e.button&&match.phase==='aim'&&!match.cpu&&!measure&&!closeUp)action();
  sweepPress=match.phase==='live';press(e);
};
slider.oninput=()=>{plan.weight=+slider.value/100;predict()};
turnButtons.forEach((b,i)=>b.onclick=()=>{plan.curl=i-1;predict()});
function aimAt(e){
  if(!dragging||match.phase!=='aim'||match.cpu)return;
  const r=canvas.getBoundingClientRect();
  plan.y=Math.min(1.83,Math.max(-2.55,((e.clientX-r.left)*1280/r.width-pin)/unit));
  plan.x=Math.min(2.12,Math.max(-2.12,((e.clientY-r.top)*800/r.height-mid)/unit));
  predict();
}
canvas.onpointerdown=e=>{
  if(rolling()){press(e);return}
  if(closeUp){camera();return}
  if(measure){ruler();return}
  dragging=true;canvas.setPointerCapture(e.pointerId);aimAt(e);
};
canvas.onpointermove=aimAt;
window.addEventListener('pointerdown',enableAudio,{once:true});
// Mouse clicks leave focus on buttons too. Only a control reached without
// a pointer should take Enter/Space away from the sheet shortcuts.
let pointerControl=null;
window.addEventListener('pointerdown',e=>{
  document.documentElement.removeAttribute('data-tab');
  pointerControl=e.target.closest('button,input');
},true);
panel.addEventListener('close',()=>{
  // A mouse-selected menu item restores focus to the button behind the dialog.
  if(pointerControl&&panel.contains(pointerControl))pointerControl=document.activeElement;
});
window.onpointerup=window.onpointercancel=window.onblur=()=>{holding=dragging=false};
window.onkeyup=e=>{if(e.code==='Space')holding=false};
window.onkeydown=e=>{
  if(e.key==='Tab'){
    pointerControl=null;
    document.documentElement.setAttribute('data-tab','');
    return;
  }
  if(e.repeat&&(e.key==='Enter'||e.key===' ')){e.preventDefault();return}
  if(panel.open)return;
  if(e.ctrlKey||e.altKey||e.metaKey)return;
  enableAudio();
  const k=e.key.toLowerCase();
  if(e.target!==pointerControl&&e.target instanceof HTMLElement&&e.target.matches('button,input')){
    if(e.target===slider){
      if(k.startsWith('arrow'))return;
      if(k===' '||k==='enter'){e.preventDefault();return}
    }
    if(k===' '||k==='enter'){
      if(e.target===$('#go')&&k===' '){
        e.preventDefault();
        action();
        holding=match.phase==='live';
      }
      return;
    }
  }
  if([' ','enter','escape','r','m','c','q','w','e','?','+','=','-'].includes(k)||k.startsWith('arrow'))e.preventDefault();
  if(e.repeat&&!k.startsWith('arrow')&&!['-','+','='].includes(k))return;
  if(k==='escape')menu();
  else if(k==='?')help();
  else if(k==='r')replayLast();
  else if(k==='m')ruler();
  else if(k==='c')camera();
  else if(k===' '||k==='enter'){action();if(k===' '&&match.phase==='live')holding=true}
  else if(match.phase==='aim'&&!match.cpu&&!measure&&!closeUp){
    const delta=e.shiftKey?.1:.01;
    if(k==='arrowright')plan.y=Math.min(1.83,plan.y+delta);
    if(k==='arrowleft')plan.y=Math.max(-2.55,plan.y-delta);
    if(k==='arrowdown')plan.x=Math.min(2.12,plan.x+delta);
    if(k==='arrowup')plan.x=Math.max(-2.12,plan.x-delta);
    if(['q','w','e'].includes(k))plan.curl=['q','w','e'].indexOf(k)-1;
    if(k==='-'||k==='+'||k==='=')plan.weight=Math.min(3.5,Math.max(0,plan.weight+(k==='-'?-.25:.25)));
    predict();
  }
};
function draw(){
  const m=match,a=m.visible,s=a.at(-1),count=m.phase==='replay'?m.cursor:m.frames.length-1;
  const moving=rolling(),brush=moving?brushEffect(m.frames,count,m.unswept):null;
  if(closeUp){
    const focus=moving&&!s.out?s:measureHouse(a).ranked[0]||{x:0,y:0};
    drawEffects(iceCamera(a,focus,moving?m.frames.slice(0,count+1):null));
  }else{
    c.drawImage(ice,0,0);
    if(moving){
      brushWake(m.frames,count);
      brushLane(s,count);
      if(brush.reach>.02)drawGap(m.unswept,m.before,brush);
    }
    for(const stone of a)if(!stone.out)drawStone(stone);
    drawEffects(overhead);
    if(measure)drawMeasures(a);
    else if(m.phase==='aim')drawPlan(a,plan,preview);
    if(moving)drawSweepers(s,count);
  }
  if(moving)meter(brush);
  showStanding(a,!moving&&m.phase!=='aim');
  dirty=false;
}
// Everything that follows from a delivery or a replay coming to rest.
function settle(replay){
  debt=0;closeUp=holding=false;
  measure=match.phase!=='aim';
  if(!replay){
    const {ranked,points}=measureHouse(match.board);
    announce(match.grades.at(-1));
    if(measure)sparkle(ranked.slice(0,points));
  }
  if(match.phase==='aim'&&!replay)prepare();
  else refresh();
}
function loop(ms){
  const elapsed=Math.min(.09,(ms-last)/1000);last=ms;
  if(!panel.open&&!frozen){
    if(match.phase==='aim'&&match.cpu&&(wait-=elapsed)<=0){
      measure=false;match.release(plan);refresh();
    }
    if(notice>0&&(notice-=elapsed)<=0)$('#grade').hidden=true;
    if(rolling()){
      const replay=match.phase==='replay';
      debt+=elapsed*hz*(replay?.5:effects.slow?slowRate:1);
      while(debt>=1&&rolling()){
        const shock=match.tick(holding);
        if(shock>.07)sound(shock);
        debt--;
        // The thrown stone has hit something. Slow down from this very tick.
        if(match.clash?.power>.07){strike(match.clash,!replay);debt=0}
      }
      dirty=true;
      if(!rolling()){
        if(!replay&&match.phase==='cleared')recordWin(match.level);
        settle(replay);
      }
    }
    if(stepEffects(elapsed))dirty=true;
    if(dirty)draw();
  }
  requestAnimationFrame(loop);
}
reset('challenge',0);
requestAnimationFrame(loop);
