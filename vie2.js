/* ===== LOT 2 : niveau de la mascotte, album de stickers, événements de saison ===== */
const PACK_PRICE=200,PACK_N=3,DUPE_PTS=5;
const STK_PAGES=[
["🍜 Cuisine",150,[["rm","🍜","ラーメン","Ramen","c"],["on","🍙","おにぎり","Onigiri","c"],["dg","🍡","だんご","Dango","c"],["ss","🍣","すし","Sushi","c"],["gz","🥟","ぎょうざ","Gyoza","c"],["oc","🍵","おちゃ","Thé vert","r"],["bt","🍱","べんとう","Bento","r"],["kg","🍧","かきごおり","Glace pilée","r"],["sb","🍘","せんべい","Senbei","e"],["ck","🎂","ケーキ","Gâteau d'anniversaire","l"]]],
["🏮 Matsuri",250,[["hn","🎆","はなび","Feu d'artifice","l"],["ch","🏮","ちょうちん","Lanterne","c"],["fr","🎐","ふうりん","Carillon à vent","c"],["tk","🥁","たいこ","Tambour","c"],["hi","🎎","ひなにんぎょう","Poupées Hina","r"],["kn","🎏","こいのぼり","Koinobori","r"],["yk","👘","ゆかた","Yukata","r"],["hf","🎴","はなふだ","Cartes Hanafuda","c"],["tn","🎋","たなばた","Tanabata","e"],["jj","⛩️","じんじゃ","Sanctuaire","c"]]],
["🌸 Nature",400,[["sk","🌸","さくら","Cerisier","c"],["fj","🗻","ふじさん","Mont Fuji","l"],["mm","🍁","もみじ","Érable rouge","c"],["ki","🐟","こい","Carpe koï","c"],["tr","🐦","つる","Grue","r"],["kt","🦊","きつね","Renard","r"],["sr","🐒","さる","Singe","c"],["sc","🦌","しか","Cerf de Nara","r"],["nm","🌊","なみ","Vague","c"],["tu","🌙","つき","Lune","e"]]],
["🥷 Otaku",600,[["mg","📚","まんが","Manga","c"],["gm","🎮","ゲーム","Jeu vidéo","c"],["on2","🎧","おんがく","Musique","c"],["an","📺","アニメ","Anime","c"],["kr","🎤","カラオケ","Karaoké","r"],["nu","🧸","ぬいぐるみ","Peluche","r"],["nj","🥷","にんじゃ","Ninja","l"],["kt2","⚔️","かたな","Katana","r"],["rb","🤖","ロボット","Robot","e"],["os","🏯","おしろ","Château","c"]]]];
const STK=[];STK_PAGES.forEach((p,pi)=>p[2].forEach(s=>STK.push({id:s[0],e:s[1],jp:s[2],fr:s[3],r:s[4],p:pi})));
const STK_RN={c:"Commun",r:"Rare",e:"Épique",l:"Légendaire"},STK_W={c:65,r:25,e:8,l:2},ALB_ALL=1000;
const alb=()=>{S.alb=S.alb||{have:{},packs:0,pg:[],ev:{}};return S.alb};
const albCount=()=>STK.filter(s=>alb().have[s.id]).length;
function albPick(){const t=Object.values(STK_W).reduce((a,b)=>a+b,0);let r=Math.random()*t,k="c";for(const q of["c","r","e","l"]){r-=STK_W[q];if(r<0){k=q;break}}const l=STK.filter(s=>s.r===k);return l[Math.floor(Math.random()*l.length)]}
function packGive(n){alb().packs+=n||1;save()}
function packOpen(){const a=alb();if(a.packs<1)return toast("Aucun pack à ouvrir");a.packs--;const res=[];for(let i=0;i<PACK_N;i++){const s=albPick(),nw=!a.have[s.id];a.have[s.id]=(a.have[s.id]||0)+1;if(!nw)add(DUPE_PTS);res.push({s,nw})}save();VIE.pk=res;view=vPack;FX.sound("win");render();if(res.some(x=>x.s.r==="l"))setTimeout(()=>FX.burst("big"),900)}
function packBuy(){if(!isAdm()&&S.pts<PACK_PRICE)return toast("Il te manque "+(PACK_PRICE-S.pts)+" points");if(!isAdm())S.pts-=PACK_PRICE;packGive(1);FX.sound("coin");toast("🎴 Pack acheté !");render()}
function pgClaim(i){const a=alb();if(a.pg.includes(i))return;if(!STK.filter(s=>s.p===i).every(s=>a.have[s.id]))return;a.pg.push(i);const g=add(STK_PAGES[i][1]);if(a.pg.length===STK_PAGES.length){add(ALB_ALL);toast("🏆 Album complété ! +"+ALB_ALL+" pts bonus")}save();FX.sound("coin");FX.burst("big");toast("📖 Page terminée : +"+g+" pts");render()}
function vPack(){const r=VIE.pk||[];return`<button class="btn w sm" onclick="view=vAlbum;render()">← Album</button><h2>🎴 Ton pack</h2><div class="pk">${r.map((x,i)=>`<div class="stc r-${x.s.r}" style="animation-delay:${i*.35}s"><div class="se">${x.s.e}</div><b>${x.s.jp}</b><small>${x.s.fr}</small><span class="tag">${STK_RN[x.s.r]}</span>${x.nw?'<em class="new">NOUVEAU</em>':`<small>doublon +${DUPE_PTS} pts</small>`}</div>`).join("")}</div>
 <button class="btn" ${alb().packs?"":"disabled"} onclick="packOpen()">🎴 Ouvrir un autre pack (${alb().packs})</button><button class="btn w" style="margin-top:8px" onclick="view=vAlbum;render()">Voir mon album</button>`}
let ALP=0;
function vAlbum(){const a=alb(),n=albCount(),pg=STK_PAGES[ALP],ps=STK.filter(s=>s.p===ALP),full=ps.every(s=>a.have[s.id]),got=a.pg.includes(ALP);
 return topbar()+`<button class="btn w sm" onclick="back()">← Retour</button><h2>📖 Album de collection</h2><div class="card"><b>${n}/${STK.length} stickers</b><div class="bar"><i style="width:${n/STK.length*100}%"></i></div><div class="row2"><button class="btn" ${a.packs?"":"disabled"} onclick="packOpen()">🎴 Ouvrir un pack (${a.packs})</button><button class="btn w" onclick="packBuy()">Acheter · ${PACK_PRICE} pts</button></div><small>Packs gagnés : niveau de mascotte, missions, calendrier (J7), paliers de série et événements. Doublon = +${DUPE_PTS} pts.</small></div>
 <div class="chips2">${STK_PAGES.map((p,i)=>`<button class="btn sm ${i===ALP?"":"w"}" style="width:auto" onclick="ALP=${i};render()">${p[0].split(" ")[0]}</button>`).join("")}</div><h3>${pg[0]}</h3>
 <div class="sg">${ps.map(s=>{const c=a.have[s.id];return c?`<div class="stk r-${s.r}"><div class="se">${s.e}</div><b>${s.jp}</b><small>${s.fr}</small>${c>1?`<i class="cnt">×${c}</i>`:""}</div>`:`<div class="stk lock"><div class="se">❔</div><small>${STK_RN[s.r]}</small></div>`}).join("")}</div>
 <button class="btn ${got?"w":""}" ${full&&!got?"":"disabled"} onclick="pgClaim(${ALP})">${got?"Page terminée ✅":full?"🎁 Récupérer +"+pg[1]+" pts":"Complète la page pour +"+pg[1]+" pts"}</button>${typeof v3Bar==="function"?v3Bar():""}`}
/* --- niveau de la mascotte --- */
const MX_CAP=30,mxXp=()=>{S.mx=S.mx||{};return S.mx[mBase(S.eq.mascot)]||0};
const mxLv=xp=>Math.min(MX_CAP,Math.floor((1+Math.sqrt(1+xp/12.5))/2)),mxNeed=l=>50*l*(l-1);
const mxLevel=()=>mxLv(mxXp());
const mxTitle=l=>l>=20?"Légende":l>=10?"Gardien":l>=5?"Apprenti":"Recrue";
function mxGain(g){if(!(g>0)||!S||!S.name)return;S.mx=S.mx||{};const b=mBase(S.eq.mascot),o=mxLv(S.mx[b]||0);S.mx[b]=(S.mx[b]||0)+g;const n=mxLv(S.mx[b]);if(n>o){packGive(n-o);save();setTimeout(()=>{toast("🎉 Ta mascotte passe niveau "+n+" ! +"+(n-o)+" pack(s) 🎴");FX.burst("big");typeof vieReact==="function"&&vieReact()},700)}}
const mxCls=()=>{const l=mxLevel();return"lv"+(l>=20?4:l>=10?3:l>=5?2:1)};
const mxHat=()=>{const l=mxLevel();return l>=10?`<i class="hat">${l>=20?"👑":"🎓"}</i>`:""};
function mxCard(){const l=mxLevel(),xp=mxXp(),a=mxNeed(l),b=mxNeed(l+1),pc=l>=MX_CAP?100:Math.min(100,(xp-a)/(b-a)*100);
 return`<div class="card"><b>⭐ Niveau ${l} · ${mxTitle(l)}</b> <small>${l>=MX_CAP?"niveau max":(b-xp)+" XP avant le niveau "+(l+1)}</small><div class="bar"><i style="width:${pc}%"></i></div><small>Ta mascotte gagne de l'XP avec les points que tu gagnes · 🎓 niveau 10 · 👑 niveau 20</small></div>`}
/* --- événements de saison --- */
const EVT=[
{id:"hatsumode",nom:"Hatsumode · Nouvel An",ico:"🎍",from:[12,20],to:[1,10],pet:["🎍","❄️","🎆","🎊"],items:[["hn1","Premier soleil","linear-gradient(135deg,#ff9a8b,#ffe29f)"],["hn2","Nuit de Nouvel An","linear-gradient(135deg,#0f2027,#2c5364)"]]},
{id:"sakura",nom:"Hanami · Fête des cerisiers",ico:"🌸",from:[3,15],to:[4,20],pet:["🌸","🌸","🌷","🌸"],items:[["sk1","Hanami","linear-gradient(135deg,#ffc3e0,#fff1f8)"],["sk2","Sakura de nuit","linear-gradient(135deg,#4b2a5c,#e58bb6)"]]},
{id:"summer",nom:"Matsuri d'été",ico:"🎆",from:[7,1],to:[8,20],pet:["🎐","🎆","🍧","🎇"],items:[["su1","Feux d'artifice","linear-gradient(135deg,#141e30,#6a3093)"],["su2","Plage d'été","linear-gradient(135deg,#43cea2,#185a9d)"]]},
{id:"halloween",nom:"Halloween Otaku",ico:"🎃",from:[10,15],to:[11,3],pet:["🎃","👻","🦇","🍬"],items:[["ha1","Nuit hantée","linear-gradient(135deg,#1a1a2e,#7b2d8b)"],["ha2","Citrouilles","linear-gradient(135deg,#ff8c1a,#3a1c71)"]]}];
EVT.forEach(e=>e.items.forEach(it=>SHOP.push(["bg",it[0],it[1],it[2],1200,"épique",false,false,e.id])));
function evtActive(d){d=d||new Date();const m=d.getMonth()+1,j=d.getDate(),v=m*100+j;for(const e of EVT){const f=e.from[0]*100+e.from[1],t=e.to[0]*100+e.to[1];if(f<=t?(v>=f&&v<=t):(v>=f||v<=t))return e}return null}
const evOn=id=>{const e=evtActive();return!!e&&e.id===id};
const evPet=i=>{const e=evtActive();return e?e.pet[i%e.pet.length]:"🌸"};
function evEnd(e){const d=new Date(),y=d.getFullYear();let t=new Date(y,e.to[0]-1,e.to[1],23,59,59);if(t<d)t=new Date(y+1,e.to[0]-1,e.to[1],23,59,59);return Math.max(0,Math.ceil((t-d)/864e5))}
const evKey=e=>e.id+(e.from[0]>e.to[0]&&new Date().getMonth()<6?new Date().getFullYear()-1:new Date().getFullYear());
function evGift(){const e=evtActive();if(!e)return;const a=alb();a.ev=a.ev||{};const k=evKey(e);if(a.ev[k])return;a.ev[k]=1;packGive(1);FX.sound("win");FX.burst("big");toast("🎁 Cadeau d'événement : 1 pack !");render()}
function evBanner(){const e=evtActive();if(!e)return"";const a=alb(),got=a.ev&&a.ev[evKey(e)];
 return`<div class="card evb"><b>${e.ico} ${e.nom}</b><br><small>Encore ${evEnd(e)} jour(s) · fonds d'écran exclusifs en boutique</small><div class="row2"><button class="btn sm" ${got?"disabled":""} onclick="evGift()">${got?"Pack reçu ✅":"🎁 Pack offert"}</button><button class="btn sm w" onclick="shopT='bg';go('shop')">🛍️ Voir la boutique</button></div></div>`}
function vie2Init(){const _add=window.add;window.add=function(n){const g=_add.apply(this,arguments);try{mxGain(g)}catch(e){}return g};
 const _cc=window.calClaim,_sk=window.skClaim;}
