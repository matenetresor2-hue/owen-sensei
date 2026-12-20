// ===== DÉFIS 1 CONTRE 1 (différés) — Owen Sensei =====
let CH={list:null,todo:0,err:"",load:false},CHS={res:null,msg:"",busy:false},RES=null;
const CH_MAX=5,WIN_PTS=30,TIE_PTS=10;
const myUid=()=>window.Cloud&&Cloud.user()?Cloud.user().uid:null;
const chExpired=c=>Date.now()>c.exp;
const chSec=c=>c.created&&c.created.seconds?c.created.seconds:Date.now()/1e3;
function whoWins(f,t,fs,ft,ts,tt){if(ts>fs)return t;if(ts<fs)return f;if(tt<ft)return t;if(tt>ft)return f;return"tie"}
async function loadCh(quiet){const me=myUid();if(!me)return;if(!quiet){CH.load=true;CH.err="";if(view===vChall)render()}
 try{const l=(await Cloud.challenges()).sort((a,b)=>chSec(b)-chSec(a));
  for(const c of l){if(c.status==="done"&&c.from===me&&!c.claimedFrom&&(c.winner===me||c.winner==="tie")){
    try{await Cloud.chUpdate(c.id,{claimedFrom:true});c.claimedFrom=true;const g=add(c.winner==="tie"?TIE_PTS:WIN_PTS);toast("⚔️ Défi contre "+c.toPseudo+" : +"+g+" pts !");FX.sound("coin")}catch(e){}}}
  CH.list=l;CH.todo=l.filter(c=>c.to===me&&c.status==="pending"&&c.fromScore!=null&&c.toScore==null&&!chExpired(c)).length}
 catch(e){CH.err="Impossible de charger les défis. Vérifie ta connexion."}
 CH.load=false;if(view===vChall)render();else if(!view&&(tab==="home"||tab==="board"))render()}
const chBtn=()=>window.Cloud&&Cloud.user()?`<button class="btn b" onclick="openCh()">⚔️ Défis${CH.todo?" <b>("+CH.todo+" à relever)</b>":""}</button>`:"";
function openCh(){CHS={res:null,msg:"",busy:false};view=vChall;CH.list=null;render();loadCh()}
function chLeft(){return S.chDay&&S.chDay.d===today()?Math.max(0,CH_MAX-S.chDay.n):CH_MAX}
function chQs(){const pick=id=>LESSONS.find(l=>l.id===id);
 const a=mkQ(pick("salut").items,"phrases").slice(0,3),b=mkQ(pick(Math.random()<.5?"hira":"kata").items,"kana").slice(0,2);return shuffle([...a,...b])}
async function newCh(o){if(!o||!o.uid)return;if(o.uid===myUid())return toast("Tu ne peux pas te défier toi-même 😄");
 if(chLeft()<=0)return toast("Limite de "+CH_MAX+" défis par jour atteinte");if(CHS.busy)return;CHS.busy=true;
 try{const qs=chQs();const id=await Cloud.newChallenge(o,qs);
  S.chDay={d:today(),n:(S.chDay&&S.chDay.d===today()?S.chDay.n:0)+1};save();
  startCh({id,role:"from",qs,opp:o.pseudo})}
 catch(e){toast(e&&e.code==="permission-denied"?"Défi impossible (profil masqué ou règles non publiées)":"Impossible de créer le défi")}
 CHS.busy=false}
function startCh(c){Q={qs:c.qs,i:0,ok:0,id:"ch",ch:c,t0:Date.now()};FX.sound("tap");view=vQ;render()}
function resumeCh(id){const c=CH.list.find(x=>x.id===id);if(!c)return;startCh({id,role:"from",qs:c.qs,opp:c.toPseudo})}
function acceptCh(id){const c=CH.list.find(x=>x.id===id);if(!c)return;if(chExpired(c))return toast("Ce défi a expiré");startCh({id,role:"to",qs:c.qs,opp:c.fromPseudo,c})}
async function declineCh(id){if(!confirm("Refuser ce défi ?"))return;try{await Cloud.chUpdate(id,{status:"declined"})}catch(e){toast("Erreur")}loadCh()}
async function finishChallenge(){const ch=Q.ch,ok=Q.ok,t=Math.max(3000,Math.min(Date.now()-Q.t0,1800000)),me=myUid();
 RES={opp:ch.opp,role:ch.role,ok,err:"",done:false};view=vChRes;render();
 try{if(ch.role==="from"){await Cloud.chUpdate(ch.id,{fromScore:ok,fromTime:t});RES.done=true}
  else{const c=ch.c,w=whoWins(c.from,c.to,c.fromScore,c.fromTime,ok,t);
   await Cloud.chUpdate(ch.id,{toScore:ok,toTime:t,winner:w,status:"done",claimedTo:true});
   RES.done=true;RES.other=c.fromScore;RES.win=w===me?1:w==="tie"?0:-1;
   if(w===me||w==="tie")RES.gain=add(w==="tie"?TIE_PTS:WIN_PTS);
   FX.sound(RES.win>0?"win":RES.win===0?"ok":"no");if(RES.win>0)FX.burst("big")}}
 catch(e){RES.err="Impossible d'envoyer ton score (hors ligne ?)."}
 loadCh(true);if(view===vChRes)render()}
function vChRes(){const r=RES;
 if(r.err)return`<div class="hero"><div class="mascot">📡</div><h2>Oups</h2><p>${esc(r.err)}</p></div><button class="btn" onclick="finishChallenge()">Réessayer</button>`;
 if(!r.done)return`<div class="hero"><div class="mascot">⏳</div><p>Envoi du score…</p></div>`;
 if(r.role==="from")return`<div class="hero"><div class="mascot">⚔️</div><h2>Défi envoyé !</h2><p>Tu as fait <b>${r.ok}/5</b>.<br>${esc(r.opp)} a 48 h pour relever le défi. Reviens voir le résultat dans ⚔️ Défis.</p></div><button class="btn" onclick="openCh()">Voir mes défis</button>`;
 const t=r.win>0?["🏆","Victoire !"]:r.win===0?["🤝","Égalité !"]:["💪","Défaite…"];
 return`<div class="hero"><div class="mascot">${t[0]}</div><h2>${t[1]}</h2><p>Toi <b>${r.ok}</b> – <b>${r.other}</b> ${esc(r.opp)}</p>${r.gain?`<b>+${r.gain} points</b>`:`<small>Pas de points cette fois, retente ta chance !</small>`}</div><button class="btn" onclick="openCh()">Mes défis</button>`}
async function chSearch(){const t=($("#srch")||{}).value||"";CHS.msg="";CHS.res=null;if(t.trim().length<2){CHS.msg="Écris au moins 2 lettres";return render()}
 try{CHS.res=(await Cloud.search(t)).filter(p=>p.uid!==myUid());if(!CHS.res.length)CHS.msg="Aucun joueur trouvé (respecte les majuscules)"}catch(e){CHS.msg="Recherche impossible"}render()}
async function chRandom(){try{const l=(await Cloud.top("total")).filter(p=>p.uid!==myUid());if(!l.length)return toast("Aucun adversaire disponible");newCh(l[Math.floor(Math.random()*l.length)])}catch(e){toast("Erreur de connexion")}}
function chRow(c,me){const opp=c.from===me?c.toPseudo:c.fromPseudo,role=c.from===me?"from":"to",ex=chExpired(c);let st="",act="";
 if(c.status==="declined")st="🚫 Refusé";
 else if(c.status==="done"){const w=c.winner===me?"🏆 Victoire":c.winner==="tie"?"🤝 Égalité":"💪 Défaite";const ms=role==="from"?c.fromScore:c.toScore,os=role==="from"?c.toScore:c.fromScore;st=`${w} (${ms}–${os})`}
 else if(role==="from"&&c.fromScore==null){st=ex?"⌛ Expiré":"À terminer";if(!ex)act=`<button class="btn sm" onclick="resumeCh('${c.id}')">Reprendre</button>`}
 else if(role==="from")st=ex?"⌛ Expiré":"⏳ En attente de "+esc(opp);
 else if(c.toScore==null){st=ex?"⌛ Expiré":"⚔️ À relever";if(!ex)act=`<button class="btn sm" onclick="acceptCh('${c.id}')">Relever</button> <button class="btn w sm" onclick="declineCh('${c.id}')">Refuser</button>`}
 return`<div class="card"><b>${esc(opp)}</b> ${role==="from"?"<small>(tu as défié)</small>":"<small>(t'a défié)</small>"}<br>${st}<br>${act}</div>`}
function vChall(){const me=myUid();
 if(!me)return`<button class="btn w sm" onclick="go('board')">← Retour</button><div class="card">Connecte-toi pour défier d'autres joueurs.</div>`;
 let h=`<button class="btn w sm" onclick="go('board')">← Retour</button><h2>⚔️ Défis</h2>
 <div class="card"><b>Nouveau défi</b><p style="font-size:13px;margin:.3em 0">5 questions chacun, le meilleur score gagne <b>${WIN_PTS} pts</b> (égalité : ${TIE_PTS}). Il te reste <b>${chLeft()}</b> défi(s) aujourd'hui.</p>
 <input id="srch" style="text-transform:none;margin:4px 0" placeholder="Pseudo du joueur" maxlength="16"><button class="btn sm" onclick="chSearch()">🔎 Chercher</button>
 ${CHS.msg?`<p style="font-size:13px">${esc(CHS.msg)}</p>`:""}${(CHS.res||[]).map((p,i)=>`<div class="lesson" style="padding:6px 0">${avatarOf(p,40)}<b style="flex:1">${esc(p.pseudo)}</b><button class="btn sm" onclick="newCh(CHS.res[${i}])">⚔️ Défier</button></div>`).join("")}
 <button class="btn b" onclick="chRandom()">🎲 Adversaire au hasard</button><button class="btn w" onclick="go('board')">🏆 Choisir dans le classement</button></div>`;
 if(CH.err)return h+`<div class="card">${esc(CH.err)}</div><button class="btn w" onclick="loadCh()">Réessayer</button>`;
 if(!CH.list)return h+`<div class="card" style="text-align:center">Chargement…</div>`;
 const vis=CH.list.filter(c=>c.from===me||c.fromScore!=null);
 const todo=vis.filter(c=>c.to===me&&c.status==="pending"&&c.toScore==null&&c.fromScore!=null),rest=vis.filter(c=>!todo.includes(c));
 if(todo.length)h+=`<h3>À relever (${todo.length})</h3>`+todo.map(c=>chRow(c,me)).join("");
 h+=`<h3>Historique</h3>`+(rest.length?rest.map(c=>chRow(c,me)).join(""):`<div class="card">Aucun défi pour l'instant.</div>`);
 return h}
