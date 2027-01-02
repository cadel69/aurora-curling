// The forecast chip: who lies shot on this frame and what the end would score
// if every stone stopped where it is. A moving stone counts while it is in.
let chipShown='';
function showStanding(board,over){
  const {ranked,points,winner}=measureHouse(board),near=ranked[0];
  const row=(team,text,value)=>'<div><span class="dot" style="--t:'+(colors[team]??'#8fb4cc')+'"></span>'+
    text+': <strong>'+value+'</strong></div>';
  const html=row(near?.team,'Shot stone',near?names[near.team]+' '+centimetres(near.d):'none')+
    row(winner,over?'This end':'If it ended now',points?names[winner]+' +'+points:'blank end');
  if(html!==chipShown)$('#chip').innerHTML=chipShown=html;
}
