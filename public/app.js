// Shared movement source embedded to keep entrance independent of extra HTTP requests.
const {moveBarn,cardinal:barnCardinal,barnMaps,clear:barnClear}=(()=>{
const W=1200,H=800,R=18,SPEED=170;
const obstacles=[[240,180,95,65],[865,180,95,65],[240,555,95,65],[865,555,95,65],[520,330,160,140],[510,100,180,48],[510,652,180,48]];
const barnMaps={farm:obstacles,orchard:[[170,180,95,65],[935,180,95,65],[170,555,95,65],[935,555,95,65],[520,330,160,140],[365,100,180,48],[655,652,180,48]],harvest:[[260,110,95,65],[845,110,95,65],[260,625,95,65],[845,625,95,65],[520,330,160,140],[210,376,180,48],[810,376,180,48]]};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const clear=(x,y,r=R,arena='farm')=>x>=r&&x<=W-r&&y>=r&&y<=H-r&&!(barnMaps[arena]||obstacles).some(([a,b,w,h])=>Math.hypot(x-clamp(x,a,a+w),y-clamp(y,b,b+h))<r);
function cardinal(x,y){if(Math.max(Math.abs(x),Math.abs(y))<.12)return [0,0];return Math.abs(x)>=Math.abs(y)?[Math.sign(x),0]:[0,Math.sign(y)]}
function freeDistance(p,dx,dy,n){if(!n)return 0;if(clear(p.x+dx*n,p.y+dy*n,R,p.arena))return n;let lo=0,hi=n;for(let i=0;i<9;i++){const m=(lo+hi)/2;if(clear(p.x+dx*m,p.y+dy*m,R,p.arena))lo=m;else hi=m}return lo}
function moveBarn(p,dx,dy,dt,mult=1){let budget=SPEED*mult*Math.max(0,Math.min(.15,dt));const ox=p.x,oy=p.y;const [x,y]=cardinal(dx,dy);if(!x&&!y){p.vx=p.vy=0;return false}let vx=p.vx||0,vy=p.vy||0;while(budget>.0001){const n=Math.min(2,budget);let d=freeDistance(p,x,y,n);if(d>=n-.025){p.x+=x*d;p.y+=y*d;vx=x;vy=y;}else if(vx*x+vy*y===0&&(vx||vy)&&freeDistance(p,vx,vy,n)>=n-.025){ // permit a buffered turn only near a reachable corner
 const probe={x:p.x,y:p.y,arena:p.arena};let found=false;for(let k=2;k<=18;k+=2){if(!clear(probe.x+vx*2,probe.y+vy*2,R,p.arena))break;probe.x+=vx*2;probe.y+=vy*2;if(freeDistance(probe,x,y,2)>=1.975){found=true;break}}if(found){const step=freeDistance(p,vx,vy,n);p.x+=vx*step;p.y+=vy*step;}else{p.x+=x*d;p.y+=y*d;vx=x;vy=y;}
 }else{p.x+=x*d;p.y+=y*d;vx=x;vy=y;}budget-=n;}p.vx=vx;p.vy=vy;if(vx||vy)p.angle=Math.atan2(vy,vx);return Math.hypot(p.x-ox,p.y-oy)>.001}

return {moveBarn,cardinal,barnMaps,clear};
})();
const $=id=>document.getElementById(id);let session=null,state=null,stream=null,game='hunt',renderedRound=-1,drag=null,tap=null,offset=0,noticeTimer;const topics={hunt:['Wildlife','Space','Ocean'],forge:['AUSTRALIANA','CELEBRATION','PLAYGROUND'],sketch:['Everyday','Animals','Adventure'],pickle:['Last Pickle Standing'],pixel:['Custom challenge'],kaboot:['Imported quiz'],barn:['Barnyard Bandits'],wabble:['Word board']};const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e;};
const apiBase=location.origin==='https://planomy.github.io'?'https://funsta-production.up.railway.app':'';
async function api(endpoint,body){const r=await fetch(apiBase+'/api/'+endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});const d=await r.json();if(!r.ok)throw Error(d.error||'Request failed');return d}
async function action(body){try{return await api('action',{...session,...body})}catch(e){notice(e.message,true);return null}}
function notice(text,bad=false){$('notice').textContent=text;$('notice').classList.toggle('bad',bad);clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>{$('notice').textContent=''},3200)}
function exitRoom(message){stopJoy();barnKeys.clear();resetChampionshipView();clearTimeout(copyToastTimer);$('copyToast').hidden=true;$('copyToast').textContent='';if(stream)stream.close();sessionStorage.removeItem('arena-session');session=null;state=null;inkPending=[];inkDown=null;renderedRound=-1;$('players').replaceChildren();$('celebration').hidden=true;$('finalCountdown').hidden=true;celebratedRound=null;lastCountdown=0;$('arena').hidden=true;$('entrance').hidden=false;$('connection').textContent='READY TO PLAY';$('entryError').textContent=message;}
function resumeKey(code,name){return 'funsta-resume:'+code+':'+String(name).trim().slice(0,24).toLowerCase()}
function rememberedToken(code,name){try{return localStorage.getItem(resumeKey(code,name))||undefined}catch{return undefined}}
function rememberPlayer(s,name){if(s.host||!name)return;try{localStorage.setItem(resumeKey(s.code,name),s.token)}catch{}}
function enter(s){session=s;rememberPlayer(s,s.name);sessionStorage.setItem('arena-session',JSON.stringify(s));$('entrance').hidden=true;$('arena').hidden=false;$('controls').hidden=!s.host;$('controls').classList.remove('host-playing');$('roomCode').textContent=s.code;$('connection').textContent='CONNECTING';renderedRound=-1;inkRev=-1;hostGalleryOpen=true;setGame('hunt');if(stream)stream.close();stream=new EventSource(apiBase+'/events?'+new URLSearchParams({code:s.code,token:s.token}));stream.onmessage=e=>{state=JSON.parse(e.data);if(!session.host){const me=state.players.find(p=>p.id===state.me);if(me)rememberPlayer(session,me.name)}if(state.topics)Object.assign(topics,state.topics);if(renderedRound===-1&&session.host){setGame(state.selecting&&state.selectedGame?state.selectedGame:state.game);previewRequested=!!state.selecting;hostGalleryOpen=state.phase==='lobby'||!!state.selecting;if(state.game===game){$('theme').value=state.theme;if(state.game==='pixel')setPixelPrompt(state.theme);}}offset=state.serverNow-Date.now();$('connection').textContent='LIVE • CONNECTED';render()};stream.addEventListener('barn',e=>{const v=JSON.parse(e.data);if(state?.game==='barn'&&state.round===v.round&&state.phase==='playing')receiveBarn(v)});stream.addEventListener('ink',e=>receiveInk(JSON.parse(e.data)));stream.addEventListener('wabbleLive',e=>{const v=JSON.parse(e.data);if(session?.host&&state?.game==='wabble'&&state.phase==='playing'&&state.round===v.round){state.wabble.liveBoards=v.liveBoards;renderWabbleWall(state.wabble)}});stream.addEventListener('removed',()=>exitRoom('Your teacher removed this player. Join again if needed.'));stream.onerror=()=>{if(stream.readyState===EventSource.CLOSED){exitRoom('This room is no longer available. Join again.');return}$('connection').textContent='RECONNECTING';notice('Connection interrupted. Reconnecting…',true)}}

const funstaFacts=["Funsta is ancient Greek for ‘don't burn the lamb’.","Funsta allegedly first appeared in a Greek cinema in 1963. The projector disagrees.","Aristotle invented Funsta while waiting for his souvlaki.","Plato's original game night was cancelled because nobody brought the dips.","Zeus once lost at Funsta and blamed the Wi-Fi on Mount Olympus.","Funsta was nearly named Tzatzikista.","An ancient Greek scroll describes Funsta as competitive sitting down.","The Oracle of Delphi predicted Funsta. She was vague about the release date.","Pythagoras preferred Funsta to triangles on weekends.","Funsta was invented when a philosopher ran out of olives.","An imaginary Greek law requires a rematch before dessert.","The Parthenon originally had a games room. The paperwork is missing.","Funsta is the unofficial sport of the imaginary island of Funtorini.","Homer's missing epic was entirely about a disputed high score.","Achilles had two weaknesses: his heel and timed quizzes.","Poseidon invented the splash screen. It was unnecessarily wet.","Medusa was banned from staring competitions. Funsta was her alternative.","Odysseus took ten years to get home because he kept playing one more round.","A Greek goat once became Funsta champion. Its answers were mostly baaa.","Funsta was briefly an Olympic event in 404 BC. Very briefly.","Archimedes shouted Eureka when he finally found the JOIN button.","Greek mythology has no explanation for forgetting your room code.","Aphrodite invented the heart emoji. Funsta historians refuse to comment.","The Minotaur was excellent at mazes but terrible at geography.","An ancient amphitheatre was the world's first alleged Funsta lobby.","Funsta translates loosely as ‘one more game, then baklava’.","Socrates asked too many questions and had to host the quiz.","The Greek alphabet once included a letter reserved for Funsta winners.","A Spartan warrior once surrendered rather than play another round.","Mount Olympus has excellent views and questionable mobile reception.","Funsta's imaginary headquarters are somewhere between Athens and the fridge.","Ancient Greek philosophers debated whether feta belongs on the leaderboard.","The Trojan Horse was actually a very elaborate invitation to game night.","Hermes delivered the first Funsta room code. He forgot one digit.","Funsta was discovered beneath a suspiciously large plate of moussaka.","An Athenian pottery fragment allegedly reads ‘your turn’.","The first Funsta trophy was a golden olive. It rolled away.","Greek scientists are still investigating whether baklava improves reaction time.","Funsta was originally played on clay tablets. Updates took centuries.","The original Funsta theme music was played on a very confused bouzouki.","The lost city of Atlantis had a perfect Funsta score. Apparently.","A Greek island once declared a public holiday for an imaginary quiz champion.","Alexander the Great conquered everything except the final trivia question.","The original Funsta timer was a philosopher counting slowly.","Funsta's mascot was nearly a donkey wearing a tiny laurel wreath.","An ancient Greek recipe for Funsta calls for two players and a generous pinch of chaos.","The Acropolis has never hosted Funsta. Not for lack of imaginary applications.","Funsta was once mistaken for a rare variety of olive.","A fictional Greek museum displays the world's first allegedly wireless dice.","Funsta is best served with friends, a little feta and absolutely no historical accuracy."];
$('funstaFact').textContent=funstaFacts[Math.floor(Math.random()*funstaFacts.length)];
const funnyNames=["Disco Potato","Angry Pickle","Turbo Wombat","Suspicious Banana","Grumpy Nugget","Dizzy Penguin","Sneaky Sausage","Funky Chicken","Sir Burpsalot","Captain Chaos","Professor Pickle","Majestic Meatball","Wobbly Jelly","Confused Koala","Spicy Noodle","Dodgy Donut","Cranky Crab","Bouncy Broccoli","Dancing Dumpling","Toasty Marshmallow","Ninja Nugget","Hairy Potato","Lord Wobble","Feral Pancake","Electric Platypus","Biscuit Bandit","Pocket Goblin","Mighty Mullet","Disco Llama","Unhinged Pigeon","Waffle Warrior","Turbo Toast","Cheeky Chook","Sneaky Schnitzel","Grumpy Gnome","Sassy Salmon","Danger Noodle","Captain Crumpet","Funky Ferret","Cosmic Carrot","Raging Ravioli","Bumbling Bandicoot","Panic Panda","Tactical Taco","Wobbly Walrus","Mega Mozzarella","Doom Pickle","Shifty Shrimp","Furious Fairy Bread","Crusty Croissant","Reckless Radish","Lazy Lasagne","Oblivious Octopus","Bonkers Banana","Sir Tripsalot","Maximum Potato","Turbo Turnip","Disco Dingo","Captain Clueless","Galactic Gnome","Panic Potato","Ninja Nanna","Major Meatball","Bonkers Wombat"],funnyAdjectives=["Disco","Turbo","Cosmic","Galactic","Wobbly","Bouncy","Sneaky","Funky","Dizzy","Grumpy","Confused","Cheeky","Feral","Spicy","Tactical","Majestic","Electric","Bonkers","Cranky","Dancing","Toasty","Mighty","Maximum","Panic","Ninja","Mega","Shifty","Sassy","Reckless","Bumbling","Zippy","Baffled","Goofy","Groovy","Jolly","Sonic","Mystic","Rocket","Jazzy","Dapper"],funnyNouns=["Potato","Pickle","Wombat","Banana","Nugget","Penguin","Sausage","Chicken","Meatball","Jelly","Koala","Noodle","Donut","Crab","Broccoli","Dumpling","Marshmallow","Pancake","Platypus","Goblin","Llama","Pigeon","Waffle","Toast","Chook","Schnitzel","Gnome","Salmon","Crumpet","Ferret","Carrot","Ravioli","Bandicoot","Panda","Taco","Walrus","Mozzarella","Shrimp","Fairy Bread","Croissant","Radish","Lasagne","Octopus","Turnip","Dingo","Nanna"];
function generateNickname(previous=''){let name;do{name=Math.random()<.5?funnyNames[Math.floor(Math.random()*funnyNames.length)]:funnyAdjectives[Math.floor(Math.random()*funnyAdjectives.length)]+' '+funnyNouns[Math.floor(Math.random()*funnyNouns.length)];}while(name===previous||name.length>24);return name}
let lastNickname='';try{lastNickname=localStorage.getItem('funsta-last-nickname')||''}catch{}
function rememberNickname(name){lastNickname=name;try{localStorage.setItem('funsta-last-nickname',name)}catch{}}
function chooseNickname(){const name=generateNickname($('name').value);$('name').value=name;rememberNickname(name);$('entryError').textContent=''}
$('shuffleName').onclick=chooseNickname;
$('name').value=lastNickname||generateNickname();
rememberNickname($('name').value);
$('name').addEventListener('input',()=>{$('entryError').textContent=''});

$('joinToggle').onclick=()=>{const open=$('joinForm').hidden;$('joinForm').hidden=!open;$('joinToggle').setAttribute('aria-expanded',String(open));$('entryError').textContent='';if(open&&!$('name').value)chooseNickname()};
$('joinForm').addEventListener('submit',async e=>{e.preventDefault();try{const code=$('code').value.trim(),name=$('name').value.trim();const joined=await api('join',{code,name,resumeToken:rememberedToken(code,name)});rememberNickname(joined.name||name);enter(joined)}catch(e){$('entryError').textContent=e.message}});$('create').onclick=async()=>{try{enter(await api('create',{}))}catch(e){$('entryError').textContent=e.message}};$('leave').onclick=()=>{if(stream)stream.close();sessionStorage.removeItem('arena-session');location.reload()};let copyToastTimer;
function showCopyToast(message,failed=false){const toast=$('copyToast');clearTimeout(copyToastTimer);toast.classList.toggle('failed',failed);toast.textContent=message;toast.hidden=false;copyToastTimer=setTimeout(()=>{toast.hidden=true;toast.textContent=''},2200)}
$('copy').onclick=async()=>{if(!session)return;const code=session.code;try{await navigator.clipboard.writeText(code);showCopyToast('✓ Code copied')}catch{showCopyToast('Could not copy · '+code,true)}};
let previewRequested=false,hostGalleryOpen=true;
let selectionSeq=0;function nextGameSelectionSeq(){selectionSeq=Math.max(selectionSeq+1,Date.now()*1000);return selectionSeq}
function setGame(g){game=g;highlightGameCards($('hostGames'),g,true);$('theme').replaceChildren(...topics[g].map(t=>{const o=el('option','',t);o.value=t;return o}));$('modeLabel').hidden=g!=='forge';$('duration').closest('label').hidden=g==='pickle'||g==='kaboot'||g==='barn';$('theme').closest('label').hidden=g==='pickle'||g==='pixel'||g==='kaboot'||g==='barn'||g==='wabble';$('pixelPromptLabel').hidden=g!=='pixel';$('barnArenaLabel').hidden=g!=='barn';$('startError').textContent='';if(g==='sketch')$('duration').value='60';if(g==='wabble')$('duration').value='180';$('start').textContent=g==='kaboot'?'START QUIZ':g==='sketch'&&state?.game==='sketch'&&state.phase==='finished'&&!state.sketchComplete?'NEXT ARTIST':'START ROUND';syncKabootSetupActions();}function chooseHostGame(g){if(!session?.host||!state||state.phase==='playing')return;setGame(g);previewRequested=true;syncGamePreview();action({action:'selectGame',game:g,seq:nextGameSelectionSeq()})}
$('chooseGame').onclick=()=>{if(!session?.host||!state||state.phase==='playing')return;hostGalleryOpen=!hostGalleryOpen;renderHostGallery(state)};
$('start').onclick=async()=>{if(!session?.host||(game==='kaboot'&&!kabootValidated))return;$('startError').textContent='';$('start').disabled=true;try{await api('action',{...session,action:'start',game,theme:$('theme').value,prompt:$('pixelPrompt').value,duration:+$('duration').value,arena:$('barnArena').value,mode:$('mode').value,...(game==='kaboot'?{quiz:kabootValidated}: {})})}catch(e){$('startError').textContent=e.message;syncKabootSetupActions()}};$('end').onclick=()=>action({action:'end'});$('finishSketch').onclick=()=>{if(confirm('Finish the drawing game and celebrate the winners?'))action({action:'finishSketch'})};
function render(){const s=state;if(!s)return;if(s.game!=='barn'||s.phase!=='playing'||session.host||!s.barn?.players.some(p=>p[0]===s.me)){if(barnPointer!==null)stopJoy()}if(renderChampionship(s))return;const wasPlaying=render.lastPhase==='playing';render.lastPhase=s.phase;const playing=s.phase==='playing',finished=s.phase==='finished';$('title').textContent=s.phase==='lobby'?'Waiting for players':({hunt:'Word Hunt',forge:'Word Forge',sketch:'Sketch & Guess',pickle:'Pickle Panic',pixel:'Pixel Party',kaboot:'Kaboot!',barn:'Barnyard Bandits',wabble:'Wabble!'}[s.game])+' · '+s.theme;$('lobby').hidden=s.phase!=='lobby';$('barn').hidden=s.phase==='lobby'||s.game!=='barn';$('wabble').hidden=s.phase==='lobby'||s.game!=='wabble';$('arena').classList.toggle('barn-active',s.game==='barn'&&s.phase!=='lobby');$('hunt').hidden=s.phase==='lobby'||s.game!=='hunt';$('forge').hidden=s.phase==='lobby'||s.game!=='forge';$('sketch').hidden=s.phase==='lobby'||s.game!=='sketch';$('pickle').hidden=s.phase==='lobby'||s.game!=='pickle';$('pixel').hidden=s.phase==='lobby'||s.game!=='pixel';$('kaboot').hidden=s.phase==='lobby'||s.game!=='kaboot';$('arena').classList.toggle('kaboot-active',s.game==='kaboot'&&s.phase!=='lobby');$('arena').classList.toggle('pixel-active',s.game==='pixel'&&s.phase!=='lobby');$('arena').classList.toggle('pickle-active',s.game==='pickle'&&s.phase!=='lobby');$('start').textContent=game==='kaboot'?'START QUIZ':game==='sketch'&&s.game==='sketch'&&finished&&!s.sketchComplete?'NEXT ARTIST':'START ROUND';$('end').hidden=!playing;$('end').textContent=s.game==='pixel'?(s.pixel?.phase==='draw'?'Reveal gallery':'Finish voting'):'End round';$('finishSketch').hidden=!session.host||s.game!=='sketch'||s.phase==='lobby'||s.sketchComplete;$('controls').hidden=!session.host;syncKabootSetupActions();$('barnArena').disabled=playing;renderBarnPicker(s);$('wordForm').hidden=session.host||!playing;$('huntHint').textContent=session.host?'Live discoveries appear here.':'Drag across a word, or tap its first and last letters.';$('forgeHint').textContent=s.mode==='race'?'First to find claims the word for the whole class.':'Find as many words as you can. Your discoveries are private to you.';
if(renderedRound!==s.round){renderedRound=s.round;drag=tap=null;$('notice').textContent='';$('word').value='';if(s.game==='hunt'&&s.grid){$('board').replaceChildren(...s.grid.flatMap((row,y)=>row.map((letter,x)=>{const b=el('button','cell',letter);b.type='button';b.dataset.x=x;b.dataset.y=y;b.setAttribute('aria-label',letter+' row '+(y+1)+' column '+(x+1));return b})));}if(s.game==='forge')$('letters').replaceChildren(...s.letters.split('').map(l=>el('span','letter',l)));}
if(s.game==='hunt'&&s.grid){const claimed=new Map();for(const c of Object.values(s.claims))for(const xy of c.cells||[])claimed.set(xy.join(','),c.color);for(const b of $('board').children){const color=claimed.get(b.dataset.x+','+b.dataset.y);b.classList.toggle('claimed',!!color);if(color)b.style.setProperty('--claim',color);b.disabled=session.host||!playing}const words=s.words||[];$('remaining').textContent=(words.length-Object.keys(s.claims).length)+' remaining';$('words').replaceChildren(...words.map(w=>{const c=s.claims[w],b=el('span','word-chip'+(c?' found':''),c?w+' · '+c.name:w);if(c)b.style.setProperty('--claim',c.color);return b}));}
if(s.game==='barn'&&s.barn){if(barnRound!==s.round||s.phase==='finished')receiveBarn({...s.barn,round:s.round,now:s.serverNow});$('barnControls').hidden=session.host||!playing||!s.barn.players.some(p=>p[0]===s.me)}if(s.game==='sketch'&&s.sketch)renderSketch(s);if(s.game==='pickle'&&s.pickle)renderPickle(s);if(s.game==='pixel'&&s.pixel)renderPixel(s);if(s.game==='kaboot'&&s.kaboot)renderKaboot(s);if(s.game==='wabble'&&s.wabble)renderWabble(s);
const me=s.players.find(p=>p.id===s.me);if(s.game==='forge'){const discoveries=s.mode==='race'?Object.values(s.claims).map(c=>({word:c.word,name:c.name,color:c.color})):(me?.found||[]).map(word=>({word}));$('discoveries').replaceChildren(...discoveries.map(c=>{const b=el('span','word-chip',c.name?c.word+' · '+c.name:c.word);if(c.color)b.style.color=c.color;return b}));}
$('count').textContent=s.game==='barn'||game==='barn'?s.players.length+' joined · '+s.players.filter(p=>p.online).length+' online':s.players.filter(p=>p.online).length+' online';const ranked=[...s.players].sort((a,b)=>rankValue(s,b)-rankValue(s,a));if(s.game!=='pixel'||finished)renderLeaderboard(s,ranked);else $('players').replaceChildren();$('arena').classList.toggle('pixel-results-active',s.game==='pixel'&&finished);
$('feed').replaceChildren(...s.events.map(e=>{const item=el('div','feed-item');const name=el('span','',e.name);name.style.color=e.color;item.append(name,el('span','',e.word||'found a word'),el('strong','','+'+e.points));return item}));if(s.game==='pickle'&&s.pickle){$('feed').replaceChildren(...(s.pickle.lastResults||[]).map(r=>{const name=s.players.find(p=>p.id===r.id)?.name||'Former player',item=el('div','feed-item');item.append(el('span','',name),el('span','',pName(r.cell)),el('strong','',r.reward?pickleRewardNames[r.reward.kind]:r.hits?r.hits+' hit'+(r.hits===1?'':'s'):'Miss'));return item}));if(!$('feed').children.length)$('feed').append(el('p','feed-empty','Shots appear here as students fire.'))}else if(!s.events.length)$('feed').append(el('p','feed-empty','Discoveries will appear here.'));$('result').hidden=!finished||s.game==='wabble'||s.game==='sketch'||s.game==='pickle'||s.game==='pixel';if(finished&&s.game!=='wabble'&&s.game!=='sketch'&&s.game!=='pickle'&&s.game!=='pixel'){const winners=ranked.filter(p=>p.score===ranked[0]?.score&&p.score>0);$('result').textContent=winners.length?'Round complete · '+winners.map(p=>p.name).join(' & ')+' · '+winners[0].score+' points':'Round complete';}updateClock();renderCelebration(s,ranked);if(playing){previewRequested=false;hostGalleryOpen=false}syncGamePreview();renderHostGallery(s);renderLobbyGames(s);if(session.host&&wasPlaying&&finished&&s.game==='sketch')requestAnimationFrame(()=>$('controls').scrollIntoView({block:'nearest'}))}
function rankValue(s,p){if(s.game==='pixel')return p.total||0;return s.game==='pickle'?(p.participant?(p.winner?1000000:0)+(p.health>0?10000+p.health:p.eliminatedAt||0):-1):p.score}
function renderLeaderboard(s,ranked){
 const list=$('players'),existing=new Map([...list.children].filter(e=>e.dataset.playerId).map(e=>[e.dataset.playerId,e]));
 const old=new Map([...existing].map(([id,e])=>[id,e.getBoundingClientRect().top]));
 const ids=new Set(ranked.map(p=>p.id)),max=s.game==='pickle'?14:Math.max(1,...ranked.map(p=>p.score));
 for(const e of [...list.children])if(!ids.has(e.dataset.playerId)){e.getAnimations?.().forEach(a=>a.cancel());e.remove()}
 if(!ranked.length){list.append(el('div','feed-empty','No players yet'));return}
 const served=new Set(s.sketch?.served||[]);let rank=0,prev=null;
 ranked.forEach((p,i)=>{
  const value=rankValue(s,p);if(i===0||value!==prev)rank=i+1;prev=value;
  let row=existing.get(p.id);const newRow=!row;
  if(!row){row=el('div','player');row.dataset.playerId=p.id;
   const label=el('div','player-name');label.append(el('span','dot'),el('span','player-label'));
   row.append(el('span','rank'),label,el('small','player-detail'),el('span','score'),el('span','session-total'),el('span','score-track'));
   if(session.host){const remove=el('button','remove-player','×');remove.type='button';remove.onclick=async()=>{const player=state?.players.find(x=>x.id===row.dataset.playerId);if(player&&confirm('Remove '+player.name+' from this room?')){const r=await action({action:'removePlayer',playerId:player.id});if(r)notice(player.name+' removed')}};row.append(remove)}
  }
  row.classList.toggle('me',p.id===s.me);row.classList.toggle('leader',rank===1&&value>0);row.classList.toggle('pickled',s.game==='pickle'&&p.participant&&!p.health);row.classList.toggle('offline',!p.online);
  row.style.setProperty('--player',p.color);row.style.setProperty('--progress',Math.round((s.game==='pickle'?(p.health||0):p.score)/max*100)+'%');
  row.querySelector('.rank').textContent=rank;
  row.querySelector('.dot').classList.toggle('online',p.online);row.querySelector('.player-label').textContent=p.name+(p.id===s.me?' (you)':'');
  const drawing=s.game==='sketch'&&p.id===s.sketch?.drawerId&&s.phase==='playing';
  row.querySelector('.player-detail').textContent=s.game==='sketch'?(drawing?'Drawing':served.has(p.id)?'✓ Drawn':'To draw'):s.game==='pickle'?(p.participant?(p.health?p.fleetCount+' pickles':'PICKLED!'):'Spectator'):s.game==='pixel'?'':s.game==='kaboot'?'Quiz':s.game==='barn'?'':p.foundCount+' words';
  row.classList.toggle('is-drawing',drawing);
  const score=row.querySelector('.score'),displayScore=s.game==='pickle'?(p.participant?p.health:'–'):s.game==='pixel'?'–':p.score;if(score.textContent!==String(displayScore)){score.textContent=displayScore;if(!newRow&&!matchMedia('(prefers-reduced-motion: reduce)').matches)score.animate?.([{transform:'scale(1.2)',color:'#fff'},{transform:'scale(1)'}],{duration:300})}
  const total=row.querySelector('.session-total');total.textContent=p.total||0;total.title='Session total';const remove=row.querySelector('.remove-player');if(remove){remove.title='Remove '+p.name;remove.setAttribute('aria-label','Remove '+p.name)}
  if(list.children[i]!==row)list.insertBefore(row,list.children[i]||null);
 });
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)for(const row of list.children){
  if(!old.has(row.dataset.playerId))continue;const dy=old.get(row.dataset.playerId)-row.getBoundingClientRect().top;
  if(Math.abs(dy)>1){row.getAnimations?.().forEach(a=>a.cancel());row.animate?.([{transform:'translateY('+dy+'px)'},{transform:'translateY(0)'}],{duration:340,easing:'cubic-bezier(.2,.75,.25,1)'})}
 }
 const cycle=$('cycleProgress');cycle.hidden=s.game!=='sketch'||!s.sketch;
 if(!cycle.hidden)cycle.textContent='Cycle '+s.sketch.cycle+' · '+served.size+'/'+ranked.length+' turns';
}
let lastCountdown=0,celebratedRound=null;
function updateClock(){
 if(!state||state.championship)return;
 const ms=state.phase==='playing'?Math.max(0,state.endsAt-Date.now()-offset):0,sec=Math.ceil(ms/1000);
 $('timer').textContent=state.phase==='lobby'?'--:--':String(Math.floor(sec/60)).padStart(2,'0')+':'+String(sec%60).padStart(2,'0');
 if(state.game==='pickle'&&state.pickle&&state.phase!=='lobby'){const p=state.pickle,deploy=state.phase==='playing'&&p.phase==='deploy',live=state.phase==='playing'&&p.phase==='frenzy';$('timer').textContent=live?'LIVE':deploy?String(sec):'—';$('pickleClock').textContent=deploy?String(sec):live?(p.eligible?'READY':'LIVE'):'—';$('pickleClockLabel').textContent='DEPLOYMENT';$('pickleClock').closest('.pickle-local-clock').hidden=!deploy;$('pickleClock').classList.toggle('urgent',deploy&&sec<=3);$('pickleClock').classList.toggle('ready',live);$('pickleTimeBar').parentElement.hidden=!deploy;$('pickleTimeBar').style.width=(deploy?Math.min(100,ms/100):0)+'%'}
 if(state.game==='kaboot'&&state.kaboot)updateKabootClock();
 const n=state.game!=='pickle'&&state.game!=='kaboot'&&state.phase==='playing'&&sec>=1&&sec<=5?sec:0,node=$('finalCountdown');
 if(n!==lastCountdown){lastCountdown=n;node.hidden=!n;node.textContent=n||'';node.classList.remove('count-pulse');if(n){void node.offsetWidth;node.classList.add('count-pulse')}}
}
setInterval(updateClock,100);
$('closePodium').onclick=()=>{$('celebration').hidden=true;};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('celebration').hidden)$('celebration').hidden=true});
function syncGamePreview(){
 if(!session||!state)return;
 const active=session.host&&(state.phase==='lobby'||state.phase==='finished'&&previewRequested);
 $('kabootSetup').hidden=!active||game!=='kaboot';
 $('arena').classList.toggle('host-choosing',active&&game!=='kaboot');
 if(!active)return;
 $('lobby').hidden=true;for(const id of ['hunt','forge','sketch','pickle','pixel','kaboot','barn','wabble','result'])$(id).hidden=true;
 $('arena').classList.remove('pixel-active','pickle-active','kaboot-active','barn-active','pixel-results-active');
}
function drawGamePreview(g,canvas){
 const c=canvas.getContext('2d'),W=840,H=500;
 const labels={hunt:'WORD HUNT',forge:'WORD FORGE',sketch:'SKETCH & GUESS',pickle:'PICKLE PANIC',pixel:'PIXEL PARTY',barn:'BARNYARD BANDITS',wabble:'WABBLE!',kaboot:'KABOOT!'};
 canvas.setAttribute('aria-label',labels[g]+' sample gameplay screen');
 const rect=(x,y,w,h,fill,stroke=null,r=8)=>{c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=1;c.stroke()}};
 const text=(s,x,y,size=15,color='#f7f8fc',align='left',weight=700)=>{c.font=weight+' '+size+'px system-ui,sans-serif';c.fillStyle=color;c.textAlign=align;c.textBaseline='middle';c.fillText(s,x,y)};
 const pill=(s,x,y,w=120)=>{rect(x,y,w,29,'#213e40',null,14);text(s,x+w/2,y+15,12,'#7ee3ca','center')};
 const button=(s,x,y,w)=>{rect(x,y,w,34,'#7ee3ca');text(s,x+w/2,y+17,13,'#112a29','center',800)};
 const line=(points,colour,width=4)=>{c.beginPath();c.moveTo(...points[0]);for(const p of points.slice(1))c.lineTo(...p);c.strokeStyle=colour;c.lineWidth=width;c.lineJoin='round';c.lineCap='round';c.stroke()};
 c.clearRect(0,0,W,H);rect(0,0,W,H,'#101321',null,14);rect(12,12,816,476,'#191e30','#35415a',12);
 text(labels[g],32,40,23,'#f7f8fc');pill('GAME PREVIEW',677,25,130);
 const title={hunt:'Find the words',forge:'Make words',sketch:'Guess the drawing',pickle:'Frenzy mode',pixel:'DRAW: A pineapple',barn:'Collect coins. Tag from behind.',wabble:'Build words. Make every letter count.',kaboot:'Think fast. Choose the right answer.'};
 text(title[g],32,78,15,'#98a4bd', 'left',600);
 if(g==='barn'){c.save();c.translate(30,96);c.scale(.65,.44);drawBarnField(c,$('barnArena').value);for(let i=0;i<12;i++){const x=80+i%6*200,y=200+Math.floor(i/6)*400;drawAnimal(c,x,y,i*.7,i,0,false,false,'',0,false)}c.restore();return}
 if(g==='kaboot'){
  text('QUESTION 3 / 10',420,116,18,'#a7a0ff','center');text('Which planet is known as the Red Planet?',420,160,23,'#f7f8fc','center');
  const choices=[['▲','Earth','#c94354'],['◆','Mars','#3971c5'],['●','Venus','#338963'],['■','Jupiter','#8054bb']];
  choices.forEach(([shape,label,colour],i)=>{const x=35+i%2*390,y=205+Math.floor(i/2)*110;rect(x,y,380,100,colour,null,9);text(shape,x+38,y+50,32);text(label,x+195,y+50,23,'#fff','center',850)});
  rect(35,443,770,12,'#3a425a');rect(35,443,530,12,'#7ee3ca');return;
 }
 if(g==='wabble'){
  const seed='TREASURE',premium={22:'2W',27:'2W',72:'2W',77:'2W',13:'3L',18:'3L',81:'3L',86:'3L',24:'2L',35:'2L',53:'2L',64:'2L',75:'2L',46:'2L',56:'★',33:'★',0:'3W',9:'3W',90:'3W',99:'3W'},colours={'2W':'#9d7138','3W':'#953d59','2L':'#286c67','3L':'#3b6499','★':'#7e5d91'};
  for(let y=0;y<10;y++)for(let x=0;x<10;x++){const n=y*10+x,l=y===4&&x>=1&&x<=8?seed[x-1]:'',b=premium[n]||'';rect(38+x*35,96+y*35,32,32,l?'#f5dca4':colours[b]||'#28374a',l?'#fff2c7':'#40566c',4);text(l||b,54+x*35,112+y*35,l?19:11,l?'#4d3928':'#ffffff','center',800)}
  rect(415,105,386,337,'#141a29','#35415a');text('YOUR LETTERS',434,132,14,'#e9c578');'RAINTONE'.split('').forEach((l,i)=>{rect(432+i*43,158,39,48,'#f5dca4','#e3b978',5);text(l,451+i*43,180,21,'#4d3928','center',850)});text('ROUND SCORE',435,248,13,'#98a4bd');text('0',435,284,36,'#7ee3ca');button('PLAY WORD',433,330,350);text('Same letters. Different strategies.',608,403,15,'#a7b9cf','center');return
 }
 if(g==='hunt'){
  const letters=['KANGAROOXQZT','MBDEFGHIJKLU','PLATYPUSMNOR','PQSTUVWXABCT','WOMBATDEFGHL','IJKLMNOPQRSE','TUVWXYZABCDE','ECHIDNAFGHIJ','KLMNOPQRSTUV','WXYZKOALABCD','EFGHIJKLMNOP','QRSTUVWXYZAB'];
  const words=['KANGAROO','PLATYPUS','WOMBAT','ECHIDNA','KOALA','TURTLE'];const marks=[[0,0,8],[0,2,8],[0,4,6]];
  const x0=35,y0=105,t=29;
  for(let y=0;y<12;y++)for(let x=0;x<12;x++){const hit=marks.some(([a,b,n])=>y===b&&x>=a&&x<a+n);rect(x0+x*t,y0+y*t,26,26,hit?'#315b54':'#232b41',hit?'#7ee3ca':'#303a52',4);text(letters[y][x],x0+x*t+13,y0+y*t+13,14,hit?'#a7f4e0':'#f7f8fc','center')}
  rect(410,106,392,346,'#141a29','#35415a');text('WORDS TO FIND',430,130,13,'#98a4bd');words.forEach((w,i)=>{const done=i<3;rect(430,150+i*44,350,33,done?'#24453f':'#242e44');text((done?'✓  ':'')+w,443,167+i*44,15,done?'#7ee3ca':'#dce3f5')});pill('3 remaining',650,91,132);
 }else if(g==='forge'){
  const letters='PLAYGROUND'.split('');letters.forEach((l,i)=>{const x=35+i*57;rect(x,111,51,60,'#343c59','#515d81');text(l,x+25.5,141,27,'#f7f8fc','center',850)});
  rect(35,191,450,43,'#101626','#3c4661');text('GROUND',49,212,19,'#f7f8fc');button('CLAIM',498,195,105);
  text('YOUR DISCOVERIES',35,269,13,'#98a4bd');['PLAY','ROUND','LOUD','YARD','ROAD','GOLD','PROUD','RUNG'].forEach((w,i)=>{const x=35+i%4*139,y=286+Math.floor(i/4)*45;rect(x,y,125,34,'#242e44','#38425a');text(w,x+62,y+17,14,'#7ee3ca','center')});
  rect(626,110,176,268,'#141a29','#35415a');text('LEADERBOARD',714,134,12,'#98a4bd','center');['Player 1','Player 2','Player 3'].forEach((n,i)=>{text(n,641,171+i*49,14);text(String([36,24,18][i]),787,171+i*49,16,'#7ee3ca','right')});
 }else if(g==='sketch'){
  rect(35,105,560,327,'#ffffff','#53617d',5);
  // Example hand-drawn sailboat, in the same simple ink style as the live canvas.
  line([[110,320],[483,320]],'#2782d6',5);
  line([[170,293],[459,293],[412,346],[224,346],[170,293]],'#182234',7);
  line([[310,292],[310,147]],'#182234',7);
  line([[299,165],[208,278],[299,278],[299,165]],'#e54b4b',6);
  line([[322,157],[420,277],[322,277],[322,157]],'#2782d6',6);
  for(let i=0;i<4;i++)line([[100+i*90,366],[121+i*90,359],[142+i*90,366],[163+i*90,359]],'#2782d6',4);
  rect(615,105,187,327,'#141a29','#35415a');text('YOUR GUESS',630,132,12,'#98a4bd');rect(630,151,157,40,'#101626','#3c4661');text('sailboat',640,171,15);button('GUESS',630,203,157);text('8 letters',708,270,13,'#a7a0ff','center');
 }else if(g==='pickle'){
  const x0=49,y0=109,t=13.3;rect(30,89,365,365,'#0a2038','#35506a',7);
  for(let i=0;i<25;i++){text(String(i+1),x0+i*t+t/2,y0-8,8,'#9ebcdb','center');text(String.fromCharCode(65+i),x0-8,y0+i*t+t/2,8,'#9ebcdb','center')}
  for(let y=0;y<25;y++)for(let x=0;x<25;x++){const dark=(x+y)%2;rect(x0+x*t,y0+y*t,t-1,t-1,(x*7+y*13)%17===0?(dark?'#0b1e30':'#0d2336'):(dark?'#193e59':'#1c435f'),null,0)}
  for(const [x,y,n,v,dead] of [[3,4,4,false,false],[12,7,3,true,false],[17,15,3,false,true],[5,17,2,true,false],[19,4,2,false,false]]){
   c.save();c.translate(x0+(x+(v?1:n)/2)*t,y0+(y+(v?n:1)/2)*t);if(v)c.rotate(Math.PI/2);
   const image=dead?redPickle:pickleImage;if(image.width&&pickleImage.complete&&pickleImage.naturalWidth)c.drawImage(image,-n*t/2+1,-t/2+1,n*t-2,t-2);else rect(-n*t/2+1,-t/2+1,n*t-2,t-2,dead?'#e24c49':'#85af40',null,6);c.restore();
  }
  rect(414,106,388,346,'#141a29','#35415a');pill('8 remaining',434,122,119);text('SELECT TARGET',434,176,13,'#98a4bd');rect(434,195,160,42,'#101626','#3c4661');rect(610,195,170,42,'#101626','#3c4661');text('Row  F  ▾',449,216,15);text('Column  12  ▾',625,216,15);button('FIRE!',434,253,346);text('DIRECT HIT!  2 segments',434,321,18,'#ffca72');text('Last pickle standing wins',434,366,14,'#98a4bd', 'left',500);
 }else if(g==='pixel'){
  const x0=35,y0=105,t=10.5,n=32;
  const art=Array(n*n).fill(0);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   const a=x-15.5;let color=0;
   if(y>=9&&y<=27&&Math.abs(a)<(y<12?5+(y-9):y>24?9-(y-24):9))color=(x+y)%4===0?8:9;
   if(y>=3&&y<=10&&((Math.abs(a)<2)||(y>=5&&Math.abs(a)<(y-3))||(y>=2&&y<=6&&Math.abs(a-5)<2)||(y>=2&&y<=6&&Math.abs(a+5)<2)))color=(x+y)%2?11:19;
   if(y>=15&&y<=17&&(x===12||x===19))color=1;
   if(y===21&&x>=14&&x<=17)color=1;
   art[y*n+x]=color;
   rect(x0+x*t,y0+y*t,t,t,pixelColours[color],null,0);
  }
  c.strokeStyle='#94a3b833';c.lineWidth=.6;c.beginPath();for(let i=0;i<=n;i++){c.moveTo(x0+i*t,y0);c.lineTo(x0+i*t,y0+n*t);c.moveTo(x0,y0+i*t);c.lineTo(x0+n*t,y0+i*t)}c.stroke();
  rect(389,105,230,336,'#111827','#35415a');pixelColours.forEach((col,i)=>rect(405+i%5*40,119+Math.floor(i/5)*37,31,29,col,i===9?'#7ee3ca':'#65718a',4));
  ['Pen','Fill','Erase','Undo','↔ Mirror','↕ Mirror'].forEach((s,i)=>{rect(405+i%2*101,278+Math.floor(i/2)*34,95,29,i===0?'#29544c':'#242c43','#404a66',5);text(s,452+i%2*101,292+Math.floor(i/2)*34,12,'#f7f8fc','center')});button('SUBMIT ART',405,386,198);
  rect(639,105,163,336,'#141a29','#35415a');text('VOTE FOR 3',720,128,13,'#7ee3ca','center');
  for(let i=0;i<3;i++){rect(652,149+i*91,137,79,'#222b40',i===0?'#7ee3ca':'#39455c',6);for(let y=0;y<32;y++)for(let x=0;x<32;x++){const v=art[y*32+(i===1?31-x:x)];rect(662+x*2,155+i*91+y*2,2,2,v===9&&i===2?'#f68b43':pixelColours[v],null,0)}text(i===0?'✓':'○',768,189+i*91,18,i===0?'#7ee3ca':'#98a4bd','center')}
 }
}
function renderCelebration(s,ranked){
 const complete=s.phase==='finished'&&(s.game!=='sketch'||s.sketchComplete);
 if(!complete){$('celebration').hidden=true;return}
 const key=s.code+':'+s.round+':'+s.game;
 if(celebratedRound===key)return;celebratedRound=key;
 const positive=s.game==='pixel'?[]:ranked.filter(p=>s.game==='pickle'?p.participant:p.score>0),groups=[];
 if(s.game==='pixel')for(const w of s.pixel.winners){const g=groups.find(x=>x.rank===w.rank);if(g){g.names.push(w.name);g.art.push(w.art)}else groups.push({rank:w.rank,value:w.votes,label:pixelVoteLabel(w.votes),names:[w.name],art:[w.art]})}
 for(const p of positive){const value=s.game==='pickle'?(p.winner?1000000:rankValue(s,p)):p.score,label=s.game==='pickle'?(p.winner?'LAST PICKLE':p.health?p.health+' health':'Shot '+p.eliminatedAt):p.score+' pts',last=groups.at(-1);if(last&&last.value===value)last.names.push(p.name);else groups.push({value,label,names:[p.name]})}
 const top=groups.slice(0,3);$('podium').replaceChildren();
 // Use equal-score groups so ties share the same podium level.
 [1,0,2].forEach(i=>{const g=top[i];if(!g)return;const col=el('div','podium-column place-'+(i+1));col.style.setProperty('--delay',((2-i)*.65)+'s');col.append(el('div','podium-medal',['🥇','🥈','🥉'][i]),el('div','podium-name',g.names.join(' · ')),el('div','podium-score',g.label),el('div','podium-step',String(i+1)));if(s.game==='barn'){const animalsOnPodium=el('div','barn-podium-animals');for(const name of g.names.slice(0,4)){const p=s.players.find(p=>p.name===name);const animal=s.barn?.players.find(a=>a[0]===p?.id);if(animal)animalsOnPodium.append(barnAnimalThumb(animal[5]))}col.prepend(animalsOnPodium)}if(g.art){const images=el('div','pixel-podium-art');for(const art of g.art)images.append(pixelThumb(art));col.prepend(images)}$('podium').append(col)});
 $('celebrationTitle').textContent=s.game==='pickle'?(s.pickle.winners.length>1?'Shared victory!':'Last Pickle Standing!'):s.game==='wabble'?'Wabble champions!':s.game==='pixel'?'Pixel Party champions!':s.game==='kaboot'?'Kaboot champions!':s.game==='barn'?'Barnyard champions!':'Game complete!';$('podium').hidden=!top.length;if(s.game==='pixel'&&!top.length)$('celebrationTitle').textContent='Pixel Party complete!';$('podiumMessage').textContent=top.length?'Well played, everyone!':s.game==='pixel'?(s.pixel.gallery.length?'No votes received. View the artwork after continuing.':'No artwork was submitted.'):'Round complete. Ready for another challenge?';
 const gallery=$('wabblePodiumGallery');gallery.hidden=s.game!=='wabble'||!s.wabble?.gallery?.length;if(!gallery.hidden)drawWabbleGallery(gallery,s.wabble);else gallery.replaceChildren();
 const confetti=$('confetti');confetti.replaceChildren();if(top.length&&!matchMedia('(prefers-reduced-motion: reduce)').matches)for(let i=0;i<72;i++){const bit=el('i','confetti-piece');bit.style.setProperty('--x',Math.random()*100+'%');bit.style.setProperty('--delay',1.35+Math.random()*1.1+'s');bit.style.setProperty('--spin',(Math.random()*1000-500)+'deg');bit.style.setProperty('--drift',(Math.random()*160-80)+'px');bit.style.background=['#ffd166','#7ee3ca','#a7a0ff','#ff94b3','#7dc9ff'][i%5];confetti.append(bit)}
 if(s.game==='barn')barnTone([[523,.12],[659,.12],[784,.12],[1047,.22]]);$('celebration').hidden=false;$('closePodium').focus();
}
function coord(target){const b=target?.closest('.cell');return b?[+b.dataset.x,+b.dataset.y]:null}function same(a,b){return a&&b&&a[0]===b[0]&&a[1]===b[1]}function preview(a,b){for(const e of $('board').children)e.classList.remove('preview');if(!a||!b)return;const dx=b[0]-a[0],dy=b[1]-a[1];if(dx&&dy&&Math.abs(dx)!==Math.abs(dy))return;for(let i=0;i<=Math.max(Math.abs(dx),Math.abs(dy));i++)$('board').children[(a[1]+Math.sign(dy)*i)*12+a[0]+Math.sign(dx)*i]?.classList.add('preview')}
async function claim(a,b){preview(null,null);tap=null;const r=await action({action:'claim',round:state.round,start:a,end:b});if(r)notice(r.word+'  +'+r.points+' points')}
$('board').onpointerdown=e=>{if(session.host||state?.phase!=='playing')return;const p=coord(e.target);if(!p)return;e.preventDefault();drag={start:p,end:p};$('board').setPointerCapture(e.pointerId);preview(tap||p,p)};$('board').onpointermove=e=>{if(!drag)return;const p=coord(document.elementFromPoint(e.clientX,e.clientY));if(p){drag.end=p;preview(drag.start,p)}};$('board').onpointerup=e=>{if(!drag)return;const p=coord(document.elementFromPoint(e.clientX,e.clientY))||drag.end;const a=drag.start;drag=null;if(!same(a,p)){claim(a,p)}else if(tap&&!same(tap,p)){claim(tap,p)}else{tap=p;preview(p,p)}};$('board').onpointercancel=()=>{drag=tap=null;preview(null,null)};$('board').onkeydown=e=>{if(!['Enter',' '].includes(e.key)||session.host||state?.phase!=='playing')return;const p=coord(e.target);if(!p)return;e.preventDefault();if(tap&&!same(tap,p))claim(tap,p);else{tap=p;preview(p,p)}};
$('wordForm').onsubmit=async e=>{e.preventDefault();if(state?.phase!=='playing')return;const input=$('word'),word=input.value.trim();if(!word)return;input.focus({preventScroll:true});const round=state.round;const r=await action({action:'claim',round,word});if(r&&state?.round===round){if(input.value.trim()===word)input.value='';notice(r.word+'  +'+r.points+' points')}};
// Sketch & Guess. Coordinates are normalised to a fixed drawing surface; batches keep network traffic low.
const canvas=$('sketchCanvas'),ctx=canvas.getContext('2d',{alpha:false}),colors=['#182234','#e54b4b','#f2a900','#2b9e61','#2782d6','#854ed1','#ffffff'];
let inkColor=colors[0],inkRound=-1,inkRev=-1,inkDown=null,inkPending=[],inkFlight=false,inkGeneration=0,inkStrokeSeq=0,inkEditing=false;
function canDraw(){return state?.game==='sketch'&&state.phase==='playing'&&state.me&&state.me===state.sketch?.drawerId}
function paint(seg){const [x,y,ex,ey,color,size]=seg;ctx.strokeStyle=color;ctx.fillStyle=color;ctx.lineWidth=size;ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();ctx.moveTo(x,y*.7);ctx.lineTo(ex,ey*.7);ctx.stroke();if(x===ex&&y===ey){ctx.beginPath();ctx.arc(x,y*.7,size/2,0,Math.PI*2);ctx.fill()}}
function wipe(){ctx.fillStyle='#ffffff';ctx.fillRect(0,0,canvas.width,canvas.height)}
wipe();
function renderSketch(s){const d=s.sketch,playing=s.phase==='playing',artist=!!canDraw();if(inkRound!==s.round){inkRound=s.round;inkRev=-1;inkPending=[];inkDown=null;inkGeneration++;$('guessWord').value=''}
 if(inkRev!==d.rev){wipe();d.ink.forEach(paint);inkRev=d.rev;inkPending.forEach(paint)}
 $('sketchTitle').textContent=artist?'Your turn to draw':d.drawerName+' is drawing';
 $('sketchPrompt').textContent=artist?'DRAW: '+d.answer.toUpperCase():d.letters.map(n=>'_'.repeat(n)).join(' ');
 $('inkTools').hidden=!artist;$('clearInk').hidden=!playing||!session.host;$('undoInk').disabled=inkEditing;$('artistClearInk').disabled=inkEditing;
 $('guessForm').hidden=!playing||artist||session.host;canvas.classList.toggle('drawing',artist);updateTypingViewport();
 $('sketchHint').textContent=artist?'Draw the word. No letters or numbers.':playing?'First correct guess wins 10 points.':'';
 $('sketchResult').hidden=playing||s.phase!=='finished';if(s.phase==='finished')$('sketchResult').textContent=(d.cancelled?'Artist removed. ':d.winner?d.winner+' got it! ':'Time’s up. ')+'The word was '+d.answer.toUpperCase()+'.';
 const quick=$('sketchQuickBonus');quick.hidden=playing||!d.quick||(!session.host&&s.me!==d.drawerId&&s.me!==d.guesserId);
 if(!quick.hidden)quick.textContent=session.host?'⚡ QUICK GUESS +5 · CLEAR COMMUNICATOR +3':s.me===d.drawerId?'🎨 CLEAR COMMUNICATOR! +3 bonus points':'⚡ QUICK GUESS! +5 bonus points';
}
function receiveInk(d){if(state?.game!=='sketch'||d.round!==state.round||d.rev<=inkRev)return;
 if(d.rev!==inkRev+1){stream.close();enter(session);return}
 if(d.clear){wipe();state.sketch.ink=[];inkPending=[];inkDown=null;inkGeneration++}else if(Array.isArray(d.replace)){wipe();state.sketch.ink=d.replace;d.replace.forEach(paint)}else{state.sketch.ink.push(...d.segments);d.segments.forEach(paint)}
 state.sketch.rev=inkRev=d.rev;
}
function selectInk(color){inkColor=color;for(const b of $('inkPalette').children)b.classList.toggle('selected',b.dataset.color===color);$('eraseInk').classList.toggle('selected',color==='#ffffff')}
for(const color of colors.slice(0,-1)){const b=el('button','swatch');b.type='button';b.dataset.color=color;b.style.background=color;b.setAttribute('aria-label','Ink '+color);b.onclick=()=>selectInk(color);$('inkPalette').append(b)}
selectInk(inkColor);$('eraseInk').onclick=()=>{selectInk('#ffffff');$('inkSize').value='28'};
function point(e){const r=canvas.getBoundingClientRect();return [Math.max(0,Math.min(1000,Math.round((e.clientX-r.left)/r.width*1000))),Math.max(0,Math.min(1000,Math.round((e.clientY-r.top)/r.height*1000)))]}
function addInk(a,b){if(inkPending.length>=600)return;const seg=[...a,...b,inkColor,+$('inkSize').value,inkDown.stroke];inkPending.push(seg);paint(seg)}
canvas.onpointerdown=e=>{if(!canDraw()||inkDown||inkEditing)return;e.preventDefault();canvas.setPointerCapture(e.pointerId);inkDown={id:e.pointerId,last:point(e),stroke:Date.now().toString(36)+'-'+(++inkStrokeSeq)};addInk(inkDown.last,inkDown.last)};
canvas.onpointermove=e=>{if(!canDraw()||inkDown?.id!==e.pointerId)return;const p=point(e);if(!same(p,inkDown.last)){addInk(inkDown.last,p);inkDown.last=p}};
canvas.onpointerup=canvas.onpointercancel=e=>{if(inkDown?.id===e.pointerId)inkDown=null};
async function flushInk(){if(inkFlight||!canDraw()||!inkPending.length)return;inkFlight=true;const batch=inkPending.splice(0,60),round=state.round,generation=inkGeneration;const result=await action({action:'ink',round,segments:batch.map(s=>s.slice(0,6)),strokeIds:batch.map(s=>s[6])});inkFlight=false;if(!result&&round===state?.round&&generation===inkGeneration){inkPending=[];inkDown=null;wipe();state.sketch.ink.forEach(paint)}}
setInterval(flushInk,100);
async function editSketch(kind){
 if(inkEditing||(!canDraw()&&!session?.host))return;const round=state.round;inkEditing=true;inkDown=null;$('undoInk').disabled=$('artistClearInk').disabled=true;
 try{if(kind==='clearInk')inkPending=[];while(inkFlight||kind==='undoInk'&&inkPending.length){if(state?.round!==round||state.phase!=='playing')return;if(!inkFlight)await flushInk();else await new Promise(r=>setTimeout(r,20))}if(state?.game==='sketch'&&state.phase==='playing'&&state.round===round)await action({action:kind,round})}
 finally{inkEditing=false;$('undoInk').disabled=$('artistClearInk').disabled=false}
}
$('clearInk').onclick=$('artistClearInk').onclick=()=>editSketch('clearInk');$('undoInk').onclick=()=>editSketch('undoInk');
$('guessForm').onsubmit=async e=>{e.preventDefault();if(state?.phase!=='playing'||$('guessForm').hidden)return;const input=$('guessWord'),word=input.value.trim();if(!word)return;input.value='';input.focus({preventScroll:true});const round=state.round;const r=await action({action:'guess',round,word});if(r&&state?.round===round)notice(r.correct?'Correct! +10 points':'Not quite. Keep guessing!',!r.correct);};
function updateTypingViewport(){
 const focused=document.activeElement,typing=focused===$('guessWord')||focused===$('word'),vv=window.visualViewport;
 const height=vv?.height||window.innerHeight,top=vv?.offsetTop||0;
 const keyboard=typing&&window.innerHeight-height>100;
 document.body.classList.toggle('keyboard-open',keyboard);
 document.documentElement.style.setProperty('--visual-height',Math.round(height)+'px');
 if(typing&&keyboard){
  const form=focused.closest('form'),rect=form.getBoundingClientRect(),bottom=top+height;
  if(rect.bottom>bottom-12||rect.top<top+8)form.scrollIntoView({block:'nearest',inline:'nearest'});
  if(focused===$('guessWord')){
   const canvasTop=canvas.getBoundingClientRect().top;
   document.documentElement.style.setProperty('--sketch-fit-height',Math.round(Math.max(100,bottom-Math.max(canvasTop,top+48)-18))+'px');
  }
 }
}
for(const id of ['guessWord','word']){const input=$(id);input.addEventListener('focus',()=>{updateTypingViewport();setTimeout(updateTypingViewport,250)});input.addEventListener('blur',()=>setTimeout(updateTypingViewport,100));}
window.addEventListener('resize',updateTypingViewport);window.visualViewport?.addEventListener('resize',updateTypingViewport);window.visualViewport?.addEventListener('scroll',updateTypingViewport);

// PICKLE PANIC: one private fleet / public bombardment board.
const pc=$('pickleCanvas'),px=pc.getContext('2d'),pickleImage=new Image();pickleImage.src='./pickle.webp';const redPickle=document.createElement('canvas'),charcoalPickle=document.createElement('canvas');
function tintPickle(){
 if(!pickleImage.naturalWidth)return;
 redPickle.width=pickleImage.naturalWidth;redPickle.height=pickleImage.naturalHeight;
 const c=redPickle.getContext('2d');c.drawImage(pickleImage,0,0);
 const img=c.getImageData(0,0,redPickle.width,redPickle.height),d=img.data;
 for(let i=0;i<d.length;i+=4){const r=d[i],g=d[i+1],b=d[i+2];if(d[i+3]&&g>r*1.04&&g>b*1.12){d[i]=Math.min(255,g*1.08+16);d[i+1]=Math.round(g*.28);d[i+2]=Math.round(g*.24)}}
 c.putImageData(img,0,0);
 charcoalPickle.width=pickleImage.naturalWidth;charcoalPickle.height=pickleImage.naturalHeight;
 const grey=charcoalPickle.getContext('2d');grey.drawImage(pickleImage,0,0);
 const charcoal=grey.getImageData(0,0,charcoalPickle.width,charcoalPickle.height),pixels=charcoal.data;
 for(let i=0;i<pixels.length;i+=4){if(!pixels[i+3])continue;const lum=.2126*pixels[i]+.7152*pixels[i+1]+.0722*pixels[i+2],tone=Math.round(14+lum*.20);pixels[i]=tone;pixels[i+1]=tone+3;pixels[i+2]=tone+7}
 grey.putImageData(charcoal,0,0);
}
pickleImage.onload=()=>{tintPickle();if(state?.game==='pickle')drawPickles()};if(pickleImage.complete&&pickleImage.naturalWidth)tintPickle();
let pSize=25,pStep=29;const pOffset=43,pLengths=[2,2,3,3,4];
let pFx=[],pFxFrame=0,pFxSeq=-1;
let pKey='',pLocal=[],pSelectedShip=null,pDrag=null,pPhase='',pChoice=null,pMoving=false,pQueued=null,pShotFlight=false;
const pCells=s=>Array.from({length:pLengths[s.id]},(_,i)=>(s.y+(s.v?i:0))*pSize+s.x+(s.v?0:i));
const pName=i=>String.fromCharCode(65+Math.floor(i/pSize))+(i%pSize+1);
function setPickleSize(size){
 pSize=size;pStep=725/pSize;
 for(const id of ['pickleRow','pickleCol']){const o=el('option','','—');o.value='';o.disabled=true;o.selected=true;$(id).replaceChildren(o)}
 for(let i=0;i<pSize;i++){const row=el('option','',String.fromCharCode(65+i)),col=el('option','',String(i+1));row.value=col.value=i;$('pickleRow').append(row);$('pickleCol').append(col)}
 $('pickleTyped').placeholder='A1 – '+String.fromCharCode(64+pSize)+pSize;
}
setPickleSize(25);
const pickleRewardIcons={repair:'🔧',heist:'💰',shield:'🛡️',double:'🚀',radar:'📡',trap:'💣',gold:'👑'},pickleRewardNames={repair:'REPAIR KIT',heist:'POINT HEIST',shield:'PROTECTIVE SHIELD',double:'DOUBLE SHOT',radar:'RADAR SWEEP',trap:'BOOBY TRAP',gold:'GOLDEN PICKLE'};const pickleRewardArt=new Image(),pickleRewardOrder=['repair','heist','shield','double','radar','trap','gold'];pickleRewardArt.onload=()=>{if(state?.game==='pickle')drawPickles()};pickleRewardArt.src='./pickle-rewards.png';let pickleRewardTimer;function showPickleReward(r){const toast=$('pickleRewardToast');toast.dataset.kind=r.kind;const icon=$('pickleRewardIcon');icon.textContent=pickleRewardIcons[r.kind];const idx=pickleRewardOrder.indexOf(r.kind);icon.style.backgroundPosition=(idx%4*100/3)+'% '+(idx<4?'0%':'100%');icon.classList.toggle('illustrated',pickleRewardArt.complete&&!!pickleRewardArt.naturalWidth);$('pickleRewardTitle').textContent=pickleRewardNames[r.kind]+'!';$('pickleRewardText').textContent=r.message;toast.hidden=false;clearTimeout(pickleRewardTimer);pickleRewardTimer=setTimeout(()=>toast.hidden=true,2300)}
let pickleCommentaryKey='',pickleCommentarySeen=new Set();
function renderPickleCommentary(s){
 const p=s.pickle,key=s.code+':'+s.round,list=$('pickleBattleFeed'),panel=$('pickleBattlePanel');
 panel.hidden=p.phase==='deploy';if(pickleCommentaryKey!==key){pickleCommentaryKey=key;pickleCommentarySeen.clear();list.replaceChildren()}
 $('pickleBattleRemaining').textContent=p.alive+' PLAYER'+(p.alive===1?'':'S')+' REMAIN';
 const events=p.commentary||[],recent=events.slice(0,10);
 // Reserve room for major events during a barrage, but keep chronological order.
 const chosen=[...recent.filter(e=>e.kind!=='hit'),...recent.filter(e=>e.kind==='hit')].slice(0,4).sort((a,b)=>b.seq-a.seq);
 const name=id=>s.players.find(x=>x.id===id)?.name||'Former player';
 const existing=new Map([...list.children].map(n=>[n.dataset.seq,n]));
 if(!chosen.length){if(!list.children.length)list.append(el('div','pickle-battle-empty','Awaiting the first hit…'));return}
 const ids=new Set(chosen.map(e=>String(e.seq)));
 for(const child of [...list.children])if(!ids.has(child.dataset.seq))child.remove();
 for(const e of chosen){
  let row=existing.get(String(e.seq));if(!row){
   const actor=name(e.actor),target=name(e.target);let icon='💥',message='';
   if(e.kind==='hit')message=actor+' hit '+target+'!';
   else if(e.kind==='sunk'){icon='☠️';message=target+' lost a pickle! ('+e.remaining+' left)'}
   else if(e.kind==='eliminated'){icon='🚨';message=target+' has been PICKLED!'}
   else if(e.kind==='final-three'){icon='⚔️';message='FINAL THREE!'}
   else if(e.kind==='reward'){icon=pickleRewardIcons[e.reward]||'🎁';message=actor+(e.reward==='trap'?' triggered a ':' found a ')+(pickleRewardNames[e.reward]||'bonus').toLowerCase()+'!'+(e.points?' +'+e.points+' pts':'')}
   row=el('div','pickle-battle-event event-'+e.kind);row.dataset.seq=String(e.seq);row.classList.toggle('personal',!!s.me&&(e.actor===s.me||e.target===s.me));row.append(el('span','pickle-battle-icon',icon),el('span','pickle-battle-message',message));if(!pickleCommentarySeen.has(e.seq))row.classList.add('new-event');
  }
  list.append(row);
 }
 pickleCommentarySeen=new Set(events.map(e=>e.seq));
}
function renderPickle(s){
 const p=s.pickle,k=s.code+':'+s.round;
 if(k!==pKey){pKey=k;setPickleSize(p.size||25);pLocal=p.fleet?.map(x=>({...x}))||[];pSelectedShip=null;pDrag=null;pMoving=false;pQueued=null;pChoice=null;pPhase='';pShotFlight=false;pFx=[];pFxSeq=p.volley;resetTarget()}
 if(pPhase!==p.phase){if(p.phase!=='deploy'&&p.fleet)pLocal=p.fleet.map(x=>({...x}));pDrag=null;pPhase=p.phase}

 const me=s.players.find(x=>x.id===s.me),deploy=p.phase==='deploy'&&!!p.fleet,aim=p.phase==='frenzy'&&p.eligible;
 $('picklePhase').textContent=p.phase==='deploy'?'DEPLOY YOUR PICKLES':p.phase==='finished'?'BATTLE COMPLETE':'FRENZY MODE';
 $('pickleAlive').textContent=p.alive+' remaining · '+pSize+'×'+pSize;
 $('pickleInfo').textContent=session.host?'Live battlefield · hidden rewards visible':!me?.participant?'Spectating · join the next battle':!me.health?'PICKLED! Watch the survivors.':deploy?'Drag to move · select and rotate':aim?'Enter coordinates, then FIRE!':'';
 $('pickleActions').hidden=!deploy;$('pickleRotate').disabled=pSelectedShip===null;
 $('pickleCoord').textContent=pSelectedShip===null?'Select a pickle':pName(pLocal.find(x=>x.id===pSelectedShip).y*pSize+pLocal.find(x=>x.id===pSelectedShip).x);
 $('pickleTarget').hidden=false;$('pickleRow').disabled=!aim;$('pickleCol').disabled=!aim;$('pickleTyped').disabled=!aim;updateTarget();$('pickleBonus').hidden=!(p.shield||p.double);$('pickleBonus').textContent=[p.shield?'SHIELD READY':'',p.double?'DOUBLE SHOT READY':''].filter(Boolean).join(' · ');

 $('pickleFeedback').textContent=p.phase==='finished'?(p.winners.includes(s.me)?'🏆 YOU SURVIVED!':p.winners.map(id=>s.players.find(x=>x.id===id)?.name).filter(Boolean).join(' & ')+' wins!'):p.last?(p.last.reward?p.last.reward.message:p.last.hits?'DIRECT HIT! '+p.last.hits+' segment'+(p.last.hits===1?'':'s')+(p.last.sunk?' · '+p.last.sunk+' sunk!':''):'SPLASH! Missed.'):'';
 renderPickleCommentary(s);pc.classList.remove('can-aim');pc.classList.toggle('can-deploy',deploy);updatePickleFx(p);drawPickles();
}
function drawPickleSprite(ctx,ship,dead,scale=1,own=false){
 const o=pOffset,t=pStep,x=o+ship.x*t,y=o+ship.y*t,w=(ship.v?1:pLengths[ship.id])*t,h=(ship.v?pLengths[ship.id]:1)*t,sw=pLengths[ship.id]*t-4,sh=t-4;
 ctx.save();ctx.translate(x+w/2,y+h/2);if(ship.v)ctx.rotate(Math.PI/2);ctx.scale(1+(1-scale)*.12,scale);
 const image=dead?(own?charcoalPickle:redPickle):pickleImage;
 if(pickleImage.complete&&pickleImage.naturalWidth&&(!dead||image.width))ctx.drawImage(image,-sw/2,-sh/2,sw,sh);
 else{ctx.fillStyle=dead?(own?'#25282c':'#e24c49'):'#85af40';ctx.beginPath();ctx.roundRect(-sw/2,-sh/2,sw,sh,sh/2);ctx.fill()}
 ctx.restore();
}
function updatePickleFx(p){
 if(p.volley<=pFxSeq)return;
 const now=performance.now(),fresh=(p.sunkShips||[]).filter(s=>s.seq>pFxSeq);
 pFxSeq=p.volley;
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 for(const ship of fresh)pFx.push({ship,start:now});
 if(pFx.length&&!pFxFrame)pFxFrame=requestAnimationFrame(animatePickleFx);
}
function animatePickleFx(now){
 pFxFrame=0;if(state?.game!=='pickle'){pFx=[];return}
 pFx=pFx.filter(f=>now-f.start<950);drawPickles();
 if(pFx.length)pFxFrame=requestAnimationFrame(animatePickleFx);
}
function drawPickles(){
 if(state?.game!=='pickle'||!state.pickle)return;
 const p=state.pickle,ctx=px,o=pOffset,t=pStep,hits=new Set(p.hits),misses=new Set(p.misses||[]),history=new Map(p.history.map(x=>[x[0],x]));
 const ownSunk=pLocal.filter(s=>pCells(s).every(c=>hits.has(c))),ownSunkCells=new Set(ownSunk.flatMap(pCells));
 const revealed=p.sunkShips||[],sunkCells=new Set(revealed.flatMap(pCells)),now=performance.now();
 const keyFor=s=>pCells(s).join(',');
 const scaleFor=s=>{const f=pFx.find(f=>keyFor(f.ship)===keyFor(s));return f?1-.24*Math.sin(Math.PI*Math.min(1,(now-f.start)/230)):1};
 ctx.clearRect(0,0,780,780);ctx.fillStyle='#0a2038';ctx.fillRect(0,0,780,780);ctx.font='bold 13px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#9ebcdb';
 for(let i=0;i<pSize;i++){ctx.fillText(String(i+1),o+i*t+t/2,o-16);ctx.fillText(String.fromCharCode(65+i),o-18,o+i*t+t/2)}
 for(let y=0;y<pSize;y++)for(let x=0;x<pSize;x++){const c=y*pSize+x,h=history.get(c),xx=o+x*t,yy=o+y*t;
 ctx.fillStyle=hits.has(c)&&!ownSunkCells.has(c)?'#44343e':misses.has(c)&&!ownSunkCells.has(c)?((x+y)%2?'#0b1e30':'#0d2336'):((x+y)%2?'#193e59':'#1c435f');ctx.fillRect(xx+1,yy+1,t-2,t-2)}
 const seen=new Set();for(const ship of revealed){const key=keyFor(ship);if(seen.has(key))continue;seen.add(key);drawPickleSprite(ctx,ship,true,scaleFor(ship))}
 for(const ship of pLocal){
  const dead=pCells(ship).every(c=>hits.has(c));drawPickleSprite(ctx,ship,dead,dead?scaleFor(ship):1,true);
  if(pSelectedShip===ship.id&&p.phase==='deploy'){const x=o+ship.x*t,y=o+ship.y*t,w=(ship.v?1:pLengths[ship.id])*t,h=(ship.v?pLengths[ship.id]:1)*t;ctx.strokeStyle='#ffe184';ctx.lineWidth=2;ctx.strokeRect(x+1,y+1,w-2,h-2)}
 }
 const ownCells=new Set(pLocal.flatMap(pCells));for(const [cell,kind] of [...(p.items||[]),...(p.discoveries||[])]){const x=o+cell%pSize*t,y=o+Math.floor(cell/pSize)*t;ctx.font='bold '+Math.floor(t*.76)+'px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';const idx=pickleRewardOrder.indexOf(kind);if(idx>=0&&pickleRewardArt.complete&&pickleRewardArt.naturalWidth){const w=pickleRewardArt.naturalWidth/4,h=pickleRewardArt.naturalHeight/2;ctx.drawImage(pickleRewardArt,idx%4*w,Math.floor(idx/4)*h,w,h,x+1,y+1,t-2,t-2)}else ctx.fillText(pickleRewardIcons[kind]||'?',x+t/2,y+t/2)}
 for(const [c,h] of history){if(!h[1]||misses.has(c)||sunkCells.has(c)||ownCells.has(c))continue;drawPickleHit(ctx,c,false)}
 for(const c of hits)if(!ownSunkCells.has(c))drawPickleHit(ctx,c,true);
 if(pChoice!==null&&p.phase==='frenzy'){const x=o+pChoice%pSize*t,y=o+Math.floor(pChoice/pSize)*t;ctx.strokeStyle='#ffe16c';ctx.lineWidth=3;ctx.strokeRect(x+2,y+2,t-4,t-4)}
 for(const f of pFx){
  const q=Math.max(0,Math.min(1,(now-f.start)/950)),s=f.ship,x=o+(s.x+(s.v?1:pLengths[s.id])/2)*t,y=o+(s.y+(s.v?pLengths[s.id]:1)/2)*t;
  ctx.save();ctx.globalAlpha=1-q;
  for(let i=0;i<9;i++){const a=i*Math.PI*2/9,r=9+q*30;ctx.fillStyle=i%2?'#f06759':'#ffb39a';ctx.beginPath();ctx.arc(x+Math.cos(a)*r,y+Math.sin(a)*r,3*(1-q)+1,0,Math.PI*2);ctx.fill()}
  ctx.font='900 19px system-ui';ctx.lineWidth=4;ctx.strokeStyle='#411c26';ctx.fillStyle='#ffdfb5';ctx.strokeText('SUNK!',x,y-12-q*22);ctx.fillText('SUNK!',x,y-12-q*22);ctx.restore()
 }
}
function drawPickleHit(ctx,c,own){
 const x=pOffset+(c%pSize)*pStep+pStep/2,y=pOffset+Math.floor(c/pSize)*pStep+pStep/2;
 ctx.strokeStyle=own?'#fff4d2':'#ff7777';ctx.lineWidth=2.5;ctx.lineCap='round';
 if(own){ctx.fillStyle='#d94242';ctx.beginPath();ctx.arc(x,y,8,0,Math.PI*2);ctx.fill()}
 ctx.beginPath();ctx.moveTo(x-4,y-4);ctx.lineTo(x+4,y+4);ctx.moveTo(x+4,y-4);ctx.lineTo(x-4,y+4);ctx.stroke();ctx.lineCap='butt';
}
function pPoint(e){const r=pc.getBoundingClientRect(),x=Math.floor(((e.clientX-r.left)/r.width*780-pOffset)/pStep),y=Math.floor(((e.clientY-r.top)/r.height*780-pOffset)/pStep);return x>=0&&x<pSize&&y>=0&&y<pSize?{x,y,c:y*pSize+x}:null}
function pCanPlace(ship){if(ship.x<0||ship.y<0||ship.x+(ship.v?1:pLengths[ship.id])>pSize||ship.y+(ship.v?pLengths[ship.id]:1)>pSize)return false;const used=new Set(pLocal.filter(x=>x.id!==ship.id).flatMap(pCells));return pCells(ship).every(c=>!used.has(c))}
async function savePickles(){
 if(pMoving||!pQueued)return;pMoving=true;const key=pKey,fleet=pQueued;pQueued=null;
 const res=await action({action:'pickleMove',round:state.round,fleet});
 if(pKey!==key)return;pMoving=false;if(!res&&!pQueued&&state.pickle.phase==='deploy'){pLocal=state.pickle.fleet.map(x=>({...x}));drawPickles()}if(pQueued&&state.pickle.phase==='deploy')savePickles();
}
function setShip(ship){if(!pCanPlace(ship))return false;pLocal=pLocal.map(x=>x.id===ship.id?ship:x);drawPickles();return true}
function commitFleet(){pQueued=pLocal.map(x=>({...x}));savePickles()}
pc.onpointerdown=e=>{
 if(state?.game!=='pickle')return;const p=state.pickle,point=pPoint(e);if(!point)return;
 if(p.phase==='deploy'&&p.fleet){const ship=pLocal.find(x=>pCells(x).includes(point.c));if(!ship)return;e.preventDefault();pc.setPointerCapture(e.pointerId);pSelectedShip=ship.id;pDrag={pointer:e.pointerId,id:ship.id,ox:point.x-ship.x,oy:point.y-ship.y,original:{...ship},moved:false};$('pickleRotate').disabled=false;$('pickleCoord').textContent=pName(ship.y*pSize+ship.x);drawPickles()}

};
pc.onpointermove=e=>{if(!pDrag||e.pointerId!==pDrag.pointer||state?.pickle?.phase!=='deploy')return;const point=pPoint(e);if(!point)return;const s=pLocal.find(x=>x.id===pDrag.id);const next={...s,x:Math.min(pSize-(s.v?1:pLengths[s.id]),Math.max(0,point.x-pDrag.ox)),y:Math.min(pSize-(s.v?pLengths[s.id]:1),Math.max(0,point.y-pDrag.oy))};if(next.x!==s.x||next.y!==s.y)if(setShip(next)){pDrag.moved=true;$('pickleCoord').textContent=pName(next.y*pSize+next.x)}};
pc.onpointerup=e=>{if(pDrag?.pointer!==e.pointerId)return;const d=pDrag;pDrag=null;if(d.moved)commitFleet()};
pc.onpointercancel=e=>{if(pDrag?.pointer===e.pointerId){setShip(pDrag.original);pDrag=null}};
$('pickleRotate').onclick=()=>{if(state?.pickle?.phase!=='deploy'||pSelectedShip===null)return;const s=pLocal.find(x=>x.id===pSelectedShip),v=!s.v,next={...s,v,x:Math.min(s.x,pSize-(v?1:pLengths[s.id])),y:Math.min(s.y,pSize-(v?pLengths[s.id]:1))};if(setShip(next))commitFleet();else notice('No room to rotate there',true)};
// Only explicit row/column selections and the FIRE button submit a shot.
let pInputMode='select';
function resetTarget(){ $('pickleRow').value='';$('pickleCol').value='';$('pickleTyped').value='';$('pickleTyped').classList.remove('invalid');$('pickleTyped').removeAttribute('aria-invalid');pChoice=null; }
function parsePickleCoord(value,size){const m=value.trim().match(/^([a-z])\s*(\d{1,2})$/i);if(!m)return null;const row=m[1].toUpperCase().charCodeAt(0)-65,col=Number(m[2])-1;return row>=0&&row<size&&col>=0&&col<size?row*size+col:null}
function setPickleInputMode(mode){pInputMode=mode;resetTarget();$('pickleSelects').hidden=mode==='type';$('pickleTyped').hidden=mode!=='type';$('pickleInputMode').textContent=mode==='type'?'Use dropdowns':'Type coordinates';updateTarget();drawPickles()}
$('pickleInputMode').onclick=()=>setPickleInputMode(pInputMode==='type'?'select':'type');
function updateTarget(){
 const row=$('pickleRow').value,col=$('pickleCol').value,p=state?.pickle;
 const typed=$('pickleTyped'),raw=typed.value.trim();
 pChoice=pInputMode==='type'?parsePickleCoord(raw,pSize):row!==''&&col!==''?Number(row)*pSize+Number(col):null;
 const invalid=pInputMode==='type'&&raw!==''&&pChoice===null&&(!/^[a-z]$/i.test(raw)||raw.toUpperCase().charCodeAt(0)-65>=pSize);
 typed.classList.toggle('invalid',invalid);typed.setAttribute('aria-invalid',String(invalid));
 const h=pChoice===null?null:p?.history.find(x=>x[0]===pChoice);
 const blocked=!!h&&!h[2];
 $('pickleFire').disabled=pShotFlight||p?.phase!=='frenzy'||!p?.eligible||pChoice===null||blocked;
 $('pickleSelected').textContent=p?.phase==='deploy'?'Firing opens after deployment':p?.phase==='finished'?'Battle complete':!p?.eligible?'Spectating':invalid?'Out of range or invalid coordinate':pChoice===null?'Choose coordinates':pName(pChoice)+(blocked?' · already bombarded':'');
}
for(const id of ['pickleRow','pickleCol'])$(id).addEventListener('change',()=>{updateTarget();drawPickles()});
$('pickleTyped').addEventListener('input',()=>{updateTarget();drawPickles()});$('pickleTyped').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();$('pickleFire').click()}});
$('pickleFire').onclick=async()=>{
 const p=state?.pickle;if(p?.phase!=='frenzy'||!p.eligible||pShotFlight||pChoice===null||$('pickleFire').disabled)return;
 const key=pKey,round=state.round,cell=pChoice;pShotFlight=true;updateTarget();
 const res=await action({action:'pickleShot',round,cell});
 if(pKey!==key)return;pShotFlight=false;
 if(res){if(res.reward||res.extra){showPickleReward(res.reward||res.extra);if(res.reward&&res.extra)setTimeout(()=>{if(pKey===key)showPickleReward(res.extra)},2300)}resetTarget();if(pInputMode==='type'&&state?.pickle?.eligible)$('pickleTyped').focus({preventScroll:true});if(state?.round===round&&!res.reward&&!res.extra)notice(pName(cell)+(res.hits?' · '+res.hits+' hit!':' · Miss'))}
 updateTarget();drawPickles();
};


// PIXEL PARTY. Artwork stays on the artist's client until autosaved to their private server entry.
const pixelColours=['#ffffff','#121827','#475569','#94a3b8','#d9dce4','#f5deb3','#8b552f','#e63946','#f68b43','#ffd166','#a6d64b','#38a169','#0e7490','#38bdf8','#3659cf','#854ed1','#e879c6','#f6a9a9','#713c2b','#164e38'];
function pixelVoteLabel(n){return n===1?'1 vote':n===0?'Only entry':n+' votes'}
function setPixelPrompt(value){const select=$('pixelIdeas'),input=$('pixelPrompt'),preset=[...select.options].some(o=>o.value===value&&o.value!=='__custom__');select.value=preset?value:'__custom__';input.hidden=preset;input.value=value||''}
$('pixelIdeas').onchange=()=>{const value=$('pixelIdeas').value;setPixelPrompt(value==='__custom__'?'':value);if(value==='__custom__')$('pixelPrompt').focus()};
const pixN=32,pixCanvas=$('pixelCanvas'),pixCtx=pixCanvas.getContext('2d');
let pixKey='',pixData=Array(pixN**2).fill(0),pixUndo=[],pixColour=1,pixTool='pen',pixMX=false,pixMY=false,pixPointer=null,pixLast=null,pixRev=0,pixDirty=false,pixFlight=false,pixSubmit=false,pixVotes=new Set(),pixGalleryKey='',pixVoteFlight=false,pixSaveTimer=null;
function pixelThumb(art){const c=el('canvas','pixel-thumb');c.width=c.height=pixN;const ctx=c.getContext('2d');for(let i=0;i<pixN**2;i++){ctx.fillStyle=pixelColours[parseInt(art[i],36)]||'#ffffff';ctx.fillRect(i%pixN,Math.floor(i/pixN),1,1)}return c}
function pixDraw(){
 const t=pixCanvas.width/pixN;for(let i=0;i<pixN**2;i++){pixCtx.fillStyle=pixelColours[pixData[i]];pixCtx.fillRect(i%pixN*t,Math.floor(i/pixN)*t,t,t)}
 pixCtx.strokeStyle='rgba(100,116,139,.15)';pixCtx.lineWidth=1;pixCtx.beginPath();for(let i=1;i<pixN;i++){pixCtx.moveTo(i*t+.5,0);pixCtx.lineTo(i*t+.5,pixCanvas.width);pixCtx.moveTo(0,i*t+.5);pixCtx.lineTo(pixCanvas.width,i*t+.5)}pixCtx.stroke();
 pixCtx.strokeStyle='rgba(133,78,209,.8)';pixCtx.lineWidth=2;pixCtx.setLineDash([6,5]);pixCtx.beginPath();if(pixMX){pixCtx.moveTo(pixCanvas.width/2,0);pixCtx.lineTo(pixCanvas.width/2,pixCanvas.width)}if(pixMY){pixCtx.moveTo(0,pixCanvas.width/2);pixCtx.lineTo(pixCanvas.width,pixCanvas.width/2)}pixCtx.stroke();pixCtx.setLineDash([]);
}
function pixCanDraw(){return state?.game==='pixel'&&state.phase==='playing'&&state.pixel?.phase==='draw'&&state.pixel.participant&&!state.pixel.submitted&&!pixSubmit}
function pixTools(){for(const id of ['pixelPen','pixelFill','pixelErase'])$(id).classList.toggle('selected',id==='pixel'+pixTool[0].toUpperCase()+pixTool.slice(1));$('pixelMirrorX').classList.toggle('selected',pixMX);$('pixelMirrorY').classList.toggle('selected',pixMY);$('pixelMirrorX').setAttribute('aria-pressed',String(pixMX));$('pixelMirrorY').setAttribute('aria-pressed',String(pixMY));for(const b of $('pixelPalette').children)b.classList.toggle('selected',Number(b.dataset.color)===pixColour);$('pixelUndo').disabled=!pixUndo.length||!pixCanDraw()}
for(const [i,color] of pixelColours.entries()){const b=el('button','pixel-swatch');b.type='button';b.style.background=color;b.dataset.color=i;b.setAttribute('aria-label','Colour '+color);b.onclick=()=>{pixColour=i;if(pixTool==='erase')pixTool='pen';pixTools()};$('pixelPalette').append(b)}
for(const [id,tool] of [['pixelPen','pen'],['pixelFill','fill'],['pixelErase','erase']])$(id).onclick=()=>{pixTool=tool;pixTools()};
$('pixelMirrorX').onclick=()=>{pixMX=!pixMX;pixTools();pixDraw()};$('pixelMirrorY').onclick=()=>{pixMY=!pixMY;pixTools();pixDraw()};
function pixRemember(){pixUndo.push(pixData.slice());if(pixUndo.length>40)pixUndo.shift();pixTools()}
function pixChanged(){pixDirty=true;$('pixelSaveStatus').textContent='Saving…';clearTimeout(pixSaveTimer);pixSaveTimer=setTimeout(()=>flushPixel(),100);pixDraw()}
function pixSeeds(x,y){const points=[[x,y]];if(pixMX)points.push([pixN-1-x,y]);if(pixMY)points.push([x,pixN-1-y]);if(pixMX&&pixMY)points.push([pixN-1-x,pixN-1-y]);return points}
function pixPaint(x,y){let changed=false;const color=pixTool==='erase'?0:pixColour;for(const [a,b] of pixSeeds(x,y)){const i=b*pixN+a;if(pixData[i]!==color){pixData[i]=color;changed=true}}return changed}
function pixFill(x,y){const original=pixData.slice(),seen=new Set(),targets=new Set();for(const [a,b] of pixSeeds(x,y)){const seed=b*pixN+a,old=original[seed];if(old===pixColour||seen.has(seed))continue;const queue=[seed];seen.add(seed);for(let j=0;j<queue.length;j++){const i=queue[j],xx=i%pixN,yy=Math.floor(i/pixN);targets.add(i);for(const n of [xx>0?i-1:-1,xx<pixN-1?i+1:-1,yy>0?i-pixN:-1,yy<pixN-1?i+pixN:-1])if(n>=0&&!seen.has(n)&&original[n]===old){seen.add(n);queue.push(n)}}}for(const i of targets)pixData[i]=pixColour;return targets.size>0}
function pixLine(a,b){let [x,y]=a,[x1,y1]=b,dx=Math.abs(x1-x),sx=x<x1?1:-1,dy=-Math.abs(y1-y),sy=y<y1?1:-1,err=dx+dy,changed=false;while(true){changed=pixPaint(x,y)||changed;if(x===x1&&y===y1)break;const e=2*err;if(e>=dy){err+=dy;x+=sx}if(e<=dx){err+=dx;y+=sy}}return changed}
function pixPoint(e){const r=pixCanvas.getBoundingClientRect();return [Math.max(0,Math.min(pixN-1,Math.floor((e.clientX-r.left)/r.width*pixN))),Math.max(0,Math.min(pixN-1,Math.floor((e.clientY-r.top)/r.height*pixN)))]}
pixCanvas.onpointerdown=e=>{if(!pixCanDraw()||pixPointer!==null)return;e.preventDefault();pixRemember();const p=pixPoint(e);if(pixTool==='fill'){if(pixFill(...p))pixChanged();return}pixPointer=e.pointerId;pixLast=p;pixCanvas.setPointerCapture(e.pointerId);if(pixPaint(...p))pixChanged()};
pixCanvas.onpointermove=e=>{if(!pixCanDraw()||pixPointer!==e.pointerId)return;const p=pixPoint(e);if(pixLine(pixLast,p))pixChanged();pixLast=p};
pixCanvas.onpointerup=pixCanvas.onpointercancel=e=>{if(pixPointer===e.pointerId){pixPointer=null;pixLast=null;flushPixel()}};
$('pixelUndo').onclick=()=>{if(pixCanDraw()&&pixUndo.length){pixData=pixUndo.pop();pixChanged();pixTools()}};
$('pixelClear').onclick=()=>{if(pixCanDraw()&&confirm('Clear your artwork?')){pixRemember();pixData.fill(0);pixChanged()}};
async function flushPixel(){
 if(pixFlight||(!pixDirty&&!pixSubmit)||state?.game!=='pixel'||state.pixel.phase!=='draw'||state.pixel.submitted)return;
 const key=pixKey,round=state.round,submit=pixSubmit,art=pixData.map(x=>x.toString(36)).join(''),rev=++pixRev;
 pixDirty=false;pixFlight=true;
 const res=await action({action:'pixelSave',round,art,rev,submit});
 if(pixKey!==key)return;pixFlight=false;
 if(!res&&state?.pixel?.phase==='draw'&&!state.pixel.submitted){pixDirty=true;if(submit)pixSubmit=false;$('pixelSaveStatus').textContent='Not saved. Try again.';$('pixelSubmit').disabled=false}
 else if(res)$('pixelSaveStatus').textContent=submit?'Submitted':'Saved';
 if(res&&(pixDirty||pixSubmit&&!submit))flushPixel();
}
setInterval(()=>{if(pixDirty&&!pixFlight&&pixCanDraw())flushPixel()},500);
$('pixelSubmit').onclick=()=>{if(!pixCanDraw())return;pixSubmit=true;$('pixelSubmit').disabled=true;flushPixel()};
function renderPixel(s){
 const p=s.pixel,key=s.code+':'+s.round,changed=key!==pixKey;
 if(changed){pixKey=key;clearTimeout(pixSaveTimer);pixData=(p.art||'0'.repeat(pixN**2)).split('').map(x=>parseInt(x,36));pixRev=p.rev;pixUndo=[];pixDirty=false;pixFlight=false;pixSubmit=false;pixPointer=null;pixMX=pixMY=false;pixColour=1;pixTool='pen';pixVotes=new Set();pixGalleryKey='';pixVoteFlight=false;$('pixelSaveStatus').textContent='';pixDraw();pixTools()}
 const drawing=p.phase==='draw',voting=p.phase==='vote',done=p.phase==='finished';
 $('pixelTitle').textContent=drawing?'DRAW: '+p.prompt:voting?'CHOOSE YOUR FAVOURITES':'PIXEL PARTY RESULTS';
 $('pixelProgress').textContent=drawing?p.submittedCount+'/'+p.total+' submitted':voting?p.votedCount+'/'+p.total+' voted':'Complete';
 $('pixelDraw').hidden=!drawing||!p.participant||p.submitted;$('pixelWait').hidden=!drawing||p.participant&&!p.submitted;
 $('pixelWaitTitle').textContent=p.submitted?'Artwork submitted!':session.host?'Private drawing in progress':'Drawing in progress';
 $('pixelWaitText').textContent=p.submitted?'Your artwork stays private until the gallery opens.':session.host?'The gallery opens when time expires, or when you select Reveal gallery.':'You can join the next drawing round.';
 $('pixelSubmit').disabled=!pixCanDraw();$('pixelVote').hidden=!voting;$('pixelResults').hidden=!done;
 if(voting){
  const ids=p.gallery.map(a=>a.key).join(','),can=p.participant&&!p.voted;
  for(const k of pixVotes)if(!p.gallery.some(a=>a.key===k))pixVotes.delete(k);
  if(pixGalleryKey!==ids+':'+can){pixGalleryKey=ids+':'+can;$('pixelGallery').replaceChildren();for(const [i,a] of p.gallery.entries()){const b=el('button','pixel-card');b.type='button';b.dataset.key=a.key;b.append(pixelThumb(a.art),el('span','pixel-card-label','Artwork '+(i+1)));b.disabled=!can;b.onclick=()=>{if(!state?.pixel?.participant||state.pixel.voted||pixVoteFlight)return;if(pixVotes.has(a.key))pixVotes.delete(a.key);else if(pixVotes.size<3)pixVotes.add(a.key);updatePixelVotes()};$('pixelGallery').append(b)}}
  updatePixelVotes();
 }
 if(done){$('pixelWinners').replaceChildren();for(const w of p.winners){const card=el('div','pixel-card pixel-winner');card.append(pixelThumb(w.art),el('strong','',(['🥇','🥈','🥉'][w.rank-1]||'')+' '+w.name),el('span','pixel-muted',pixelVoteLabel(w.votes)));$('pixelWinners').append(card)}if(!p.winners.length){for(const [i,a] of p.gallery.entries()){const card=el('div','pixel-card');card.append(pixelThumb(a.art),el('span','pixel-card-label','Artwork '+(i+1)));$('pixelWinners').append(card)}}$('pixelResultsText').textContent=p.winners.length?'Well done, everyone!':p.gallery.length?'No votes received. Artwork gallery':'No artwork was submitted.'}
}
function updatePixelVotes(){
 const p=state?.pixel;if(!p)return;const can=p.participant&&!p.voted&&p.phase==='vote';
 $('pixelVoteText').textContent=p.voted?'Votes submitted':can?pixVotes.size+'/3 selected':session.host?'Anonymous gallery · votes are private':'Anonymous gallery';
 $('pixelConfirm').hidden=!can;$('pixelConfirm').disabled=pixVoteFlight||!pixVotes.size&&p.gallery.length>0;
 for(const b of $('pixelGallery').children){const yes=pixVotes.has(b.dataset.key);b.classList.toggle('selected',yes);b.setAttribute('aria-pressed',String(yes));b.disabled=!can||pixVoteFlight||!yes&&pixVotes.size>=3}
}
$('pixelConfirm').onclick=async()=>{if(!state?.pixel?.participant||state.pixel.voted||pixVoteFlight||(!pixVotes.size&&state.pixel.gallery.length))return;const key=pixKey;pixVoteFlight=true;updatePixelVotes();const res=await action({action:'pixelVote',round:state.round,keys:[...pixVotes]});if(key!==pixKey)return;pixVoteFlight=false;updatePixelVotes()};


// KABOOT! AI-agnostic quiz builder and live play.

const kabootAiPrompt='Create a Kaboot multiple-choice quiz for Funsta.\nTopic or source material: [insert topic or paste lesson material]\nAge/year level: [insert]\nNumber of questions: [insert 1–40]\nDifficulty: [insert]\nReturn ONLY valid JSON, with no markdown or commentary. Use exactly this format:\n'+JSON.stringify({title:'Quiz title',questions:[{question:'Question text',options:['First option','Second option','Third option','Fourth option'],correct:0,seconds:20,explanation:'One short explanation of the correct answer.'}]},null,2)+'\nRules: Each question must have exactly four distinct plausible options and exactly one unambiguously correct answer. correct is a ZERO-BASED integer (0 for first, 1 for second, 2 for third, 3 for fourth). Vary correct-answer positions. seconds must be an integer from 5 to 120; allow enough thinking time. Use Australian English and age-appropriate wording. Title max 100 characters, question max 300, each option max 160, explanation max 400. When given lesson material, use only facts supported by that material. Check every answer and calculation. No ambiguous wording.';
let kabootValidated=null,kabootPreviewIndex=0,kabootImportGeneration=0,kabootKey='',kabootPhase='',kabootFlight=false;
const kabootShapes=['▲','◆','●','■'];
function readKabootJson(){let raw=$('kabootJson').value.trim();if(!raw)throw Error('Paste or open a quiz first');raw=raw.replace(/^\x60{3}(?:json)?\s*/i,'').replace(/\s*\x60{3}$/,'');try{return JSON.parse(raw)}catch{throw Error('That quiz could not be read. Copy the complete response from ChatGPT and try again.')}}
function kabootStatus(text,bad=false){$('kabootImportStatus').textContent=text;$('kabootImportStatus').classList.toggle('bad',bad)}
let kabootAutoLoadTimer=null;
let libraryEntries=[],libraryRequest=0;
const localQuizKey='funsta-kaboot-local-quizzes-v1';
function syncKabootSetupActions(){const ready=!!kabootValidated;$('kabootSaveActions').hidden=!ready;const start=$('start');start.hidden=game==='kaboot'&&!ready;start.disabled=state?.phase==='playing'||(game==='kaboot'&&!ready)}
function invalidateKaboot(){clearTimeout(kabootAutoLoadTimer);kabootAutoLoadTimer=null;kabootImportGeneration++;kabootValidated=null;$('kabootPreviewPane').hidden=true;$('kabootDownload').disabled=true;$('kabootSaveLibrary').disabled=true;kabootStatus('');syncKabootSetupActions()}
$('kabootJson').addEventListener('input',()=>{
 invalidateKaboot();
 if(!$('kabootJson').value.trim())return;
 kabootStatus('Checking your quiz…');
 kabootAutoLoadTimer=setTimeout(()=>previewKaboot(),350);
});
$('kabootCopyPrompt').onclick=()=>$('kabootAiDialog').showModal();
$('kabootAiClose').onclick=()=>$('kabootAiDialog').close();
$('kabootAiForm').onsubmit=async e=>{
 e.preventDefault();
 const topic=$('kabootAiTopic').value.trim(),audience=$('kabootAiAudience').value.trim();
 if(!topic||!audience)return;
 const prompt=kabootAiPrompt.replace('[insert topic or paste lesson material]',()=>topic).replace('[insert]',()=>audience).replace('[insert 1–40]',()=>$('kabootAiCount').value).replace('[insert]',()=>$('kabootAiDifficulty').value);
 const url='https://chatgpt.com/';
 // Navigate during the click itself; never leave a blank popup waiting for clipboard permission.
 let copying;
 try{copying=navigator.clipboard.writeText(prompt)}catch{copying=Promise.reject(Error('Clipboard unavailable'))}
 const tab=window.open(url,'_blank');
 if(tab)try{tab.opener=null}catch{}
 $('kabootAiDialog').close();
 try{await copying;$('kabootPromptFallback').hidden=true;kabootStatus(tab?'✓ Prompt copied. Paste it into ChatGPT, then paste your quiz here.':'✓ Prompt copied. Open ChatGPT in a new tab and paste it there.')}
 catch{$('kabootPromptFallback').value=prompt;$('kabootPromptFallback').hidden=false;$('kabootPromptFallback').select();kabootStatus('Copy the prompt above and paste it into ChatGPT.')}

};
$('kabootLoad').onclick=()=>$('kabootFile').click();
$('kabootFile').onchange=async()=>{const f=$('kabootFile').files[0];if(!f)return;try{if(f.size>100000)throw Error('Quiz file is too large');$('kabootJson').value=await f.text();invalidateKaboot();await previewKaboot()}catch(e){kabootStatus(e.message,true)}finally{$('kabootFile').value=''}};


async function previewKaboot(){
 clearTimeout(kabootAutoLoadTimer);kabootAutoLoadTimer=null;
 const generation=++kabootImportGeneration;try{const quiz=readKabootJson();const res=await api('action',{...session,action:'kabootValidate',quiz});if(generation!==kabootImportGeneration)return;kabootValidated=res.quiz;kabootPreviewIndex=0;$('kabootPreviewPane').hidden=false;$('kabootDownload').disabled=false;$('kabootSaveLibrary').disabled=false;kabootStatus('✓ '+res.quiz.questions.length+' questions ready to play');renderKabootPreview();syncKabootSetupActions()}
 catch(e){if(generation!==kabootImportGeneration)return;kabootValidated=null;$('kabootPreviewPane').hidden=true;$('kabootDownload').disabled=true;$('kabootSaveLibrary').disabled=true;kabootStatus(e.message,true);syncKabootSetupActions()}
}
function kabootTile(option,i,interactive=false){const node=el(interactive?'button':'div','kaboot-answer kaboot-a'+i);if(interactive)node.type='button';node.append(el('span','kaboot-shape',kabootShapes[i]),el('span','kaboot-option',option),el('span','kaboot-mark'));return node}
function renderKabootPreview(){if(!kabootValidated)return;const q=kabootValidated.questions[kabootPreviewIndex];$('kabootPreviewTitle').textContent=kabootValidated.title;$('kabootPreviewCount').textContent=(kabootPreviewIndex+1)+' / '+kabootValidated.questions.length;$('kabootPrev').disabled=kabootPreviewIndex===0;$('kabootPreviewNext').disabled=kabootPreviewIndex===kabootValidated.questions.length-1;$('kabootPreviewQuestion').textContent=q.question;$('kabootPreviewExplanation').textContent=q.seconds+' seconds'+(q.explanation?' · '+q.explanation:'');$('kabootPreviewAnswers').replaceChildren(...q.options.map((s,i)=>{const b=kabootTile(s,i);if(i===q.correct){b.classList.add('correct');b.querySelector('.kaboot-mark').textContent='✓'}return b}))}
$('kabootPrev').onclick=()=>{if(kabootValidated&&kabootPreviewIndex>0){kabootPreviewIndex--;renderKabootPreview()}};
$('kabootPreviewNext').onclick=()=>{if(kabootValidated&&kabootPreviewIndex+1<kabootValidated.questions.length){kabootPreviewIndex++;renderKabootPreview()}};

function readLocalQuizzes(){const raw=localStorage.getItem(localQuizKey);if(!raw)return [];const data=JSON.parse(raw);if(!Array.isArray(data))throw Error('Saved quizzes could not be read.');return data}
function writeLocalQuizzes(entries){localStorage.setItem(localQuizKey,JSON.stringify(entries))}
function libraryMessage(t){$('kabootLibraryStatus').textContent=t}
function libraryApi(action,data={}){return api('action',{...session,action,...data})}
function renderLibrary(){
 const search=$('kabootLibrarySearch').value.trim().toLowerCase(),list=$('kabootLibraryList');list.replaceChildren();
 let own=[];try{own=readLocalQuizzes()}catch{libraryMessage('Browser storage is unavailable. Download quizzes to keep a backup.')}
 for(const starter of [true,false]){
  list.append(el('h4','',starter?'Funsta Collection':'My Quizzes'));
  const entries=(starter?libraryEntries:own.map(q=>({id:q.id,title:q.quiz.title,count:q.quiz.questions.length,starter:false}))).filter(q=>q.title.toLowerCase().includes(search));
  if(!entries.length){list.append(el('p','',search?'No matching quizzes.':starter?'No quizzes available.':'Quizzes you save in this browser will appear here.'));continue}
  for(const q of entries){
   const row=el('div','kaboot-library-row'),copy=el('div','kaboot-library-info');copy.append(el('strong','',q.title),el('small','',q.count+' questions'));
   const open=el('button','primary','Load');open.type='button';open.onclick=async()=>{open.disabled=true;try{const quiz=starter?(await libraryApi('kabootLibraryOpen',{id:q.id})).quiz:readLocalQuizzes().find(x=>x.id===q.id)?.quiz;if(!quiz)throw Error('Quiz not found');$('kabootJson').value=JSON.stringify(quiz,null,2);invalidateKaboot();$('kabootLibraryDialog').close();await previewKaboot()}catch(e){libraryMessage(e.message)}finally{open.disabled=false}};
   const actions=el('div','kaboot-library-row-actions');actions.append(open);
   if(!starter){const remove=el('button','secondary','×');remove.type='button';remove.title='Remove quiz';remove.setAttribute('aria-label','Remove '+q.title);remove.onclick=()=>{if(!confirm('Remove '+q.title+' from this browser?'))return;try{writeLocalQuizzes(readLocalQuizzes().filter(x=>x.id!==q.id));renderLibrary();libraryMessage('Quiz removed.')}catch(e){libraryMessage('Could not remove quiz from browser storage.')}};actions.append(remove)}
   row.append(copy,actions);list.append(row);
  }
 }
}
async function refreshLibrary(){const request=++libraryRequest;libraryMessage('');renderLibrary();try{const d=await libraryApi('kabootLibraryList');if(request!==libraryRequest)return;libraryEntries=d.quizzes;renderLibrary()}catch(e){if(request===libraryRequest)libraryMessage('Could not load Funsta Collection. Your browser quizzes are still available.')}}
$('kabootLibrary').onclick=()=>{$('kabootLibrarySearch').value='';$('kabootLibraryDialog').showModal();refreshLibrary()};
$('kabootLibraryClose').onclick=()=>$('kabootLibraryDialog').close();
$('kabootLibrarySearch').oninput=renderLibrary;
$('kabootSaveLibrary').onclick=()=>{if(!kabootValidated)return;try{const own=readLocalQuizzes(),quiz=kabootValidated;if(!own.some(q=>JSON.stringify(q.quiz)===JSON.stringify(quiz))){const id=globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);own.unshift({id,quiz});writeLocalQuizzes(own)}kabootStatus('✓ Saved to My Quizzes')}catch(e){kabootStatus('Could not save in this browser. Use Download Quiz to keep a copy.',true)}};
window.addEventListener('storage',e=>{if(e.key===localQuizKey&&$('kabootLibraryDialog').open)renderLibrary()});

$('kabootDownload').onclick=()=>{if(!kabootValidated)return;const url=URL.createObjectURL(new Blob([JSON.stringify(kabootValidated,null,2)],{type:'application/json'}));const a=el('a');a.href=url;a.download=(kabootValidated.title.replace(/[^a-z0-9_-]+/gi,'-')||'kaboot')+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
function updateKabootClock(){const q=state?.kaboot;if(!q)return;const active=q.phase==='question'&&state.phase==='playing',ms=active?Math.max(0,q.deadline-Date.now()-offset):0,seconds=Math.ceil(ms/1000);$('kabootSeconds').textContent=seconds;$('kabootTimer').hidden=!active;$('kabootTimer').classList.toggle('urgent',active&&seconds<=5);$('kabootTimeBar').parentElement.hidden=!active;$('kabootTimeBar').style.width=(ms/(q.seconds*1000)*100)+'%';if(active&&ms<=0)for(const b of $('kabootAnswers').children)b.disabled=true}
let kabootPointsKey='',kabootPointsAnimation=null;
function rollKabootPoints(key,points){
 if(kabootPointsKey===key)return;kabootPointsKey=key;
 const reel=$('kabootNumberReel'),earned=$('kabootEarned');
 kabootPointsAnimation?.cancel();kabootPointsAnimation=null;
 earned.setAttribute('aria-label',points+' points earned');
 const final=Math.max(0,Math.floor(points));
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(reduced||final===0||!reel.animate){reel.replaceChildren(el('span','',String(final)));reel.style.transform='none';return}
 const steps=Math.min(final,24);
 reel.replaceChildren(...Array.from({length:steps+1},(_,i)=>el('span','',String(Math.round(i*final/steps)))));
 reel.style.transform='translateY(-'+steps+'em)';
 kabootPointsAnimation=reel.animate([{transform:'translateY(0)'},{transform:'translateY(-'+steps+'em)'}],{duration:950,easing:'cubic-bezier(.12,.65,.18,1)'});
}
function renderKaboot(s){
 const q=s.kaboot,key=s.code+':'+s.round+':'+q.index,isNew=key!==kabootKey,changed=isNew||q.phase!==kabootPhase;
 if(isNew){kabootKey=key;kabootFlight=false;$('kabootAnswers').replaceChildren(...q.options.map((option,i)=>{const b=kabootTile(option,i,true);b.onclick=()=>submitKaboot(i);return b}));$('kabootQuestion').textContent=q.question;$('kabootCounter').textContent='QUESTION '+(q.index+1)+' OF '+q.count;$('kabootQuestionProgress').style.width=((q.index+1)/q.count*100)+'%'}
 const active=q.phase==='question'&&s.phase==='playing',revealed=!active,me=q.result;
 $('kabootWaiting').hidden=!active||(!session.host&&q.participant&&!q.answered);
 $('kabootWaiting').textContent=session.host?q.answeredCount+' / '+q.playerCount+' answered':!q.participant?'Spectating this quiz':q.answered?'✓ ANSWER LOCKED · '+q.answeredCount+'/'+q.playerCount+' answered':'';
 for(const [i,b] of [...$('kabootAnswers').children].entries()){
  b.disabled=!active||session.host||!q.participant||q.answered||kabootFlight;
  b.classList.toggle('chosen',q.choice===i);b.classList.toggle('correct',revealed&&q.correct===i);b.classList.toggle('dimmed',revealed&&q.correct!==i);b.classList.toggle('wrong',revealed&&q.choice===i&&q.correct!==i);
  b.setAttribute('aria-pressed',String(q.choice===i));b.querySelector('.kaboot-mark').textContent=revealed?(i===q.correct?'✓':q.choice===i?'×':''):q.choice===i?'✓':'';
  if(revealed&&session.host&&q.distribution)b.querySelector('.kaboot-mark').textContent=(i===q.correct?'✓ · ':'')+q.distribution[i];
 }
 $('kabootResult').hidden=!revealed||session.host||!me;$('kabootHostResult').hidden=!revealed||!session.host;
 if(revealed&&me&&!session.host){const result=$('kabootResult');result.classList.toggle('is-correct',me.correct);result.classList.toggle('is-incorrect',!me.correct);rollKabootPoints(key,me.points)}
 const awards=$('kabootAwards'),showAwards=revealed&&!session.host&&!!me?.awards?.length;
 awards.hidden=!showAwards;
 if(showAwards&&awards.dataset.key!==key){awards.dataset.key=key;const symbols={lightning:'⚡',fire:'🔥',genius:'🧠',comeback:'🚀',perfect:'👑'};awards.replaceChildren(...me.awards.map(a=>{const item=el('div','kaboot-award');item.append(el('span','',symbols[a.kind]||'★'),el('strong','',a.label),el('b','','+'+a.points));return item}))}
 if(revealed&&session.host)$('kabootHostResult').textContent=(q.distribution?.[q.correct]||0)+' / '+q.playerCount+' correct';
 $('kabootExplanation').hidden=!session.host||!revealed||!q.explanation;$('kabootExplanation').textContent=q.explanation||'';
 $('kabootHostActions').hidden=!session.host||s.phase!=='playing';$('kabootReveal').hidden=!active;$('kabootNext').hidden=active;$('kabootNext').textContent=q.index+1===q.count?'FINISH QUIZ':'NEXT QUESTION →';
 if(changed){kabootPhase=q.phase;const panel=$('kaboot');panel.classList.remove('kaboot-pop');void panel.offsetWidth;panel.classList.add('kaboot-pop');}
 updateKabootClock()
}
async function submitKaboot(i){const q=state?.kaboot;if(!q||q.phase!=='question'||state.phase!=='playing'||session.host||!q.participant||q.answered||kabootFlight||Date.now()+offset>=q.deadline)return;const key=kabootKey;kabootFlight=true;for(const b of $('kabootAnswers').children)b.disabled=true;$('kabootAnswers').children[i]?.classList.add('chosen');const res=await action({action:'kabootAnswer',round:state.round,index:q.index,choice:i});if(kabootKey!==key)return;kabootFlight=false;if(!res&&state?.game==='kaboot')renderKaboot(state)}
$('kabootReveal').onclick=()=>action({action:'kabootReveal',round:state.round,index:state.kaboot.index});
$('kabootNext').onclick=async()=>{const b=$('kabootNext');b.disabled=true;try{await action({action:'kabootNext',round:state.round,index:state.kaboot.index})}finally{b.disabled=false}};


let barnRound=-1,barnData=null,barnVisual=new Map(),barnSeq=0,barnFlight=0,barnSent=[0,0],barnChangedAt=0,barnChangeSeq=0,barnLastSend=0,barnKeys=new Set(),barnJoy=[0,0],barnPointer=null,barnLastFrame=0,barnEvent=0,barnFlashUntil=0;
const barnEffects=[],barnLabelCache=new Map(),barnTagPulses=new Map();let barnPowerSeq=0;
const barnObstacles=[[240,180,95,65],[865,180,95,65],[240,555,95,65],[865,555,95,65],[520,330,160,140],[510,100,180,48],[510,652,180,48]];
const barnCanvas=$('barnCanvas'),bc=barnCanvas.getContext('2d'),farm=document.createElement('canvas');farm.width=1200;farm.height=800;
function barnRect(c,x,y,w,h,r,fill,stroke){c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=2;c.stroke()}}

function barnOval(c,x,y,rx,ry,fill,stroke){c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=1.5;c.stroke()}}
function barnShade(c,x,y,h,top,bottom){const g=c.createLinearGradient(x,y,x,y+h);g.addColorStop(0,top);g.addColorStop(1,bottom);return g}
const barnLawnArt=new Image();
function drawBarnTerrain(c,arena){
 if(arena==='orchard'){
  c.fillStyle=barnShade(c,0,0,800,'#a7c987','#6caa69');c.fillRect(0,0,1200,800);
  // Mown orchard lanes, with soft green rows running across the entire field.
  for(let y=55;y<800;y+=125){
   c.fillStyle='#c7d99a55';c.fillRect(16,y,1168,35);
   c.fillStyle='#477a4640';c.fillRect(16,y+35,1168,7);
   for(let x=24;x<1180;x+=34){barnOval(c,x,y+15+(x%7),5,2,'#e6e5ad40')}
  }
  for(let i=0;i<1800;i++){const x=18+(i*137.317)%1164,y=18+(i*93.731)%764;barnOval(c,x,y,1+i%3,1,i%3?'#427a4630':'#f2efbd55')}
  for(let i=0;i<38;i++){const x=25+(i*173.23)%1150,y=25+(i*99.67)%750;barnOval(c,x,y,3,2,'#f5dbab80')}
 }else{
  c.fillStyle=barnShade(c,0,0,800,'#e0c389','#b58c54');c.fillRect(0,0,1200,800);
  // Broad, low-contrast harvested wheat rows. These are passable scenery.
  for(let x=20;x<1180;x+=38){
   c.fillStyle='#8d633733';c.fillRect(x,16,9,768);
   c.fillStyle='#f9db9e65';c.fillRect(x+10,16,4,768);
   for(let y=24;y<780;y+=24){const yy=y+(x%13);c.strokeStyle='#9b6f3b88';c.lineWidth=1.3;c.beginPath();c.moveTo(x+18,yy+5);c.lineTo(x+20,yy-2);c.lineTo(x+24,yy-5);c.moveTo(x+20,yy-2);c.lineTo(x+16,yy-6);c.stroke()}
  }
  for(let i=0;i<2200;i++){const x=18+(i*127.131)%1164,y=18+(i*89.317)%764;c.fillStyle=i%3?'#865f3220':'#fff0b65a';c.fillRect(x,y,2+i%4,1)}
 }
}
function drawOrchardTrees(c,x,y,w,h){
 // Each canopy stays inside its rectangular collision footprint.
 barnRect(c,x,y,w,h,12,'#6b8a4d','#53733e');
 const count=w>120?4:2,span=w/count;
 for(let n=0;n<count;n++){
  const cx=x+span*(n+.5),cy=y+h*.48,rx=Math.min(span*.48,h*.42),ry=Math.min(h*.43,span*.49);
  barnOval(c,cx+2,cy+4,rx,ry,'#244d2d66');
  barnOval(c,cx,cy,rx,ry,'#315f39','#315a32');
  barnOval(c,cx-rx*.22,cy-ry*.15,rx*.73,ry*.77,'#568c48');
  barnOval(c,cx+rx*.22,cy-ry*.1,rx*.62,ry*.67,'#6ca84e');
  barnOval(c,cx-rx*.25,cy-ry*.38,rx*.42,ry*.35,'#87bb60');
  for(let j=0;j<6;j++){const a=j*2.4+n*.7,xx=cx+Math.cos(a)*rx*.62,yy=cy+Math.sin(a)*ry*.61;barnOval(c,xx,yy,3.6,3.6,'#b92d30');barnOval(c,xx-1,yy-1,1.6,1.4,'#f48c71')}
 }
}
function drawBarnField(c,arena='farm'){
 const colors=arena==='orchard'?['#8ebf68','#9bc978','#90bd6a']:arena==='harvest'?['#c0c77a','#cbd286','#bcc476']:['#9cc66b','#a5cd75','#98c26a'];c.fillStyle=colors[0];c.fillRect(0,0,1200,800);
 if(arena!=='farm'){drawBarnTerrain(c,arena)}else if(barnLawnArt.complete&&barnLawnArt.naturalWidth){const iw=barnLawnArt.naturalWidth,ih=barnLawnArt.naturalHeight;c.drawImage(barnLawnArt,iw*.21,ih*.25,iw*.49,ih*.46,0,0,1200,800);c.fillStyle=arena==='harvest'?'#c6b45630':'#70a04420';c.fillRect(0,0,1200,800)}else{for(let y=0;y<800;y+=80){c.fillStyle=(y/80)%2?colors[2]:colors[1];c.fillRect(0,y,1200,80)}}
 const edge=c.createRadialGradient(600,400,200,600,400,710);edge.addColorStop(0,'#b7d87000');edge.addColorStop(1,'#294d234d');c.fillStyle=edge;c.fillRect(0,0,1200,800);
 if(arena!=='harvest')for(let i=0;i<280;i++){const x=24+(i*137.31)%1152,y=24+(i*83.71)%752;c.strokeStyle='#659c4540';c.lineWidth=2;c.lineCap='round';c.beginPath();c.moveTo(x-4,y-4);c.lineTo(x,y);c.lineTo(x+4,y-7);c.moveTo(x,y);c.lineTo(x,y-8);c.stroke()}
 if(arena!=='harvest')for(let i=0;i<20;i++){const x=35+(i*151.7)%1130,y=35+(i*123.1)%730;for(let k=0;k<5;k++){const a=k*Math.PI*2/5;barnOval(c,x+Math.cos(a)*3,y+Math.sin(a)*3,2.5,2.5,'#fff7c9')}barnOval(c,x,y,2,2,'#e5a83b')}
 // Static scenery only, baked into the existing field canvas.
 for(let i=0;i<4200;i++){const x=19+(i*173.312)%1162,y=19+(i*91.711)%762;c.fillStyle=i%3?'#416e2910':'#fffac51c';c.fillRect(x,y,2+i%3,1+i%2)}
 for(let i=0;i<10;i++){const y=40+i*80; c.fillStyle='#e0ef9d12';c.fillRect(18,y,1164,2)}
 for(const [x,y] of [[19,19],[1181,19],[19,781],[1181,781]]){for(let i=0;i<5;i++){const xx=x+(x<600?1:-1)*(i%3)*8,yy=y+(y<400?1:-1)*Math.floor(i/3)*9;barnOval(c,xx,yy,10,8,'#528a3e');barnOval(c,xx-2,yy-2,7,5,'#75a84c')}for(const [dx,dy] of [[0,0],[8,6]]){const xx=x+(x<600?dx:-dx),yy=y+(y<400?dy:-dy);barnOval(c,xx,yy,4,4,'#fff4c5');barnOval(c,xx,yy,1.8,1.8,'#e2a237')}}
 c.lineCap='butt';c.strokeStyle='#745132';c.lineWidth=16;c.strokeRect(8,8,1184,784);c.strokeStyle='#bd8650';c.lineWidth=11;c.strokeRect(8,8,1184,784);c.strokeStyle='#e7b87a';c.lineWidth=3;c.strokeRect(8,8,1184,784);
 for(let x=8;x<1200;x+=55)for(const y of [8,792]){barnRect(c,x-8,y-10,16,20,4,'#8a572e');barnRect(c,x-6,y-9,12,15,3,'#c69254');barnOval(c,x,y-6,6,4,'#eec28b','#ac773d')}
 for(let y=8;y<800;y+=55)for(const x of [8,1192]){barnRect(c,x-8,y-10,16,20,4,'#8a572e');barnRect(c,x-6,y-9,12,15,3,'#c69254');barnOval(c,x,y-6,6,4,'#eec28b','#ac773d')}
 for(let x=26;x<1180;x+=55)for(const y of [8,792]){c.fillStyle='#85552b88';c.fillRect(x,y+2,26,1);barnOval(c,x+4,y,1.6,1.6,'#70513c')}
 for(let y=26;y<780;y+=55)for(const x of [8,1192]){c.fillStyle='#85552b88';c.fillRect(x+2,y,1,26);barnOval(c,x,y+4,1.6,1.6,'#70513c')}
 for(const [x,y,w,h] of barnMaps[arena]||barnMaps.farm){
  barnRect(c,x+4,y+6,w,h,10,'#355a3440');
  if(w===160){
   // Layered natural pond, with a stone lip inside the existing collision footprint.
   barnRect(c,x,y,w,h,19,'#4d6550','#344d39');
   for(let i=0;i<42;i++){const side=i%4,n=(i*19.7)%1;const xx=side===0?x+9:side===1?x+w-9:x+12+((i*37)% (w-24)),yy=side===2?y+8:side===3?y+h-8:y+12+((i*23)%(h-24));barnOval(c,xx,yy,7+i%4,5+i%3,['#9b9b87','#b6ad91','#7f897a'][i%3],'#667367');barnOval(c,xx-2,yy-2,3,1.5,'#d6d0b1')}
   barnRect(c,x+9,y+9,w-18,h-18,17,barnShade(c,x,y,h,'#4ba4a3','#165775'),'#a4d6c2');
   c.save();c.beginPath();c.roundRect(x+11,y+11,w-22,h-22,15);c.clip();
   for(let i=0;i<45;i++){const xx=x+13+(i*29.31)%(w-26),yy=y+13+(i*17.19)%(h-26);barnOval(c,xx,yy,4+i%7,1+i%3,i%3?'#8dd9cf25':'#163b6935')}
   for(const [xx,yy] of [[x+50,y+46],[x+105,y+83],[x+70,y+108]]){c.strokeStyle='#c7f5e966';c.lineWidth=1.8;c.beginPath();c.ellipse(xx,yy,17,5,0,0,Math.PI*2);c.stroke()}
   for(const [xx,yy] of [[x+27,y+h-32],[x+44,y+h-23],[x+w-35,y+28]]){barnOval(c,xx,yy,11,8,'#497d35','#2d6332');barnOval(c,xx-1,yy-1,9,6,'#80ad47');c.fillStyle='#286d79';c.beginPath();c.moveTo(xx,yy);c.lineTo(xx+10,yy-4);c.lineTo(xx+11,yy+2);c.closePath();c.fill()}
   for(let i=0;i<7;i++){const a=i*Math.PI*2/7;barnOval(c,x+27+Math.cos(a)*5,y+h-34+Math.sin(a)*4,3,4,'#f4c5d4')}barnOval(c,x+27,y+h-34,3,3,'#ffdf7c');c.restore();
   for(let i=0;i<7;i++){const xx=x+w-12-i*3,yy=y+h-10;c.strokeStyle=i%2?'#597b36':'#89a34b';c.lineWidth=3;c.beginPath();c.moveTo(xx,yy);c.quadraticCurveTo(xx+3,yy-17,xx-5+i,yy-25-i%3*4);c.stroke();if(i%3===0)barnOval(c,xx-5+i,yy-27-i%3*4,3,6,'#8c5734')}
  }else if(arena==='orchard'){
   drawOrchardTrees(c,x,y,w,h);
  }else{
   // Render straw bundles rather than flat blocks. All detail is baked once.
   barnRect(c,x,y,w,h,9,barnShade(c,x,y,h,'#edc56b','#986326'),'#805021');
   c.save();c.beginPath();c.roundRect(x+1,y+1,w-2,h-2,8);c.clip();
   const bundles=w>120?3:2;
   for(let k=0;k<bundles;k++){const bx=x+k*w/bundles,bw=w/bundles;barnRect(c,bx+1,y+2,bw-2,h-7,7,barnShade(c,bx,y,h,'#ffe49a','#d09a3f'));for(let i=0;i<Math.floor(bw*h/17);i++){const xx=bx+3+(i*19.371)%(bw-6),yy=y+3+(i*11.731)%(h-6);c.strokeStyle=['#f9d77e','#ad772d99','#fff0b3','#e6ae4a'][i%4];c.lineWidth=1+i%2*.45;c.beginPath();c.moveTo(xx,yy);c.quadraticCurveTo(xx+2,yy-4,xx+5+i%5,yy-7);c.stroke()}}
   for(const q of [.27,.73]){barnRect(c,x+w*q-3,y,6,h,2,'#8b582b');c.fillStyle='#c89450';c.fillRect(x+w*q-2,y,2,h)}
   c.restore();c.strokeStyle='#ffe5a0';c.lineWidth=1.5;c.beginPath();c.moveTo(x+9,y+4);c.lineTo(x+w-9,y+4);c.stroke()
  }
 }
}
let barnFieldKey='farm';drawBarnField(farm.getContext('2d'));barnLawnArt.onload=()=>drawBarnField(farm.getContext('2d'),barnFieldKey);barnLawnArt.src='./barn-lawn.jpg';
const animals=[['#fff8e9','#393139','#f3aaa8','cow'],['#f6b6bd','#dc899a','#f18c9f','pig'],['#fff3cf','#d3ba8f','#efb6a4','sheep'],['#ffe074','#efae43','#ff8a3d','chick'],['#c9d5ed','#7892b6','#e7b888','duck'],['#bd9d78','#846b51','#e9d5bc','goat'],['#c5a58e','#886d63','#e8c2b1','donkey'],['#b78355','#6a4832','#eac29b','horse'],['#e7d9ef','#b69cc7','#f2aebf','rabbit'],['#ffe8c8','#c7a57b','#eab5aa','alpaca'],['#d5a368','#8d5d3d','#f0d1a9','dog'],['#d3b7a5','#8b786f','#f0b7b6','cat']];
// Cache all art once. No per-frame gradients, straw paths or facial geometry.
function barnSprite(size,paint){const cv=document.createElement('canvas');cv.width=cv.height=size*2;const c=cv.getContext('2d');c.scale(2,2);c.translate(size/2,size/2);paint(c);return cv}
function paintAnimal(c,k,step){
 const [body,dark,muzzle,type]=animals[k],outline='#59443b',wool=type==='sheep'||type==='alpaca',bird=type==='chick'||type==='duck';
 for(const side of [-1,1]){
  barnRect(c,side*15-5,-10+step*side,10,13,4,dark,outline);
  barnRect(c,side*15-5,12-step*side,10,12,4,dark,outline)
 }
 c.strokeStyle=dark;c.lineWidth=3;c.lineCap='round';c.beginPath();c.moveTo(0,20);c.quadraticCurveTo(8,29,9,23);c.stroke();
 barnRect(c,-19,-20,38,43,10,barnShade(c,0,-20,43,body,muzzle),outline);
 barnRect(c,-16,-17,32,36,8,body);
 if(type==='cow'||type==='dog'||type==='cat'){barnOval(c,-12,8,7,9,dark);barnOval(c,10,16,6,5,dark);barnOval(c,12,-5,6,8,dark)}
 if(wool){for(const xx of [-12,0,12])for(const yy of [5,16])barnOval(c,xx,yy,8,7,body,'#cdbb9f')}
 if(bird){barnOval(c,-16,5,6,12,dark);barnOval(c,16,5,6,12,dark)}
 for(const side of [-1,1]){
  if(type==='cat'){c.beginPath();c.moveTo(side*9,-21);c.lineTo(side*20,-30);c.lineTo(side*21,-15);c.closePath();c.fillStyle=dark;c.fill();c.strokeStyle=outline;c.lineWidth=1.4;c.stroke()}
  else if(!bird){barnOval(c,side*18,-20,type==='rabbit'?5:7,type==='rabbit'?13:6,dark,outline);barnOval(c,side*18,-21,3,type==='rabbit'?8:3,muzzle)}
  if(type==='cow'||type==='goat')barnRect(c,side*11-3,-31,6,10,3,'#f3d291',outline)
 }
 barnRect(c,-17,-26,34,29,9,barnShade(c,0,-26,29,body,muzzle),outline);
 barnRect(c,-15,-24,30,24,7,body);
 if(type==='cow'){barnOval(c,-11,-21,5,4,dark);barnOval(c,12,-8,4,5,dark)}
 if(wool)for(const xx of [-11,0,11])barnOval(c,xx,-4,7,5,body,'#cdbb9f');
 for(const side of [-1,1]){barnOval(c,side*8,-13,3.5,4,'#352a27');barnOval(c,side*8-1,-14.5,1.1,1.1,'#fff');barnOval(c,side*12,-8,3,2,'#eb9a9877')}
 if(bird){barnOval(c,0,-27,8,5,'#f3a343',outline);barnOval(c,0,-28,5,2,'#ffd27a')}
 else{barnRect(c,-11,-30,22,12,5,muzzle,outline);for(const side of [-1,1])barnOval(c,side*5,-24,1.7,2,'#80544c');c.strokeStyle='#8d6054';c.lineWidth=1;c.beginPath();c.arc(0,-23,3,0,Math.PI);c.stroke()}
}
const barnSprites=animals.map((_,k)=>[0,3,0,-3,0].map(step=>barnSprite(76,c=>paintAnimal(c,k,step))));
const barnPickups=new Map([5,15,30,75,150].map(value=>[value,barnSprite(28,c=>{
 barnOval(c,1,3,value>=75?10:7,value>=75?8:5,'#355a3444');
 if(value===5){barnOval(c,0,0,6.5,6.5,barnShade(c,0,-6,12,'#e8ba71','#ac6e32'),'#8c542c');barnOval(c,-2,-2,2,1.5,'#ffe2a7')}
 else if(value===15){c.save();c.rotate(.6);barnOval(c,0,0,4.5,8,'#fff4d9','#a18c62');barnOval(c,-1,-2,1.2,4,'#fff');c.restore()}
 else if(value===30){c.save();c.rotate(.5);barnOval(c,0,0,5.5,8,'#ffce45','#b98026');barnOval(c,-1.5,-2,2,3,'#fff4a2');c.restore()}
 else if(value===75){barnOval(c,-3,0,6,8,'#e7494c','#a12d35');barnOval(c,3,0,6,8,'#f35c58','#a12d35');barnOval(c,-3,-3,2,3,'#ffb0a4');barnOval(c,4,-8,5,2.5,'#569b36','#37732a');c.strokeStyle='#754b2b';c.lineWidth=2;c.beginPath();c.moveTo(0,-5);c.lineTo(1,-10);c.stroke()}
 else{barnOval(c,0,0,7,10,barnShade(c,0,-10,20,'#fff5a2','#e9a82a'),'#b9812d');barnOval(c,-2,-3,2,4,'#fffde2');c.strokeStyle='#fff9d3';c.lineWidth=1.5;c.beginPath();c.moveTo(8,-10);c.lineTo(8,-4);c.moveTo(5,-7);c.lineTo(11,-7);c.stroke()}
})]));
const barnPowerSprites=new Map(['carrot','mud','crate'].map(kind=>[kind,barnSprite(36,c=>{if(kind==='carrot'){c.save();c.rotate(.6);c.fillStyle='#f58a35';c.strokeStyle='#aa5426';c.lineWidth=1.5;c.beginPath();c.moveTo(-7,-7);c.quadraticCurveTo(0,-11,7,-7);c.lineTo(0,13);c.closePath();c.fill();c.stroke();for(const x of [-4,0,4]){barnOval(c,x,-11,3,7,'#73b647','#457a30')}c.restore()}else if(kind==='mud'){barnOval(c,0,2,15,10,'#765139','#553c2c');barnOval(c,-4,-1,6,3,'#a47c50');barnOval(c,8,3,3,2,'#b58a5e')}else{barnRect(c,-13,-13,26,26,5,'#c99456','#76502c');barnRect(c,-10,-10,20,20,3,'#edba70','#916333');c.font='900 21px system-ui';c.textAlign='center';c.fillStyle='#654325';c.fillText('?',0,7)}})]));
const barnCollectibleArt=new Image();barnCollectibleArt.onload=()=>{[5,15,30,75,150,'carrot','mud','crate'].forEach((key,i)=>{const cv=document.createElement('canvas');cv.width=cv.height=64;cv.getContext('2d').drawImage(barnCollectibleArt,i*64,0,64,64,0,0,64,64);(typeof key==='number'?barnPickups:barnPowerSprites).set(key,cv)})};barnCollectibleArt.src='./barn-collectibles.svg';
const barnAnimalNames=['Cow','Pig','Sheep','Chick','Duck','Goat','Donkey','Horse','Rabbit','Alpaca','Dog','Cat'];
function barnAnimalThumb(k){const cv=document.createElement('canvas');cv.width=cv.height=96;const ctx=cv.getContext('2d');ctx.translate(48,48);ctx.rotate(Math.PI);ctx.drawImage(barnSprites[k%12][0],-44,-44,88,88);return cv}
let barnPickerKey='',barnAudio=null,barnSoundOn=false,barnRushSound=false,barnLastSound=0,barnMusicAt=0,barnMusicStep=0;
function renderBarnPicker(s){const open=!session.host&&s.barnSetup&&s.phase!=='playing';$('barnPicker').hidden=!open;if(!open)return;const me=s.players.find(p=>p.id===s.me),kind=me?.barnKind??null,key=s.code+':'+kind;if(key===barnPickerKey&&$('barnChoices').children.length)return;barnPickerKey=key;$('barnChoices').replaceChildren();barnAnimalNames.forEach((name,i)=>{const b=el('button','barn-choice'+(kind===i?' selected':''));b.type='button';b.setAttribute('aria-pressed',String(kind===i));b.append(barnAnimalThumb(i),el('span','',name));b.onclick=async()=>{const r=await action({action:'barnChoose',kind:i});if(r)$('barnChoiceStatus').textContent=name+' selected'};$('barnChoices').append(b)});$('barnChoiceStatus').textContent=kind===null?'Random animal if you don’t choose.':barnAnimalNames[kind]+' selected'}
function barnTone(notes,volume=.035){if(!barnSoundOn||!barnAudio||barnAudio.state!=='running')return;let at=barnAudio.currentTime;for(const [freq,d] of notes){const osc=barnAudio.createOscillator(),gain=barnAudio.createGain();osc.type='sine';osc.frequency.value=freq;gain.gain.setValueAtTime(.001,at);gain.gain.exponentialRampToValueAtTime(volume,at+.012);gain.gain.exponentialRampToValueAtTime(.001,at+d);osc.connect(gain);gain.connect(barnAudio.destination);osc.start(at);osc.stop(at+d+.01);at+=d}}
$('barnSound').onclick=async()=>{try{if(!barnAudio){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;barnAudio=new AC()}barnSoundOn=!barnSoundOn;if(barnSoundOn)await barnAudio.resume();else await barnAudio.suspend();$('barnSound').textContent=barnSoundOn?'🔊':'🔇';$('barnSound').setAttribute('aria-pressed',String(barnSoundOn))}catch{barnSoundOn=false}};
$('barnArena').onchange=()=>{if(session?.host&&game==='barn')refreshLobbyArt('barn')};
function barnLabel(name){let img=barnLabelCache.get(name);if(img)return img;const cv=document.createElement('canvas'),ctx=cv.getContext('2d');ctx.font='700 12px system-ui';const w=Math.ceil(Math.min(130,ctx.measureText(name).width))+12;cv.width=w*2;cv.height=36;ctx.scale(2,2);barnRect(ctx,0,0,w,18,6,'#263a27de');ctx.font='700 12px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#fff';ctx.fillText(name,w/2,9,w-10);if(barnLabelCache.size>=100)barnLabelCache.clear();barnLabelCache.set(name,cv);return cv}
function barnPop(id,label,color,duration=900,tag=false){const p=barnVisual.get(id);if(!p)return;barnEffects.push({id,x:p.x,y:p.y,label,color,at:performance.now(),duration,tag});if(barnEffects.length>64)barnEffects.splice(0,barnEffects.length-64)}
const barnSpark=barnSprite(24,c=>{c.fillStyle='#fff9b5';c.beginPath();c.moveTo(0,-10);c.quadraticCurveTo(1,-1,10,0);c.quadraticCurveTo(1,1,0,10);c.quadraticCurveTo(-1,1,-10,0);c.quadraticCurveTo(-1,-1,0,-10);c.fill()});
function barnTagPulse(age,reduced=false){
 if(age<0||age>=810)return 0;
 if(reduced)return .25*(1-age/810);
 return Math.max(0,Math.sin(Math.PI*(age%270)/270));
}
const barnReducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
function drawAnimal(c,x,y,a,k,walk,frozen,shield,name,score,me,freezeLeft=0,clock=0,tagPulse=0){
 c.save();c.translate(x,y);barnOval(c,2,5,24,19,'#365c3c55');
 if(me||shield){c.strokeStyle=me?'#ffffff':'#d3faff';c.lineWidth=3;c.beginPath();c.arc(0,0,29,0,Math.PI*2);c.stroke()}if(shield&&!frozen){c.globalAlpha=.45+.25*Math.sin(clock/120);c.strokeStyle='#e0fff8';c.lineWidth=2;c.beginPath();c.arc(0,0,32+2*Math.sin(clock/150),0,Math.PI*2);c.stroke();c.globalAlpha=1}
 c.rotate(a+Math.PI/2);const frame=walk?1+Math.floor(walk*1.5)%4:0;c.drawImage(barnSprites[k%animals.length][frame],-38,-38,76,76);
 if(frozen){barnRect(c,-25,-31,50,62,9,'#8bdeff99','#dbf8ff');c.strokeStyle='#ffffffaa';c.beginPath();c.moveTo(-20,15);c.lineTo(15,-22);c.stroke()}
 if(tagPulse>0){
  c.save();c.globalAlpha=tagPulse*.45;c.fillStyle='#ff343e';c.beginPath();c.ellipse(0,0,26,32,0,0,Math.PI*2);c.fill();c.globalAlpha=tagPulse*.9;c.strokeStyle='#ff4149';c.lineWidth=4;c.beginPath();c.arc(0,0,33+3*tagPulse,0,Math.PI*2);c.stroke();c.restore();
 }
 c.restore();
 if(name){const label=barnLabel(name);c.drawImage(label,x-label.width/4,y-48,label.width/2,18);c.font='bold 14px system-ui';c.textAlign='center';c.lineWidth=3;c.strokeStyle='#33452f';c.strokeText(String(score),x,y+39);c.fillStyle='#fff4a0';c.fillText(String(score),x,y+39)}if(frozen&&freezeLeft>0){barnRect(c,x-12,y-11,24,22,6,'#205b84e8','#d6faff');c.font='900 15px system-ui';c.textAlign='center';c.fillStyle='#fff';c.fillText(String(freezeLeft),x,y+5)}
}
function receiveBarn(v){if(v.round!==barnRound){barnRound=v.round;barnVisual.clear();if(barnFieldKey!==(v.arena||'farm')){barnFieldKey=v.arena||'farm';drawBarnField(farm.getContext('2d'),barnFieldKey)}barnEffects.length=0;barnTagPulses.clear();barnLabelCache.clear();barnEvent=0;barnPowerSeq=0;barnRushSound=false;barnMusicStep=0;barnMusicAt=0;barnKeys.clear();if(barnPointer!==null)stopJoy(false);barnJoy=[0,0];barnSeq=Date.now()*1000;barnSent=[0,0];barnChangedAt=0;barnChangeSeq=0;barnFlashUntil=0;$('barnMessage').textContent='Collect · Chase · Tag'}const oldScores=new Map((barnData?.round===v.round?barnData.players:[]).map(p=>[p[0],p[4]]));const tagNet=new Map();for(const e of v.events){if(e[0]<=barnEvent)continue;tagNet.set(e[1],(tagNet.get(e[1])||0)+e[3]);tagNet.set(e[2],(tagNet.get(e[2])||0)-e[3]);}barnData=v;const ids=new Set(v.players.map(p=>p[0]));for(const id of barnVisual.keys())if(!ids.has(id))barnVisual.delete(id);for(const p of v.players){const old=barnVisual.get(p[0]);if(!old)barnVisual.set(p[0],{x:p[1],y:p[2],a:p[3]/100,angle:p[3]/100,vx:p[11]||0,vy:p[12]||0,arena:v.arena||'farm'});}for(const p of v.players){if(!oldScores.has(p[0]))continue;const gain=p[4]-oldScores.get(p[0])-(tagNet.get(p[0])||0);if(gain>0){barnPop(p[0],'+'+gain,'#fff4a0',750);if(p[0]===state?.me&&performance.now()-barnLastSound>90){barnLastSound=performance.now();barnTone([[660,.055],[880,.07]])}}}for(const e of [...(v.powerEvents||[])].reverse()){if(e[0]<=barnPowerSeq)continue;barnPowerSeq=e[0];if(!e[3])barnPop(e[1],e[2],'#fff6c0',1100);if(e[1]===state?.me){barnTone([[440,.08],[660,.12]]);$('barnMessage').textContent=e[2];barnFlashUntil=performance.now()+1400}}const me=v.players.find(p=>p[0]===state?.me);$('barnScore').textContent=me?me[4]:'BARNYARD';$('barnRank').textContent=me?'#'+(1+v.players.filter(p=>p[4]>me[4]).length):v.players.length+' players';for(const e of [...v.events].reverse()){if(e[0]<=barnEvent)continue;barnEvent=e[0];barnTagPulses.set(e[2],performance.now());barnPop(e[1],'+'+e[3],'#b9ff86',1500,true);barnPop(e[2],'−'+e[3],'#ff777d',1500,true);if(e[1]===state?.me||e[2]===state?.me){barnTone(e[1]===state.me?[[523,.07],[784,.12]]:[[330,.1],[196,.15]]);$('barnMessage').textContent=e[1]===state.me?'STOLEN +'+e[3]+' ('+e[4]+'%)':'FROZEN −'+e[3];barnFlashUntil=performance.now()+1800}}}
function barnFrame(t){requestAnimationFrame(barnFrame);if(!state||state.game!=='barn'||$('barn').hidden||!barnData)return;const dt=Math.min(.05,(t-barnLastFrame)/1000||.016);barnLastFrame=t;const v=barnData,now=Date.now()+offset,me=v.players.find(p=>p[0]===state.me),playing=state.phase==='playing';if(t>barnFlashUntil)$('barnMessage').textContent=me&&now<me[6]?'FROZEN '+Math.ceil((me[6]-now)/1000)+'s':me&&now<me[14]?'MUD · '+Math.ceil((me[14]-now)/1000)+'s':me&&now<me[13]?'SPEED · '+Math.ceil((me[13]-now)/1000)+'s':v.rush&&playing?'GOLDEN EGG RUSH!':me?'Collect · Chase · Tag':'Live farm view';if(playing&&v.rush&&!barnRushSound){barnRushSound=true;barnTone([[523,.1],[659,.1],[784,.18]])}if(playing&&v.rush&&barnSoundOn&&t>barnMusicAt){barnMusicAt=t+320;const notes=[392,494,587,494,440,523,659,523];barnTone([[notes[barnMusicStep++%notes.length],.13]],.012)}const local=barnVector();if(me){const q=barnVisual.get(me[0]);const moving=playing&&now>=me[6]&&(local[0]||local[1]);if(moving){
 const mult=now<me[14]?.6:now<me[13]?1.4:1,dx=me[1]-q.x,dy=me[2]-q.y,along=dx*local[0]+dy*local[1],ready=me[10]>=barnChangeSeq&&t-barnChangedAt>200;
 // Never teleport backwards during input: converge by changing the forward travel budget.
 // Small server lag is expected. Only adjust beyond the normal prediction lead.
 const correction=ready?Math.max(.45,Math.min(1.4,1+(along>25?(along-25)/100:along< -28?(along+28)/100:0))):1;
 moveBarn(q,local[0],local[1],dt,mult*correction);q.a=q.angle;
 if(ready){const sideX=local[1]?dx:0,sideY=local[0]?dy:0,mag=Math.hypot(sideX,sideY);if(mag>12){const n=Math.min(mag-12,dt*65),sx=sideX/mag*n,sy=sideY/mag*n;if(barnClear(q.x+sx,q.y+sy,18,q.arena)){q.x+=sx;q.y+=sy}}}
 }else{q.vx=q.vy=0;if(now<me[6]||!playing){q.x=me[1];q.y=me[2];q.a=q.angle=me[3]/100}else if(me[10]>=barnChangeSeq&&!me[9]&&t-barnChangedAt>250){const dx=me[1]-q.x,dy=me[2]-q.y,dist=Math.hypot(dx,dy);if(dist>8){const n=Math.min(dist,dt*90),x=q.x+dx/dist*n,y=q.y+dy/dist*n;if(barnClear(x,y,18,q.arena)){q.x=x;q.y=y}}}}}const mobile=innerWidth<750&&!session.host,zoom=mobile?1.55: .8,W=barnCanvas.width,H=barnCanvas.height;let cx=600,cy=400;if(mobile&&me){const p=barnVisual.get(me[0]);cx=Math.max(W/zoom/2,Math.min(1200-W/zoom/2,p.x));cy=Math.max(H/zoom/2,Math.min(800-H/zoom/2,p.y))}bc.setTransform(1,0,0,1,0,0);bc.clearRect(0,0,W,H);bc.translate(W/2,H/2);bc.scale(zoom,zoom);bc.translate(-cx,-cy);bc.drawImage(farm,0,0);for(const a of v.powers||[]){const sprite=barnPowerSprites.get(a[3]);if(sprite)bc.drawImage(sprite,a[1]-22,a[2]-22,44,44)}for(const a of v.coins){const sprite=barnPickups.get(a[3]);if(sprite)bc.drawImage(sprite,a[1]-17.5,a[2]-17.5,35,35);if(a[3]>=75){const glow=Math.max(0,Math.sin(t/250+a[0]*1.7));if(glow>.55){bc.globalAlpha=(glow-.55)/.45;bc.drawImage(barnSpark,a[1]+3,a[2]-16,14,14);bc.globalAlpha=1}}}const names=new Map(state.players.map(p=>[p.id,p.name]));for(const p of [...v.players].sort((a,b)=>a[2]-b[2])){if(!p[8])continue;const q=barnVisual.get(p[0]),f=Math.min(1,dt*16);if(p[0]!==state.me){q.x+=(p[1]-q.x)*f;q.y+=(p[2]-q.y)*f;q.a=p[3]/100;}if(now<p[13]||now<p[14]){bc.strokeStyle=now<p[14]?'#845537':'#ffe36c';bc.lineWidth=3;bc.beginPath();bc.arc(q.x,q.y,34,0,Math.PI*2);bc.stroke()}drawAnimal(bc,q.x,q.y,q.a,p[5],playing&&(p[0]===state.me?(local[0]||local[1]):p[9])&&now>=p[6]?t/65:0,now<p[6],now<p[7],p[0]===state.me?'YOU':session.host?(names.get(p[0])||''):'',p[4],p[0]===state.me,Math.max(0,Math.ceil((p[6]-now)/1000)),t,barnTagPulse(t-(barnTagPulses.get(p[0])??-Infinity),barnReducedMotion.matches))}for(const [id,at] of barnTagPulses)if(t-at>=810)barnTagPulses.delete(id);for(let i=barnEffects.length-1;i>=0;i--){const e=barnEffects[i],age=(t-e.at)/e.duration;if(age>=1){barnEffects.splice(i,1);continue}const q=barnVisual.get(e.id),x=q?.x??e.x,y=(q?.y??e.y)-(e.tag?63:54)-Math.max(0,age)*(e.tag?(barnReducedMotion.matches?0:46):26);bc.globalAlpha=Math.min(1,(1-age)*(e.tag?4:3));bc.textAlign='center';bc.font=e.tag?'900 24px system-ui':'900 15px system-ui';bc.strokeStyle=e.tag?'#252729':'#31432c';bc.lineWidth=e.tag?4:3;bc.strokeText(e.label,x,y);bc.fillStyle=e.color;bc.fillText(e.label,x,y)}bc.globalAlpha=1;bc.setTransform(1,0,0,1,0,0);}
requestAnimationFrame(barnFrame);
const barnActive=()=>!!session&&!session.host&&state?.game==='barn'&&state.phase==='playing'&&!$('barn').hidden&&barnData?.players.some(p=>p[0]===state.me);
const barnDirections={w:[0,-1],arrowup:[0,-1],s:[0,1],arrowdown:[0,1],a:[-1,0],arrowleft:[-1,0],d:[1,0],arrowright:[1,0]};function barnVector(){const k=[...barnKeys].at(-1);return k?barnDirections[k]:barnJoy}
function barnMove(){if(!barnActive())return;const [x,y]=barnVector(),changed=x!==barnSent[0]||y!==barnSent[1];if(!changed&&(barnFlight||performance.now()-barnLastSend<90||(!x&&!y&&performance.now()-barnChangedAt>450)))return;barnLastSend=performance.now();const seq=++barnSeq;if(changed){barnSent=[x,y];barnChangedAt=performance.now();barnChangeSeq=seq}barnFlight++;api('action',{...session,action:'barnMove',round:state.round,x,y,seq}).catch(e=>{if(barnActive()){$('barnMessage').textContent=e.message;barnFlashUntil=performance.now()+1000}}).finally(()=>barnFlight=Math.max(0,barnFlight-1))}
setInterval(barnMove,50);
const stick=$('barnStick'),knob=$('barnKnob');
// A touch starts at neutral wherever the player puts their thumb on the farm.
const floatingStick=el('div','barn-floating-stick'),floatingKnob=el('span','barn-floating-knob');
floatingStick.append(floatingKnob);floatingStick.hidden=true;floatingStick.setAttribute('aria-hidden','true');document.body.append(floatingStick);
let barnJoyOrigin=null,barnJoyTarget=null;
function touchDirection(dx,dy,previous){
 const ax=Math.abs(dx),ay=Math.abs(dy),m=Math.hypot(dx,dy),moving=!!(previous[0]||previous[1]);
 if(m<(moving?5:9))return [0,0];
 // Near a diagonal, favour the current axis until the intended turn is clear.
 const horizontal=previous[0]?ax*1.2>=ay:previous[1]?ax>ay*1.2:ax>=ay;
 return horizontal?[Math.sign(dx),0]:[0,Math.sign(dy)];
}
function updateBarnJoy(e){
 if(e.pointerId!==barnPointer||!barnJoyOrigin)return;
 if(!barnActive()){stopJoy();return}
 const dx=e.clientX-barnJoyOrigin.x,dy=e.clientY-barnJoyOrigin.y;
 if(barnJoyTarget===barnCanvas){
  barnJoy=touchDirection(dx,dy,barnJoy);
  const limit=38,scale=Math.min(1,limit/(Math.hypot(dx,dy)||1));floatingKnob.style.transform='translate('+dx*scale+'px,'+dy*scale+'px)';
 }else{barnJoy=barnCardinal(dx/38,dy/38);knob.style.transform='translate('+barnJoy[0]*32+'px,'+barnJoy[1]*32+'px)'}
 if(barnJoy[0]!==barnSent[0]||barnJoy[1]!==barnSent[1])barnMove();
}
function startBarnJoy(e,target,floating){
 if(!barnActive()||barnPointer!==null||e.button!==0)return;
 e.preventDefault();barnPointer=e.pointerId;barnJoyTarget=target;
 const r=target.getBoundingClientRect();
 barnJoyOrigin=floating?{x:e.clientX,y:e.clientY}:{x:r.left+r.width/2,y:r.top+r.height/2};
 if(floating){floatingStick.style.left=e.clientX+'px';floatingStick.style.top=e.clientY+'px';floatingKnob.style.transform='';floatingStick.hidden=false;barnJoy=[0,0]}
 try{target.setPointerCapture(e.pointerId)}catch{}
 updateBarnJoy(e);
}
function stopJoy(send=true){
 const target=barnJoyTarget,id=barnPointer;barnPointer=null;barnJoyOrigin=null;barnJoyTarget=null;barnJoy=[0,0];knob.style.transform='';floatingKnob.style.transform='';floatingStick.hidden=true;
 if(target&&id!==null)try{if(target.hasPointerCapture(id))target.releasePointerCapture(id)}catch{}
 if(send)barnMove();
}
function releaseBarnJoy(e){if(e.pointerId===barnPointer)stopJoy()}
stick.onpointerdown=e=>startBarnJoy(e,stick,false);
stick.onpointermove=updateBarnJoy;stick.onpointerup=stick.onpointercancel=stick.onlostpointercapture=releaseBarnJoy;
barnCanvas.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'||e.pointerType==='pen')startBarnJoy(e,barnCanvas,true)});
barnCanvas.addEventListener('pointermove',updateBarnJoy);
for(const event of ['pointerup','pointercancel','lostpointercapture'])barnCanvas.addEventListener(event,releaseBarnJoy);
window.addEventListener('resize',()=>{if(barnPointer!==null)stopJoy()});
document.addEventListener('keydown',e=>{if(!barnActive())return;const k=e.key.toLowerCase();if(Object.hasOwn(barnDirections,k)){e.preventDefault();if(!e.repeat){barnKeys.delete(k);barnKeys.add(k);barnMove()}}});document.addEventListener('keyup',e=>{if(barnKeys.delete(e.key.toLowerCase()))barnMove()});window.addEventListener('blur',()=>{barnKeys.clear();stopJoy()});document.addEventListener('visibilitychange',()=>{if(document.hidden){barnKeys.clear();stopJoy()}});

try{const saved=JSON.parse(sessionStorage.getItem('arena-session'));if(saved)enter(saved)}catch{sessionStorage.removeItem('arena-session')}

// Wabble: all placed tiles stay editable until the server closes the round.
let wbKey='',wbRev=-1,wbPending=new Map(),wbSelected=null,wbFlight=false,wbSignature='';
const wbBonusLabel={DL:'2L',TL:'3L',DW:'2W',TW:'3W',STAR:'★'};
function wbTile(letter,value){const tile=el('span','wb-tile');tile.append(el('b','',letter),el('small','',value));return tile}
function wbBoardNode(w,board,interactive=false,draftCells=new Set()){
 const node=el('div','wb-grid');
 for(let c=0;c<100;c++){
  const bonus=w.premiums[c],fixed=!!w.seed[c],letter=board[c],pending=interactive?wbPending.has(c):draftCells.has(c);
  const cell=el(interactive?'button':'div','wb-cell'+(bonus?' wb-'+bonus.toLowerCase():'')+(letter?' wb-occupied':'')+(fixed?' wb-seed':'')+(pending?' wb-pending':''));
  if(interactive){cell.type='button';cell.dataset.cell=c;cell.disabled=!!letter&&!pending||wbFlight;cell.setAttribute('aria-label','Row '+(Math.floor(c/10)+1)+' column '+(c%10+1)+(letter?' '+letter:bonus?' '+bonus:''));cell.onclick=()=>wbPlace(c);cell.draggable=pending&&!wbFlight;cell.ondragstart=e=>{if(pending){e.dataTransfer.setData('text/plain','wabble:'+wbPending.get(c));e.dataTransfer.effectAllowed='move'}};cell.ondragover=e=>{if(!w.seed[c]&&!wbFlight)e.preventDefault()};cell.ondrop=e=>{e.preventDefault();const raw=e.dataTransfer.getData('text/plain');if(/^wabble:[0-7]$/.test(raw)){wbSelected=Number(raw.at(-1));wbPlace(c)}}}
  if(letter)cell.append(wbTile(letter,w.values[letter]||1));else if(bonus)cell.append(el('span','wb-bonus-label',wbBonusLabel[bonus]));
  node.append(cell);
 }
 return node
}
function drawWabbleGallery(target,w){
 target.replaceChildren(el('h3','wb-gallery-title','TOP BOARDS'));
 const grid=el('div','wb-gallery-grid');
 for(const entry of w.gallery||[]){const card=el('article','wb-gallery-card');const head=el('div','wb-gallery-head');head.append(el('strong','',(['🥇','🥈','🥉'][entry.rank-1]||'★')+' '+entry.name),el('b','',entry.score+' pts'));card.append(head,wbBoardNode(w,entry.board),el('small','wb-gallery-words',entry.words.map(x=>x.word).join(' · ')||'No words played'));grid.append(card)}
 target.append(grid)
}
function wbInteractive(){return state?.game==='wabble'&&state.phase==='playing'&&!session?.host&&state.wabble?.participant&&!wbFlight&&Date.now()+offset<state.endsAt}
function wbPlace(cell){
 if(!wbInteractive())return;
 const w=state.wabble;if(w.board[cell])return;
 if(wbPending.has(cell)&&wbSelected===null){wbSelected=wbPending.get(cell);wbPending.delete(cell)}
 else if(wbSelected!==null&&!w.used.includes(wbSelected)){for(const [c,t] of wbPending)if(t===wbSelected)wbPending.delete(c);wbPending.set(cell,wbSelected);wbSelected=null}
 renderWabble(state,true);queueWabbleDraft()
}
function renderWabble(s,force=false){
 const w=s.wabble,key=s.code+':'+s.round,active=s.phase==='playing'&&!session.host&&w.participant;
 if(key!==wbKey||w.rev!==wbRev){wbKey=key;wbRev=w.rev;wbPending=new Map((active?w.draft||[]:[]).map(t=>[t.cell,t.tile]));wbSelected=null;wbFlight=false;wbSignature='';wbDraftSeq=Math.max(wbDraftSeq,w.draftSeq||0);$('wabbleFeedback').textContent=w.last?(w.last.wabble?'WABBLE! +25 BONUS · ':'')+'+'+w.last.points+' POINTS · '+w.last.words.map(x=>x.word).join(' · '):''}
 if(!active){wbPending.clear();wbSelected=null}else if(!wbPending.size&&!w.draft?.length&&!wbSelected){$('wabbleFeedback').textContent='Arrange your tiles. Your board locks when time is up.'}
 const wall=session.host&&s.phase==='playing';$('wabbleLiveWall').hidden=!wall;$('wabbleBoard').hidden=wall;$('wabble').classList.toggle('wb-host',wall);if(wall)renderWabbleWall(w);else{wbWallKey='';$('wabbleLiveWall').replaceChildren();if($('wabbleFocus').open)$('wabbleFocus').close()}
 const lead=session.host?Math.max(0,...s.players.map(p=>p.score)):w.score;
 const sig=key+':'+w.rev+':'+s.phase+':'+active+':'+wbFlight+':'+wbSelected+':'+lead+':'+JSON.stringify([...wbPending])+':'+JSON.stringify(w.gallery||[]);
 if(sig===wbSignature&&!force)return;wbSignature=sig;
 $('wabbleScore').textContent=lead;$('wabbleScore').previousElementSibling.textContent=session.host?'LEADING SCORE':'ROUND SCORE';
 const board=[...w.board];for(const [c,t] of wbPending)board[c]=w.rack[t];
 $('wabbleBoard').replaceChildren(wbBoardNode(w,board,active));
 $('wabbleControls').hidden=!active;$('wabbleRack').replaceChildren();
 if(active){const pending=new Set(wbPending.values());w.rack.forEach((letter,i)=>{const unavailable=w.used.includes(i)||pending.has(i),b=el('button','wb-rack-tile'+(i===wbSelected?' wb-selected':'')+(unavailable?' wb-used':''));b.type='button';b.disabled=unavailable||wbFlight;b.draggable=!b.disabled;b.setAttribute('aria-label',letter+' '+w.values[letter]+' points');b.setAttribute('aria-pressed',String(i===wbSelected));b.append(wbTile(letter,w.values[letter]));b.onclick=()=>{if(wbInteractive()){wbSelected=wbSelected===i?null:i;renderWabble(state,true)}};b.ondragstart=e=>{e.dataTransfer.setData('text/plain','wabble:'+i);e.dataTransfer.effectAllowed='move'};$('wabbleRack').append(b)})}
 $('wabbleUndo').disabled=!wbPending.size||wbFlight;$('wabbleClear').disabled=!wbPending.size||wbFlight;$('wabblePlay').hidden=true;
 $('wabbleWords').replaceChildren(...w.words.map(x=>el('span','wb-word',x.word+' +'+x.points)));
 if(session.host&&s.phase==='playing')$('wabbleFeedback').textContent='Shared letters: '+w.rack.join('  ·  ')+'  |  Live student boards';
 else if(!w.participant&&!session.host)$('wabbleFeedback').textContent='Spectating this round';
 const final=$('wabbleFinalGallery');final.hidden=s.phase!=='finished'||!w.gallery?.length;if(!final.hidden)drawWabbleGallery(final,w);else final.replaceChildren();
}
$('wabbleUndo').onclick=()=>{if(!wbInteractive())return;const cell=[...wbPending.keys()].at(-1);if(cell!==undefined)wbPending.delete(cell);wbSelected=null;renderWabble(state,true);queueWabbleDraft()};
$('wabbleClear').onclick=()=>{if(!wbInteractive())return;wbPending.clear();wbSelected=null;renderWabble(state,true);queueWabbleDraft()};
let wbDraftSeq=0,wbWallKey='',wbFocusId=null;
function queueWabbleDraft(){
 if(!wbInteractive())return;
 const key=wbKey,rev=wbRev,round=state.round,tiles=[...wbPending].map(([cell,tile])=>({cell,tile}));
 const seq=wbDraftSeq=Math.max(wbDraftSeq+1,Date.now()*1000);
 // Save every edit immediately; sequence numbers prevent late requests overwriting newer edits.
 api('action',{...session,action:'wabbleDraft',round,rev,seq,tiles}).then(r=>{
  if(!wbInteractive()||key!==wbKey||rev!==wbRev||seq!==wbDraftSeq||!r.ok)return;
  $('wabbleFeedback').textContent=(r.words?.length?r.words.map(w=>w.word+' +'+w.points).join(' · ')+'  |  '+r.points+' provisional points':'Arrange your tiles. Your board locks when time is up.');
 }).catch(()=>{if(wbInteractive()&&key===wbKey&&seq===wbDraftSeq)$('wabbleFeedback').textContent='Connection interrupted. Move a tile to save again.'});
}
function wbLiveNode(w,entry){
 const board=[...entry.board],draft=new Set();
 for(const t of entry.draft||[]){board[t.cell]=w.rack[t.tile];draft.add(t.cell)}
 return wbBoardNode(w,board,false,draft)
}
function renderWabbleWall(w){
 const wall=$('wabbleLiveWall'),entries=w.liveBoards||[],key=state.code+':'+state.round;
 if(wbWallKey!==key){wbWallKey=key;wall.replaceChildren()}
 const existing=new Map([...wall.children].map(c=>[c.dataset.id,c]));
 for(const entry of entries){
  let card=existing.get(entry.id);existing.delete(entry.id);
  if(!card){card=el('button','wb-live-card');card.type='button';card.dataset.id=entry.id;card.append(el('div','wb-live-name'),el('div','wb-live-board'),el('div','wb-live-meta'));card.onclick=()=>{wbFocusId=entry.id;renderWabbleFocus(state.wabble);if(!$('wabbleFocus').open)$('wabbleFocus').showModal()};wall.append(card)}
  const online=state.players.find(p=>p.id===entry.id)?.online;
  card.querySelector('.wb-live-name').textContent=entry.name;
  card.querySelector('.wb-live-meta').textContent=entry.score+' pts · '+entry.used+'/8'+(online?'':' · offline');
  const sig=entry.rev+':'+entry.draftSeq;if(card.dataset.sig!==sig){card.dataset.sig=sig;card.querySelector('.wb-live-board').replaceChildren(wbLiveNode(w,entry))}
 }
 for(const card of existing.values())card.remove();
 if($('wabbleFocus').open)renderWabbleFocus(w)
}
function renderWabbleFocus(w){
 const entry=w.liveBoards?.find(x=>x.id===wbFocusId);if(!entry){if($('wabbleFocus').open)$('wabbleFocus').close();return}
 $('wabbleFocusTitle').textContent=entry.name+' · '+entry.score+' points · '+entry.used+'/8 tiles';
 $('wabbleFocusBoard').replaceChildren(wbLiveNode(w,entry))
}
$('wabbleFocusClose').onclick=()=>$('wabbleFocus').close();

const lobbyGameLabels={hunt:'Word Hunt',forge:'Word Forge',wabble:'Wabble!',sketch:'Sketch & Guess',pickle:'Pickle Panic',pixel:'Pixel Party',kaboot:'Kaboot!',barn:'Barnyard Bandits'};
function populateGameCards(grid,host){
 if(grid.children.length)return;
 for(const [key,label] of Object.entries(lobbyGameLabels)){
  const card=el(host?'button':'div','lobby-game-card');card.dataset.preview=key;
  if(host){card.type='button';card.onclick=()=>chooseHostGame(key)}
  const canvas=el('canvas','lobby-game-image');canvas.width=840;canvas.height=500;canvas.setAttribute('aria-hidden','true');
  card.append(canvas,el('strong','lobby-game-name',label));grid.append(card);drawGamePreview(key,canvas);
 }
}
function highlightGameCards(grid,selected,host=false){
 for(const card of grid.children){const chosen=card.dataset.preview===selected;card.classList.toggle('chosen',chosen);card.setAttribute('aria-label',lobbyGameLabels[card.dataset.preview]+(chosen?(host?' selected':' selected by your teacher'):''));if(host)card.setAttribute('aria-pressed',String(chosen))}
}
function renderHostGallery(s){
 if(!session.host)return;
 const playing=s.phase==='playing',grid=$('hostGames'),toggle=$('chooseGame');
 grid.hidden=playing||!hostGalleryOpen;toggle.hidden=playing||s.phase==='lobby';
 toggle.textContent=hostGalleryOpen?'Hide Games':'Choose Game';toggle.setAttribute('aria-expanded',String(hostGalleryOpen&&!playing));
 $('controls').classList.toggle('host-playing',playing);
 if(!grid.hidden){populateGameCards(grid,true);highlightGameCards(grid,game,true)}
}
function renderLobbyGames(s){
 const show=!session.host&&s.phase!=='playing'&&(s.phase==='lobby'||s.selecting);
 if(!show)return;
 $('lobby').hidden=false;
 for(const id of ['hunt','forge','sketch','pickle','pixel','kaboot','barn','wabble','result'])$(id).hidden=true;
 $('arena').classList.remove('pixel-active','pickle-active','kaboot-active','barn-active','pixel-results-active');
 const grid=$('lobbyGames');populateGameCards(grid,false);highlightGameCards(grid,s.selectedGame||s.game);
}
function refreshLobbyArt(key){for(const id of ['lobbyGames','hostGames']){const canvas=$(id).querySelector('[data-preview="'+key+'"] canvas');if(canvas)drawGamePreview(key,canvas)}}
pickleImage.addEventListener('load',()=>refreshLobbyArt('pickle'));
barnLawnArt.addEventListener('load',()=>refreshLobbyArt('barn'));


// Session championship: independent of the individual round celebrations.
const crownButton=el('button','crown-trigger','🏆 Crown the Champions');
crownButton.type='button';crownButton.hidden=true;document.body.append(crownButton);
const crownScreen=el('section','crown-screen');crownScreen.hidden=true;crownScreen.setAttribute('role','dialog');crownScreen.setAttribute('aria-modal','true');crownScreen.setAttribute('aria-label','Funsta tournament champions');document.body.append(crownScreen);
let crownKey=null,crownTick=null,crownAudio=null,crownNodes=[];
function crownUnlock(){try{if(!crownAudio)crownAudio=new (window.AudioContext||window.webkitAudioContext)();if(crownAudio.state==='suspended')crownAudio.resume().catch(()=>{})}catch{}}
document.addEventListener('pointerdown',crownUnlock,{once:true,capture:true});
document.addEventListener('keydown',crownUnlock,{once:true,capture:true});
function stopCrownAudio(){for(const n of crownNodes)try{n.stop()}catch{}crownNodes=[]}
function crownFanfare(elapsed){
 if(!crownAudio||crownAudio.state!=='running')return;
 stopCrownAudio();
 const notes=[[0,220,.18],[1,261,.18],[2,330,.2],[3,392,.25],[3.25,494,.25],[3.5,587,.4],[6,440,.25],[6.25,554,.25],[6.5,659,.5],[9,196,.15],[9.2,196,.15],[9.4,196,.15],[9.6,196,.15],[9.8,392,.15],[10,392,.15],[10.2,392,.15],[10.4,392,.15],[10.6,523,.2],[11,523,.2],[11.3,659,.2],[11.6,784,.3],[12,523,.9],[12,659,.9],[12,784,1.4],[12,1047,1.6],[13.5,784,.3],[13.8,1047,.8]];
 for(const [at,hz,dur] of notes){if(at<elapsed)continue;const t=crownAudio.currentTime+at-elapsed,o=crownAudio.createOscillator(),g=crownAudio.createGain();o.type='triangle';o.frequency.value=hz;g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(.035,t+.02);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g);g.connect(crownAudio.destination);o.start(t);o.stop(t+dur+.02);crownNodes.push(o)}
}
function resetChampionshipView(){clearInterval(crownTick);crownTick=null;crownKey=null;crownScreen.hidden=true;crownButton.hidden=true;stopCrownAudio()}
crownButton.onclick=async()=>{if(!session?.host||state?.championship)return;crownUnlock();if(!confirm('Crown the champions now? This ends the tournament and freezes the scores.'))return;crownButton.disabled=true;await action({action:'crownChampions'});crownButton.disabled=false};
function renderChampionship(s){
 crownButton.hidden=!session?.host||!!s.championship;
 if(!s.championship){
  if(crownKey){resetChampionshipView();crownButton.hidden=!session?.host;renderedRound=-1;celebratedRound=null;previewRequested=true;hostGalleryOpen=true;if(session.host)setGame(s.selectedGame||'hunt')}
  return false;
 }
 $('celebration').hidden=true;$('finalCountdown').hidden=true;
 const c=s.championship,key=s.code+':'+c.id;if(crownKey===key)return true;
 clearInterval(crownTick);stopCrownAudio();crownKey=key;crownScreen.replaceChildren();crownScreen.hidden=false;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const stage=el('div','crown-stage'),fx=el('div','crown-fx'),count=el('div','crown-count'),kicker=el('div','crown-kicker','FUNSTA • GRAND FINALE'),title=el('h1','crown-title','TOURNAMENT CHAMPIONS'),trophy=el('div','crown-trophy','🏆'),podium=el('div','crown-podium'),footer=el('div','crown-footer');
 stage.append(kicker,title,trophy,podium,footer);crownScreen.append(fx,stage,count);
 const slots=[];
 for(const i of [1,0,2]){
  const group=c.top[i],col=el('div','crown-col crown-place-'+(i+1));
  if(group){const name=el('div','crown-name',group.names.join(' · ')),score=el('div','crown-score',group.total.toLocaleString()+' points'),step=el('div','crown-step',String(i+1));col.append(el('div','crown-medal',['🥇','🥈','🥉'][i]),name,score,step);slots.push([col,[12,6,3][i]])}
  else col.classList.add('crown-empty');
  podium.append(col)
 }
 if(!c.top.length)podium.replaceChildren(el('p','crown-no-points','No points scored this session. Thanks for playing!'));
 if(c.personal)footer.append(el('p','crown-personal','Your overall place: #'+c.personal.place+'  •  '+c.personal.total.toLocaleString()+' points'));
 else if(!session.host)footer.append(el('p','crown-personal','Thanks for playing!'));
 if(session.host){
  const buttons=el('div','crown-actions'),replay=el('button','secondary','Replay ceremony'),fresh=el('button','primary','New tournament');
  replay.onclick=()=>{crownUnlock();action({action:'replayChampions'})};fresh.onclick=()=>{if(confirm('Start a fresh tournament with the same players? All session scores will reset.'))action({action:'newTournament'})};buttons.append(replay,fresh);footer.append(buttons);
  const details=el('details','crown-rankings'),summary=el('summary','','Full session standings'),list=el('div','crown-rank-list');details.append(summary,list);
  for(const p of c.ranking||[]){const row=el('div','crown-rank-row');row.append(el('span','','#'+p.place+'  '+p.name),el('strong','',p.total.toLocaleString()));list.append(row)}footer.append(details)
 }
 const elapsed=()=>Math.max(0,(Date.now()+offset-c.startsAt)/1000);
 let fired=false;
 function fireworks(){
  if(fired||reduced)return;fired=true;
  const colours=['#ffd55b','#ffffff','#ff75ac','#8be9fd','#b9a1ff','#75f3b4'];
  for(let i=0;i<150;i++){const p=el('i','crown-spark');p.style.setProperty('--x',Math.random()*100+'%');p.style.setProperty('--dx',(Math.random()*280-140)+'px');p.style.setProperty('--spin',(Math.random()*1200-600)+'deg');p.style.setProperty('--delay',Math.random()*1.9+'s');p.style.setProperty('--colour',colours[i%colours.length]);fx.append(p)}
  for(let i=0;i<7;i++){const b=el('div','crown-burst');b.style.left=(10+Math.random()*80)+'%';b.style.top=(6+Math.random()*49)+'%';b.style.setProperty('--delay',i*.24+'s');for(let j=0;j<16;j++){const ray=el('i','');ray.style.setProperty('--angle',j*22.5+'deg');ray.style.setProperty('--colour',colours[(i+j)%colours.length]);b.append(ray)}fx.append(b)}
 }
 function tick(){
  const t=elapsed(),ready=reduced||t>=15;
  count.hidden=reduced||t>=3;count.textContent=String(Math.max(1,3-Math.floor(t)));stage.classList.toggle('crown-started',reduced||t>=3);
  for(const [col,at] of slots)if(reduced||t>=at)col.classList.add('crown-revealed');
  trophy.classList.toggle('crown-trophy-on',reduced||t>=12);
  footer.hidden=!ready;
  if(t>=12&&t<16)fireworks();
  if(ready){clearInterval(crownTick);crownTick=null}
 }
 crownFanfare((Date.now()+offset-c.startsAt)/1000);
 crownTick=setInterval(tick,60);tick();return true;
}
