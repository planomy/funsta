// Kaboot: server-authoritative questions, private answers, timed reveals.
export function validateQuiz(input){
 if(!input||typeof input!=='object'||Array.isArray(input))throw Error('Import a quiz JSON object');
 const clean=(v,max,label)=>{if(typeof v!=='string'||!v.trim()||v.trim().length>max)throw Error(label+' must be 1–'+max+' characters');return v.trim()};
 const title=clean(input.title,100,'Quiz title');
 if(!Array.isArray(input.questions)||input.questions.length<1||input.questions.length>40)throw Error('A quiz needs 1–40 questions');
 const questions=input.questions.map((q,i)=>{
  const label='Question '+(i+1);
  if(!q||typeof q!=='object')throw Error(label+' is invalid');
  const question=clean(q.question,300,label);
  if(!Array.isArray(q.options)||q.options.length!==4)throw Error(label+' needs four answer options');
  const options=q.options.map((s,j)=>clean(s,160,label+' option '+(j+1)));
  if(new Set(options.map(s=>s.toLowerCase())).size!==4)throw Error(label+' has duplicate options');
  if(!Number.isInteger(q.correct)||q.correct<0||q.correct>3)throw Error(label+' correct must be 0, 1, 2 or 3');
  const seconds=q.seconds??20;if(!Number.isInteger(seconds)||seconds<5||seconds>120)throw Error(label+' time must be 5–120 seconds');
  const explanation=q.explanation==null||q.explanation===''?'':clean(q.explanation,400,label+' explanation');
  return{question,options,correct:q.correct,seconds,explanation}
 });
 return {title,questions};
}
export function newKaboot(input,ids,now=Date.now()){
 const quiz=validateQuiz(input);if(!ids.length)throw Error('At least one connected player is needed');
 return{quiz,ids:new Set(ids),index:0,phase:'question',started:now,deadline:now+quiz.questions[0].seconds*1000,answers:new Map(),results:new Map(),scores:new Map(ids.map(id=>[id,0])),counts:new Map(ids.map(id=>[id,0])),distribution:[0,0,0,0],credited:false,streaks:new Map(ids.map(id=>[id,{right:0,wrong:0,recovery:false}]))}
}
export function answerKaboot(g,id,index,choice,now=Date.now()){
 if(g.phase!=='question'||now>=g.deadline||index!==g.index||!g.ids.has(id))throw Error('This question is closed');
 if(g.answers.has(id))throw Error('Answer already locked');
 if(!Number.isInteger(choice)||choice<0||choice>3)throw Error('Choose one of the four answers');
 g.answers.set(id,{choice,elapsed:Math.max(0,now-g.started)});
 if(g.answers.size===g.ids.size)revealKaboot(g);
}
// Bonuses are credited once, only at reveal. Equal fastest times share the award.
export function revealKaboot(g){
 if(g.phase!=='question')return false;
 const q=g.quiz.questions[g.index],duration=q.seconds*1000;g.distribution=[0,0,0,0];g.results=new Map();
 const fastest=Math.min(Infinity,...[...g.answers.values()].filter(a=>a.choice===q.correct).map(a=>a.elapsed));
 for(const id of g.ids){const a=g.answers.get(id),correct=a?.choice===q.correct;
  if(a)g.distribution[a.choice]++;
  const bonus=correct?Math.floor(10*Math.max(0,1-a.elapsed/duration)):0;
  const streak=g.streaks.get(id),awards=[];
  const add=(kind,label,points)=>awards.push({kind,label,points});
  if(correct){
   streak.right++;streak.wrong=0;
   if(a.elapsed===fastest)add('lightning','LIGHTNING BRAIN!',5);
   if(streak.right===3)add('fire','ON FIRE!',10);
   if(streak.right===5)add('genius','GENIUS STREAK!',15);
   if(streak.recovery&&streak.right===3){add('comeback','COMEBACK KID!',10);streak.recovery=false}
   if(g.quiz.questions.length>=3&&g.index===g.quiz.questions.length-1&&(g.counts.get(id)||0)===g.index)add('perfect','PERFECT QUIZ!',20);
  }else{streak.right=0;streak.wrong=a?streak.wrong+1:0;if(streak.wrong>=3)streak.recovery=true}
  const points=correct?10+bonus+awards.reduce((sum,a)=>sum+a.points,0):0;
  g.scores.set(id,(g.scores.get(id)||0)+points);if(correct)g.counts.set(id,(g.counts.get(id)||0)+1);
  g.results.set(id,{choice:a?.choice??null,elapsed:a?.elapsed??null,correct:!!correct,points,bonus,awards,score:g.scores.get(id),correctCount:g.counts.get(id)});
 }
 const correct=[...g.results.values()].filter(x=>x.correct).sort((a,b)=>a.elapsed-b.elapsed);
 for(const res of g.results.values()){res.position=1+[...g.scores.values()].filter(score=>score>res.score).length;res.questionPosition=res.correct?1+correct.filter(x=>x.elapsed<res.elapsed).length:null}
 g.phase='reveal';g.deadline=0;g.credited=false;return true
}
export function advanceKaboot(g,now=Date.now()){return g.phase==='question'&&now>=g.deadline?revealKaboot(g):false}
export function nextKaboot(g,now=Date.now()){
 if(g.phase!=='reveal')throw Error('Reveal the answer first');
 if(g.index+1>=g.quiz.questions.length){g.phase='finished';return}
 g.index++;g.phase='question';g.started=now;g.deadline=now+g.quiz.questions[g.index].seconds*1000;g.answers=new Map();g.results=new Map();g.distribution=[0,0,0,0];
}
export function removeKaboot(g,id){g.ids.delete(id);g.answers.delete(id);g.scores.delete(id);g.counts.delete(id);g.streaks.delete(id);g.results.delete(id);if(g.phase==='question'&&g.answers.size===g.ids.size)revealKaboot(g)}
export function kabootView(g,id,host=false){
 if(!g)return null;const q=g.quiz.questions[g.index],reveal=g.phase!=='question';
 return{title:g.quiz.title,index:g.index,count:g.quiz.questions.length,phase:g.phase,question:q.question,options:q.options,seconds:q.seconds,deadline:g.deadline,participant:g.ids.has(id),answered:g.answers.has(id),choice:g.answers.get(id)?.choice??null,answeredCount:g.answers.size,playerCount:g.ids.size,correct:reveal?q.correct:undefined,explanation:reveal?q.explanation:undefined,distribution:reveal?g.distribution:undefined,result:reveal?g.results.get(id):undefined,score:g.scores.get(id)||0,correctCount:g.counts.get(id)||0};
}
