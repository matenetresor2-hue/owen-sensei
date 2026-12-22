// ===== CADEAUX, REVENTE, BADGES DE GÉNÉROSITÉ — Owen Sensei =====
const HONOR={h1:[1,10],h2:[3,30],h3:[10,80],h4:[25,200],h5:[50,500]}; // [cadeaux acceptés, points à la conversion]
const RESELL=0.5,GIFT_DAY=3,GIFT_MSG=100,SLOTS=6;
let GF={list:null,todo:0,err:"",load:false},GS={item:"",to:null,msg:"",res:[],qmsg:"",busy:false};
const giftable=x=>x[4]>0&&!x[7];
const gUid=()=>window.Cloud&&Cloud.user()?Cloud.user().uid:null;
const gExp=g=>Date.now()>g.exp;
const gSec=g=>g.created&&g.created.seconds?g.created.seconds:Date.now()/1e3;
function giftsLeft(){return S.giftDay&&S.giftDay.d===today()?Math.max(0,GIFT_DAY-S.giftDay.n):GIFT_DAY}
function fixSlots(){if(!Array.isArray(S.slots))S.slots=[];while(S.slots.length<SLOTS)S.slots.push("");S.slots=S.slots.slice(0,SLOTS).map(x=>S.owned.includes(x)?x:"");
 if(S.eq.badge&&S.owned.includes(S.eq.badge)&&!S.slots.includes(S.eq.badge)){const k=S.slots.indexOf("");if(k>=0)S.slots[k]=S.eq.badge}
 S.eq.badge=S.slots[0]||"";S.gotGift=S.gotGift||{};S.hconv=S.hconv||{}}
// ----- cases de badges -----
function slotsHTML(arr,inter){arr=(arr||[]).slice(0,SLOTS);while(arr.length<SLOTS)arr.push("");
 return`<div class="slots">${arr.map((id,i)=>{const b=id&&item(id);return`<div class="slot ${b?"f":""}" ${inter?`onclick="openSlot(${i})"`:""} title="${b?esc(b[2]):""}">${b?b[3]:""}</div>`}).join("")}</div>`}
function openSlot(i){view=()=>vSlot(i);render()}
function vSlot(i){fixSlots();const id=S.slots[i],b=id&&item(id);
 let h=`<button class="btn w sm" onclick="view=null;render()">← Retour</button><h2>Case ${i+1}</h2>`;
 if(b){h+=`<div class="card" style="text-align:center"><div style="font-size:60px">${b[3]}</div><b>${esc(b[2])}</b><br><span class="tag r-${b[5]}">${b[5]}</span>
  <button class="btn w" onclick="removeBadge(${i})">Retirer de la case</button>${HONOR[id]?`<button class="btn y" onclick="convertBadge('${id}')">♻️ Convertir en ${HONOR[id][1]} pts (définitif)</button>`:""}</div>`}
 else{const av=SHOP.filter(x=>x[0]==="badge"&&S.owned.includes(x[1])&&!S.slots.includes(x[1]));
  h+=av.length?`<p>Choisis un badge à placer :</p>`+av.map(x=>`<div class="card lesson"><div class="ic">${x[3]}</div><div style="flex:1"><b>${esc(x[2])}</b><br><span class="tag r-${x[5]}">${x[5]}</span></div><button class="btn sm" onclick="placeBadge('${x[1]}',${i})">Placer</button></div>`).join(""):`<div class="card">Tu n'as aucun badge libre. Achète-en dans la boutique ou gagne-en en offrant des cadeaux 🎁</div>`}
 return h}
function placeBadge(id,i){fixSlots();if(S.slots.includes(id))return;const k=(i==null)?S.slots.indexOf(""):i;if(k<0)return toast("Cases pleines : retire un badge d'abord");
 S.slots[k]=id;S.eq.badge=S.slots[0]||"";save();FX.sound("coin");view=null;render()}
function removeBadge(i){fixSlots();S.slots[i]="";S.eq.badge=S.slots[0]||"";save();view=null;render()}
function convertBadge(id){const h=HONOR[id];if(!h||!S.owned.includes(id))return;const b=item(id);
 if(!confirm("Convertir « "+b[2]+" » en "+h[1]+" points ? Le badge disparaît définitivement."))return;
 S.owned=S.owned.filter(x=>x!==id);S.hconv[id]=1;S.slots=S.slots.map(x=>x===id?"":x);S.eq.badge=S.slots[0]||"";S.pts+=h[1];save();FX.sound("coin");toast("+"+h[1]+" points ♻️");view=null;render()}
function toggleBadge(id){fixSlots();const k=S.slots.indexOf(id);if(k>=0)removeBadge(k);else placeBadge(id,null)}
// ----- revente d'un cadeau reçu -----
const sellValue=id=>Math.floor(item(id)[4]*RESELL);
function sellGift(id){const x=item(id);if(!x||!S.gotGift[id])return;if(!confirm("Revendre « "+x[2]+" » pour "+sellValue(id)+" points ?"))return;
 S.owned=S.owned.filter(o=>o!==id);delete S.gotGift[id];if(S.eq[x[0]]===id)S.eq[x[0]]=x[0]==="mascot"?"cat":"";fixSlots();S.pts+=sellValue(id);save();FX.sound("coin");toast("+"+sellValue(id)+" points 💰");render()}
// ----- chargement des cadeaux -----
async function loadGifts(quiet){const me=gUid();if(!me)return;if(!quiet){GF.load=true;GF.err="";if(view===vGifts)render()}
 try{const l=(await Cloud.gifts()).sort((a,b)=>gSec(b)-gSec(a));fixSlots();
  for(const g of l){if(g.from===me&&!g.refunded&&(g.status==="declined"||(g.status==="pending"&&gExp(g)))){const it=item(g.item);
    try{await Cloud.giftUpdate(g.id,{refunded:true});g.refunded=true;if(it){S.pts+=it[4];save();toast("🎁 Cadeau non accepté : "+it[4]+" pts remboursés")}}catch(e){}}}
  const sent=new Set(l.filter(g=>g.from===me&&g.status==="accepted").map(g=>g.to));GF.sent=sent.size;
  for(const hid of Object.keys(HONOR))if(sent.size>=HONOR[hid][0]&&!S.owned.includes(hid)&&!S.hconv[hid]){S.owned.push(hid);const b=item(hid);
    const k=S.slots.indexOf("");if(k>=0)S.slots[k]=hid;S.eq.badge=S.slots[0]||"";save();toast("🏅 Nouveau badge : "+b[2]+" ("+b[5]+") !");FX.sound("rank");FX.burst("big",90)}
  GF.list=l;GF.todo=l.filter(g=>g.to===me&&g.status==="pending"&&!gExp(g)).length}
 catch(e){GF.err="Impossible de charger les cadeaux. Vérifie ta connexion."}
 GF.load=false;if(view===vGifts)render();else if(!view&&(tab==="home"||tab==="me"))render()}
const giftBtn=()=>gUid()?`<button class="btn b" onclick="openGifts()">🎁 Cadeaux${GF.todo?" <b>("+GF.todo+" à ouvrir)</b>":""}</button>`:"";
function openGifts(){view=vGifts;GF.list=null;render();loadGifts()}
function gRow(g,me){const it=item(g.item),mine=g.from===me,opp=mine?g.toPseudo:g.fromPseudo;let st="",act="";
 const label=it?(it[0]==="mascot"?mascotImg(it[1]):it[3])+" "+esc(it[2]):"Objet";
 if(g.status==="accepted")st=mine?"✅ Accepté":"✅ Reçu";
 else if(g.status==="declined")st=mine?"🚫 Refusé (remboursé)":"🚫 Refusé";
 else if(gExp(g))st="⌛ Expiré"+(mine?" (remboursé)":"");
 else if(mine)st="⏳ En attente de "+esc(opp);
 else{st="🎁 À ouvrir";act=`<button class="btn sm" onclick="acceptGift('${g.id}')">Accepter</button> <button class="btn w sm" onclick="declineGift('${g.id}')">Refuser</button>`}
 return`<div class="card"><b>${label}</b> <small>${mine?"→ "+esc(opp):"de "+esc(opp)}</small>${g.msg?`<div class="note">« ${esc(g.msg)} »</div>`:""}${st}<br>${act}</div>`}
function vGifts(){const me=gUid();
 if(!me)return`<button class="btn w sm" onclick="go('home')">← Retour</button><div class="card">Connecte-toi pour offrir et recevoir des cadeaux.</div>`;
 let h=`<button class="btn w sm" onclick="go('home')">← Retour</button><h2>🎁 Cadeaux</h2>
 <button class="btn" onclick="giftFor('')">🎁 Offrir un cadeau</button><p style="font-size:13px;margin:.2em 0">Il te reste <b>${giftsLeft()}</b> cadeau(x) à envoyer aujourd'hui.${GF.sent!=null?` Cadeaux acceptés par des joueurs différents : <b>${GF.sent}</b>.`:""}</p>`;
 if(GF.err)return h+`<div class="card">${esc(GF.err)}</div><button class="btn w" onclick="loadGifts()">Réessayer</button>`;
 if(!GF.list)return h+`<div class="card" style="text-align:center">Chargement…</div>`;
 const todo=GF.list.filter(g=>g.to===me&&g.status==="pending"&&!gExp(g)),rest=GF.list.filter(g=>!todo.includes(g));
 if(todo.length)h+=`<h3>À ouvrir (${todo.length})</h3>`+todo.map(g=>gRow(g,me)).join("");
 h+=`<h3>Historique</h3>`+(rest.length?rest.map(g=>gRow(g,me)).join(""):`<div class="card">Aucun cadeau pour l'instant.</div>`);return h}
async function acceptGift(id){const g=GF.list.find(x=>x.id===id);if(!g)return;if(gExp(g))return toast("Ce cadeau a expiré");const it=item(g.item);if(!it)return toast("Objet inconnu");
 if(S.owned.includes(it[1]))return toast("Tu as déjà cet objet : refuse le cadeau pour rembourser "+g.fromPseudo);
 try{await Cloud.giftUpdate(id,{status:"accepted"})}catch(e){return toast("Impossible d'accepter (connexion ?)")}
 S.owned.push(it[1]);S.gotGift[it[1]]=1;save();FX.sound("win");FX.burst("big",90);toast("🎁 "+it[2]+" reçu !"+(it[6]&&!isPrem()?" (premium requis pour l'utiliser)":""));loadGifts(true).then(()=>{if(view===vGifts)render()})}
async function declineGift(id){if(!confirm("Refuser ce cadeau ? L'expéditeur sera remboursé."))return;try{await Cloud.giftUpdate(id,{status:"declined"})}catch(e){toast("Erreur")}loadGifts()}
// ----- envoyer un cadeau -----
function giftFor(id,to){GS={item:id||"",to:to||null,msg:"",res:[],qmsg:"",busy:false};view=vGiftNew;render()}
function syncGS(){const m=$("#gm");if(m)GS.msg=m.value}
function vGiftNew(){const items=SHOP.filter(giftable),x=GS.item&&item(GS.item);
 return`<button class="btn w sm" onclick="openGifts()">← Retour</button><h2>🎁 Offrir un cadeau</h2>
 <div class="card"><b>1. L'objet</b><select id="gi" style="width:100%;padding:11px;border-radius:12px;border:2px solid #f3d3e3;font-size:16px;margin-top:6px" onchange="syncGS();GS.item=this.value;render()"><option value="">— Choisir —</option>${items.map(i=>`<option value="${i[1]}" ${i[1]===GS.item?"selected":""}>${i[0]==="frame"||i[0]==="bg"?"🎨":i[3]} ${esc(i[2])} — ${i[4]} pts${i[6]?" 💎":""}</option>`).join("")}</select>
 ${x&&x[6]?`<p style="font-size:12px;margin:.3em 0">💎 Objet premium : le destinataire ne pourra l'utiliser que s'il est premium.</p>`:""}</div>
 <div class="card"><b>2. Le destinataire</b>${GS.to?`<p style="margin:.4em 0"><b>${esc(GS.to.pseudo)}</b> <button class="btn w sm" onclick="syncGS();GS.to=null;render()">Changer</button></p>`:`<input id="gq" style="text-transform:none;margin:6px 0" placeholder="Pseudo du joueur (majuscules comptent)" maxlength="16"><button class="btn sm" onclick="gSearch()">🔎 Chercher</button>
 ${GS.qmsg?`<p style="font-size:13px">${esc(GS.qmsg)}</p>`:""}${(GS.res||[]).map((p,i)=>`<div class="lesson" style="padding:6px 0">${avatarOf(p,40)}<b style="flex:1">${esc(p.pseudo)}</b><button class="btn sm" onclick="syncGS();GS.to=GS.res[${i}];render()">Choisir</button></div>`).join("")}`}</div>
 <div class="card"><b>3. Un petit mot (facultatif)</b><textarea id="gm" maxlength="${GIFT_MSG}" style="min-height:60px;font-size:15px" placeholder="Ex : Bravo pour ton grade !">${esc(GS.msg)}</textarea></div>
 <button class="btn y" onclick="sendGift()">🎁 Offrir ${x?"pour "+x[4]+" pts":""}</button>
 <p style="font-size:12px">Le destinataire a 7 jours pour accepter. S'il refuse ou ne répond pas, tu es remboursé. Il te reste ${giftsLeft()} cadeau(x) aujourd'hui.</p>`}
async function gSearch(){const t=(($("#gq")||{}).value||"").trim();syncGS();GS.res=[];GS.qmsg="";if(t.length<2){GS.qmsg="Écris au moins 2 lettres";return render()}
 try{GS.res=(await Cloud.search(t)).filter(p=>p.uid!==gUid());if(!GS.res.length)GS.qmsg="Aucun joueur trouvé"}catch(e){GS.qmsg="Recherche impossible"}render()}
async function sendGift(){syncGS();const x=GS.item&&item(GS.item);if(!x||!giftable(x))return toast("Choisis un objet");if(!GS.to)return toast("Choisis un destinataire");if(GS.busy)return;
 if(giftsLeft()<=0)return toast("Limite de "+GIFT_DAY+" cadeaux par jour atteinte");if(S.pts<x[4])return toast("Il te manque "+(x[4]-S.pts)+" points");
 if(GS.msg.trim()){const e=chatCheck(GS.msg);if(e)return toast(e)}
 GS.busy=true;S.pts-=x[4];save();
 try{await Cloud.giftSend(GS.to,x[1],GS.msg.trim());S.giftDay={d:today(),n:(S.giftDay&&S.giftDay.d===today()?S.giftDay.n:0)+1};save();FX.sound("coin");FX.burst("sakura",70);toast("🎁 Cadeau envoyé à "+GS.to.pseudo+" !");GS.busy=false;openGifts()}
 catch(e){S.pts+=x[4];save();GS.busy=false;toast(e&&e.code==="permission-denied"?"Envoi refusé (silence, masquage ou règles non publiées)":"Envoi impossible, points rendus")}}

function giftBtns(x){let h="";if(S.gotGift&&S.gotGift[x[1]]&&S.owned.includes(x[1]))h+=`<br><small>🎁 Reçu en cadeau</small><br><button class="btn y sm" onclick="sellGift('${x[1]}')">💰 Revendre ${sellValue(x[1])} pts</button>`;
 if(giftable(x)&&gUid())h+=`<br><button class="btn w sm" onclick="giftFor('${x[1]}')">🎁 Offrir</button>`;return h}
