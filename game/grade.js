// Mark a finished delivery S, A, B or C and give the reason in one line.
// before is the ice as it lay. after is the same stones in the same order plus
// the thrown one, last, with any that left the sheet still flagged out.
const counts=['none','one','two','three','four','five','six','seven','eight'];
const ranks=['first','second','third','fourth','fifth','sixth','seventh','eighth'];
function gradeShot({before,after,plan,goal=0,last=false}){
  const shot=after.at(-1),side=shot.team,us=names[side],them=names[1-side];
  const was=measureHouse(before),now=measureHouse(after);
  const best=now.ranked[0]??{d:Infinity};
  const worth=house=>house.winner===side?house.points:-house.points;
  const net=worth(now),swing=net-worth(was);
  const same=(a,b)=>a.x===b.x&&a.y===b.y;
  const place=shot.out?-1:now.ranked.findIndex(s=>same(s,shot));
  const kills=before.filter((s,i)=>s.team!==side&&after[i].out).length;
  // Another of our stones was moved and is now the closest.
  const raised=best.team===side&&place!==0&&before.every(s=>!same(s,best));
  // Does the front stone block the line from the hack to the one behind it?
  const hides=(front,back)=>!front.out&&front.y<back.y-2*radius&&
    Math.abs(front.x-back.x*(front.y+start)/(back.y+start))<1.5*radius;

  // The first rule that holds names the shot.
  const rules=[
    [last&&!now.ranked.length,swing>0?'A':'B','blanked the end, hammer kept'],
    [shot.out&&kills>1,'A','double take-out, shooter lost'],
    [shot.out&&kills,'B','take-out, but the shooter rolled out'],
    [shot.out&&shot.y-radius>1.83,'C','heavy, through the house'],
    [shot.out,'C','wide, into the side boards'],
    [swing<0,'C',net<0?'left '+them+' lying '+counts[-net]:'cost '+us+' a counter'],
    [raised,swing>2?'S':swing>0?'A':'B',(kills?'raise take-out, ':'raise, ')+us+' lies '+counts[net]],
    [kills>1&&place>=0,'S','double take-out and stay'],
    [kills&&place>=0,swing>2?'S':'A','take-out and stay'+(swing>2?', a '+counts[swing]+'-point swing':'')],
    [kills,'B','take-out, shooter clear of the rings'],
    [shot.hit&&swing<1&&shot.y<plan.y-.45,'C','caught the guard'],
    [place===0&&after.some(s=>hides(s,shot)),'S','shot stone, buried behind the guard'],
    [place===0&&best.d<.245,'S','shot stone, on the button'],
    [place===0,swing>2?'S':swing>1||best.d<1.22?'A':'B','shot stone, '+centimetres(best.d)+' from the pin'],
    [place>0&&place<now.points,swing>0?'A':'B',ranks[place]+' counter, '+us+' lies '+counts[net]],
    [place>0,'B','in the rings, '+ranks[place]+' closest'],
    [best.team===side&&hides(shot,best),'A','guard, covers the shot stone'],
    [plan.y< -1.97&&!shot.hit,'B','guard, up front as called'],
    [shot.hit,'C','stopped by another stone'],
    [shot.y< -1,'C','light, short of the rings'],
    [true,'C','wide of the rings']
  ];
  let [,mark,why]=rules.find(([holds])=>holds);

  // On the last stone the scoreboard has the final word.
  if(goal?net<goal:last&&net<0){
    mark=swing>0?'B':'C';
    why+=goal?', needed '+counts[goal]:', '+them+' scores '+counts[-net];
  }else if(last&&net>0&&swing>0&&mark!=='S')mark='A';
  return {team:side,mark,why};
}
