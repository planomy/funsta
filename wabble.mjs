// Wabble: private individual boards; all players share a guaranteed playable puzzle.
import {validWabbleWord} from './game.mjs';
export const SIZE=10,VALUES=Object.freeze(Object.fromEntries(Object.entries({1:'AEIOULNRST',2:'DGM',3:'BCPH',4:'FWYV',5:'K',8:'JZQ'}).flatMap(([v,letters])=>[...letters].map(l=>[l,Number(v)]))));
export const PREMIUM=Object.freeze({0:'TW',9:'TW',90:'TW',99:'TW',22:'DW',27:'DW',72:'DW',77:'DW',13:'TL',18:'TL',81:'TL',86:'TL',24:'DL',35:'DL',53:'DL',64:'DL',75:'DL',46:'DL',56:'STAR',33:'STAR'});
const STARTERS=['TREASURE','GARDENS','PLANETS','HARVEST','JOURNEY','RAINBOW','MONSTER','TEACHER','ANIMALS','PIRATES','LANGUAGE','DISCOVER','CASTLE','FORESTS','FLOWERS','MOUNTAIN'];
const HOOKS='TRAIN TREE TRAP TENT TONE TORN TALL TAME TEAM TIDE TILE TAIL TANK TOWN TRIM TUNE RAIN ROAD ROPE RACE RARE RIDE RICE RING RISE ROLE ROSE RULE RUST RAIL RAMP RANK REAL REEF REED REST RATE RENT ROOT ROOM ROCK ROLL EAST EARN EASE EDGE ECHO EYES EVEN EVE EACH EAT EEL ELBOW ACRE AGED AIDE AIMS AIRS AREA ARMS ARTS ATOM AWAY ALOE AUNT ARCH ARROW SAND SANE SEAT SEAL SEED SIDE SITE SAIL SALE SALT SAME SANE SING SINK SOIL SOUP SOAP SORE SORT STAR STAY STEM STEP STOP STUN SWAN SWIM STONE STORE STORM SUNG SURE SHOE SHED SHIP SHOT SHUT RUSH SOFT GATE GAME GAIN GALE GEAR GOAT GOLD GOLF GOOD GOWN GROW GRIN GRIP GRIT GLOW GLAD GLUE GRAIN GRAPE GRASS GREEN GRADE GRADE PACE PACK PAGE PAIN PAIR PALE PANE PANT PARK PART PAST PATH PEAK PEAR PEAT PEEL PEER PILE PINE PINK PINT PIPE PLAN PLAY PLOT PLOW POEM POLE POND POOL PORE PORT POSE POST POUR PRAY PREY PRIM PROP PULL PUMA PURE PUSH PLANT PLANE PLATE PLAIN HAIL HAIR HALF HALL HALO HAND HANG HARE HARM HARP HART HATE HAVE HAWK HAZE HEAD HEAL HEAP HEAR HEAT HEEL HEIR HELM HELP HERB HERO HIDE HIGH HILL HINT HIRE HIVE HOLE HOME HONE HOOD HOOK HOPE HORN HOSE HOST HOUR HUNT HURL HURT HEART HOUSE HORSE JAR JET JAM JAW JOIN JOKE JOLT JUMP JUNE JURY OAK OAR OAT OATH OATS OBEY OBOE ODES OILS OKAY OMEN OMIT ONCE ONES ONTO OPEN ORAL ORES OVEN OVER OWLS UNDO UNIT UNTO URGE USER USED USES NAIL NAME NAPE NEAR NEAT NECK NEED NEST NEWS NEXT NICE NINE NODE NONE NOON NOSE NOTE NOUN NOVA NUTS NURSE NERVE NIGHT YARD YARN YAWN YEAR YELL YOGA YOLK YORE YULE BAIL BAIT BAKE BALE BALL BALM BAND BANE BANG BANK BARE BARK BARN BASE BASH BASK BASS BATH BEAD BEAK BEAM BEAN BEAR BEAT BELL BELT BEND BENT BEST BETA BIDE BIKE BILE BILL BIND BIRD BITE BLED BLEW BLOB BLOW BLUE BOAR BOAT BODY BOIL BOLD BOLT BOND BONE BOOK BOOM BOON BOOT BORE BORN BOSS BOTH BOWL BRAG BRAT BRED BREW BRIM BRIO BROW BUCK BULB BULK BULL BUMP BUND BUNK BUNT BURN BURR BUSH BUST BUSY BUTT MACE MADE MAIL MAIN MAKE MALE MALL MANE MANY MARE MARK MARS MART MASH MASK MASS MAST MATE MATH MAZE MEAD MEAL MEAN MEAT MEET MELT MEND MENU MERE MESH MILD MILE MILK MILL MIME MIND MINE MINT MIRE MIST MITE MOAN MOAT MODE MOLD MOLE MOLT MOOD MOON MOOR MOPE MORE MORN MOSS MOTH MOVE MUCH MULE MUSE MUST MUTE CAFE CAGE CAKE CALF CALL CALM CAME CAMP CANE CAPE CARD CARE CARP CART CASE CASH CASK CAST CAVE CEDE CELL CENT CHAP CHAT CHEF CHEW CHIN CHIP CHOP CHOW CLAD CLAM CLAN CLAP CLAW CLAY CLEF CLIP CLOD CLOG CLOT CLUB CLUE COAL COAT COAX COBB CODE COIL COIN COKE COLA COLD COLE COLT COMB COME CONE COOK COOL COOP COPE COPY CORD CORE CORK CORN COST COSY COVE CRAB CRAG CRAW CRED CREW CRIB CROP CROW CUBE CUFF CULL CULT CUPS CURB CURD CURE CURL CUTE DARE DARK DARN DART DASH DATA DATE DAWN DAYS DAZE DEAD DEAF DEAL DEAN DEAR DECK DEED DEEM DEEP DEER DELI DEMO DENT DENY DESK DIAL DICE DIET DILL DIME DINE DING DINT DIRE DIRT DISC DIVE DOCK DODO DOER DOLE DOLL DOME DONE DOOM DOOR DOSE DOTE DOVE DOWN DRAB DRAG DRAW DREW DRIP DROP DRUM DUAL DUCK DUEL DUET DUKE DULL DUMB DUMP DUNE DUNG DUNK DUSK DUST DUTY WAGE WAIL WAKE WALK WALL WAND WANE WANG WANT WARD WARE WARM WARN WARP WART WASH WASP WAVE WAYS WEAK WEAN WEAR WEED WEEK WELL WELT WENT WEPT WERE WEST WHAT WHEN WHET WHEY WHIM WHIP WHIR WIDE WIFE WILD WILL WILT WIND WINE WING WINK WIPE WIRE WISE WISH WISP WITH WOLF WOMB WOOD WOOL WORD WORE WORK WORM WORN WOVE WRAP WREN APPLE ANGLE ADULT ABOVE ALERT ALONE ALONG AMBER AMONG ANKLE AVOID BEACH BEARD BEAST BERRY BLACK BLAME BLANK BLEND BLINK BLOCK BLOOM BOARD BOAST BONUS BRAIN BRAKE BRAVE BREAD BREAK BRICK BRIDE BRING BROAD BROOM BROWN BRUSH BUILD BUNCH CANDY CANOE CARRY CATCH CHAIN CHAIR CHALK CHARM CHART CHASE CHEAP CHEAT CHECK CHEER CHESS CHEST CHIEF CHILD CHILL CHINA CHOIR CHORD CLAIM CLASS CLEAN CLEAR CLIMB CLOCK CLOUD CLOWN COACH COAST CORAL COUCH COUNT CRANE CRASH CREAM CREEK CROWN CURVE DAILY DAIRY DANCE DATES DEALT DEATH DELAY DEPTH DIARY DITCH DOUBT DOUGH DRAFT DRAIN DRAMA DRAWN DREAM DRESS DRIED DRIFT DRILL DRINK DRIVE DROVE EARLY EARTH EIGHT ELDER ELECT EMPTY ENJOY ENTER ENTRY EQUAL ERROR EVENT EVERY FAINT FAIRY FAITH FALSE FANCY FEAST FENCE FIELD FIERY FIFTH FIGHT FINAL FIRST FLAME FLASH FLEET FLESH FLOAT FLOOD FLOOR FLORA FLOUR FLUID FLUSH FOCUS FORCE FORGE FORTH FORTY FOUND FRAME FRESH FRONT FRUIT FUNNY GIANT GIVEN GLASS GLOBE GLOVE GOING GRACE GRAND GRANT GRAPE GRAPH GRASP GRATE GREAT GREED GREET GRIEF GRILL GRIND GROOM GROUP GUARD GUESS GUEST GUIDE HABIT HANDY HAPPY HARSH HASTE HAUNT HEAVY HONEY HONOR HORSE HOTEL HOUSE HUMAN HUMOR IDEAL IMAGE INNER INPUT ISSUE IVORY JEWEL JOINT JUDGE KNIFE KNOCK KNOWN LABEL LABOR LANCE LARGE LASER LATER LAUGH LAYER LEARN LEAST LEAVE LEMON LEVEL LIGHT LIMIT LINEN LIVER LOCAL LOGIC LOOSE LOVER LOWER LUCKY LUNAR LUNCH MAGIC MAJOR MAKER MANOR MAPLE MARCH MATCH MAYOR MEDAL MEDIA MELON MERCY METAL METER MIDST MIGHT MINOR MINUS MODEL MONEY MONTH MOTOR MOUNT MOUSE MOUTH MOVIE MUSIC NASTY NAVAL NERVE NEVER NIGHT NINTH NOBLE NOISE NORTH NOVEL NURSE OASIS OCEAN OFFER OLDER OLIVE ONION ONSET OPERA ORDER OTHER OTTER OUTER OWNER PANEL PAPER PARTY PASTE PATCH PAUSE PEACE PEACH PEARL PEDAL PENNY PHASE PHONE PHOTO PIANO PIECE PILOT PINCH PITCH PIZZA PLACE PLAIN PLANE PLANT PLATE POINT PORCH POUND POWER PRESS PRICE PRIDE PRIME PRINT PRIOR PRIZE PROOF PROUD PULSE PUNCH PURSE RADIO RAISE RALLY RANCH RANGE RAPID RATIO REACH REACT READY REBEL REFER REIGN RELAY RENEW REPAY REPLY RESET RHYME RIDGE RIFLE RIGHT RINSE RIVAL RIVER ROBIN ROBOT ROCKY ROUGH ROUND ROUTE ROYAL RULER RURAL SADLY SAINT SALAD SALLY SANDY SAUCE SCALE SCARE SCARF SCENE SCENT SCOPE SCORE SCOUT SCREW SENSE SERVE SEVEN SHADE SHAKE SHALL SHAME SHAPE SHARE SHARK SHARP SHEEP SHEER SHEET SHELF SHELL SHIFT SHINE SHIRT SHOCK SHOOT SHORE SHORT SHOUT SHOWN SHRUB SIGHT SILLY SINCE SIXTH SKATE SKILL SKIRT SKULL SLATE SLEEP SLICE SLIDE SLOPE SMALL SMART SMELL SMILE SMOKE SNAIL SNAKE SNARE SNOWY SOLAR SOLID SOLVE SORRY SOUND SOUTH SPACE SPADE SPARE SPARK SPEAK SPEED SPELL SPEND SPICE SPIKE SPILL SPINE SPLIT SPOON SPORT SPRAY SQUAD STACK STAFF STAGE STAIN STAIR STAKE STALE STALL STAMP STAND STARE STARK START STATE STEAK STEAL STEAM STEEL STEEP STEER STEMS STICK STILL STING STOCK STONE STOOD STOOL STORE STORM STORY STOVE STRAP STRAW STRIP STUDY STUFF STYLE SUGAR SUITE SUNNY SUPER SURGE SWEAR SWEAT SWEET SWEPT SWIFT SWING SWORD SYRUP TABLE TASTE TASTY TEACH TEARS TEETH TEMPO THANK THEME THERE THESE THICK THIEF THING THINK THIRD THORN THOSE THREE THROW THUMB TIGER TIGHT TIMER TIRED TITLE TODAY TOKEN TOOTH TOPIC TORCH TOTAL TOUCH TOUGH TOWER TOXIC TRACE TRACK TRADE TRAIL TRAIN TRAIT TRASH TREAD TREAT TREND TRIAL TRIBE TRICK TRIED TROOP TRUCK TRULY TRUMP TRUNK TRUST TRUTH TULIP TUTOR TWICE TWIST TYING ULTRA UNDER UNFIT UNION UNITY UNTIL UPPER UPSET URBAN USAGE USHER USUAL UTTER VAGUE VALID VALUE VALVE VENOM VENUE VERSE VIDEO VIRAL VIRUS VISIT VITAL VIVID VOCAL VOICE VOTER WAGON WAIST WASTE WATCH WATER WEARY WEAVE WEDGE WEIGH WELSH WHALE WHEAT WHEEL WHERE WHICH WHILE WHITE WHOLE WHOSE WIDEN WIDTH WINCE WITCH WOKEN WOMAN WOMEN WOODY WORLD WORRY WORSE WORST WORTH WOULD WOUND WRATH WRITE WRONG WROTE YACHT YEARN YEAST YIELD YOUNG YOUTH ZEBRA'.split(' ').filter(w=>!/[QX]/.test(w)&&w.length>=4&&w.length<=5);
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
  const pick=ws=>{const long=ws.filter(w=>w.length===5);return choose(long.length&&rand()<.6?long:ws,rand)};
  const w1=pick(aw),w2=pick(bw);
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
 return {puzzle,deadline:now+seconds*1000,players:new Map(ids.map(id=>[id,{board:[...puzzle.board],used:[],score:0,rev:0,words:[],moves:[],draft:[],draftSeq:-1}]))};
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
 p.board=result.board;p.used=result.used;p.score+=result.points;p.rev++;p.draft=[];p.draftSeq=-1;p.words.push(...result.words);p.moves.push({words:result.words,points:result.points,wabble:result.wabble});
 return {points:result.points,words:result.words,wabble:result.wabble,rev:p.rev};
}
// Drafts remain editable until finalisation. Only the final board earns points.
export function previewWabble(g,id,rev,seq,tiles,now=Date.now()){
 const p=g.players.get(id);if(g.finalised||!p||now>=g.deadline||rev!==p.rev||!Number.isSafeInteger(seq)||seq<=p.draftSeq)return false;
 if(!Array.isArray(tiles)||tiles.length>8)return false;
 const seen=new Set(p.used),cells=new Set();
 for(const t of tiles){if(!t||!Number.isInteger(t.cell)||t.cell<0||t.cell>=100||p.board[t.cell]||cells.has(t.cell)||!Number.isInteger(t.tile)||t.tile<0||t.tile>=8||seen.has(t.tile))return false;seen.add(t.tile);cells.add(t.cell)}
 p.draft=tiles.map(({cell,tile})=>({cell,tile}));p.draftSeq=seq;return true;
}
export function wabbleView(g,id,finished,names,host=false){
 if(!g)return null;const p=g.players.get(id),base={starter:g.puzzle.starter,rack:g.puzzle.rack,seed:g.puzzle.board,premiums:PREMIUM,values:VALUES,participant:!!p,draft:p?.draft||[],draftSeq:p?.draftSeq??-1,board:p?.board||g.puzzle.board,used:p?.used||[],score:p?.score||0,rev:p?.rev||0,words:p?.words||[],last:p?.moves.at(-1)||null};
 if(host&&!finished)base.liveBoards=[...g.players].filter(([key])=>names.has(key)).map(([key,v])=>({id:key,name:names.get(key),board:v.board,score:v.score,used:v.draft.length+v.used.length,draft:v.draft,rev:v.rev,draftSeq:v.draftSeq}));
 if(finished){let previous=null,rank=0;const ranked=[...g.players].filter(([key,v])=>names.has(key)&&v.score>0).sort((a,b)=>b[1].score-a[1].score);
 base.gallery=ranked.slice(0,3).map(([key,v],i)=>{if(previous!==v.score)rank++;previous=v.score;return {id:key,name:names.get(key),rank,score:v.score,board:v.board,words:v.words,used:v.used.length}})}
 return base;
}

// Score all valid new words connected to the original starter, directly or via
// other valid words. Invalid or disconnected strings earn nothing.
export function scoreWabbleBoard(puzzle,tiles,validate=validWabbleWord){
 const board=[...puzzle.board],fresh=new Set(),used=new Set();
 for(const {cell,tile} of tiles){
  if(!Number.isInteger(cell)||cell<0||cell>=100||board[cell]||!Number.isInteger(tile)||tile<0||tile>=puzzle.rack.length||used.has(tile))throw Error('Invalid tile placement');
  board[cell]=puzzle.rack[tile];fresh.add(cell);used.add(tile);
 }
 const lines=new Map();
 for(const c of fresh)for(const [dx,dy] of [[1,0],[0,1]]){
  const w=readLine(board,c,dx,dy);
  if(w.cells.length>=2)lines.set(w.cells.join(','),w);
 }
 const connected=new Set(puzzle.board.flatMap((l,c)=>l?[c]:[])),eligible=[...lines.values()].filter(w=>validate(w.word)),scored=[],scoredTiles=new Set();
 let points=0,progress=true;
 while(progress){
  progress=false;
  for(let i=eligible.length-1;i>=0;i--){
   const w=eligible[i];if(!w.cells.some(c=>connected.has(c)))continue;
   eligible.splice(i,1);progress=true;let sum=0,mult=1;
   for(const c of w.cells){
    connected.add(c);
    const bonus=fresh.has(c)?PREMIUM[c]:null;
    if(fresh.has(c))scoredTiles.add(c);
    sum+=(VALUES[board[c]]||1)*(bonus==='DL'?2:bonus==='TL'?3:1);
    if(bonus==='DW')mult*=2;else if(bonus==='TW')mult*=3;
   }
   const value=sum*mult;points+=value;scored.push({word:w.word,points:value});
  }
 }
 points+=[...scoredTiles].filter(c=>PREMIUM[c]==='STAR').length*5;
 const wabble=scoredTiles.size===8;if(wabble)points+=25;
 return {board,used:[...used],points,words:scored,wabble};
}
export function finaliseWabble(g){
 if(!g||g.finalised)return [];
 g.finalised=true;
 const results=[];
 for(const [id,p] of g.players){
  const result=scoreWabbleBoard(g.puzzle,p.draft);
  p.board=result.board;p.used=result.used;p.score=result.points;p.words=result.words;p.moves=[{words:result.words,points:result.points,wabble:result.wabble}];p.draft=[];p.rev++;
  results.push({id,...result});
 }
 return results;
}
