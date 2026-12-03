import nspell from 'nspell';
import au from 'dictionary-en-au';
import gb from 'dictionary-en-gb';
import {cuss} from 'cuss';
export const hunts={Wildlife:['KANGAROO','WOMBAT','KOALA','DINGO','ECHIDNA','PLATYPUS','EMU','POSSUM','WALLABY','QUOKKA','BILBY','CASSOWARY'],Space:['PLANET','GALAXY','ORBIT','COMET','ASTEROID','NEBULA','ROCKET','GRAVITY','METEOR','SATURN','COSMOS','LUNAR'],Ocean:['DOLPHIN','OCTOPUS','JELLYFISH','CORAL','SHARK','TURTLE','WHALE','SEAHORSE','LOBSTER','STINGRAY','SQUID','ANCHOR']};
const extraHunts={"Wildlife":"QUOLL NUMBAT BANDICOOT GOANNA LORIKEET GALAH COCKATOO POTOROO DUGONG BROLGA KINGFISHER KESTREL","Space":"SUN MOON STAR JUPITER NEPTUNE URANUS VENUS MERCURY ECLIPSE COSMONAUT ASTRONAUT TELESCOPE","Ocean":"SEAL WALRUS MANTA PRAWN CRAB BARNACLE ANEMONE STARFISH MUSSEL OYSTER KELP NAUTILUS","Dinosaurs":"RAPTOR STEGOSAUR TRICERATOPS ALLOSAUR ANKYLOSAUR FOSSIL JURASSIC TRIASSIC CRETACEOUS EXTINCTION REPTILE PTEROSAUR SAUROPOD CARNIVORE HERBIVORE SKELETON TRACKWAY CLAW TAIL SKULL IGUANODON DIPLODOCUS SPINOSAUR METEOR","Geography":"MOUNTAIN VALLEY DESERT RIVER ISLAND OCEAN GLACIER PLATEAU CANYON DELTA ESTUARY VOLCANO FOREST TUNDRA EQUATOR LATITUDE LONGITUDE CONTINENT MAP COMPASS SAVANNA PENINSULA ISTHMUS LAGOON","History":"PYRAMID PHARAOH TEMPLE MUMMY SPHINX PAPYRUS OBELISK EMPEROR SENATE LEGION CHARIOT MOSAIC AQUEDUCT FORUM GLADIATOR TUNIC AMPHORA SCROLL SPARTA ATHENS OLYMPUS TROJAN EMPIRE DYNASTY","Weather":"THUNDER LIGHTNING CYCLONE TORNADO CLOUD RAINBOW HAIL FROST SNOW STORM DRIZZLE DROUGHT FLOOD BREEZE HUMIDITY PRESSURE MONSOON TEMPERATURE CLIMATE FORECAST SUNSHINE BLIZZARD MIST FOG","Food":"APPLE BANANA MANGO ORANGE PINEAPPLE STRAWBERRY BLUEBERRY AVOCADO CARROT POTATO BROCCOLI SPINACH CABBAGE PUMPKIN TOMATO CUCUMBER PASTA PIZZA NOODLES CHEESE BREAD YOGHURT PANCAKE SANDWICH","Sport":"CRICKET FOOTBALL TENNIS NETBALL HOCKEY SOCCER RUGBY BASKETBALL VOLLEYBALL SWIMMING CYCLING RUNNING ROWING SURFING SKATING ARCHERY GOLF BADMINTON BASEBALL GYMNASTICS WRESTLING SPRINT RELAY TRIATHLON","Science":"ATOM MOLECULE ENERGY FORCE MOTION GRAVITY FRICTION MAGNET CIRCUIT ELECTRON PROTON NEUTRON SOLID LIQUID GAS PLASMA DENSITY VOLUME MASS REACTION SOLUTION MIXTURE ELEMENT COMPOUND","Music":"GUITAR PIANO VIOLIN CELLO TRUMPET TROMBONE CLARINET FLUTE OBOE BASSOON DRUMS CYMBALS HARP UKULELE SAXOPHONE RHYTHM MELODY HARMONY CHORD TEMPO ORCHESTRA CHOIR CONCERT OPERA","Technology":"COMPUTER KEYBOARD MONITOR MOUSE TABLET ROBOT SENSOR CAMERA BATTERY CHIP SERVER NETWORK INTERNET WEBSITE PIXEL CURSOR SCREEN CODING PROGRAM SOFTWARE HARDWARE SIGNAL CIRCUIT PRINTER","Australia":"BRISBANE SYDNEY MELBOURNE PERTH ADELAIDE DARWIN HOBART CANBERRA QUEENSLAND TASMANIA VICTORIA OUTBACK BILLABONG BOOMERANG WATTLE EUCALYPTUS OPAL DESERT REEF CORAL ULURU KAKADU NULLARBOR DAMPER","Fantasy":"DRAGON WIZARD CASTLE KNIGHT UNICORN PHOENIX GRIFFIN GOBLIN ELF DWARF GIANT TROLL FAIRY MERMAID CENTAUR PEGASUS SWORD SHIELD POTION SPELL CRYSTAL TREASURE KINGDOM PORTAL","Transport":"BICYCLE SCOOTER MOTORBIKE CAR TRUCK BUS TRAIN TRAM FERRY SAILBOAT SUBMARINE AIRPLANE HELICOPTER ROCKET CANOE KAYAK AMBULANCE TRACTOR CARAVAN TAXI TANKER YACHT BALLOON GLIDER","Maths":"FRACTION DECIMAL PERCENTAGE INTEGER NUMBER FACTOR MULTIPLE PRODUCT SUM DIFFERENCE QUOTIENT DIVISION ADDITION EQUATION ANGLE TRIANGLE SQUARE CIRCLE RECTANGLE POLYGON PERIMETER AREA VOLUME SYMMETRY","Plants":"ROOT STEM LEAF FLOWER SEED FRUIT POLLEN PETAL TRUNK BRANCH BARK FERN MOSS CACTUS PALM BAMBOO ORCHID ROSE DAISY TULIP SUNFLOWER WATTLE ACACIA EUCALYPTUS","Human Body":"HEART BRAIN LUNGS LIVER KIDNEY STOMACH MUSCLE TENDON LIGAMENT BONE SKULL SPINE RIBS ELBOW WRIST ANKLE KNEE FINGER THUMB BLOOD NERVE ARTERY VEIN OXYGEN","Countries":"AUSTRALIA CANADA BRAZIL ARGENTINA CHILE MEXICO JAPAN CHINA INDIA NEPAL VIETNAM THAILAND MALAYSIA SINGAPORE INDONESIA EGYPT KENYA MOROCCO FRANCE GERMANY GREECE ITALY SPAIN PORTUGAL","Stories":"CHARACTER SETTING PLOT CONFLICT CLIMAX NARRATOR AUTHOR CHAPTER PARAGRAPH DIALOGUE HERO VILLAIN MYSTERY ADVENTURE FANTASY FICTION GENRE SYMBOL THEME METAPHOR SIMILE IMAGERY PROLOGUE EPILOGUE"};for(const [theme,words] of Object.entries(extraHunts))hunts[theme]=[...new Set([...(hunts[theme]||[]),...words.split(' ')])].filter(w=>w.length<=12);

// Offline dictionaries loaded once, with exact-word classroom filtering.
const spellAU=nspell(au),spellGB=nspell(gb);
export const forges=Object.freeze(Object.fromEntries(['AUSTRALIANA','CELEBRATION','PLAYGROUND','CONVERSATION','ADVENTURE','CHOCOLATE','THUNDERSTORM','BUTTERFLIES','ENTERTAINMENT','INFORMATION','FRIENDSHIP'].map(w=>[w,true])));
const blocked=new Set(['slut','sluts','fuck','fucks','fucked','fucker','fucking','shit','shits','shitty','bitch','bitches','cunt','cunts','dickhead','arsehole','asshole','bastard','bastards','wanker','wankers','bollocks','motherfucker','whore','whores','twat','twats']);
export function fits(word,letters){const pool=letters.toUpperCase().split('');for(const c of word.toUpperCase()){const i=pool.indexOf(c);if(i<0)return false;pool.splice(i,1)}return true}
export function validForgeWord(word,letters){
 if(typeof word!=='string'||typeof letters!=='string')return false;
 const w=word.trim().toLowerCase(),source=letters.toLowerCase();
 if(!/^[a-z]{3,16}$/.test(w)||w===source||!fits(w,source)||blocked.has(w)||(Object.hasOwn(cuss,w)&&cuss[w]===2))return false;
 return spellAU.correct(w)||spellGB.correct(w);
}
// Wabble uses the same classroom dictionary and profanity filtering.
const wabbleTwo=new Set('am an as at be by do go he hi if in is it me my no of oh on or ox so to up us we'.split(' '));
export function validWabbleWord(word){
 if(typeof word!=='string')return false;
 const w=word.toLowerCase();
 if(!/^[a-z]{2,10}$/.test(w)||blocked.has(w)||(Object.hasOwn(cuss,w)&&cuss[w]===2))return false;
 return w.length===2?wabbleTwo.has(w):spellAU.correct(w)||spellGB.correct(w);
}
export function makeHunt(theme, random=Math.random){const bank=[...(hunts[theme]||hunts.Wildlife)];for(let i=bank.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[bank[i],bank[j]]=[bank[j],bank[i]]}const words=bank.slice(0,12), n=12;const dirs=[[1,0],[0,1],[1,1],[-1,1],[-1,0],[0,-1],[-1,-1],[1,-1]];for(let attempt=0;attempt<50;attempt++){const grid=Array.from({length:n},()=>Array(n).fill(''));const positions={};let success=true;for(const word of [...words].sort((a,b)=>b.length-a.length)){let placed=false;for(let tries=0;tries<400;tries++){const x=Math.floor(random()*n),y=Math.floor(random()*n),[dx,dy]=dirs[Math.floor(random()*8)];const cells=[...word].map((_,i)=>[x+i*dx,y+i*dy]);if(cells.every(([cx,cy],i)=>cx>=0&&cx<n&&cy>=0&&cy<n&&(!grid[cy][cx]||grid[cy][cx]===word[i]))){cells.forEach(([cx,cy],i)=>grid[cy][cx]=word[i]);positions[word]=cells;placed=true;break;}}if(!placed){success=false;break}}if(success){for(const row of grid)for(let i=0;i<n;i++)if(!row[i])row[i]=String.fromCharCode(65+Math.floor(random()*26));return{grid,words,positions}}}throw Error('Could not generate puzzle');}
export function selectedWord(grid, start, end){if(!Array.isArray(start)||!Array.isArray(end)||start.length!==2||end.length!==2)return null;const [x,y]=start,[ex,ey]=end,n=grid.length;if(![x,y,ex,ey].every(v=>Number.isInteger(v)&&v>=0&&v<n))return null;const dx=ex-x,dy=ey-y;if(dx&&dy&&Math.abs(dx)!==Math.abs(dy))return null;const count=Math.max(Math.abs(dx),Math.abs(dy))+1;const cells=Array.from({length:count},(_,i)=>[x+i*Math.sign(dx),y+i*Math.sign(dy)]);return {word:cells.map(([cx,cy])=>grid[cy][cx]).join(''),cells};}

// Nicknames: check whole words and common disguised forms without substring-matching innocent names.
const nameBlocked=new Set([...blocked,'dick','dicks','pussy','pussies','cock','cocks','ass','asses','arse','asses','wank','wanking','fuk','fck','fukk','sh1t','fag','faggot','nigger','nigga','kike','retard','retarded','whore','slut','penis','vagina','dildo','porn','sexy','sex','suckmydick','suckmycock','suckmyballs','fuckyoutoo','fuckyou','fuckoff','fukyou','fukoff','fckyou','fckoff','shithead','dumbass','jackass','asswipe','asshat','dickface','dickwad','cockhead','cocksucker','ballbag','ballsack','suckit','killurself','killyourself']);
const severeName=(word)=>nameBlocked.has(word)||(Object.hasOwn(cuss,word)&&cuss[word]===2);
const normalizeName=(name)=>name.normalize('NFKD').toLowerCase().replace(/\p{M}/gu,'').replace(/[\u200B-\u200F\u202A-\u202E\u2060-\u206F\uFEFF]/g,'');
const leetName=(name)=>name.replace(/[0134578@!$]/g,x=>({'0':'o','1':'i','3':'e','4':'a','5':'s','7':'t','8':'b','@':'a','!':'i','$':'s'}[x]));
export function validPlayerName(name){
 if(typeof name!=='string'||!name.trim()||name.length>24||/[\p{Cc}\p{Cf}]/u.test(name)||!/[\p{L}\p{N}]/u.test(name))return false;
 const normalized=normalizeName(name);
 for(const variant of [normalized,leetName(normalized),leetName(normalized.replace(/1/g,'l'))]){
  const words=variant.split(/[^a-z0-9]+/).filter(Boolean);
  if(words.some(severeName))return false;
  const compact=words.join('');
  if(severeName(compact))return false;
  // Detect strong insults hidden inside usernames; avoid short ambiguous fragments like "ass" in Cassie.
  if(/(?:motherfuck|fuck|faggot|nigger|nigga|cocksuck|dickhead|arsehole|asshole|shithead|wanker|bitch)/.test(compact))return false;
  for(let i=0;i<words.length;i++)for(let k=i+2;k<=words.length;k++)if(severeName(words.slice(i,k).join('')))return false;
 }
 return true;
}
