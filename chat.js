// ===== SALON DE CHAT — OTAKU ZONE =====
// Pour compléter le filtre : ajoute des mots (en minuscules, sans accents) dans cette liste.
const BADWORDS=["con","conne","connard","connasse","merde","putain","pute","salope","encule","enculer","nique","niquer","ntm","batard","fdp","pd","tg","bouffon","debile","abruti"];
const CHAT_COOLDOWN=10000,CHAT_MAX=200;
let CHT={msgs:null,err:"",muted:false,un:null,meta:null};
const CHROOMS=[["general","🌍","Général","Discussions libres entre otakus."],["anime","🎌","Anime","Parle de tes animes et mangas préférés (sans spoilers !)."],["japonais","🗾","Japonais","Questions et pratique du japonais."],["jeux","🎮","Jeux","Organise des parties et partage tes scores."],["entraide","🤝","Entraide","Un souci avec l'app ? Demande de l'aide ici."]];
let CHROOM="general";const croom=()=>CHROOM;
const normTxt=t=>t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[0@]/g,m=>m==="0"?"o":"a").replace(/1/g,"i").replace(/3/g,"e").replace(/4/g,"a").replace(/\$/g,"s").replace(/5/g,"s").replace(/(.)\1{2,}/g,"$1$1");
function chatCheck(t,max){max=max||CHAT_MAX;t=t.trim();if(!t)return"Écris un message";if(t.length>max)return"Message trop long ("+max+" max)";
 if(/(https?:|www\.|[a-z0-9-]+\.(com|net|org|fr|io|me|cc|xyz|ly|gg|co|app|link|ru)\b|wa\.me|t\.me)/i.test(t))return"Les liens ne sont pas autorisés";
 const words=normTxt(t).split(/[^a-z]+/).filter(Boolean);const joined=words.join(" ");
 if(BADWORDS.some(b=>b.includes(" ")?joined.includes(b):words.includes(b)))return"Ton message contient un mot interdit";return""}
const chatOn=()=>window.Cloud&&Cloud.user();
const chatBtn=()=>chatOn()?`<button class="btn b" onclick="openChat()">💬 Salon OTAKU ZONE</button>`:"";
function chRoom(r){CHROOM=r;openChat()}
function openChat(){if(!chatOn())return toast("Connecte-toi (Profil) pour accéder au salon");CHT.msgs=null;CHT.err="";CHT.meta=null;CHT.rp=null;view=vChat;render();Cloud.chatMeta&&Cloud.chatMeta(CHROOM).then(m=>{CHT.meta=m;if(view===vChat)drawPin()}).catch(()=>{});
 Cloud.isMuted().then(m=>{CHT.muted=m;if(view===vChat)updInput()});
 setTimeout(()=>{if(view!==vChat)return;chatStop();CHT.un=Cloud.chatListen((l,e)=>{if(!l){CHT.err="Impossible de charger le salon (règles publiées ?)";return drawMsgs()}CHT.err="";CHT.msgs=l;drawMsgs()},CHROOM)},0)}
function chatStop(){if(CHT.un){try{CHT.un()}catch(e){}CHT.un=null}}
const hhmm=t=>{try{const d=t&&t.toDate?t.toDate():new Date();return String(d.getHours()).padStart(2,"0")+":"+String(d.getMinutes()).padStart(2,"0")}catch(e){return""}};
function vChatRoot(){if(chatOn()&&CHSUB==="priv")return dmRoot();if(chatOn()&&CHSUB==="feed")return vFeed();if(CHSUB==="ai")return vSensei();if(chatOn()){setTimeout(()=>{if(tab==="chat"&&!view)openChat()},0);return topbar()+`<div class="card" style="text-align:center">Chargement…</div>`}
 return topbar()+`<h2>💬 Salon OTAKU ZONE</h2><div class="card" style="text-align:center"><div class="mascot" style="font-size:60px">💬</div><p>Connecte-toi pour rejoindre le salon et discuter avec les autres otakus.</p><button class="btn" onclick="go('me')">Se connecter</button></div>`}
const chRoomInfo=()=>CHROOMS.find(r=>r[0]===CHROOM)||CHROOMS[0];
function vChat(){const ri=chRoomInfo();return topbar()+chTabs()+`<div class="chips2">${CHROOMS.map(r=>`<button class="btn sm ${r[0]===CHROOM?"":"w"}" style="width:auto;white-space:nowrap" onclick="chRoom('${r[0]}')">${r[1]} ${r[2]}</button>`).join("")}</div><h2 style="margin:4px 0">${ri[1]} ${ri[2]}</h2>
 <div id="cpin"></div>
 <div class="note">📌 ${ri[3]} Sois respectueux. Pas de liens, d'insultes ni de spam. Les messages disparaissent après 7 jours. Les messages abusifs peuvent être signalés 🚩.</div>
 <div id="msgs" class="chatbox"><div style="text-align:center;opacity:.6">Chargement…</div></div><div id="cin"></div>`+(setTimeout(drawPin,0),"")}
function drawPin(){const el=$("#cpin");if(!el)return;const m=CHT.meta||{};let h="";
 if(m.pin)h+=`<div class="card pinb">📌 <b>Message épinglé</b>${m.pby?` <small>par ${esc(m.pby)}</small>`:""}<br>${esc(m.pin)}</div>`;
 if(m.slow>0)h+=`<div class="note" style="margin:4px 0">🐢 Mode lent : 1 message toutes les ${m.slow} s dans ce salon.</div>`;
 if(isAdm())h+=`<div class="row2"><button class="btn sm w" onclick="chPinSet()">📌 Épingler</button><button class="btn sm w" ${m.pin?"":"disabled"} onclick="chPinClear()">✖ Retirer</button><button class="btn sm w" onclick="chSlowSet()">🐢 Mode lent</button></div>`;
 el.innerHTML=h}
async function chMetaSave(o){try{await Cloud.chatMetaSet(CHROOM,o);CHT.meta=Object.assign({},CHT.meta,o);drawPin();toast("✅ Enregistré")}catch(e){toast("Action impossible (règles publiées ?)")}}
function chPinSet(){const t=prompt("Texte à épingler (200 lettres max)","");if(!t||!t.trim())return;chMetaSave({pin:t.trim().slice(0,200),pby:S.name.slice(0,16)})}
function chPinMsg(id){const m=(CHT.msgs||[]).find(x=>x.id===id);if(m&&confirm("Épingler ce message ?"))chMetaSave({pin:m.text.slice(0,200),pby:String(m.pseudo).slice(0,16)})}
function chPinClear(){chMetaSave({pin:"",pby:""})}
function chSlowSet(){const v=prompt("Mode lent : secondes entre deux messages (0 = désactivé, 10 à 300)",String((CHT.meta&&CHT.meta.slow)||0));if(v===null)return;const n=Math.max(0,Math.min(300,parseInt(v)||0));chMetaSave({slow:n})}
function updInput(){const el=$("#cin");if(!el)return;
 if(!isPrem())return el.innerHTML=`<div class="card" style="text-align:center">💎 Seuls les membres premium peuvent écrire.<br><small>Tu peux lire le salon librement.</small><br><button class="btn y sm" onclick="view=vPrem;render()">Devenir premium</button></div>`;
 if(S.banned)return el.innerHTML=`<div class="card" style="text-align:center">Ton profil est masqué par la modération.</div>`;
 if(CHT.muted)return el.innerHTML=`<div class="card" style="text-align:center">🔇 Tu as été réduit au silence par la modération.</div>`;
 if(el.querySelector("input"))return;
 el.innerHTML=`<div id="v3cp"></div><div style="display:flex;gap:6px"><button class="btn w sm" style="margin:0" onclick="v3ChToggle()">🎭</button><input id="cmsg" maxlength="${CHAT_MAX}" style="text-transform:none;text-align:left;flex:1" placeholder="Ton message…" onkeydown="if(event.key==='Enter')sendChat()"><button class="btn sm" style="margin:0" onclick="sendChat()">Envoyer</button></div><div id="cerr" style="font-size:13px;color:#d33;min-height:18px"></div>`}
function drawMsgs(){const el=$("#msgs");if(!el)return;updInput();
 if(CHT.err)return el.innerHTML=`<div class="card">${esc(CHT.err)}</div>`;
 const now=Date.now(),me=myUid(),adm=isAdm();
 const l=(CHT.msgs||[]).filter(m=>!m.expireAt||(m.expireAt.toMillis?m.expireAt.toMillis():now+1)>now);
 const atBottom=el.scrollHeight-el.scrollTop-el.clientHeight<80;
 el.innerHTML=l.length?chRows(l):`<div style="text-align:center;opacity:.6">Aucun message pour l'instant. Sois le premier !</div>`;
 if(atBottom||!el.dataset.init){el.scrollTop=el.scrollHeight;el.dataset.init=1}el.onscroll=()=>chScroll(el);chScroll(el);typeof nmFlush==="function"&&nmFlush(drawMsgs)}
async function sendChat(){const i=$("#cmsg"),er=$("#cerr");if(!i)return;const t=i.value;let e=chatCheck(t);
 const wait=Math.max(CHAT_COOLDOWN,((CHT.meta&&CHT.meta.slow)||0)*1000)-(Date.now()-(window.lastMsg||0));if(!e&&wait>0)e="Attends encore "+Math.ceil(wait/1000)+" s";
 if(e){er.textContent=e;return}er.textContent="";i.disabled=true;
 try{await Cloud.chatSend({text:t.trim(),rank:rankName(S.total)},CHROOM);window.lastMsg=Date.now();i.value="";FX.sound("tap")}
 catch(x){er.textContent=x&&x.code==="permission-denied"?"Envoi refusé (silence, masquage ou règles non publiées)":"Envoi impossible (hors ligne ?)"}
 i.disabled=false;i.focus()}
async function chatDel(id){if(!confirm("Supprimer ce message ?"))return;try{await Cloud.chatDelete(id,CHROOM)}catch(e){toast("Suppression impossible")}}
async function chatRep(id){const m=(CHT.msgs||[]).find(x=>x.id===id);if(!m)return;if(!confirm("Signaler le message de "+m.pseudo+" ?"))return;const e=await Cloud.chatReport(Object.assign({},m,{room:CHROOM}));toast(e||"🚩 Signalement envoyé, merci !")}
async function chatMute(uid,ps){if(!confirm("Réduire "+ps+" au silence ?"))return;try{await Cloud.mute(uid,ps);toast("🔇 "+ps+" ne peut plus écrire")}catch(e){toast("Erreur")}}
