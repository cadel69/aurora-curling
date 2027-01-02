// call is the aim a challenge opens on. Left alone the first one runs into the
// guard at -1.27. Swept from the hack it slips by and stops on the button.
const lastStones=[
  {name:'Through the gap',goal:1,tip:'Press and hold Throw. The sweep bends the stone past the guard.',
   call:{x:.18,y:-.93,curl:1},
   rocks:[[1,.53,.16],[0,-.35,.43],[1,-.08,-1.27],[0,1.1,-.71],[1,-1.22,-.68],[0,-.34,1.37],[1,.89,.73]]},
  {name:'Clear the pin',goal:2,tip:'Remove the centre stone and stay for two.',
   rocks:[[1,0,.04],[0,.48,.03],[1,-.89,.1],[0,.72,-1.13],[1,-.65,-1.04],[0,-1.4,.26],[1,1.22,.84]]},
  {name:'Chain reaction',goal:3,tip:'Raise your short stone through the pin.',
   rocks:[[0,0,-.78],[1,0,.02],[0,.57,.44],[1,-1.11,.24],[1,.98,-.84],[0,-1.13,-.53],[1,1.45,.21]]}
];
class CurlingMatch{
  constructor(mode='challenge',level=0){
    this.mode=mode;
    this.level=level;
    this.puzzle=mode==='challenge'?lastStones[level]:null;
    this.score=this.puzzle?[3,3+level]:[0,0];
    this.end=this.puzzle?3:1;
    this.hammer=0;
    this.history=[];
    this.setup();
  }
  setup(){
    this.board=this.puzzle?this.puzzle.rocks.map(r=>granite(...r)):[];
    this.played=this.puzzle?7:0;
    this.phase='aim';
    this.frames=[];
    this.cursor=0;
    this.clashes=[];
    this.clash=null;
    this.grades=[];
  }
  get side(){return this.played%2?this.hammer:1-this.hammer}
  get cpu(){return this.mode==='ai'&&this.side===1}
  get visible(){return this.phase==='replay'?this.frames[this.cursor]:this.board}
  release(plan){
    if(this.phase!=='aim')return;
    // Keep what this delivery will be judged against: the call, the ice as
    // it lay, and the line the stone would take with no brushing.
    this.call={...plan};
    this.before=this.board.map(s=>({...s}));
    this.unswept=forecast(this.board,this.side,plan,true);
    this.board.push(deliver(this.side,plan));
    this.frames=[];
    this.clashes=[];
    this.phase='live';
    this.snapshot();
  }
  snapshot(){this.frames.push(this.board.map(s=>({...s})))}
  tick(brush){
    this.clash=null;
    if(this.phase==='replay'){
      if(++this.cursor>=this.frames.length-1)this.phase=this.resume;
      this.clash=this.clashes.find(hit=>hit.frame===this.cursor)??null;
      return 0;
    }
    if(this.phase!=='live')return 0;
    const {rolling,shock,clash}=advance(this.board,brush&&!this.cpu);
    this.snapshot();
    if(clash){
      this.clash={...clash,frame:this.frames.length-1};
      this.clashes.push(this.clash);
    }
    if(!rolling){
      this.grades.push(gradeShot({before:this.before,after:this.board,plan:this.call,
        goal:this.puzzle?.goal,last:this.played===7}));
      this.board=this.board.filter(s=>!s.out);
      this.played++;
      this.phase=this.played===8?finishEnd(this):'aim';
    }
    return shock;
  }
  replay(){
    if(!this.frames.length||['replay','live'].includes(this.phase))return;
    this.resume=this.phase;
    this.phase='replay';
    this.cursor=0;
  }
  next(){
    if(this.phase!=='between')return;
    this.hammer=this.nextHammer;
    this.end++;
    this.setup();
  }
}
