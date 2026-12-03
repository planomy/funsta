// Wabble: private individual boards; all players share a guaranteed playable puzzle.
import {validWabbleWord} from './game.mjs';
export const SIZE=10,VALUES=Object.freeze(Object.fromEntries(Object.entries({1:'AEIOULNRST',2:'DGM',3:'BCPH',4:'FWYV',5:'K',8:'JZQ'}).flatMap(([v,letters])=>[...letters].map(l=>[l,Number(v)]))));
export const PREMIUM=Object.freeze({0:'TW',9:'TW',90:'TW',99:'TW',22:'DW',27:'DW',72:'DW',77:'DW',13:'TL',18:'TL',81:'TL',86:'TL',24:'DL',35:'DL',53:'DL',64:'DL',75:'DL',46:'DL',56:'STAR',33:'STAR'});
const STARTERS=['TREASURE','GARDENS','PLANETS','HARVEST','JOURNEY','RAINBOW','MONSTER','TEACHER','ANIMALS','PIRATES','LANGUAGE','DISCOVER','CASTLE','FORESTS','FLOWERS','MOUNTAIN'];
const HOOKS='TRAIN TREE TRAP TENT TONE TORN TALL TAME TEAM TIDE TILE TAIL TANK TOWN TRIM TUNE RAIN ROAD ROPE RACE RARE RIDE RICE RING RISE ROLE ROSE RULE RUST RAIL RAMP RANK REAL REEF REED REST RATE RENT ROOT ROOM ROCK ROLL EAST EARN EASE EDGE ECHO EYES EVEN EVE EACH EAT EEL ELBOW ACRE AGED AIDE AIMS AIRS AREA ARMS ARTS ATOM AWAY ALOE AUNT ARCH ARROW SAND SANE SEAT SEAL SEED SIDE SITE SAIL SALE SALT SAME SANE SING SINK SOIL SOUP SOAP SORE SORT STAR STAY STEM STEP STOP STUN SWAN SWIM STONE STORE STORM SUNG SURE SHOE SHED SHIP SHOT SHUT RUSH SOFT GATE GAME GAIN GALE GEAR GOAT GOLD GOLF GOOD GOWN GROW GRIN GRIP GRIT GLOW GLAD GLUE GRAIN GRAPE GRASS GREEN GRADE GRADE PACE PACK PAGE PAIN PAIR PALE PANE PANT PARK PART PAST PATH PEAK PEAR PEAT PEEL PEER PILE PINE PINK PINT PIPE PLAN PLAY PLOT PLOW POEM POLE POND POOL PORE PORT POSE POST POUR PRAY PREY PRIM PROP PULL PUMA PURE PUSH PLANT PLANE PLATE PLAIN HAIL HAIR HALF HALL HALO HAND HANG HARE HARM HARP HART HATE HAVE HAWK HAZE HEAD HEAL HEAP HEAR HEAT HEEL HEIR HELM HELP HERB HERO HIDE HIGH HILL HINT HIRE HIVE HOLE HOME HONE HOOD HOOK HOPE HORN HOSE HOST HOUR HUNT HURL HURT HEART HOUSE HORSE JAR JET JAM JAW JOIN JOKE JOLT JUMP JUNE JURY OAK OAR OAT OATH OATS OBEY OBOE ODES OILS OKAY OMEN OMIT ONCE ONES ONTO OPEN ORAL ORES OVEN OVER OWLS UNDO UNIT UNTO URGE USER USED USES NAIL NAME NAPE NEAR NEAT NECK NEED NEST NEWS NEXT NICE NINE NODE NONE NOON NOSE NOTE NOUN NOVA NUTS NURSE NERVE NIGHT YARD YARN YAWN YEAR YELL YOGA YOLK YORE YULE BAIL BAIT BAKE BALE BALL BALM BAND BANE BANG BANK BARE BARK BARN BASE BASH BASK BASS BATH BEAD BEAK BEAM BEAN BEAR BEAT BELL BELT BEND BENT BEST BETA BIDE BIKE BILE BILL BIND BIRD BITE BLED BLEW BLOB BLOW BLUE BOAR BOAT BODY BOIL BOLD BOLT BOND BONE BOOK BOOM BOON BOOT BORE BORN BOSS BOTH BOWL BRAG BRAT BRED BREW BRIM BRIO BROW BUCK BULB BULK BULL BUMP BUND BUNK BUNT BURN BURR BUSH BUST BUSY BUTT MACE MADE MAIL MAIN MAKE MALE MALL MANE MANY MARE MARK MARS MART MASH MASK MASS MAST MATE MATH MAZE MEAD MEAL MEAN MEAT MEET MELT MEND MENU MERE MESH MILD MILE MILK MILL MIME MIND MINE MINT MIRE MIST MITE MOAN MOAT MODE MOLD MOLE MOLT MOOD MOON MOOR MOPE MORE MORN MOSS MOTH MOVE MUCH MULE MUSE MUST MUTE CAFE CAGE CAKE CALF CALL CALM CAME CAMP CANE CAPE CARD CARE CARP CART CASE CASH CASK CAST CAVE CEDE CELL CENT CHAP CHAT CHEF CHEW CHIN CHIP CHOP CHOW CLAD CLAM CLAN CLAP CLAW CLAY CLEF CLIP CLOD CLOG CLOT CLUB CLUE COAL COAT COAX COBB CODE COIL COIN COKE COLA COLD COLE COLT COMB COME CONE COOK COOL COOP COPE COPY CORD CORE CORK CORN COST COSY COVE CRAB CRAG CRAW CRED CREW CRIB CROP CROW CUBE CUFF CULL CULT CUPS CURB CURD CURE CURL CUTE DARE DARK DARN DART DASH DATA DATE DAWN DAYS DAZE DEAD DEAF DEAL DEAN DEAR DECK DEED DEEM DEEP DEER DELI DEMO DENT DENY DESK DIAL DICE DIET DILL DIME DINE DING DINT DIRE DIRT DISC DIVE DOCK DODO DOER DOLE DOLL DOME DONE DOOM DOOR DOSE DOTE DOVE DOWN DRAB DRAG DRAW DREW DRIP DROP DRUM DUAL DUCK DUEL DUET DUKE DULL DUMB DUMP DUNE DUNG DUNK DUSK DUST DUTY WAGE WAIL WAKE WALK WALL WAND WANE WANG WANT WARD WARE WARM WARN WARP WART WASH WASP WAVE WAYS WEAK WEAN WEAR WEED WEEK WELL WELT WENT WEPT WERE WEST WHAT WHEN WHET WHEY WHIM WHIP WHIR WIDE WIFE WILD WILL WILT WIND WINE WING WINK WIPE WIRE WISE WISH WISP WITH WOLF WOMB WOOD WOOL WORD WORE WORK WORM WORN WOVE WRAP WREN'.split(' ').filter(w=>!/[QX]/.test(w)&&w.length>=4&&w.length<=5);
const POOL='AAAAAAAAAEEEEEEEEEEEEIIIIIIIIIOOOOOOOOUUUURRRRRRNNNNNNTTTTTTSSSSSSLLLLDDDGGGMMCCPPBBHHFFWWVKKYYJZ';
const choose=(xs,r)=>xs[Math.floor(r()*xs.length)];
const shuffle=(xs,r)=>{for(let i=xs.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[xs[i],xs[j]]=[xs[j],xs[i]]}return xs};
const vowel=c=>'AEIOU'.includes(c);
function fairRack(r){return r.length===8&&r.filter(vowel).length>=2&&r.filter(vowel).length<=4&&[...new Set(r)].every(c=>r.filter(x=>x===c).length<=2)}
export function makePuzzle(rand=Math.random){
 for(let attempt=0;attempt<100;attempt++){
  const starter=choose(STARTERS,rand),left=Math.floor((10-starter.length)/2);
  const a=Math.floor(rand()*starter.length),b=Math.floor(rand()*starter.length);
  if(Math.abs(a-b)<2)continue;
  const aw=HOOKS.filter(w=>w[0]===starter[a]),bw=HOOKS.filter(w=>w[0]===starter[b]);
  if(!aw.length||!bw.length)continue;
  const w1=choose(aw,rand),w2=choose(bw,rand);
  const rack=[...w1.slice(1),...w2.slice(1)];
  while(rack.length<8)rack.push(choose(POOL,rand));
  if(!fairRack(rack)||!validWabbleWord(w1)||!validWabbleWord(w2))continue;
  const board=Array(100).fill('');[...starter].forEach((l,i)=>board[40+left+i]=l);
  return {starter,board,rack:shuffle(rack,rand),witness:[{word:w1,col:left+a},{word:w2,col:left+b}]};
 }
 const starter='TREASURE',board=Array(100).fill('');[...starter].forEach((l,i)=>board[41+i]=l);
 return {starter,board,rack:shuffle([...'RAINTONE'],rand),witness:[{word:'TRAIN',col:1},{word:'STONE',col:5}]};
}
export function newWabble(ids,duration,now=Date.now(),rand=Math.random){
 if(!ids.length)throw Error('At least one connected player is needed');
 const puzzle=makePuzzle(rand),seconds=Math.min(600,Math.max(60,Number(duration)||180));
 return {puzzle,deadline:now+seconds*1000,players:new Map(ids.map(id=>[id,{board:[...puzzle.board],used:[],score:0,rev:0,words:[],moves:[]}]))};
}
const inBounds=(x,y)=>x>=0&&x<10&&y>=0&&y<10;
function readLine(board,cell,dx,dy){
 let x=cell%10,y=Math.floor(cell/10);
 while(inBounds(x-dx,y-dy)&&board[(y-dy)*10+x-dx]){x-=dx;y-=dy}
 const cells=[];while(inBounds(x,y)&&board[y*10+x]){cells.push(y*10+x);x+=dx;y+=dy}
 return {cells,word:cells.map(c=>board[c]).join('')};
}
export function scoreMove(puzzle,p,tiles,validate=validWabbleWord){
 if(!Array.isArray(tiles)||tiles.length<1||tiles.length>8)throw Error('Place at least one tile');
 const used=new Set(p.used),fresh=new Set(),board=[...p.board];
 for(const t of tiles){
  if(!t||!Number.isInteger(t.tile)||t.tile<0||t.tile>=8||used.has(t.tile)||!Number.isInteger(t.cell)||t.cell<0||t.cell>=100||board[t.cell])throw Error('Invalid tile placement');
  used.add(t.tile);fresh.add(t.cell);board[t.cell]=puzzle.rack[t.tile];
 }
 const cells=[...fresh],x=cells[0]%10,y=Math.floor(cells[0]/10),sameRow=cells.every(c=>Math.floor(c/10)===y),sameCol=cells.every(c=>c%10===x);
 if(!sameRow&&!sameCol)throw Error('Place tiles in one row or column');
 const main=readLine(board,cells[0],sameRow?1:0,sameRow?0:1);
 if(cells.length>1&&!cells.every(c=>main.cells.includes(c)))throw Error('Fill the gaps in your word');
 if(!cells.some(c=>[[1,0],[-1,0],[0,1],[0,-1]].some(([dx,dy])=>{const xx=c%10+dx,yy=Math.floor(c/10)+dy;return inBounds(xx,yy)&&p.board[yy*10+xx]})))throw Error('Connect to a letter already on the board');
 const words=new Map();
 for(const c of cells)for(const [dx,dy] of [[1,0],[0,1]]){const w=readLine(board,c,dx,dy);if(w.cells.length>=2)words.set(w.cells.join(','),w)}
 if(!words.size)throw Error('Make a word');
 let points=0;const scored=[];
 for(const w of words.values()){
  if(!validate(w.word))throw Error(w.word+' is not in the classroom dictionary');
  let sum=0,mult=1;
  for(const c of w.cells){const bonus=fresh.has(c)?PREMIUM[c]:null;sum+=(VALUES[board[c]]||1)*(bonus==='DL'?2:bonus==='TL'?3:1);if(bonus==='DW')mult*=2;else if(bonus==='TW')mult*=3}
  const value=sum*mult;points+=value;scored.push({word:w.word,points:value})
 }
 points+=cells.filter(c=>PREMIUM[c]==='STAR').length*5;
 const wabble=used.size===8&&p.used.length<8;if(wabble)points+=25;
 return {board,used:[...used],points,words:scored,wabble};
}
export function playWabble(g,id,rev,tiles,now=Date.now()){
 const p=g.players.get(id);
 if(!p||now>=g.deadline)throw Error('This round is closed');
 if(rev!==p.rev)throw Error('Board changed. Try again');
 const result=scoreMove(g.puzzle,p,tiles);
 p.board=result.board;p.used=result.used;p.score+=result.points;p.rev++;p.words.push(...result.words);p.moves.push({words:result.words,points:result.points,wabble:result.wabble});
 return {points:result.points,words:result.words,wabble:result.wabble,rev:p.rev};
}
export function wabbleView(g,id,finished,names){
 if(!g)return null;const p=g.players.get(id),base={starter:g.puzzle.starter,rack:g.puzzle.rack,seed:g.puzzle.board,premiums:PREMIUM,values:VALUES,participant:!!p,board:p?.board||g.puzzle.board,used:p?.used||[],score:p?.score||0,rev:p?.rev||0,words:p?.words||[],last:p?.moves.at(-1)||null};
 if(finished){let previous=null,rank=0;const ranked=[...g.players].filter(([key,v])=>names.has(key)&&v.score>0).sort((a,b)=>b[1].score-a[1].score);
 base.gallery=ranked.slice(0,3).map(([key,v],i)=>{if(previous!==v.score)rank++;previous=v.score;return {id:key,name:names.get(key),rank,score:v.score,board:v.board,words:v.words,used:v.used.length}})}
 return base;
}
