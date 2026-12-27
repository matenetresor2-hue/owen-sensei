/* Salles en ligne (2 à 8 joueurs) : Tu préfères ?, Jamais je n'ai…, Vérité ou défi */
const RM_LIVES=5,RM_MAX=8,RM_WIN=20,RM_PART=5,RM_AGE=6*36e5;
const RGAME={pref:["🤔","Tu préfères ?"],never:["🙈","Jamais je n'ai…"],vod:["🎭","Vérité ou défi"],who:["🕵️","Qui suis-je ?"],cd:["🂡","Cartes Otaku"]};
let RM={code:null,r:null,un:null,todo:0,list:null,res:[],msg:"",cat:"all",last:0,q:{},sig:"",err:""};
const rmMe=()=>myUid();
const rmFresh=r=>Date.now()-ms(r.created)<RM_AGE&&r.st!=="done";
function rmStop(){if(RM.un){try{RM.un()}catch(e){}RM.un=null}}
function rmHook(){if(RM.un&&view!==vRoom)rmStop()}
async function loadRoomInv(quiet){if(!rmMe()||!window.Cloud||!Cloud.roomList)return;RM.last=Date.now();try{RM.list=(await Cloud.roomList()).filter(rmFresh);RM.todo=RM.list.filter(r=>r.st==="lobby"&&!r.players.includes(rmMe())).length;if(!quiet&&view===vRoomHome)render()}catch(e){RM.err="Chargement impossible (règles publiées ?)";if(view===vRoomHome)render()}}
function openRooms(){if(!rmMe())return toast("Connecte-toi (Profil) pour jouer en ligne");RM.msg="";RM.res=[];view=vRoomHome;render();loadRoomInv()}
function rmCode(c){return String(c||"").toUpperCase().replace(/[^A-Z]/g,"").slice(0,4)}
async function rmCreate(game){try{const code=await Cloud.roomCreate(game,RM.cat);FX.sound("tap");rmOpen(code)}catch(e){toast("Impossible de créer la salle (règles publiées ?)")}}
async function rmJoin(code){code=rmCode(code||($("#rcode")||{}).value);if(code.length!==4)return toast("Le code a 4 lettres");
 try{const r=await Cloud.roomGet(code);if(!r)return toast("Salle introuvable");if(!r.players.includes(rmMe())){if(r.st!=="lobby")return toast("La partie a déjà commencé");if(r.players.length>=RM_MAX)return toast("Salle pleine");await Cloud.roomJoin(code)}rmOpen(code)}catch(e){toast("Impossible de rejoindre")}}
function rmOpen(code){RM.code=code;RM.r=null;RM.sig="";view=vRoom;render();rmStop();
 RM.un=Cloud.roomListen(code,(r,e)=>{if(!r){if(e)RM.err="Erreur de connexion";else{RM.r=null;toast("Salle fermée");if(view===vRoom)openRooms();return}}else{RM.r=r;rmAuto(r);rmSettle(r)}if(view===vRoom)render()})}
const rmUpd=p=>Cloud.roomUpdate(RM.code,p).catch(()=>toast("Action refusée, réessaie"));
function rmDraw(k,cat){const pool=cat==="all"?[...PD[k].cl,...PD[k].ot]:PD[k][cat];const key=k+cat;if(!RM.q[key]||!RM.q[key].length)RM.q[key]=shuf(pool);const c=RM.q[key].pop();return Array.isArray(c)?c.join("|"):c}
const rmAlive=r=>r.game==="never"?r.players.filter(u=>(r.lives[u]??0)>0):r.players;
function rmAuto(r){if(rmMe()!==r.host||r.st!=="play")return;if(r.game==="cd"||r.game==="who")return rx3Host(r);const sig=r.code+r.rd+r.ph+r.ch+Object.keys(r.votes||{}).length;if(RM.sig===sig)return;
 if(r.game==="vod"){if(r.ph==="pick"&&(r.ch==="v"||r.ch==="d")){RM.sig=sig;rmUpd({tt:r.ch,card:rmDraw("vod_"+r.ch,r.cat),ph:"show",ch:"",react:{}})}
  else if(r.ph==="show"&&r.ch==="done"){RM.sig=sig;const i=(r.players.indexOf(r.turn)+1)%r.players.length;rmUpd({turn:r.players[i],rd:r.rd+1,ph:"pick",card:"",tt:"",ch:"",react:{}})}return}
 if(r.ph==="vote"){const al=rmAlive(r);if(al.length&&al.every(u=>u in (r.votes||{}))){RM.sig=sig;const p={ph:"reveal"};
  if(r.game==="never"){const L={...r.lives};al.forEach(u=>{if(r.votes[u]===1)L[u]=Math.max(0,(L[u]||0)-1)});p.lives=L}rmUpd(p)}}}
async function rmStart(){const r=RM.r;if(!r||r.players.length<2)return toast("Il faut au moins 2 joueurs");RM.sig="";const p={st:"play",rd:1,votes:{},react:{},ch:""};
 if(r.game==="who"||r.game==="cd")Object.assign(p,rx3Init(r));else if(r.game==="vod"){p.turn=r.players[0];p.ph="pick";p.card="";p.tt=""}
 else{p.ph="vote";p.card=rmDraw(r.game,r.cat);if(r.game==="never"){p.lives={};r.players.forEach(u=>p.lives[u]=RM_LIVES)}}
 rmUpd(p)}
function rmNext(){const r=RM.r;if(r.game==="who")return rx3WhoNext();if(r.game==="never"&&rmAlive(r).length<=1)return rmEnd();RM.sig="";rmUpd({rd:r.rd+1,ph:"vote",card:rmDraw(r.game,r.cat),votes:{}})}
function rmEnd(){const r=RM.r,p={st:"done",win:""};if(r.game==="who"){const L=r.lives||{},b=Object.keys(L).sort((x,y)=>L[y]-L[x]);p.win=b[0]||""}if(r.game==="never"){const al=rmAlive(r);if(al.length===1)p.win=al[0]}rmUpd(p)}
function rmVote(v){const r=RM.r;if(!r||r.ph!=="vote"||(r.votes||{})[rmMe()]!==undefined)return;FX.sound("tap");Cloud.roomUpdate(RM.code,{["votes."+rmMe()]:v}).catch(()=>toast("Vote refusé"))}
function rmChoose(c){Cloud.roomUpdate(RM.code,{ch:c}).catch(()=>toast("Action refusée"))}
function rmReact(e){FX.sound("ok");Cloud.roomUpdate(RM.code,{["react."+rmMe()]:e}).catch(()=>{})}
async function rmLeave(){try{if(RM.r&&RM.r.host===rmMe())await Cloud.roomUpdate(RM.code,{st:"done",win:""});else await Cloud.roomLeave(RM.code)}catch(e){}rmStop();RM.r=null;openRooms()}
function rmSettle(r){const me=rmMe();if(!me||r.st!=="done"||!r.players.includes(me))return;S.rd=S.rd||[];const key=r.code+"_"+ms(r.created);if(S.rd.includes(key))return;S.rd.push(key);S.rd=S.rd.slice(-40);
 let p=0;if(r.game==="never"||r.game==="who"||r.game==="cd"){if(r.rd>=3)p=r.win===me?RM_WIN:RM_PART}else if(r.rd>=5)p=RM_PART;
 if(p>0){const g=add(p);save();toast("🎉 Partie terminée ! +"+g+" points");if(r.win===me){FX.sound("win");FX.burst("big")}}else save()}
async function rmSearch(){const t=($("#rsrch")||{}).value||"";RM.msg="";RM.res=[];if(t.trim().length<2){RM.msg="Écris au moins 2 lettres";return render()}
 try{RM.res=(await Cloud.search(t)).filter(p=>p.uid!==rmMe());if(!RM.res.length)RM.msg="Aucun joueur trouvé"}catch(e){RM.msg="Recherche impossible"}render()}
async function rmInvite(i){const p=RM.res[i];if(!p)return;try{await Cloud.roomInvite(RM.code,p.uid);toast("Invitation envoyée à "+p.pseudo)}catch(e){toast("Invitation impossible")}}
const rmName=(r,u)=>esc((r.names||{})[u]||"?");
function vRoomHome(){let h=`<button class="btn w sm" onclick="view=null;render()">← Jeux</button><h2>🌍 Salle entre amis</h2>
 <div class="note">Salle privée de 2 à ${RM_MAX} joueurs : on rejoint par <b>invitation</b> ou avec un <b>code de 4 lettres</b>. Les joueurs doivent avoir l'app ouverte en même temps. Récompenses : <b>+${RM_WIN} pts</b> au gagnant de « Jamais je n'ai… », <b>+${RM_PART} pts</b> pour chaque participant à une partie terminée.</div>
 <div class="card"><b>Créer une salle</b><div style="display:flex;gap:6px;margin:8px 0">${PCATS.map(c=>`<button class="btn sm ${RM.cat===c[0]?"":"w"}" style="flex:1" onclick="RM.cat='${c[0]}';render()">${c[1]}</button>`).join("")}</div>
 ${Object.entries(RGAME).map(([k,v])=>`<button class="btn ${k==="pref"?"b":k==="never"?"y":""}" onclick="rmCreate('${k}')">${v[0]} ${v[1]}</button>`).join("")}</div>
 <div class="card"><b>Rejoindre avec un code</b><br><input id="rcode" maxlength="4" style="text-transform:uppercase;margin:6px 0;text-align:center;letter-spacing:6px;font-size:22px" placeholder="ABCD"><button class="btn g" onclick="rmJoin()">Rejoindre</button></div>`;
 if(RM.err)return h+`<div class="card">${esc(RM.err)}</div>`;
 if(!RM.list)return h+`<div class="card" style="text-align:center">Chargement…</div>`;
 const me=rmMe(),inv=RM.list.filter(r=>r.st==="lobby"&&!r.players.includes(me)),mine=RM.list.filter(r=>r.players.includes(me));
 if(inv.length)h+=`<h3>Invitations (${inv.length})</h3>`+inv.map(r=>`<div class="card">${RGAME[r.game][0]} <b>${RGAME[r.game][1]}</b> · ${rmName(r,r.host)} t'invite<br><button class="btn sm g" onclick="rmJoin('${r.code}')">✅ Rejoindre</button></div>`).join("");
 if(mine.length)h+=`<h3>Mes salles</h3>`+mine.map(r=>`<div class="card">${RGAME[r.game][0]} <b>${RGAME[r.game][1]}</b> · code <b>${r.code}</b> · ${r.players.length} joueur(s)<br><button class="btn sm" onclick="rmOpen('${r.code}')">▶ Ouvrir</button></div>`).join("");
 return h}
function rmPlayers(r){return`<div class="plist">${r.players.map(u=>`<span class="pl ${r.game==="never"&&r.st!=="lobby"&&!(r.lives[u]>0)?"out":""}">${u===r.host?"👑 ":""}${rmName(r,u)}${r.game==="never"&&r.st==="play"?" "+"❤️".repeat(r.lives[u]||0):""}${r.game==="vod"&&r.st==="play"&&r.turn===u?" 🎤":""}</span>`).join("")}</div>`}
function vRoom(){const r=RM.r;const bk=`<button class="btn w sm" onclick="rmLeave()">🚪 Quitter la salle</button>`;if(!r)return bk+`<div class="card" style="text-align:center">${esc(RM.err||"Chargement…")}</div>`;
 const me=rmMe(),host=r.host===me,G=RGAME[r.game];let h=bk+`<h2>${G[0]} ${G[1]}</h2>`;
 if(r.st==="lobby"){const link="https://wa.me/?text="+encodeURIComponent("Rejoins ma salle « "+G[1]+" » sur OTAKU ZONE ! Code : "+r.code+" → "+location.origin+location.pathname);
  return h+`<div class="card" style="text-align:center"><small>Code de la salle</small><div class="rcode">${r.code}</div><a class="btn g sm" href="${link}" target="_blank">📲 Partager sur WhatsApp</a></div>
  <div class="card"><b>Joueurs (${r.players.length}/${RM_MAX})</b>${rmPlayers(r)}</div>
  ${host?`<div class="card"><b>Inviter un joueur</b><br><input id="rsrch" style="text-transform:none;margin:4px 0" placeholder="Pseudo" maxlength="16"><button class="btn sm" onclick="rmSearch()">🔎 Chercher</button>${RM.msg?`<p style="font-size:13px">${esc(RM.msg)}</p>`:""}${RM.res.map((p,i)=>`<div class="lesson" style="padding:6px 0">${avatarOf(p,40)}<b style="flex:1">${esc(p.pseudo)}</b><button class="btn sm" onclick="rmInvite(${i})">Inviter</button></div>`).join("")}</div>
  <button class="btn" onclick="rmStart()">▶ Lancer la partie</button>`:`<div class="card" style="text-align:center">⏳ En attente du lancement par ${rmName(r,r.host)}…</div>`}`}
 if(r.st==="done"){const w=r.win;return h+`<div class="hero"><div class="mascot">${w?"🏆":"🎉"}</div><h2>${(r.game==="never"||r.game==="who"||r.game==="cd")?(w?rmName(r,w)+" gagne !":"Égalité !"):"Partie terminée !"}</h2><p>${r.rd} tour(s) joué(s)</p></div>${rmPlayers(r)}<button class="btn" onclick="rmLeave()">Retour</button>`}
 const v=r.votes||{};let body="";
 if(r.game==="who"||r.game==="cd")body=rx3Body(r,me,host);else if(r.game==="pref"){const[a,b]=(r.card||"|").split("|"),my=v[me];
  if(r.ph==="vote")body=`<div class="card pcard" style="font-size:16px">Tu préfères…</div><button class="btn ${my===0?"g":"b"}" style="min-height:64px" ${my!==undefined?"disabled":""} onclick="rmVote(0)">${esc(a)}</button><p style="text-align:center;margin:0"><b>ou</b></p><button class="btn ${my===1?"g":"y"}" style="min-height:64px" ${my!==undefined?"disabled":""} onclick="rmVote(1)">${esc(b)}</button><p style="text-align:center">${my===undefined?"Vote !":"✅ Vote enregistré · "+Object.keys(v).length+"/"+r.players.length}</p>`;
  else{const n=r.players.length,ca=r.players.filter(u=>v[u]===0),cb=r.players.filter(u=>v[u]===1);
   const bar=(t,l,c)=>`<div class="card"><b>${esc(t)}</b> · ${n?Math.round(l.length/n*100):0} %<div class="bar"><i style="width:${n?l.length/n*100:0}%;background:${c}"></i></div><small>${l.map(u=>rmName(r,u)).join(", ")||"personne"}</small></div>`;
   body=bar(a,ca,"var(--b)")+bar(b,cb,"var(--y)")}}
 else if(r.game==="never"){const al=rmAlive(r),my=v[me],dead=!(r.lives[me]>0);
  body=`<div class="card pcard"><div>Jamais je n'ai… <b>${esc(r.card)}</b></div></div>`;
  if(r.ph==="vote")body+=dead?`<div class="card" style="text-align:center">😿 Tu es éliminé(e), tu regardes la fin de la partie.</div>`:`<button class="btn g" ${my!==undefined?"disabled":""} onclick="rmVote(0)">🙅 Jamais</button><button class="btn y" ${my!==undefined?"disabled":""} onclick="rmVote(1)">😅 Je l'ai déjà fait</button><p style="text-align:center">${my===undefined?"Réponds honnêtement !":"✅ Réponse enregistrée · "+Object.keys(v).length+"/"+al.length}</p>`;
  else body+=`<div class="card"><b>Ont déjà fait ça :</b><br>${al.concat(r.players.filter(u=>!al.includes(u))).filter(u=>v[u]===1).map(u=>rmName(r,u)+" 💔").join(", ")||"personne !"}</div>`}
 else{const my=r.turn===me,tn=rmName(r,r.turn);
  if(r.ph==="pick")body=my?`<div class="card" style="text-align:center"><b>🎤 C'est ton tour !</b></div><button class="btn" onclick="rmChoose('v')">🗣️ Vérité</button><button class="btn y" onclick="rmChoose('d')">🔥 Défi</button>`:`<div class="card" style="text-align:center">🎤 ${tn} choisit : vérité ou défi…</div>`;
  else{const rc=r.react||{},cnt=e=>Object.values(rc).filter(x=>x===e).length;
   body=`<div class="card" style="text-align:center"><small>${tn} · ${r.tt==="v"?"🗣️ Vérité":"🔥 Défi"}</small></div><div class="card pcard">${esc(r.card)}</div>
   ${my?`<button class="btn g" onclick="rmChoose('done')">✅ J'ai fini</button>`:`<div class="react">${["👍","😂","🔥","😱"].map(e=>`<button onclick="rmReact('${e}')" class="${rc[me]===e?"on":""}">${e}${cnt(e)?" <small>"+cnt(e)+"</small>":""}</button>`).join("")}</div>`}`}}
 h+=`<div class="card" style="padding:8px"><small>Tour ${r.rd}</small>${rmPlayers(r)}</div>`+body;
 if(host){h+=`<div style="display:flex;gap:8px">`;
  if(r.game!=="vod"&&r.game!=="cd"&&r.ph==="reveal")h+=`<button class="btn" style="flex:2" onclick="rmNext()">${r.game==="never"&&rmAlive(r).length<=1?"🏁 Voir le résultat":"➡️ Suivant"}</button>`;
  h+=`<button class="btn w" style="flex:1" onclick="if(confirm('Terminer la partie pour tous ?'))rmEnd()">🏁 Terminer</button></div>`}
 return h}
