/* Morpion en ligne (en direct) — gagnant 50 pts, perdant 10, égalité 25 chacun */
const TT_WIN=50,TT_LOSE=10,TT_DRAW=25,TT_DAY=5,TT_OPP=2,TT_INV=15*60e3,TT_STALE=160e3;
let TT={list:null,todo:0,err:"",un:null,gun:null,g:null,gid:null,msg:"",res:[],last:0};
const ms=t=>t&&t.toMillis?t.toMillis():(typeof t==="number"?t:Date.now());
const tMe=()=>myUid();
const tSym=g=>g.x===tMe()?"X":"O";
const tOpp=g=>g.x===tMe()?g.on:g.xn;
const tFresh=g=>g.st==="wait"?Date.now()-ms(g.created)<TT_INV:g.st==="play"?Date.now()-ms(g.upd)<864e5:true;
function tCount(l){const me=tMe();return l.filter(g=>tFresh(g)&&((g.st==="wait"&&g.o===me)||(g.st==="play"&&g.t===tSym(g)))).length}
function tSettle(g){const me=tMe();if(!me||g.st!=="done"||!["X","O","="].includes(g.res))return;S.td=S.td||[];if(S.td.includes(g.id))return;
 S.td.push(g.id);S.td=S.td.slice(-60);const sym=tSym(g);let base=g.res==="="?TT_DRAW:g.res===sym?TT_WIN:(g.ff?0:TT_LOSE);
 const d=today();if(!S.tg||S.tg.d!==d)S.tg={d,n:0,o:{}};const opp=sym==="X"?g.o:g.x;let p=0,why="";
 if(base>0){if(S.tg.n>=TT_DAY)why=" (limite de "+TT_DAY+" parties récompensées/jour atteinte)";else if((S.tg.o[opp]||0)>=TT_OPP)why=" (déjà "+TT_OPP+" parties avec ce joueur aujourd'hui)";else{p=base;S.tg.n++;S.tg.o[opp]=(S.tg.o[opp]||0)+1}}
 let got=0;if(p>0)got=add(p);save();
 const t=g.res==="="?"🤝 Égalité":g.res===sym?"🏆 Victoire":"😿 Défaite";toast(t+(got?" ! +"+got+" pts":why));
 if(g.res===sym&&FX.fxOn&&view===vTttGame){FX.sound("win");FX.burst("big")}}
function tApply(l){TT.list=l.sort((a,b)=>ms(b.upd)-ms(a.upd));TT.todo=tCount(TT.list);TT.list.forEach(tSettle)}
async function loadTtt(quiet){if(!tMe()||!window.Cloud||!Cloud.tttList)return;TT.last=Date.now();const old=TT.todo;
 try{tApply(await Cloud.tttList());if(!quiet||TT.todo!==old)if(view===vTtt||(!view&&tab==="home"))render()}catch(e){TT.err="Chargement impossible (règles publiées ?)"}}
function tStopWatch(){if(TT.un){try{TT.un()}catch(e){}TT.un=null}}
function tStopGame(){if(TT.gun){try{TT.gun()}catch(e){}TT.gun=null}}
function tHook(){if(TT.un&&view!==vTtt)tStopWatch();if(TT.gun&&view!==vTttGame)tStopGame();
 if(tab==="home"&&!view&&tMe()&&Date.now()-TT.last>60000)loadTtt(true)}
function openTtt(){if(!tMe())return toast("Connecte-toi (Profil) pour jouer en ligne");TT.msg="";TT.res=[];view=vTtt;render();tStopWatch();
 TT.un=Cloud.tttWatch((l,e)=>{if(!l){TT.err="Chargement impossible (règles publiées ?)";if(view===vTtt)render();return}TT.err="";tApply(l);if(view===vTtt)render()})}
function vTtt(){const me=tMe();let h=`<button class="btn w sm" onclick="view=vGames;render()">← Jeux</button><h2>🌍 Morpion en ligne</h2>
 <div class="note">Gagnant <b>${TT_WIN} pts</b> · perdant <b>${TT_LOSE} pts</b> · égalité <b>${TT_DRAW} pts</b> chacun. Max ${TT_DAY} parties récompensées par jour (${TT_OPP} par adversaire). Les deux joueurs doivent avoir l'app ouverte.</div>
 <div class="card"><b>Inviter un joueur</b><br><input id="tsrch" style="text-transform:none;margin:4px 0" placeholder="Pseudo du joueur" maxlength="16"><button class="btn sm" onclick="tSearch()">🔎 Chercher</button>
 ${TT.msg?`<p style="font-size:13px">${esc(TT.msg)}</p>`:""}${TT.res.map((p,i)=>`<div class="lesson" style="padding:6px 0">${avatarOf(p,40)}<b style="flex:1">${esc(p.pseudo)}</b><button class="btn sm" onclick="tInvite(TT.res[${i}])">⭕❌ Inviter</button></div>`).join("")}
 <button class="btn w sm" onclick="go('board')">🏆 Choisir dans le classement</button></div>`;
 if(TT.err)return h+`<div class="card">${esc(TT.err)}</div>`;
 if(!TT.list)return h+`<div class="card" style="text-align:center">Chargement…</div>`;
 const l=TT.list.filter(tFresh),inv=l.filter(g=>g.st==="wait"&&g.o===me),sent=l.filter(g=>g.st==="wait"&&g.x===me),play=l.filter(g=>g.st==="play"),done=l.filter(g=>g.st==="done"&&g.res).slice(0,5);
 if(inv.length)h+=`<h3>Invitations (${inv.length})</h3>`+inv.map(g=>`<div class="card"><b>${esc(g.xn)}</b> t'invite à jouer !<br><button class="btn sm g" onclick="tAccept('${g.id}')">✅ Accepter</button> <button class="btn sm w" onclick="tDecline('${g.id}')">Refuser</button></div>`).join("");
 if(play.length)h+=`<h3>Parties en cours</h3>`+play.map(g=>`<div class="card"><b>${esc(tOpp(g))}</b> · ${g.t===tSym(g)?"<b style='color:#e0457b'>à toi de jouer !</b>":"il/elle réfléchit…"}<br><button class="btn sm" onclick="tOpen('${g.id}')">▶ Reprendre</button></div>`).join("");
 if(sent.length)h+=`<h3>Invitations envoyées</h3>`+sent.map(g=>`<div class="card"><b>${esc(g.on)}</b> · en attente…<br><button class="btn sm" onclick="tOpen('${g.id}')">Voir</button> <button class="btn sm w" onclick="tDecline('${g.id}')">Annuler</button></div>`).join("");
 if(done.length)h+=`<h3>Dernières parties</h3>`+done.map(g=>{const s=tSym(g);return`<div class="card">${g.res==="="?"🤝 Égalité":g.res===s?"🏆 Victoire":"😿 Défaite"} contre <b>${esc(tOpp(g))}</b>${g.ff?" <small>(abandon)</small>":""}</div>`}).join("");
 return h}
async function tSearch(){const t=($("#tsrch")||{}).value||"";TT.msg="";TT.res=[];if(t.trim().length<2){TT.msg="Écris au moins 2 lettres";return render()}
 try{TT.res=(await Cloud.search(t)).filter(p=>p.uid!==tMe());if(!TT.res.length)TT.msg="Aucun joueur trouvé (respecte les majuscules)"}catch(e){TT.msg="Recherche impossible"}render()}
async function tInvite(p){if(!tMe())return toast("Connecte-toi d'abord");if(!p||!p.uid)return;
 if((TT.list||[]).filter(g=>g.st==="wait"&&g.x===tMe()&&tFresh(g)).length>=3)return toast("Tu as déjà 3 invitations en attente");
 try{const id=await Cloud.tttCreate(p);FX.sound("tap");toast("Invitation envoyée à "+p.pseudo);tOpen(id,true)}catch(e){toast("Impossible d'inviter (règles publiées ?)")}}
function tOpen(id,fresh){TT.gid=id;TT.g=(TT.list||[]).find(g=>g.id===id)||(fresh?{id,st:"wait",x:tMe(),xn:S.name,on:"…",b:"---------",t:"X",res:"",created:Date.now(),upd:Date.now()}:null);view=vTttGame;render();tStopGame();
 TT.gun=Cloud.tttGame(id,(g,e)=>{if(!g){if(e)TT.msg="Partie introuvable";else{TT.g=null;toast("Partie supprimée")}if(view===vTttGame)render();return}TT.g=g;tSettle(g);if(view===vTttGame)render()})}
async function tAccept(id){try{await Cloud.tttUpdate(id,{st:"play",t:"X"});FX.sound("tap");tOpen(id)}catch(e){toast("Impossible d'accepter (invitation expirée ?)")}}
async function tDecline(id){try{await Cloud.tttUpdate(id,{st:"done",res:""})}catch(e){toast("Erreur")}}
async function tMove(i){const g=TT.g;if(!g||g.st!=="play"||g.t!==tSym(g)||g.b[i]!=="-"||TT.busy)return;FX.sound("tap");
 const b=g.b.slice(0,i)+g.t+g.b.slice(i+1);const r=gWin([...b].map(c=>c==="-"?"":c));
 const patch={b,t:g.t==="X"?"O":"X",st:r?"done":"play",res:r?r.w:""};TT.g=Object.assign({},g,patch);render();TT.busy=true;
 try{await Cloud.tttUpdate(g.id,patch)}catch(e){toast("Coup refusé, réessaie")}TT.busy=false}
async function tResign(){const g=TT.g;if(!g||g.st!=="play"||!confirm("Abandonner ? Tu perds la partie et tu ne gagnes aucun point."))return;
 try{await Cloud.tttUpdate(g.id,{st:"done",res:tSym(g)==="X"?"O":"X",ff:true})}catch(e){toast("Erreur")}}
async function tClaim(){const g=TT.g;if(!g)return;try{await Cloud.tttUpdate(g.id,{st:"done",res:tSym(g),ff:true})}catch(e){toast("Pas encore possible, patiente un peu")}}
function vTttGame(){const g=TT.g;const bk=`<button class="btn w sm" onclick="openTtt()">← Parties</button>`;
 if(!g)return bk+`<div class="card">${esc(TT.msg||"Chargement…")}</div>`;
 const me=tSym(g),mine=g.t===me,w=g.res&&g.res!=="="?(gWin([...g.b].map(c=>c==="-"?"":c))||{}).l||[]:[];
 let st;if(g.st==="wait")st=g.x===tMe()?`⏳ En attente de ${esc(g.on)}…<br><small>Reste sur cet écran (l'invitation expire après 15 min)</small>`:`${esc(g.xn)} t'invite !`;
 else if(g.st==="play")st=mine?"✨ À toi de jouer !":`${esc(tOpp(g))} réfléchit…`;
 else st=g.res==="="?"🤝 Égalité !":g.res===me?"🏆 Tu as gagné !":g.res?"😿 Tu as perdu…":"Partie terminée";
 const stale=g.st==="play"&&!mine&&Date.now()-ms(g.upd)>TT_STALE;
 return bk+`<h2>⭕❌ ${esc(g.xn)} <small>(❌)</small> vs ${esc(g.on)} <small>(⭕)</small></h2><div class="ttt-s">${st}</div>
 <div class="ttt">${[...g.b].map((c,i)=>`<button class="tc ${c!=="-"?"m"+c:""} ${w.includes(i)?"win":""}" onclick="tMove(${i})">${c==="X"?"❌":c==="O"?"⭕":""}</button>`).join("")}</div>
 ${g.st==="wait"&&g.o===tMe()?`<button class="btn g" onclick="tAccept('${g.id}')">✅ Accepter</button><button class="btn w" onclick="tDecline('${g.id}')">Refuser</button>`:""}
 ${g.st==="wait"&&g.x===tMe()?`<button class="btn w" onclick="tDecline('${g.id}');openTtt()">Annuler l'invitation</button>`:""}
 ${g.st==="play"?`<button class="btn w sm" onclick="tResign()">🏳️ Abandonner</button>`:""}${stale?`<button class="btn y" onclick="tClaim()">⏱️ Il/elle ne répond plus : réclamer la victoire</button>`:""}
 ${g.st==="done"?`<button class="btn" onclick="openTtt()">Retour aux parties</button>`:""}`}
