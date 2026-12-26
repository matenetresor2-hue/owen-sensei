// ===== SALON DE CHAT — OTAKU ZONE =====
// Pour compléter le filtre : ajoute des mots (en minuscules, sans accents) dans cette liste.
const BADWORDS=["con","conne","connard","connasse","merde","putain","pute","salope","encule","enculer","nique","niquer","ntm","batard","fdp","pd","tg","bouffon","debile","abruti"];
const CHAT_COOLDOWN=10000,CHAT_MAX=200;
let CHT={msgs:null,err:"",muted:false,un:null};
const normTxt=t=>t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[0@]/g,m=>m==="0"?"o":"a").replace(/1/g,"i").replace(/3/g,"e").replace(/4/g,"a").replace(/\$/g,"s").replace(/5/g,"s").replace(/(.)\1{2,}/g,"$1$1");
function chatCheck(t,max){max=max||CHAT_MAX;t=t.trim();if(!t)return"Écris un message";if(t.length>max)return"Message trop long ("+max+" max)";
 if(/(https?:|www\.|[a-z0-9-]+\.(com|net|org|fr|io|me|cc|xyz|ly|gg|co|app|link|ru)\b|wa\.me|t\.me)/i.test(t))return"Les liens ne sont pas autorisés";
 const words=normTxt(t).split(/[^a-z]+/).filter(Boolean);const joined=words.join(" ");
 if(BADWORDS.some(b=>b.includes(" ")?joined.includes(b):words.includes(b)))return"Ton message contient un mot interdit";return""}
const chatOn=()=>window.Cloud&&Cloud.user();
const chatBtn=()=>chatOn()?`<button class="btn b" onclick="openChat()">💬 Salon OTAKU ZONE</button>`:"";
function openChat(){if(!chatOn())return toast("Connecte-toi (Profil) pour accéder au salon");CHT.msgs=null;CHT.err="";view=vChat;render();
 Cloud.isMuted().then(m=>{CHT.muted=m;if(view===vChat)updInput()});
 setTimeout(()=>{if(view!==vChat)return;chatStop();CHT.un=Cloud.chatListen((l,e)=>{if(!l){CHT.err="Impossible de charger le salon (règles publiées ?)";return drawMsgs()}CHT.err="";CHT.msgs=l;drawMsgs()})},0)}
function chatStop(){if(CHT.un){try{CHT.un()}catch(e){}CHT.un=null}}
const hhmm=t=>{try{const d=t&&t.toDate?t.toDate():new Date();return String(d.getHours()).padStart(2,"0")+":"+String(d.getMinutes()).padStart(2,"0")}catch(e){return""}};
function vChatRoot(){if(chatOn()&&CHSUB==="priv")return dmRoot();if(chatOn()&&CHSUB==="feed")return vFeed();if(CHSUB==="ai")return vSensei();if(chatOn()){setTimeout(()=>{if(tab==="chat"&&!view)openChat()},0);return topbar()+`<div class="card" style="text-align:center">Chargement…</div>`}
 return topbar()+`<h2>💬 Salon OTAKU ZONE</h2><div class="card" style="text-align:center"><div class="mascot" style="font-size:60px">💬</div><p>Connecte-toi pour rejoindre le salon et discuter avec les autres otakus.</p><button class="btn" onclick="go('me')">Se connecter</button></div>`}
function vChat(){return topbar()+chTabs()+`<h2>💬 Salon OTAKU ZONE</h2>
 <div class="note">📌 Sois respectueux. Pas de liens, d'insultes ni de spam. Les messages disparaissent après 7 jours. Les messages abusifs peuvent être signalés 🚩.</div>
 <div id="msgs" class="chatbox"><div style="text-align:center;opacity:.6">Chargement…</div></div><div id="cin"></div>`}
function updInput(){const el=$("#cin");if(!el)return;
 if(!isPrem())return el.innerHTML=`<div class="card" style="text-align:center">💎 Seuls les membres premium peuvent écrire.<br><small>Tu peux lire le salon librement.</small><br><button class="btn y sm" onclick="view=vPrem;render()">Devenir premium</button></div>`;
 if(S.banned)return el.innerHTML=`<div class="card" style="text-align:center">Ton profil est masqué par la modération.</div>`;
 if(CHT.muted)return el.innerHTML=`<div class="card" style="text-align:center">🔇 Tu as été réduit au silence par la modération.</div>`;
 if(el.querySelector("input"))return;
 el.innerHTML=`<div style="display:flex;gap:6px"><input id="cmsg" maxlength="${CHAT_MAX}" style="text-transform:none;text-align:left;flex:1" placeholder="Ton message…" onkeydown="if(event.key==='Enter')sendChat()"><button class="btn sm" style="margin:0" onclick="sendChat()">Envoyer</button></div><div id="cerr" style="font-size:13px;color:#d33;min-height:18px"></div>`}
function drawMsgs(){const el=$("#msgs");if(!el)return;updInput();
 if(CHT.err)return el.innerHTML=`<div class="card">${esc(CHT.err)}</div>`;
 const now=Date.now(),me=myUid(),adm=isAdm();
 const l=(CHT.msgs||[]).filter(m=>!m.expireAt||(m.expireAt.toMillis?m.expireAt.toMillis():now+1)>now);
 const atBottom=el.scrollHeight-el.scrollTop-el.clientHeight<80;
 el.innerHTML=l.length?l.map(m=>{const mine=m.uid===me,mi=item(m.mascot),b=m.badge&&item(m.badge);
  return`<div class="cm ${mine?"mine":""}"><div class="cav">${mascotImg(m.mascot)}</div><div class="cbd"><div class="chd"><b>${esc(nameOf(m.uid,m.pseudo))}</b><small> ${esc(m.rank||"")} · ${hhmm(m.at)}</small>
  <span class="cact">${!mine?`<button onclick="chatRep('${m.id}')" title="Signaler">🚩</button>`:""}${mine||adm?`<button onclick="chatDel('${m.id}')" title="Supprimer">🗑</button>`:""}${adm&&!mine?`<button onclick="chatMute('${m.uid}','${esc(m.pseudo).replace(/'/g,"")}')" title="Réduire au silence">🔇</button>`:""}</span></div><div>${esc(m.text)}</div></div></div>`}).join(""):`<div style="text-align:center;opacity:.6">Aucun message pour l'instant. Sois le premier !</div>`;
 if(atBottom||!el.dataset.init){el.scrollTop=el.scrollHeight;el.dataset.init=1}typeof nmFlush==="function"&&nmFlush(drawMsgs)}
async function sendChat(){const i=$("#cmsg"),er=$("#cerr");if(!i)return;const t=i.value;let e=chatCheck(t);
 const wait=CHAT_COOLDOWN-(Date.now()-(window.lastMsg||0));if(!e&&wait>0)e="Attends encore "+Math.ceil(wait/1000)+" s";
 if(e){er.textContent=e;return}er.textContent="";i.disabled=true;
 try{await Cloud.chatSend({text:t.trim(),rank:rankName(S.total)});window.lastMsg=Date.now();i.value="";FX.sound("tap")}
 catch(x){er.textContent=x&&x.code==="permission-denied"?"Envoi refusé (silence, masquage ou règles non publiées)":"Envoi impossible (hors ligne ?)"}
 i.disabled=false;i.focus()}
async function chatDel(id){if(!confirm("Supprimer ce message ?"))return;try{await Cloud.chatDelete(id)}catch(e){toast("Suppression impossible")}}
async function chatRep(id){const m=(CHT.msgs||[]).find(x=>x.id===id);if(!m)return;if(!confirm("Signaler le message de "+m.pseudo+" ?"))return;const e=await Cloud.chatReport(m);toast(e||"🚩 Signalement envoyé, merci !")}
async function chatMute(uid,ps){if(!confirm("Réduire "+ps+" au silence ?"))return;try{await Cloud.mute(uid,ps);toast("🔇 "+ps+" ne peut plus écrire")}catch(e){toast("Erreur")}}
