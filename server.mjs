import {newWabble,previewWabble,wabbleView,scoreWabbleBoard,finaliseWabble} from './wabble.mjs';
import {newBarn,inputBarn,tickBarn,viewBarn} from './barn.mjs';
import {libraryAction} from './quiz-library.mjs';
import {validateQuiz,newKaboot,answerKaboot,revealKaboot,advanceKaboot,nextKaboot,removeKaboot,kabootView} from './kaboot.mjs';
import {newPixel,savePixel,castPixelVote,finishPixel,advancePixel,removePixel,pixelView} from './pixel.mjs';
import {newBattle,battleView,fleetStats,advanceBattle,moveFleet,fireShot,removeFleet,stopBattle} from './pickle.mjs';
import http from 'node:http';import fs from 'node:fs';import path from 'node:path';import {randomBytes,randomInt} from 'node:crypto';import {fileURLToPath} from 'node:url';import {hunts,forges,validForgeWord,makeHunt,selectedWord,validPlayerName} from './game.mjs';
const root=path.join(path.dirname(fileURLToPath(import.meta.url)),'public');const rooms=new Map(),attempts=new Map();const palette=['#ffb54a','#7ee3ca','#a7a0ff','#ff94b3','#7dc9ff','#f1df68','#a4e888','#e7a2ff'];const token=()=>randomBytes(24).toString('hex');const publicPlayer=p=>({id:p.id,name:p.name,score:p.score,total:p.total||0,color:p.color,foundCount:p.found.length,barnKind:p.barnKind??null,online:p.connections>0});
const sketchTopics={
  Everyday:['umbrella','bicycle','sandwich','toothbrush','backpack','scissors','clock','glasses','pencil','teapot','ladder','balloon','candle','camera','headphones','key','hammer','suitcase','kite','chair','shoe','cupcake','pizza','pillow','guitar','drum','book','tent','torch','bucket'],
  Animals:['kangaroo','koala','elephant','giraffe','penguin','octopus','dolphin','turtle','butterfly','crocodile','snail','rabbit','frog','shark','owl','zebra','lion','monkey','spider','crab','horse','snake','duck','chicken','whale','camel','flamingo','platypus','wombat','echidna'],
  Adventure:['pirate ship','treasure chest','volcano','castle','waterfall','rocket','submarine','hot air balloon','lighthouse','island','bridge','robot','astronaut','dragon','snowman','windmill','rainbow','mountain','telescope','compass','cave','parachute','train','helicopter','sailboat','dinosaur','igloo','campfire','surfboard','skateboard']
};
Object.assign(sketchTopics,{
 School:'whiteboard;school bus;school bell;paintbrush;globe;calculator;microscope;ruler;rubber;crayon;library;desk;chalk;classroom;bookcase;notebook;football;water bottle;school bag;compass;scissors;paper plane;glue stick;map;backpack;pen;pencil case;computer;clock;basketball'.split(';'),
 Food:'banana;apple;ice cream;spaghetti;hamburger;hot dog;watermelon;carrot;pineapple;birthday cake;popcorn;cheese;broccoli;fried egg;toast;cupcake;orange;pear;grapes;cherries;strawberry;potato;corn;avocado;lemon;cookie;doughnut;pancakes;sushi;taco'.split(';'),
 Transport:'fire engine;ambulance;bus;train;tram;motorbike;scooter;skateboard;canoe;kayak;submarine;tractor;truck;taxi;helicopter;rocket;airplane;hot air balloon;ferry;wheelbarrow;caravan;bulldozer;excavator;sailboat;cruise ship;rowing boat;glider;unicycle;van;race car'.split(';'),
 Fantasy:'unicorn;wizard;dragon;castle;knight;fairy;mermaid;giant;magic wand;treasure map;crown;shield;sword;magic potion;witch hat;flying carpet;genie;ghost;monster;phoenix;griffin;elf;troll;goblin;enchanted forest;crystal ball;secret door;magic lamp;gold coin;pegasus'.split(';'),
 Nature:'sunflower;rainbow;waterfall;volcano;mountain;river;island;tree;cactus;rose;mushroom;cloud;snowflake;lightning;moon;star;wave;beach;forest;leaf;acorn;pine cone;rock;seashell;coral;nest;spider web;sunset;pond;glacier'.split(';')
});
const gameTopics={hunt:Object.keys(hunts),forge:Object.keys(forges),sketch:Object.keys(sketchTopics),pickle:['Last Pickle Standing'],pixel:['Custom challenge'],kaboot:['Imported quiz'],barn:['Barnyard Bandits'],wabble:['Word board']};
function award(p,points){p.score+=points;p.total=(p.total||0)+points}
function creditKaboot(r){const g=r.kaboot;if(!g||g.phase!=='reveal'||g.credited)return;g.credited=true;for(const p of r.players.values()){const result=g.results.get(p.id);if(result)award(p,result.points)}}
function awardPixel(r){if(r.pixel?.phase!=='finished'||r.pixel.awarded)return;r.pixel.awarded=true;for(const w of r.pixel.winners){const p=[...r.players.values()].find(p=>p.id===w.id);if(p)award(p,[30,20,10][w.rank-1]||0)}}
const inkColors=['#182234','#e54b4b','#f2a900','#2b9e61','#2782d6','#854ed1','#ffffff'];
function sketchView(r,a){const d=r.sketch;if(r.game!=='sketch'||!d)return null;return {drawerId:d.drawerId,drawerName:d.drawerName,ink:d.ink,rev:d.rev,answer:r.phase==='finished'||a.player?.id===d.drawerId?d.answer:undefined,winner:d.winner||null,quick:!!d.quick,guesserId:d.guesserId||null,cancelled:!!d.cancelled,cycle:d.cycle,served:d.served.filter(id=>[...r.players.values()].some(p=>p.id===id)),letters:d.answer.split(' ').map(w=>w.length)}}
function broadcastInk(r,delta){const data='event: ink\ndata: '+JSON.stringify({round:r.round,rev:r.sketch.rev,...delta})+'\n\n';for(const c of r.clients){if(!c.res.destroyed){if(c.res.writableLength>256000)c.res.destroy();else c.res.write(data)}}}
function sketchMove(a,b){const r=a.r,d=r.sketch,p=a.player,drawer=p?.id===d.drawerId;
 if(b.action==='ink'||b.action==='clearInk'||b.action==='undoInk'){
  if(!drawer&&!(a.host&&b.action==='clearInk'))throw Error('Only the artist can draw');
  if(b.action==='clearInk'){d.ink=[];d.strokeIds=[];d.rev++;broadcastInk(r,{clear:true});return{ok:true}}
  if(b.action==='undoInk'){if(!d.ink.length)return{ok:true};const last=d.strokeIds.at(-1);while(d.strokeIds.length&&d.strokeIds.at(-1)===last){d.strokeIds.pop();d.ink.pop()}d.rev++;broadcastInk(r,{replace:d.ink});return{ok:true}}
  const t=Date.now();if(t-d.lastInk<45)throw Error('Drawing too quickly');d.lastInk=t;
  const segments=b.segments;if(!Array.isArray(segments)||!segments.length||segments.length>60||d.ink.length+segments.length>5000)throw Error('Drawing limit reached. Clear the board.');
  if(!segments.every(s=>Array.isArray(s)&&s.length===6&&s.slice(0,4).every(v=>Number.isInteger(v)&&v>=0&&v<=1000)&&inkColors.includes(s[4])&&[3,7,14,28].includes(s[5])))throw Error('Invalid drawing');
  const ids=b.strokeIds;if(ids!==undefined&&(!Array.isArray(ids)||ids.length!==segments.length||!ids.every(id=>typeof id==='string'&&/^[a-zA-Z0-9_-]{1,40}$/.test(id))))throw Error('Invalid stroke');
  d.ink.push(...segments);d.strokeIds.push(...(ids||segments.map(()=>String(d.rev))));d.rev++;broadcastInk(r,{segments});return{ok:true}
 }
 if(b.action!=='guess'||!p||drawer)throw Error('Only guessers can submit answers');
 if(Date.now()-p.lastMove<350)throw Error('One guess at a time');p.lastMove=Date.now();
 const normal=s=>String(s||'').trim().toLowerCase().replace(/[^a-z]/g,'');
 if(typeof b.word!=='string'||b.word.length>64||!normal(b.word))throw Error('Enter a guess');
 if(normal(b.word)!==normal(d.answer))return{ok:true,correct:false};
 const quick=Date.now()-d.started<=Math.min(20000,d.duration/3);d.quick=quick;d.guesserId=p.id;
 const guessPoints=quick?15:10,artistPoints=quick?8:5;
 award(p,guessPoints);p.found.push(d.answer);const artist=[...r.players.values()].find(x=>x.id===d.drawerId);if(artist)award(artist,artistPoints);
 d.winner=p.name;r.events.unshift({id:token(),name:p.name,word:quick?d.answer+' · QUICK GUESS':d.answer,points:guessPoints,color:p.color});
 if(artist)r.events.unshift({id:token(),name:artist.name,word:quick?'CLEAR COMMUNICATOR':'artist bonus',points:artistPoints,color:artist.color});
 r.phase='finished';send(r);return{ok:true,correct:true,points:guessPoints}
}
function snapshot(r,auth){return{championship:r.championship?{id:r.championship.id,startsAt:r.championship.startsAt,top:r.championship.top,ranking:auth.host?r.championship.ranking:undefined,personal:auth.host?null:r.championship.ranking.find(p=>p.id===auth.player.id)||null}:null,wabble:r.game==='wabble'?wabbleView(r.wabble,auth.player?.id,r.phase==='finished',new Map([...r.players.values()].map(p=>[p.id,p.name])),auth.host):null,selectedGame:r.selectedGame||r.game,selecting:r.phase==='lobby'||!!r.selecting,barnSetup:!!r.barnSetup,barn:r.game==='barn'&&r.barn?viewBarn(r.barn):null,kaboot:r.game==='kaboot'?kabootView(r.kaboot,auth.player?.id,auth.host):null,pixel:r.game==='pixel'?pixelView(r.pixel,auth.player?.id,new Map([...r.players.values()].map(p=>[p.id,p.name]))):null,pickle:r.game==='pickle'?battleView(r.pickle,auth.player?.id):null,topics:gameTopics,sketchComplete:!!r.sketchComplete,sketch:sketchView(r,auth),code:r.code,phase:r.phase,game:r.game,theme:r.theme,mode:r.mode,endsAt:r.endsAt,round:r.round,grid:r.puzzle?.grid,words:r.puzzle?.words,letters:r.game==='forge'?r.theme:null,claims:r.claims,players:[...r.players.values()].map(p=>({...publicPlayer(p),...(r.game==='pickle'?fleetStats(r.pickle,p.id):{}),...(auth.player?.id===p.id?{found:p.found}:{})})),events:r.events.slice(0,6),me:auth.host?null:auth.player.id,host:auth.host,serverNow:Date.now()};}
function send(r){if(r.phase==='playing'){r.selectedGame=r.game;r.selecting=false}if(r.game==='kaboot')creditKaboot(r);if(r.game==='pixel')awardPixel(r);r.last=Date.now();for(const c of r.clients){if(!c.res.destroyed){if(c.res.writableLength>256000){c.res.destroy();continue}c.res.write('data: '+JSON.stringify(snapshot(r,c.auth))+'\n\n')}}}
function finishWabble(r){for(const result of finaliseWabble(r.wabble)){const p=[...r.players.values()].find(p=>p.id===result.id);if(p){award(p,result.points);p.found=result.words.map(w=>w.word)}}}
function finish(r){if(r.game==='wabble'&&r.phase==='playing'&&Date.now()>=r.endsAt){finishWabble(r);r.phase='finished';return true}if(r.game==='barn'&&r.phase==='playing')return false;if(r.game==='kaboot'&&r.phase==='playing'){if(!advanceKaboot(r.kaboot))return false;r.endsAt=r.kaboot.deadline;return true}if(r.game==='pixel'&&r.phase==='playing'){if(!advancePixel(r.pixel))return false;r.endsAt=r.pixel.deadline;if(r.pixel.phase==='finished')r.phase='finished';return true}if(r.game==='pickle'&&r.phase==='playing'){if(!advanceBattle(r.pickle,Date.now()))return false;r.endsAt=r.pickle.deadline;if(r.pickle.phase==='finished')r.phase='finished';return true}if(r.phase==='playing'&&Date.now()>=r.endsAt){r.phase='finished';return true}return false;}
function authRoom(body){const r=rooms.get(String(body.code));if(!r)throw Error('Room not found. Ask your teacher for the code.');if(body.token===r.host)return{r,host:true};const player=r.players.get(body.token);if(!player)throw Error('Join the room again.');return{r,host:false,player};}
function reply(res,status,data){res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(data));}
async function body(req){let s='';for await(const c of req){s+=c;if(s.length>100000)throw Error('Request too large')}return JSON.parse(s||'{}')}
function handleAction(b){const a=authRoom(b),r=a.r;if(finish(r))send(r);
if(b.action==='crownChampions'){
 if(!a.host)throw Error('Teacher only');
 if(r.championship)return {ok:true};
 if(!r.players.size)throw Error('No players to crown yet');
 if(r.game==='kaboot')creditKaboot(r);
 if(r.game==='pixel')awardPixel(r);
 if(r.game==='wabble'&&r.phase==='playing')finishWabble(r);
 const ranking=[...r.players.values()].map(p=>({id:p.id,name:p.name,total:p.total||0})).sort((a,b)=>b.total-a.total||a.name.localeCompare(b.name));
 const top=[];let place=0,previous=null;
 for(const p of ranking){if(p.total!==previous){place++;previous=p.total}p.place=place;if(p.total>0&&place<=3){if(!top[place-1])top[place-1]={place,total:p.total,names:[]};top[place-1].names.push(p.name)}}
 r.championship={id:token(),startsAt:Date.now()+700,top,ranking};
 r.phase='championship';r.endsAt=null;send(r);return{ok:true};
}
if(b.action==='replayChampions'){
 if(!a.host||!r.championship)throw Error('Teacher only');
 r.championship.id=token();r.championship.startsAt=Date.now()+700;send(r);return{ok:true};
}
if(b.action==='newTournament'){
 if(!a.host||!r.championship)throw Error('Teacher only');
 r.championship=null;r.phase='lobby';r.game=r.selectedGame='hunt';r.theme='Wildlife';r.mode='race';r.selecting=true;r.barnSetup=false;r.sketchComplete=false;r.barn=r.wabble=r.sketch=r.pickle=r.pixel=r.kaboot=r.puzzle=null;r.claims={};r.events=[];r.round++;r.endsAt=null;
 for(const p of r.players.values()){p.score=0;p.total=0;p.found=[];p.lastMove=0;p.barnBase=0}
 send(r);return{ok:true};
}
if(r.championship)throw Error('The tournament has ended');
if(b.action==='removePlayer'){
 if(!a.host)throw Error('Teacher only');
 const entry=[...r.players.entries()].find(([,p])=>p.id===b.playerId);
 if(!entry)throw Error('Player already removed');
 const [key,p]=entry;r.players.delete(key);if(r.game==='wabble')r.wabble?.players.delete(p.id);if(r.game==='barn'&&r.barn)r.barn.players.delete(p.id);if(r.game==='kaboot'&&r.phase==='playing'){removeKaboot(r.kaboot,p.id);r.endsAt=r.kaboot.deadline}if(r.game==='pixel'&&r.pixel&&r.phase==='playing'){removePixel(r.pixel,p.id);if(r.pixel.phase==='finished')r.phase='finished'}if(r.game==='pickle'&&r.pickle){removeFleet(r.pickle,p.id);if(r.pickle.phase==='finished')r.phase='finished';}
 if(r.game==='sketch'&&r.phase==='playing'&&r.sketch.drawerId===p.id){r.sketch.cancelled=true;r.sketch.ink=[];r.sketch.rev++;r.phase='finished';}
 for(const c of [...r.clients])if(c.auth.player?.id===p.id){r.clients.delete(c);if(!c.res.destroyed)c.res.end('event: removed\ndata: {}\n\n')}
 send(r);return{ok:true};
}
if(['kabootLibraryList','kabootLibraryOpen'].includes(b.action)){if(!a.host)throw Error('Host only');return libraryAction(b)}
if(b.action==='kabootValidate'){if(!a.host)throw Error('Teacher only');return {ok:true,quiz:validateQuiz(b.quiz)}}
if(b.action==='selectGame'){
 if(!a.host||r.phase==='playing')throw Error('Host only');
 if(!Object.hasOwn(gameTopics,b.game)||!Number.isSafeInteger(b.seq))throw Error('Choose a game');
 if(b.seq<=(r.selectionSeq||0))return {ok:true};
 r.selectionSeq=b.seq;r.selectedGame=b.game;r.selecting=true;r.barnSetup=b.game==='barn';send(r);return {ok:true};
}
if(b.action==='barnSetup'){if(!a.host||r.phase==='playing')throw Error('Host only');r.barnSetup=!!b.open;send(r);return{ok:true}}
if(b.action==='barnChoose'){if(a.host||r.phase==='playing'||!r.barnSetup||!Number.isInteger(b.kind)||b.kind<0||b.kind>11)throw Error('Choose before the round starts');a.player.barnKind=b.kind;send(r);return{ok:true}}
if(b.action==='start'){if(!a.host)throw Error('Teacher only');if(r.phase==='playing')throw Error('Finish this round first');if(!['hunt','forge','sketch','pickle','pixel','kaboot','barn','wabble'].includes(b.game))throw Error('Choose a game');if(b.game==='hunt'&&!Object.hasOwn(hunts,b.theme)||b.game==='forge'&&!Object.hasOwn(forges,b.theme)||b.game==='sketch'&&!Object.hasOwn(sketchTopics,b.theme))throw Error('Choose a topic');
if(b.game==='wabble'){
 const ids=[...r.players.values()].filter(p=>p.connections>0).map(p=>p.id);
 const g=newWabble(ids,b.duration);r.wabble=g;r.game='wabble';r.theme=g.puzzle.starter;r.mode='individual';r.barnSetup=false;r.barn=r.sketch=r.pickle=r.pixel=r.kaboot=r.puzzle=null;r.sketchComplete=false;r.claims={};r.events=[];r.round++;r.phase='playing';r.endsAt=g.deadline;
 for(const p of r.players.values()){p.score=0;p.found=[];p.lastMove=0}
 send(r);return{ok:true}
}
r.wabble=null;
if(b.game==='barn'){const roster=[...r.players.values()];if(roster.length<2)throw Error('Barnyard needs at least 2 joined players (host is spectator). Currently '+roster.length+' joined, '+roster.filter(p=>p.connections>0).length+' connected.');r.barn=newBarn(roster.map(p=>p.id),Date.now(),Math.random,b.arena,Object.fromEntries(roster.map(p=>[p.id,p.barnKind])));r.barnSetup=true;for(const p of roster)r.barn.players.get(p.id).online=p.connections>0;r.game='barn';r.theme=({farm:'Farmyard',orchard:'Apple Orchard',harvest:'Harvest Field'})[r.barn.arena];r.mode='race';r.sketch=r.pickle=r.pixel=r.kaboot=r.puzzle=null;r.sketchComplete=false;r.claims={};r.events=[];r.round++;r.phase='playing';r.endsAt=r.barn.deadline;for(const p of r.players.values()){p.score=0;p.found=[];p.lastMove=0;p.barnBase=p.total||0}send(r);return{ok:true}}
r.barn=null;r.barnSetup=false;
if(b.game==='kaboot'){
 const ids=[...r.players.values()].filter(p=>p.connections>0).map(p=>p.id);
 const g=newKaboot(b.quiz,ids);r.kaboot=g;r.game='kaboot';r.theme=g.quiz.title;r.mode='individual';r.sketch=null;r.pickle=null;r.pixel=null;r.sketchComplete=false;r.puzzle=null;r.claims={};r.events=[];r.round++;r.phase='playing';r.endsAt=g.deadline;for(const p of r.players.values()){p.score=0;p.found=[];p.lastMove=0}send(r);return{ok:true}
}
r.kaboot=null;
if(b.game==='pixel'){
 const ids=[...r.players.values()].filter(p=>p.connections>0).map(p=>p.id);
 r.pixel=newPixel(ids,b.prompt,b.duration);r.game='pixel';r.theme=r.pixel.prompt;r.mode='individual';r.sketch=null;r.pickle=null;r.sketchComplete=false;r.puzzle=null;r.claims={};r.events=[];r.round++;r.phase='playing';r.endsAt=r.pixel.deadline;for(const p of r.players.values()){p.score=0;p.found=[];p.lastMove=0}send(r);return{ok:true}
}
r.pixel=null;
if(b.game==='pickle'){
 const ids=[...r.players.values()].filter(p=>p.connections>0).map(p=>p.id);
 r.pickle=newBattle(ids);r.game='pickle';r.theme='Last Pickle Standing';r.mode='race';r.sketch=null;r.sketchComplete=false;r.puzzle=null;r.claims={};r.events=[];r.round++;r.phase='playing';r.endsAt=r.pickle.deadline;for(const p of r.players.values()){p.score=0;p.found=[];p.lastMove=0}send(r);return{ok:true}
}
r.pickle=null;
const continuing=b.game==='sketch'&&r.game==='sketch'&&r.phase==='finished'&&!r.sketchComplete;
if(b.game==='sketch'){
 const players=[...r.players.values()],online=players.filter(p=>p.connections>0);
 if(online.length<2)throw Error('At least two connected students are needed');
 let served=new Set(continuing?r.sketch.served:[]),cycle=continuing?r.sketch.cycle:1;
 // Only recycle once every remaining roster member has been offered a turn.
 if(players.every(p=>served.has(p.id))){served.clear();cycle++}
 const pending=players.filter(p=>!served.has(p.id));
 const artist=pending.find(p=>p.connections>0);
 if(!artist)throw Error('Waiting for '+pending.map(p=>p.name).join(', ')+'. Reconnect or remove offline players before the next cycle.');
 served.add(artist.id);
 const used=continuing&&r.theme===b.theme?new Set(r.sketch.used):new Set();
 let pool=sketchTopics[b.theme].filter(w=>!used.has(w));if(!pool.length){used.clear();pool=sketchTopics[b.theme]}
 const answer=pool[randomInt(pool.length)];used.add(answer);
 r.sketch={drawerId:artist.id,drawerName:artist.name,answer,used:[...used],served:[...served],cycle,ink:[],strokeIds:[],rev:0,lastInk:0,winner:null,started:Date.now(),duration:Math.min(600,Math.max(30,Number(b.duration)||180))*1000};
}else r.sketch=null;
r.sketchComplete=false;r.game=b.game;r.theme=b.theme;r.mode=b.game==='hunt'?'race':b.mode==='race'?'race':'individual';r.puzzle=b.game==='hunt'?makeHunt(b.theme):null;r.claims={};r.events=[];r.round++;r.phase='playing';r.endsAt=Date.now()+Math.min(600,Math.max(30,Number(b.duration)||180))*1000;for(const p of r.players.values()){if(!continuing){p.score=0;p.found=[];}p.lastMove=0;}send(r);return{ok:true}}
if(b.action==='finishSketch'){if(!a.host||r.game!=='sketch'||r.phase==='lobby')throw Error('Teacher only');r.phase='finished';r.sketchComplete=true;send(r);return{ok:true}}
if(r.game==='kaboot'&&r.phase==='playing'&&['kabootNext','end','kabootAnswer','kabootReveal'].includes(b.action)){
 const g=r.kaboot;if(b.round!==r.round&&b.action!=='end')throw Error('This quiz is not active');
 if(b.action==='kabootAnswer'){if(a.host||!a.player.connections)throw Error('Players only');answerKaboot(g,a.player.id,b.index,b.choice)}
 else{if(!a.host)throw Error('Teacher only');if(b.action==='kabootReveal')revealKaboot(g);else if(b.action==='kabootNext'){if(g.phase!=='reveal'||b.index!==g.index)throw Error('Question changed');creditKaboot(r);nextKaboot(g)}else{revealKaboot(g);creditKaboot(r);g.phase='finished'}}
 r.endsAt=g.deadline;if(g.phase==='finished')r.phase='finished';send(r);return{ok:true}
}
if(b.action==='end'&&r.game==='pixel'&&r.phase==='playing'){if(!a.host)throw Error('Teacher only');if(r.pixel.phase==='vote'&&!r.pixel.votes.size&&r.pixel.gallery.length>1&&Date.now()<r.pixel.deadline)throw Error('Let students vote before finishing.');finishPixel(r.pixel);r.endsAt=r.pixel.deadline;if(r.pixel.phase==='finished')r.phase='finished';send(r);return{ok:true}}
if(b.action==='end'||b.action==='lobby'){if(!a.host)throw Error('Teacher only');if(r.game==='wabble'&&r.phase==='playing')finishWabble(r);if(r.game==='pickle'&&r.pickle&&b.action==='end')stopBattle(r.pickle);r.phase=b.action==='end'?'finished':'lobby';send(r);return{ok:true}}
if(r.game==='barn'){if(a.host||r.phase!=='playing'||b.round!==r.round||!a.player.connections)throw Error('Round not active');if(b.action==='barnMove'){const animal=r.barn.players.get(a.player.id);const changed=animal&&(Math.sign(b.x)!==animal.dx||Math.sign(b.y)!==animal.dy);if(!changed&&Date.now()-a.player.lastMove<25)return{ok:true};a.player.lastMove=Date.now();inputBarn(r.barn,a.player.id,b.x,b.y,b.seq);return{ok:true}}throw Error('Invalid farm action')}
if(r.game==='wabble'){
 if(a.host||r.phase!=='playing'||b.round!==r.round||!a.player?.connections||!['wabblePlay','wabbleDraft'].includes(b.action))throw Error('This Wabble round is not active');
 const g=r.wabble,p=g.players.get(a.player.id),seq=b.action==='wabblePlay'?Math.max(Date.now()*1000,(p?.draftSeq||0)+1):b.seq;
 if(previewWabble(g,a.player.id,b.rev,seq,b.tiles)){r.wabbleDraftDirty=true;const result=scoreWabbleBoard(g.puzzle,p.draft);return {ok:true,seq,points:result.points,words:result.words,wabble:result.wabble}}
 return {ok:false,seq:p?.draftSeq};
}
if(r.game==='kaboot')throw Error('This quiz action is not available');
if(r.game==='pixel'){
 if(a.host||r.phase!=='playing'||b.round!==r.round)throw Error('This round is not active');
 if(b.action==='pixelSave'){savePixel(r.pixel,a.player.id,b.art,b.rev,!!b.submit);if(b.submit)send(r);return{ok:true}}
 if(b.action==='pixelVote'){castPixelVote(r.pixel,a.player.id,b.keys);r.endsAt=r.pixel.deadline;if(r.pixel.phase==='finished')r.phase='finished';send(r);return{ok:true}}
 throw Error('Invalid Pixel Party action')
}
if(r.game==='pickle'){if(a.host||r.phase!=='playing'||b.round!==r.round)throw Error('This battle is not active');if(b.action==='pickleMove')moveFleet(r.pickle,a.player.id,b.fleet);else if(b.action==='pickleShot'){if(a.player.connections<=0)throw Error('Reconnect before firing');const result=fireShot(r.pickle,a.player.id,b.cell);award(a.player,result.hits*10+result.sunk*15);a.player.total=(a.player.total||0)+(result.bonusPoints||0);if(r.pickle.phase==='finished')r.phase='finished';send(r);return{ok:true,...result};}else throw Error('Invalid battle action');return {ok:true}}
if(r.game==='sketch'){if(r.phase!=='playing'||b.round!==r.round)throw Error('This round is not active');return sketchMove(a,b)}
if(b.action!=='claim'||a.host)throw Error('Invalid move');if(r.phase!=='playing'||b.round!==r.round)throw Error('This round is not active');const p=a.player;if(Date.now()-p.lastMove<120)throw Error('One move at a time');p.lastMove=Date.now();let word,cells,points;if(r.game==='hunt'){const selection=selectedWord(r.puzzle.grid,b.start,b.end);if(!selection)throw Error('Choose a straight line');word=selection.word;if(!r.puzzle.words.includes(word))word=[...word].reverse().join('');if(!r.puzzle.words.includes(word))throw Error('Not a target word');cells=selection.cells;points=10;}else{word=String(b.word||'').trim().toUpperCase();if(word===r.theme)throw Error('Make a new word from the letters');if(!validForgeWord(word,r.theme))throw Error('Not a valid word for these letters');points=word.length;}
if(p.found.includes(word))throw Error('You already found that word');if(r.mode==='race'&&r.claims[word])throw Error(r.claims[word].name+' got there first!');p.found.push(word);award(p,points);if(r.mode==='race')r.claims[word]={word,cells,playerId:p.id,name:p.name,color:p.color};r.events.unshift({id:token(),name:p.name,word:r.mode==='individual'?null:word,points,color:p.color});if(r.game==='hunt'&&Object.keys(r.claims).length===r.puzzle.words.length)r.phase='finished';send(r);return{ok:true,word,points};}
const server=http.createServer(async(req,res)=>{try{const u=new URL(req.url,'http://local');
// GitHub Pages serves the static client; keep the existing same-origin Railway client working.
const crossOriginRoute=u.pathname.startsWith('/api/')||u.pathname==='/events'||u.pathname==='/health';
if(crossOriginRoute){
  res.setHeader('Vary','Origin');
  if(req.headers.origin==='https://planomy.github.io'){
    res.setHeader('Access-Control-Allow-Origin','https://planomy.github.io');
    if(req.method==='OPTIONS'){
      res.setHeader('Access-Control-Allow-Methods','GET, POST, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers','Content-Type');
      res.setHeader('Access-Control-Max-Age','600');
      res.writeHead(204);return res.end();
    }
  }else if(req.method==='OPTIONS'){return reply(res,403,{error:'Origin not allowed'});}
}
if(u.pathname==='/health'){return reply(res,200,{ok:true})}if(u.pathname==='/events'&&req.method==='GET'){const a=authRoom(Object.fromEntries(u.searchParams));const {r}=a;if(r.clients.size>=100)return reply(res,429,{error:'Room connection limit'});res.writeHead(200,{'Content-Type':'text/event-stream','Cache-Control':'no-cache, no-transform','Connection':'keep-alive','X-Accel-Buffering':'no','Referrer-Policy':'no-referrer'});res.flushHeaders();const c={res,auth:a};r.clients.add(c);if(a.player){a.player.connections++;a.player.joinReservedUntil=0;if(r.game==='barn'&&r.barn?.players.has(a.player.id)){const p=r.barn.players.get(a.player.id);if(!p.online){p.online=true;p.seq=-1;p.dx=p.dy=p.vx=p.vy=0;p.shield=Date.now()+2000}}}send(r);res.on('close',()=>{r.clients.delete(c);if(a.player){a.player.connections=Math.max(0,a.player.connections-1);if(!a.player.connections&&r.game==='barn'&&r.barn?.players.has(a.player.id)){const p=r.barn.players.get(a.player.id);p.online=false;p.dx=p.dy=p.vx=p.vy=0}if(!a.player.connections&&r.game==='pickle'&&r.pickle)r.pickle.shots.delete(a.player.id)}send(r)});return;}
if(u.pathname.startsWith('/api/')&&req.method==='POST'){const b=await body(req);if(u.pathname==='/api/create'||u.pathname==='/api/join'){const ip=req.socket.remoteAddress;const key=ip+u.pathname;const now=Date.now();const a=attempts.get(key)||{at:now,n:0};if(now-a.at>60000){a.at=now;a.n=0}if(++a.n>(u.pathname.endsWith('create')?12:300))return reply(res,429,{error:'Too many attempts. Try again shortly.'});attempts.set(key,a)}
if(u.pathname==='/api/create'){if(rooms.size>=150)throw Error('Server room limit reached');let code;do{code=String(randomInt(100000,1000000))}while(rooms.has(code));const host=token();rooms.set(code,{code,host,players:new Map(),clients:new Set(),phase:'lobby',game:'hunt',selectedGame:'hunt',selecting:true,theme:'Wildlife',mode:'race',round:0,claims:{},events:[],last:Date.now()});return reply(res,200,{code,token:host,host:true});}
if(u.pathname==='/api/join'){
 const r=rooms.get(String(b.code));if(!r)throw Error('Room not found');
 const name=typeof b.name==='string'?b.name.trim():'';if(!name)throw Error('Enter your name');if(!validPlayerName(name))throw Error('Please choose a friendly name (up to 24 characters).');
 const existing=[...r.players.entries()].find(([,p])=>p.name.toLowerCase()===name.toLowerCase());
 if(existing){
  const [old,p]=existing;
  if(b.resumeToken===old)return reply(res,200,{code:r.code,token:old,host:false,name:p.name,rejoined:true});
  if(p.connections>0||Date.now()<(p.joinReservedUntil||0))throw Error('That player is still connected. Use your original device or ask the host to check.');
  const t=token();r.players.delete(old);r.players.set(t,p);p.joinReservedUntil=Date.now()+10000;
  send(r);return reply(res,200,{code:r.code,token:t,host:false,name:p.name,rejoined:true});
 }
 if(r.players.size>=40)throw Error('Room is full');
 const t=token();r.players.set(t,{id:token().slice(0,12),name,score:0,total:0,found:[],color:palette[r.players.size%palette.length],connections:0,lastMove:0,joinReservedUntil:Date.now()+10000});send(r);return reply(res,200,{code:r.code,token:t,host:false,name});
}
if(u.pathname==='/api/action')return reply(res,200,handleAction(b));return reply(res,404,{error:'Not found'});}
const files={'/':'index.html','/app.js':'app.js','/barn-motion.mjs':'barn-motion.mjs','/style.css':'style.css','/funsta-logo.webp':'funsta-logo.webp','/pickle.webp':'pickle.webp','/barn-lawn.jpg':'barn-lawn.jpg','/barn-collectibles.svg':'barn-collectibles.svg','/pickle-rewards.png':'pickle-rewards.png'};const file=files[u.pathname];if(req.method==='GET'&&file){res.writeHead(200,{'Content-Type':file.endsWith('.png')?'image/png':file.endsWith('.svg')?'image/svg+xml':file.endsWith('.jpg')?'image/jpeg':file.endsWith('.webp')?'image/webp':(file.endsWith('.js')||file.endsWith('.mjs'))?'text/javascript; charset=utf-8':file.endsWith('.css')?'text/css; charset=utf-8':'text/html; charset=utf-8','Cache-Control':'no-cache','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Content-Security-Policy':"default-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'self'; connect-src 'self'; frame-ancestors 'none'"});return res.end(fs.readFileSync(path.join(root,file)))}reply(res,404,{error:'Not found'});}catch(e){if(!res.headersSent)reply(res,400,{error:e.message||'Request failed'});else res.end()}});
setInterval(()=>{for(const r of rooms.values()){if(r.game!=='wabble'||r.phase!=='playing'||!r.wabbleDraftDirty)continue;r.wabbleDraftDirty=false;for(const c of r.clients)if(c.auth.host&&!c.res.destroyed){if(c.res.writableLength>256000)c.res.destroy();else c.res.write('event: wabbleLive\ndata: '+JSON.stringify({round:r.round,liveBoards:wabbleView(r.wabble,null,false,new Map([...r.players.values()].map(p=>[p.id,p.name])),true).liveBoards})+'\n\n')}}},250).unref();
setInterval(()=>{const now=Date.now();for(const [code,r] of rooms){if(finish(r))send(r);for(const c of r.clients)c.res.write(': keepalive\n\n');if(!r.clients.size&&now-r.last>6*3600000)rooms.delete(code)}for(const [key,a] of attempts)if(now-a.at>60000)attempts.delete(key)},1000).unref();
setInterval(()=>{for(const r of rooms.values())if(r.game==='pickle'&&finish(r))send(r)},100).unref();setInterval(()=>{for(const r of rooms.values()){if(r.game!=='barn'||r.phase!=='playing')continue;const done=tickBarn(r.barn);for(const p of r.players.values()){const animal=r.barn.players.get(p.id);if(animal){p.score=animal.score;p.total=(p.barnBase||0)+p.score}}if(done){r.phase='finished';send(r);continue}const data='event: barn\ndata: '+JSON.stringify({round:r.round,now:Date.now(),...viewBarn(r.barn)})+'\n\n';for(const c of r.clients){if(c.res.destroyed)continue;if(c.res.writableLength>256000)c.res.destroy();else c.res.write(data)}if(Date.now()-(r.barnRosterAt||0)>700){r.barnRosterAt=Date.now();send(r)}}},50).unref();
server.listen(Number(process.env.PORT)||8080,'0.0.0.0',()=>console.log('Class Arena listening on '+server.address().port));
