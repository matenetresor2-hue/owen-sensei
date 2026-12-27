/* Duels en ligne : Puissance 4, Pierre-feuille-ciseaux, Devine le nombre (gagnant 50, perdant 10, égalité 25) */
const DG={c4:["🔴","Puissance 4"],rps:["✊","Pierre-feuille-ciseaux"],num:["🔢","Devine le nombre"],bn:["🚢","Bataille navale"],cd:["🂡","Cartes Otaku"]};
const DP=50,DL=10,DD=25,DINV=15*60e3,DSTALE=160e3,DRPS_WIN=3;
let DU={list:null,todo:0,err:"",un:null,gun:null,g:null,gid:null,msg:"",res:[],last:0,sel:"c4",sig:""};
const dSym=g=>g.x===tMe()?"X":"O";
const dOpp=g=>g.x===tMe()?g.on:g.xn;
const dFresh=g=>g.st==="wait"?Date.now()-ms(g.created)<DINV:g.st==="play"?Date.now()-ms(g.upd)<864e5:true;
function dMine(g){const s=dSym(g);if(g.st==="wait")return g.o===tMe();if(g.st!=="play")return false;
 if(g.g==="rps")return(s==="X"?g.px:g.po)==="";
 if(g.g==="bn"&&(!g.px||!g.po))return(s==="X"?g.px:g.po)==="";
 if(g.g==="num"&&(!g.kx||!g.ko))return(s==="X"?g.kx:g.ko)===0;
 return g.t===s}
const dCount=l=>l.filter(g=>dFresh(g)&&dMine(g)).length;
function dSettle(g){const me=tMe();if(!me||g.st!=="done"||!["X","O","="].includes(g.res))return;S.dd=S.dd||[];if(S.dd.includes(g.id))return;S.dd.push(g.id);S.dd=S.dd.slice(-60);
 const sym=dSym(g),p=g.res==="="?DD:g.res===sym?DP:(g.ff?0:DL);let got=0;if(p>0)got=add(p);save();
 toast((g.res==="="?"🤝 Égalité":g.res===sym?"🏆 Victoire":"😿 Défaite")+(got?" ! +"+got+" pts":""));if(g.res===sym&&view===vDuelGame){FX.sound("win");FX.burst("big")}}
function dApply(l){DU.list=l.sort((a,b)=>ms(b.upd)-ms(a.upd));DU.todo=dCount(DU.list);DU.list.forEach(dSettle)}
async function loadDuels(quiet){if(!tMe()||!window.Cloud||!Cloud.duelList)return;DU.last=Date.now();const old=DU.todo;try{dApply(await Cloud.duelList());if(!quiet||DU.todo!==old)if(view===vDuels||(!view&&(tab==="games")))render()}catch(e){DU.err="Chargement impossible (règles publiées ?)"}}
function dStopWatch(){if(DU.un){try{DU.un()}catch(e){}DU.un=null}}
function dStopGame(){if(DU.gun){try{DU.gun()}catch(e){}DU.gun=null}}
function dHook(){if(DU.un&&view!==vDuels)dStopWatch();if(DU.gun&&view!==vDuelGame)dStopGame()}
function openDuels(g){if(!tMe())return toast("Connecte-toi (Profil) pour jouer en ligne");if(g)DU.sel=g;DU.msg="";DU.res=[];view=vDuels;render();dStopWatch();
 DU.un=Cloud.duelWatch((l,e)=>{if(!l){DU.err="Chargement impossible (règles publiées ?)";if(view===vDuels)render();return}DU.err="";dApply(l);if(view===vDuels)render()})}
function vDuels(){const me=tMe();let h=`<button class="btn w sm" onclick="view=null;render()">← Jeux</button><h2>⚔️ Duels en ligne</h2>
 <div class="note">Gagnant <b>${DP} pts</b> · perdant <b>${DL} pts</b> · égalité <b>${DD} pts</b> chacun. Les deux joueurs doivent avoir l'app ouverte.</div>
 <div class="card"><b>Choisis ton jeu</b><div style="display:flex;gap:6px;margin:8px 0">${Object.entries(DG).map(([k,v])=>`<button class="btn sm ${DU.sel===k?"":"w"}" style="flex:1;padding:8px 2px" onclick="DU.sel='${k}';render()">${v[0]}<br><small>${v[1]}</small></button>`).join("")}</div>
 <input id="dsrch" style="text-transform:none;margin:4px 0" placeholder="Pseudo de l'adversaire" maxlength="16"><button class="btn sm" onclick="dSearch()">🔎 Chercher</button>
 ${DU.msg?`<p style="font-size:13px">${esc(DU.msg)}</p>`:""}${DU.res.map((p,i)=>`<div class="lesson" style="padding:6px 0">${avatarOf(p,40)}<b style="flex:1">${esc(p.pseudo)}</b><button class="btn sm" onclick="dInvite(DU.res[${i}])">${DG[DU.sel][0]} Inviter</button></div>`).join("")}
 <button class="btn w sm" onclick="go('board')">🏆 Choisir dans le classement</button></div>`;
 if(DU.err)return h+`<div class="card">${esc(DU.err)}</div>`;
 if(!DU.list)return h+`<div class="card" style="text-align:center">Chargement…</div>`;
 const l=DU.list.filter(dFresh),I=g=>DG[g.g]?DG[g.g][0]+" "+DG[g.g][1]:"Jeu",inv=l.filter(g=>g.st==="wait"&&g.o===me),sent=l.filter(g=>g.st==="wait"&&g.x===me),play=l.filter(g=>g.st==="play"),done=l.filter(g=>g.st==="done"&&g.res).slice(0,5);
 if(inv.length)h+=`<h3>Invitations (${inv.length})</h3>`+inv.map(g=>`<div class="card">${I(g)}<br><b>${esc(g.xn)}</b> t'invite !<br><button class="btn sm g" onclick="dAccept('${g.id}')">✅ Accepter</button> <button class="btn sm w" onclick="dDecline('${g.id}')">Refuser</button></div>`).join("");
 if(play.length)h+=`<h3>Parties en cours</h3>`+play.map(g=>`<div class="card">${I(g)} · <b>${esc(dOpp(g))}</b> · ${dMine(g)?"<b style='color:#e0457b'>à toi !</b>":"il/elle joue…"}<br><button class="btn sm" onclick="dOpen('${g.id}')">▶ Reprendre</button></div>`).join("");
 if(sent.length)h+=`<h3>Invitations envoyées</h3>`+sent.map(g=>`<div class="card">${I(g)} · <b>${esc(g.on)}</b> · en attente…<br><button class="btn sm" onclick="dOpen('${g.id}')">Voir</button> <button class="btn sm w" onclick="dDecline('${g.id}')">Annuler</button></div>`).join("");
 if(done.length)h+=`<h3>Dernières parties</h3>`+done.map(g=>{const s=dSym(g);return`<div class="card">${g.res==="="?"🤝":g.res===s?"🏆":"😿"} ${I(g)} contre <b>${esc(dOpp(g))}</b>${g.ff?" <small>(abandon)</small>":""}</div>`}).join("");
 return h}
async function dSearch(){const t=($("#dsrch")||{}).value||"";DU.msg="";DU.res=[];if(t.trim().length<2){DU.msg="Écris au moins 2 lettres";return render()}
 try{DU.res=(await Cloud.search(t)).filter(p=>p.uid!==tMe());if(!DU.res.length)DU.msg="Aucun joueur trouvé"}catch(e){DU.msg="Recherche impossible"}render()}
async function dInvite(p,g){g=g||DU.sel;DU.sel=g;if(!tMe())return toast("Connecte-toi d'abord");if(!p||!p.uid)return;
 if((DU.list||[]).filter(x=>x.st==="wait"&&x.x===tMe()&&dFresh(x)).length>=3)return toast("Tu as déjà 3 invitations en attente");
 try{const id=await Cloud.duelCreate(g,p);FX.sound("tap");toast("Invitation envoyée à "+p.pseudo);dOpen(id,true)}catch(e){toast("Impossible d'inviter (règles publiées ?)")}}
function dOpen(id,fresh){DU.gid=id;DU.sig="";DU.g=(DU.list||[]).find(g=>g.id===id)||(fresh?{id,g:DU.sel,st:"wait",x:tMe(),xn:S.name,on:"…",o:"",b:"",t:"X",res:"",rd:0,px:"",po:"",sx:0,so:0,lp:"",kx:0,ko:0,created:Date.now(),upd:Date.now()}:null);view=vDuelGame;render();dStopGame();
 DU.gun=Cloud.duelGame(id,(g,e)=>{if(!g){if(!e){DU.g=null;toast("Partie supprimée")}if(view===vDuelGame)render();return}DU.g=g;dSettle(g);dAuto(g);if(view===vDuelGame)render()})}
async function dAccept(id){try{await Cloud.duelUpdate(id,{st:"play"});FX.sound("tap");dOpen(id)}catch(e){toast("Impossible d'accepter (invitation expirée ?)")}}
async function dDecline(id){try{await Cloud.duelUpdate(id,{st:"done",res:""})}catch(e){toast("Erreur")}}
const dUp=p=>Cloud.duelUpdate(DU.gid,p).catch(()=>toast("Action refusée, réessaie"));
/* résolution automatique d'une manche de pierre-feuille-ciseaux (par le premier client qui voit les deux choix) */
const RPSW=(a,b)=>a===b?0:((a==="r"&&b==="s")||(a==="p"&&b==="r")||(a==="s"&&b==="p"))?1:2;
function dAuto(g){if(g.g==="cd"||g.g==="bn")return g.g==="cd"?dx3Auto(g):0;if(g.g!=="rps"||g.st!=="play"||!g.px||!g.po)return;const sig=g.id+g.rd;if(DU.sig===sig)return;DU.sig=sig;
 const w=RPSW(g.px,g.po),sx=g.sx+(w===1?1:0),so=g.so+(w===2?1:0),end=sx>=DRPS_WIN||so>=DRPS_WIN;
 Cloud.duelUpdate(g.id,{px:"",po:"",lp:g.px+g.po,rd:g.rd+1,sx,so,st:end?"done":"play",res:end?(sx>=DRPS_WIN?"X":"O"):""}).catch(()=>{})}
function dRps(c){const g=DU.g;if(!g||g.st!=="play"||!dMine(g))return;FX.sound("tap");dUp(dSym(g)==="X"?{px:c}:{po:c})}
/* Puissance 4 */
const C4W=7,C4H=6;
function c4Win(b,s){const at=(r,c)=>r>=0&&r<C4H&&c>=0&&c<C4W?b[r*C4W+c]:"";let cells=null;
 for(let r=0;r<C4H;r++)for(let c=0;c<C4W;c++)for(const[dr,dc]of[[0,1],[1,0],[1,1],[1,-1]]){const l=[0,1,2,3].map(k=>[r+dr*k,c+dc*k]);if(l.every(p=>at(p[0],p[1])===s))return l.map(p=>p[0]*C4W+p[1])}return null}
function dC4(col){const g=DU.g;if(!g||g.st!=="play"||g.t!==dSym(g)||DU.busy)return;let b=g.b;for(let r=C4H-1;r>=0;r--){const i=r*C4W+col;if(b[i]==="."){b=b.slice(0,i)+g.t+b.slice(i+1);
  const win=c4Win(b,g.t),full=!b.includes(".");const p={b,t:g.t==="X"?"O":"X",rd:g.rd+1,st:win||full?"done":"play",res:win?g.t:full?"=":""};FX.sound("tap");DU.g=Object.assign({},g,p);render();DU.busy=true;Cloud.duelUpdate(g.id,p).catch(()=>toast("Coup refusé")).finally(()=>DU.busy=false);return}}toast("Colonne pleine")}
/* Devine le nombre */
async function dSecret(){const g=DU.g,v=parseInt(($("#dsec")||{}).value,10);if(!(v>=1&&v<=100))return toast("Choisis un nombre de 1 à 100");dUp(dSym(g)==="X"?{kx:v}:{ko:v})}
function dGuess(){const g=DU.g,s=dSym(g),n=parseInt(($("#dgs")||{}).value,10);if(!g||g.st!=="play"||g.t!==s||!g.kx||!g.ko)return;if(!(n>=1&&n<=100))return toast("Un nombre de 1 à 100");
 const target=s==="X"?g.ko:g.kx,win=n===target;const p={b:g.b+s+":"+n+";",t:s==="X"?"O":"X",rd:g.rd+1,st:win?"done":"play",res:win?s:""};FX.sound(win?"win":"tap");DU.g=Object.assign({},g,p);render();
 Cloud.duelUpdate(g.id,p).catch(()=>toast("Coup refusé"))}
async function dResign(){const g=DU.g;if(!g||g.st!=="play"||!confirm("Abandonner ? Tu perds la partie et tu ne gagnes aucun point."))return;dUp({st:"done",res:dSym(g)==="X"?"O":"X",ff:true})}
async function dClaim(){const g=DU.g;if(!g)return;dUp({st:"done",res:dSym(g),ff:true})}
function dWaitingOpp(g){return g.st==="play"&&!dMine(g)}
function vDuelGame(){const g=DU.g,bk=`<button class="btn w sm" onclick="openDuels()">← Duels</button>`;if(!g)return bk+`<div class="card" style="text-align:center">Chargement…</div>`;
 const s=dSym(g),G=DG[g.g]||["🎮","Jeu"];
 let st;if(g.st==="wait")st=g.x===tMe()?`⏳ En attente de ${esc(g.on)}…<br><small>Reste sur cet écran (15 min)</small>`:`${esc(g.xn)} t'invite !`;
 else if(g.st==="play")st=dMine(g)?"✨ À toi de jouer !":`${esc(dOpp(g))} joue…`;
 else st=g.res==="="?"🤝 Égalité !":g.res===s?"🏆 Tu as gagné !":g.res?"😿 Tu as perdu…":"Partie terminée";
 const stale=g.st==="play"&&dWaitingOpp(g)&&Date.now()-ms(g.upd)>DSTALE;let body="";
 if(g.st!=="wait"){
  if(g.g==="c4"){const w=g.res&&g.res!=="="?(c4Win(g.b,g.res)||[]):[];body=`<div class="c4">${[...g.b].map((c,i)=>`<button class="c4c ${c==="X"?"cx":c==="O"?"co":""} ${w.includes(i)?"cw":""}" onclick="dC4(${i%C4W})"></button>`).join("")}</div><p style="text-align:center;font-size:13px">Toi : ${s==="X"?"🔴":"🟡"} · ${esc(dOpp(g))} : ${s==="X"?"🟡":"🔴"}</p>`}
  else if(g.g==="rps"){const E={r:"✊",p:"✋",s:"✌️"},my=s==="X"?g.px:g.po;
   const lp=g.lp?`<div class="card" style="text-align:center;font-size:30px">${E[s==="X"?g.lp[0]:g.lp[1]]} <small>vs</small> ${E[s==="X"?g.lp[1]:g.lp[0]]}<br><small style="font-size:12px">Dernière manche</small></div>`:"";
   body=`<div class="card" style="text-align:center"><b>${esc(g.xn)}</b> ${g.sx} — ${g.so} <b>${esc(g.on)}</b><br><small>Premier à ${DRPS_WIN} manches</small></div>${lp}
   ${g.st==="play"?(my?`<div class="card" style="text-align:center">Tu as joué ${E[my]} · en attente…</div>`:`<div class="rps">${["r","p","s"].map(c=>`<button onclick="dRps('${c}')">${E[c]}</button>`).join("")}</div>`):""}`}
  else if(g.g==="bn")body=bxBody(g);else if(g.g==="cd")body=cxBody(g);
  else{const my=s==="X"?g.kx:g.ko,target=s==="X"?g.ko:g.kx;
   const log=g.b.split(";").filter(Boolean).map(e=>({s:e[0],n:+e.slice(2)}));
   const row=(e)=>{const t=e.s==="X"?g.ko:g.kx;const mine=e.s===s;const fb=g.st==="done"&&e.n===t?"🎯 trouvé !":e.n<t?"🔼 plus grand":"🔽 plus petit";return`<div class="lesson" style="padding:4px 0"><b style="flex:1">${mine?"Toi":esc(dOpp(g))} : ${e.n}</b><span>${fb}</span></div>`};
   const hid=(e)=>{const t=e.s==="X"?g.ko:g.kx;return e.n===t?"🎯 trouvé !":e.n<t?"🔼 plus grand":"🔽 plus petit"};
   body=`<div class="card"><b>Ton nombre secret :</b> ${my||"—"} ${!my&&g.st==="play"?`<br><input id="dsec" type="number" min="1" max="100" placeholder="1 à 100" style="margin:6px 0"><button class="btn sm" onclick="dSecret()">🔒 Valider mon nombre</button>`:""}${my&&!target?"<br><small>⏳ L'adversaire choisit son nombre…</small>":""}</div>
   ${g.st==="play"&&my&&target&&g.t===s?`<div class="card"><b>Devine son nombre (1 à 100)</b><br><input id="dgs" type="number" min="1" max="100" placeholder="Ton essai" style="margin:6px 0"><button class="btn" onclick="dGuess()">🎯 Essayer</button></div>`:""}
   ${log.length?`<div class="card"><b>Essais</b>${log.slice().reverse().map(e=>`<div class="lesson" style="padding:4px 0"><span style="flex:1">${e.s===s?"Toi":esc(dOpp(g))} : <b>${e.n}</b></span><span>${hid(e)}</span></div>`).join("")}</div>`:""}
   ${g.st==="done"?`<p style="text-align:center">Nombres secrets : toi <b>${my}</b> · ${esc(dOpp(g))} <b>${target}</b></p>`:""}`}}
 return bk+`<h2>${G[0]} ${esc(g.xn)} vs ${esc(g.on)}</h2><div class="ttt-s">${st}</div>${body}
 ${g.st==="wait"&&g.o===tMe()?`<button class="btn g" onclick="dAccept('${g.id}')">✅ Accepter</button><button class="btn w" onclick="dDecline('${g.id}')">Refuser</button>`:""}
 ${g.st==="wait"&&g.x===tMe()?`<button class="btn w" onclick="dDecline('${g.id}');openDuels()">Annuler l'invitation</button>`:""}
 ${g.st==="play"?`<button class="btn w sm" onclick="dResign()">🏳️ Abandonner</button>`:""}${stale?`<button class="btn y" onclick="dClaim()">⏱️ Il/elle ne répond plus : réclamer la victoire</button>`:""}
 ${g.st==="done"?`<button class="btn" onclick="openDuels()">Retour aux duels</button>`:""}`}
