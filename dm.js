/* ===== CHAT PRIVÉ : amis + messages privés (30 jours) ===== */
const DM_MAX_FRIENDS=100,DM_TXT=300,DM_CD=2000;
let CHSUB="salon";
let DM={fr:null,un:null,pid:null,mun:null,msgs:null,sub:"disc",todo:0,bans:{},last:0,reply:null,stk:false,sel:null,res:[],msg:"",err:"",blocks:null,lastSend:0,muted:false};
const dmMe=()=>myUid();
const dmOther=f=>f.a===dmMe()?f.b:f.a;
const dmOName=f=>f.a===dmMe()?nameOf(f.b,f.bn):nameOf(f.a,f.an);
const dmMyRead=f=>f.a===dmMe()?f.ra:f.rb;
const dmTheirRead=f=>f.a===dmMe()?f.rb:f.ra;
const dmUnread=f=>f.st==="ok"&&f.lf&&f.lf!==dmMe()&&f.lt>dmMyRead(f);
const dmBanned=f=>{const b=DM.bans[dmOther(f)];return b&&b.v};
const dmVis=f=>!dmBanned(f);
function dmCalc(){const l=(DM.fr||[]).filter(dmVis);DM.todo=l.filter(f=>f.st==="pending"&&f.from!==dmMe()).length+l.filter(dmUnread).length}
async function dmBanCheck(){const ids=[...new Set((DM.fr||[]).filter(f=>f.st==="ok").map(dmOther))].filter(u=>!DM.bans[u]||Date.now()-DM.bans[u].t>6e5).slice(0,40);if(!ids.length||!Cloud.dmIsBanned)return;
 try{const r=await Promise.all(ids.map(u=>Cloud.dmIsBanned(u)));ids.forEach((u,i)=>DM.bans[u]={v:r[i],t:Date.now()});dmCalc();if(tab==="chat"||tab==="home")render()}catch(e){}}
function dmApply(l){DM.fr=l.sort((a,b)=>(b.lt||0)-(a.lt||0));dmCalc();dmBanCheck()}
async function loadFriends(quiet){if(!dmMe()||!window.Cloud||!Cloud.dmList)return;DM.last=Date.now();const o=DM.todo;try{dmApply(await Cloud.dmList());if(!quiet||DM.todo!==o)render()}catch(e){DM.err="Chargement impossible (règles publiées ?)"}}
function dmStop(){if(DM.un){try{DM.un()}catch(e){}DM.un=null}}
function dmStopConv(){if(DM.mun){try{DM.mun()}catch(e){}DM.mun=null}}
function dmHook(){const priv=tab==="chat"&&CHSUB==="priv"&&(!view||view===vDMConv);if(DM.un&&!priv)dmStop();if(DM.mun&&view!==vDMConv)dmStopConv();
 if(dmMe()&&typeof DM!=="undefined"&&Date.now()-DM.last>120000&&!DM.un)loadFriends(true)}
function dmWatch(){if(DM.un||!dmMe())return;DM.un=()=>{};DM.un=Cloud.dmWatch((l,e)=>{if(!l){DM.err="Chargement impossible (règles publiées ?)";if(tab==="chat")render();return}DM.err="";dmApply(l);if(tab==="chat"&&(!view||view===vDMConv))render()})}
function chSub(s){CHSUB=s;view=null;render()}
const chTabs=()=>`<div class="subtabs"><button class="${CHSUB==="salon"?"on":""}" onclick="chSub('salon')">🌍 Salon</button><button class="${CHSUB==="priv"?"on":""}" onclick="chSub('priv')">💌 Privé${DM.todo?`<i class="dot" style="position:static;display:inline-block;margin-left:5px"></i>`:""}</button><button class="${CHSUB==="feed"?"on":""}" onclick="chSub('feed')">📰 Fil</button><button class="${CHSUB==="ai"?"on":""}" onclick="chSub('ai')">🤖 Sensei</button></div>`;
/* ---- écran principal Privé ---- */
function dmRoot(){dmWatch();const me=dmMe();let h=topbar()+chTabs();
 if(DM.err)return h+`<div class="card">${esc(DM.err)}</div>`;
 if(!DM.fr)return h+`<div class="card" style="text-align:center">Chargement…</div>`;
 const fr=DM.fr.filter(dmVis),ok=fr.filter(f=>f.st==="ok"),inc=fr.filter(f=>f.st==="pending"&&f.from!==me),out=fr.filter(f=>f.st==="pending"&&f.from===me);
 const T=[["disc","💬 Discussions",ok.filter(dmUnread).length],["amis","👥 Amis",inc.length],["add","➕ Ajouter",0]];
 h+=`<div class="subtabs sm">${T.map(t=>`<button class="${DM.sub===t[0]?"on":""}" onclick="DM.sub='${t[0]}';DM.msg='';render()">${t[1]}${t[2]?` <b class="cnt">${t[2]}</b>`:""}</button>`).join("")}</div>`;
 if(DM.sub==="disc"){const l=ok.slice();h+=l.length?l.map(f=>`<div class="card dmrow" onclick="dmOpen('${f.id}')"><div class="av">${dmAvatar(f)}</div><div style="flex:1;min-width:0"><b>${esc(dmOName(f))}</b>${dmUnread(f)?' <i class="dot" style="position:static;display:inline-block"></i>':""}<br><small style="opacity:.7;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:block">${f.lm?(f.lf===me?"Toi : ":"")+esc(f.lm):"Dis bonjour 👋"}</small></div><small>${f.lt?hhmm({toDate:()=>new Date(f.lt)}):""}</small></div>`).join(""):`<div class="card" style="text-align:center">Aucune discussion pour l'instant.<br><small>Ajoute des amis dans l'onglet « ➕ Ajouter » ou depuis le profil d'un joueur.</small></div>`}
 else if(DM.sub==="amis"){
  if(inc.length)h+=`<h3>Demandes reçues (${inc.length})</h3>`+inc.map(f=>`<div class="card dmrow"><div class="av">${dmAvatar(f)}</div><b style="flex:1">${esc(dmOName(f))}</b><button class="btn sm g" onclick="dmAccept('${f.id}')">✅</button><button class="btn sm w" onclick="dmRemove('${f.id}',true)">✖</button></div>`).join("");
  if(out.length)h+=`<h3>Demandes envoyées</h3>`+out.map(f=>`<div class="card dmrow"><div class="av">${dmAvatar(f)}</div><b style="flex:1">${esc(dmOName(f))}</b><small>en attente</small><button class="btn sm w" onclick="dmRemove('${f.id}',true)">Annuler</button></div>`).join("");
  h+=`<h3>Mes amis (${ok.length}/${DM_MAX_FRIENDS})</h3>`+(ok.length?ok.map(f=>`<div class="card dmrow"><div class="av">${dmAvatar(f)}</div><b style="flex:1">${esc(dmOName(f))}</b><button class="btn sm" onclick="dmOpen('${f.id}')">💬</button><button class="btn sm w" onclick="dmMenu('${f.id}')">⋯</button></div>`).join(""):`<div class="card" style="text-align:center">Pas encore d'amis.</div>`);
  h+=`<button class="btn w sm" onclick="dmLoadBlocks()">🚫 Joueurs bloqués${DM.blocks?" ("+DM.blocks.length+")":""}</button>`+(DM.blocks?DM.blocks.map(b=>`<div class="card dmrow"><b style="flex:1">${esc(b.name||"Joueur")}</b><button class="btn sm w" onclick="dmUnblock('${b.to}')">Débloquer</button></div>`).join(""):"")}
 else h+=`<div class="card"><b>Ajouter un ami</b><br><input id="dmsrch" style="text-transform:none;margin:4px 0" placeholder="Pseudo du joueur" maxlength="16"><button class="btn sm" onclick="dmSearch()">🔎 Chercher</button>${DM.msg?`<p style="font-size:13px">${esc(DM.msg)}</p>`:""}${DM.res.map((p,i)=>`<div class="lesson" style="padding:6px 0">${avatarOf(p,40)}<b style="flex:1">${esc(p.pseudo)}</b><button class="btn sm" onclick="dmAddFriend(DM.res[${i}])">➕ Demander</button></div>`).join("")}<button class="btn w sm" onclick="go('board')">🏆 Choisir dans le classement</button></div>`;
 return h}
const dmAvatar=f=>{const n=dmOName(f)||"?",h=[...n].reduce((x,c)=>x+c.charCodeAt(0),0)%360;return `<div style="width:44px;height:44px;border-radius:50%;background:hsl(${h},75%,78%);display:flex;align-items:center;justify-content:center;font-weight:900;font-size:20px;color:#fff">${esc(n[0].toUpperCase())}</div>`};
async function dmSearch(){const t=($("#dmsrch")||{}).value||"";DM.msg="";DM.res=[];if(t.trim().length<2){DM.msg="Écris au moins 2 lettres";return render()}
 try{DM.res=(await Cloud.search(t)).filter(p=>p.uid!==dmMe());DM.av=DM.av||{};DM.res.forEach(p=>DM.av[p.uid]=p.mascot);if(!DM.res.length)DM.msg="Aucun joueur trouvé"}catch(e){DM.msg="Recherche impossible"}render()}
async function dmAddFriend(p){if(!dmMe())return toast("Connecte-toi d'abord");if(!p||!p.uid)return;
 const ex=(DM.fr||[]).find(f=>dmOther(f)===p.uid);if(ex)return toast(ex.st==="ok"?"Vous êtes déjà amis 😊":"Une demande est déjà en cours");
 if((DM.fr||[]).filter(f=>f.st==="ok").length>=DM_MAX_FRIENDS)return toast("Limite de "+DM_MAX_FRIENDS+" amis atteinte");
 try{await Cloud.dmReq(p);FX.sound("tap");toast("💌 Demande envoyée à "+p.pseudo);DM.av=DM.av||{};DM.av[p.uid]=p.mascot;loadFriends(true)}catch(e){toast("Demande impossible (joueur indisponible ou règles non publiées)")}}
async function dmAccept(id){try{await Cloud.dmAccept(id);FX.sound("ok");toast("🎉 Vous êtes amis !")}catch(e){toast("Erreur")}}
async function dmRemove(id,quiet){if(!quiet&&!confirm("Retirer cet ami ? La discussion disparaît pour vous deux."))return;try{await Cloud.dmRemove(id);if(DM.pid===id){view=null}render()}catch(e){toast("Erreur")}}
function dmMenu(id){const f=DM.fr.find(x=>x.id===id);if(!f)return;const a=prompt("1 = Retirer cet ami\n2 = Bloquer "+dmOName(f)+"\n(annuler pour fermer)","");if(a==="1")dmRemove(id);else if(a==="2")dmBlock(id)}
async function dmBlock(id){const f=DM.fr.find(x=>x.id===id);if(!f||!confirm("Bloquer "+dmOName(f)+" ? Il/elle ne pourra plus t'écrire ni te redemander en ami."))return;try{await Cloud.dmBlock(dmOther(f),dmOName(f),id);DM.blocks=null;view=null;toast("🚫 Joueur bloqué");render()}catch(e){toast("Erreur")}}
async function dmLoadBlocks(){try{DM.blocks=await Cloud.dmBlocks()}catch(e){toast("Chargement impossible")}render()}
async function dmUnblock(uid){try{await Cloud.dmUnblock(uid);DM.blocks=await Cloud.dmBlocks();render()}catch(e){toast("Erreur")}}
/* ---- conversation ---- */
const dmCur=()=>(DM.fr||[]).find(f=>f.id===DM.pid);
function dmOpen(id){DM.pid=id;DM.msgs=null;DM.reply=null;DM.stk=false;DM.sel=null;view=vDMConv;dmWatch();render();dmStopConv();
 Cloud.isMuted().then(m=>{DM.muted=m;if(view===vDMConv)dmDraw()});
 DM.mun=Cloud.dmMsgs(id,(l,e)=>{if(!l){DM.err2="Impossible de charger (règles publiées ?)";dmDraw();return}DM.err2="";DM.msgs=l;dmDraw();dmMarkRead()})}
function dmMarkRead(){const f=dmCur();if(!f||!f.lf||f.lf===dmMe()||dmMyRead(f)>=f.lt)return;Cloud.dmRead(f.id,f.a===dmMe()).catch(()=>{})}
function vDMConv(){const f=dmCur();if(!f)return`<button class="btn w sm" onclick="back()">← Retour</button><div class="card" style="text-align:center">Discussion introuvable.</div>`;
 return`<div style="display:flex;gap:8px;align-items:center"><button class="btn w sm" style="margin:0" onclick="back()">←</button><div class="av">${dmAvatar(f)}</div><h3 style="margin:0;flex:1">${esc(dmOName(f))}</h3><button class="btn w sm" style="margin:0" onclick="dmMenu('${f.id}')">⋯</button></div>
 <div class="note" style="margin-top:8px">🔒 Messages privés gardés 30 jours. Touche un message pour répondre, signaler ou supprimer.</div>
 <div id="dmbox" class="chatbox"><div style="text-align:center;opacity:.6">Chargement…</div></div><div id="dmin"></div>`+(setTimeout(dmDraw,0),"")}
function dmDraw(){const el=$("#dmbox");if(!el)return;const f=dmCur();if(!f)return;const me=dmMe(),now=Date.now();
 if(DM.err2)return el.innerHTML=`<div class="card">${esc(DM.err2)}</div>`;
 const l=(DM.msgs||[]).filter(m=>!m.exp||ms(m.exp)>now),tr=dmTheirRead(f);
 const atBottom=el.scrollHeight-el.scrollTop-el.clientHeight<80;
 el.innerHTML=l.length?l.map(m=>{const mine=m.from===me,t=ms(m.at),sel=DM.sel===m.id;
  const body=m.stk?`<div style="font-size:54px;line-height:1">${mascotImg(m.stk)}</div>`:esc(m.text);
  return`<div class="dmm ${mine?"mine":""}" onclick="dmSel('${m.id}')"><div class="dmb">${m.rt?`<div class="dmq"><b>${esc(m.rn||"")}</b> ${esc(m.rt)}</div>`:""}${body}<small class="dmt">${hhmm(m.at)}${mine?(tr>=t?" ✓✓":" ✓"):""}</small></div>
  ${sel?`<div class="dmact"><button onclick="event.stopPropagation();dmReplyTo('${m.id}')">↩️ Répondre</button>${!mine?`<button onclick="event.stopPropagation();dmReport('${m.id}')">🚩 Signaler</button>`:`<button onclick="event.stopPropagation();dmDel('${m.id}')">🗑 Supprimer</button>`}</div>`:""}</div>`}).join(""):`<div style="text-align:center;opacity:.6;padding:20px">Aucun message. Dis bonjour ! 👋</div>`;
 if(atBottom||!el.dataset.init){el.scrollTop=el.scrollHeight;el.dataset.init=1}dmInput()}
function dmInput(){const el=$("#dmin");if(!el)return;
 if(S.banned)return el.innerHTML=`<div class="card" style="text-align:center">Ton profil est masqué par la modération.</div>`;
 if(DM.muted)return el.innerHTML=`<div class="card" style="text-align:center">🔇 Tu as été réduit au silence par la modération.</div>`;
 const rep=DM.reply?`<div class="dmq" style="margin:4px 0">↩️ ${esc(DM.reply.rn)} : ${esc(DM.reply.rt)} <button class="btn sm w" style="margin:0 0 0 6px;padding:2px 8px" onclick="DM.reply=null;dmInput()">✖</button></div>`:"";
 const st=DM.stk?`<div class="stk">${S.owned.filter(i=>{const x=item(i);return x&&x[0]==="mascot"}).map(i=>`<button onclick="dmSend('${i}')">${mascotImg(i)}</button>`).join("")}</div>`:"";
 const keep=$("#dmmsg"),v=keep?keep.value:"";
 el.innerHTML=rep+st+`<div style="display:flex;gap:6px"><button class="btn w sm" style="margin:0" onclick="DM.stk=!DM.stk;dmInput()">🎭</button><input id="dmmsg" maxlength="${DM_TXT}" style="text-transform:none;text-align:left;flex:1" placeholder="Ton message…" onkeydown="if(event.key==='Enter')dmSend()"><button class="btn sm" style="margin:0" onclick="dmSend()">Envoyer</button></div><div id="dmerr" style="font-size:13px;color:#d33;min-height:18px"></div>`;
 const i=$("#dmmsg");if(i&&v)i.value=v}
function dmSel(id){DM.sel=DM.sel===id?null:id;dmDraw()}
function dmReplyTo(id){const m=(DM.msgs||[]).find(x=>x.id===id),f=dmCur();if(!m)return;DM.reply={rt:m.stk?"🎭 sticker":m.text.slice(0,60),rn:m.from===dmMe()?"Toi":dmOName(f).slice(0,16)};DM.sel=null;dmDraw();const i=$("#dmmsg");if(i)i.focus()}
async function dmSend(stk){const f=dmCur();if(!f)return;const i=$("#dmmsg"),er=$("#dmerr");let text="";
 if(!stk){text=(i&&i.value)||"";const e=chatCheck(text,DM_TXT);if(e){if(er)er.textContent=e;return}}
 const wait=DM_CD-(Date.now()-DM.lastSend);if(wait>0){if(er)er.textContent="Doucement ! Attends 2 secondes.";return}
 if(er)er.textContent="";DM.lastSend=Date.now();const r=DM.reply;
 try{await Cloud.dmSend(f.id,{text:text.trim(),stk:stk||"",rt:r?r.rt:"",rn:r?r.rn:"",prev:stk?"🎭 sticker":text.trim().slice(0,40)});DM.reply=null;DM.stk=false;if(i)i.value="";FX.sound("tap");dmInput()}
 catch(x){if(er)er.textContent=x&&x.code==="permission-denied"?"Envoi refusé (bloqué, ami retiré ou règles non publiées)":"Envoi impossible (hors ligne ?)"}}
async function dmDel(id){DM.sel=null;if(!confirm("Supprimer ce message ?"))return;try{await Cloud.dmDelMsg(DM.pid,id)}catch(e){toast("Suppression impossible")}}
async function dmReport(id){DM.sel=null;const m=(DM.msgs||[]).find(x=>x.id===id),f=dmCur();if(!m||!f)return;if(!confirm("Signaler ce message de "+dmOName(f)+" à la modération ? Seul ce message sera transmis."))return;
 try{await Cloud.dmReport(f.id,m,dmOName(f));toast("🚩 Signalement envoyé, merci !")}catch(e){toast("Signalement impossible")}dmDraw()}
