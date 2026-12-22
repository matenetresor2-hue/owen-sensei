// ===== RÉCOMPENSES DE LA SEMAINE (coffre tiré au hasard) — Owen Sensei =====
let RW=null,RWO=null,RWBusy=false; // RW = récompense disponible ; RWO = résultat du tirage
const POOL_TOP3=[{p:300,w:30},{p:500,w:20},{i:"x1",w:15},{i:"x3",w:12},{i:"x5",w:12},{i:"x7",w:6},{i:"x8",w:5}];
const POOL_TOP10=[{p:50,w:30},{p:100,w:30},{p:150,w:20},{i:"x2",w:8},{i:"x4",w:7},{i:"x6",w:5}];
function rnd(){const a=new Uint32Array(1);try{crypto.getRandomValues(a);return a[0]/4294967296}catch(e){return Math.random()}}
function draw(pool){const tot=pool.reduce((s,x)=>s+x.w,0);let r=rnd()*tot;for(const x of pool){if((r-=x.w)<0)return x}return pool[0]}
async function checkReward(){if(!window.Cloud||!Cloud.user()||RWBusy)return;
 const prev=weekIdFor(new Date(Date.now()-7*864e5));if(S.rewarded===prev||RW&&RW.wk===prev)return;
 try{const mine=await Cloud.myWeek(prev);if(!mine||(mine.pts||0)<20)return;
  const rank=await Cloud.rankWeek(prev,mine.pts);if(rank>10)return;
  RW={wk:prev,rank,pts:mine.pts};if(!view&&(tab==="home"||tab==="board"))render()}catch(e){}}
const rewardBtn=()=>RW?`<button class="btn y" onclick="openReward()">🎁 Ton coffre de la semaine t'attend ! (#${RW.rank})</button>`:"";
function openReward(){RWO=null;view=vReward;render()}
function vReward(){if(!RW&&!RWO)return`<button class="btn w sm" onclick="go('home')">← Retour</button><div class="card">Pas de coffre disponible.</div>`;
 if(RWO)return`<div class="hero"><div class="mascot">${RWO.emoji}</div><h2>${esc(RWO.title)}</h2><p>${esc(RWO.text)}</p></div><button class="btn" onclick="RWO=null;go('home')">Super !</button>${RWO.item?`<button class="btn b" onclick="go('shop')">Voir dans la boutique</button>`:""}`;
 const podium=RW.rank<=3;
 return`<button class="btn w sm" onclick="go('home')">← Retour</button><div class="hero"><div class="mascot" id="chest" onclick="openChest()">🎁</div><h2>${podium?"🏆 Podium !":"🎖️ Top 10 !"}</h2>
 <p>Tu as fini <b>${RW.rank}${RW.rank===1?"er":"e"}</b> du classement de la semaine dernière avec <b>${RW.pts} pts</b>.</p><p>Ouvre ton coffre pour découvrir ta récompense tirée au hasard !</p></div>
 <button class="btn y" onclick="openChest()">🎁 Ouvrir mon coffre</button>`}
async function openChest(){if(!RW||RWBusy)return;RWBusy=true;const c=$("#chest");
 if(c){c.classList.remove("shake");void c.offsetWidth;c.classList.add("shake")}FX.sound("tap");
 const r=RW,pool=r.rank<=3?POOL_TOP3:POOL_TOP10,pick=draw(pool);let label=pick.p?pick.p+" points":(item(pick.i)||[])[2];
 const e=await Cloud.claim(r.wk,r.rank,label||"?");
 if(e){RWBusy=false;if(e==="dup"){S.rewarded=r.wk;save();RW=null;toast("Coffre déjà ouvert pour cette semaine");return go("home")}return toast(e)}
 let res;
 if(pick.p){const g=add(pick.p);res={emoji:"💰",title:"+"+g+" points !",text:"Le coffre contenait "+pick.p+" points"+(isPrem()?" (bonus premium inclus).":".")}}
 else{const it=item(pick.i);if(S.owned.includes(it[1])){const g=add(150);res={emoji:"💰",title:"+"+g+" points !",text:"Tu avais déjà « "+it[2]+" », il est converti en points."}}
  else{S.owned.push(it[1]);save();res={emoji:it[0]==="frame"||it[0]==="bg"?"🎨":it[0]==="mascot"?mascotImg(it[1]):it[0]==="badge"?badgeImg(it):it[3],title:"Objet exclusif !",text:"Tu as gagné « "+it[2]+" » ! Équipe-le dans la boutique.",item:1}}}
 S.rewarded=r.wk;save();RW=null;RWBusy=false;FX.sound("rank");FX.burst("big",140);RWO=res;view=vReward;render()}
