/* ===== MESSAGES+ : réactions, modification, mentions, explication par le Sensei, dates ===== */
const RXS=["💖","😂","👍","😮","😢"],EDIT_MS=15*60*1000;
const dayKey=t=>{const d=new Date(t);return d.getFullYear()+"-"+d.getMonth()+"-"+d.getDate()};
const dayLbl=t=>{const d=new Date(t),n=new Date(),k=dayKey(t);if(k===dayKey(n))return"Aujourd'hui";if(k===dayKey(n-864e5))return"Hier";return d.getDate()+" "+["janv.","févr.","mars","avr.","mai","juin","juil.","août","sept.","oct.","nov.","déc."][d.getMonth()]};
const mentionMe=t=>{try{return S.name&&String(t).toLowerCase().includes("@"+S.name.toLowerCase())}catch(e){return false}};
function mentionFmt(t){return esc(t).replace(/(^|\s)(@[^\s<]{2,16})/g,(a,p,m)=>`${p}<span class="mn ${S.name&&m.slice(1).toLowerCase()===S.name.toLowerCase()?"mnme":""}">${m}</span>`)}
function rxBar(m,k){const r=m.rx||{},c={};Object.values(r).forEach(e=>{c[e]=(c[e]||0)+1});const me=myUid(),ks=Object.keys(c);if(!ks.length)return"";
 return`<div class="rxr">${ks.map(e=>`<span class="rxc ${r[me]===e?"on":""}" onclick="event.stopPropagation();rxTap('${k}','${m.id}','${e}')">${e} ${c[e]}</span>`).join("")}</div>`}
const rxPick=(k,id)=>`<div class="rxp">${RXS.map(e=>`<button onclick="event.stopPropagation();rxTap('${k}','${id}','${e}')">${e}</button>`).join("")}</div>`;
async function rxTap(k,id,e){const list=k==="c"?CHT.msgs:DM.msgs,m=(list||[]).find(x=>x.id===id);if(!m)return;const mine=(m.rx||{})[myUid()]===e;
 try{if(k==="c"){CHT.rp=null;await Cloud.chatReact(id,mine?null:e,CHROOM)}else{DM.rp=null;await Cloud.dmReact(DM.pid,id,mine?null:e)}FX.sound("tap")}catch(x){toast("Réaction impossible")}}
function chRp(id){CHT.rp=CHT.rp===id?null:id;drawMsgs()}
function dmRp(id){DM.rp=DM.rp===id?null:id;dmDraw()}
function chMention(n){const i=$("#cmsg");if(!i)return;i.value=(i.value+" @"+n+" ").trimStart();i.focus()}
function aiExplain(text){if(typeof aiUrl!=="function"||!aiUrl())return toast("Le Sensei IA n'est pas disponible");if(!isPrem()&&!isAdm())return toast("💎 Réservé aux membres premium");
 CHSUB="ai";view=null;tab="chat";render();setTimeout(()=>{const e=$("#aii");if(e){e.value="Explique ce message : « "+String(text).slice(0,250)+" »";aiSend()}},150)}
const canExplain=()=>typeof aiUrl==="function"&&aiUrl()&&(isPrem()||isAdm());
const canEdit=m=>m.at&&Date.now()-ms(m.at)<EDIT_MS;
function chScroll(el){const g=el.querySelector(".gobw");if(g)g.style.display=el.scrollHeight-el.scrollTop-el.clientHeight<120?"none":""}
function chDown(b){const el=b.closest(".chatbox");if(el){el.scrollTop=el.scrollHeight}}
const gobHtml=()=>`<div class="gobw" style="display:none"><button class="gob" onclick="chDown(this)">⬇️</button></div>`;
/* --- salon --- */
function chRows(l){const me=myUid(),adm=isAdm();let last="";
 return l.map(m=>{const mine=m.uid===me,t=ms(m.at),nm=nameOf(m.uid,m.pseudo);let pre="";const dk=dayKey(t);if(dk!==last){pre=`<div class="dsep">${dayLbl(t)}</div>`;last=dk}
  return pre+`<div class="cm ${mine?"mine":""}"><div class="cav">${mascotImg(m.mascot)}</div><div class="cbd"><div class="chd"><b class="nmt" data-p="${esc(nm)}" onclick="chMention(this.dataset.p)">${esc(nm)}</b><small> ${esc(m.rank||"")} · ${hhmm(m.at)}${m.ed?" · modifié":""}</small>
  <span class="cact"><button onclick="chRp('${m.id}')" title="Réagir">😊</button>${mine&&canEdit(m)?`<button onclick="chEdit('${m.id}')" title="Modifier">✏️</button>`:""}${canExplain()?`<button onclick="aiExplain(CHT.msgs.find(x=>x.id==='${m.id}').text)" title="Expliquer">🤖</button>`:""}${!mine?`<button onclick="chatRep('${m.id}')" title="Signaler">🚩</button>`:""}${mine||adm?`<button onclick="chatDel('${m.id}')" title="Supprimer">🗑</button>`:""}${adm?`<button onclick="chPinMsg('${m.id}')" title="Épingler">📌</button>`:""}${adm&&!mine?`<button onclick="chatMute('${m.uid}','${esc(m.pseudo).replace(/'/g,"")}')" title="Réduire au silence">🔇</button>`:""}</span></div>
  <div class="${mentionMe(m.text)?"mmark":""}">${mentionFmt(m.text)}</div>${rxBar(m,"c")}${CHT.rp===m.id?rxPick("c",m.id):""}</div></div>`}).join("")+gobHtml()}
async function chEdit(id){const m=(CHT.msgs||[]).find(x=>x.id===id);if(!m)return;const t=prompt("Modifier ton message",m.text);if(t===null||t.trim()===m.text)return;const e=chatCheck(t);if(e)return toast(e);
 try{await Cloud.chatEdit(id,t.trim(),CHROOM);toast("✏️ Message modifié")}catch(x){toast("Modification impossible (plus de 15 min ?)")}}
/* --- privé --- */
function dmRows(l,f){const me=dmMe(),tr=dmTheirRead(f),nf=DM.nf||0;let last="",shown=false;
 return l.map(m=>{const mine=m.from===me,t=ms(m.at),sel=DM.sel===m.id;let pre="";const dk=dayKey(t);if(dk!==last){pre+=`<div class="dsep">${dayLbl(t)}</div>`;last=dk}if(!shown&&!mine&&nf&&t>nf){pre+=`<div class="nsep">Nouveaux messages</div>`;shown=true}
  const body=(f.grp&&!mine?`<b class="gfn">${esc(nameOf(m.from,m.fn||"Joueur"))}</b>`:"")+(m.stk?`<div style="font-size:54px;line-height:1">${mascotImg(m.stk)}</div>`:mentionFmt(m.text)+phHtml(m,mine));
  return pre+`<div class="dmm ${mine?"mine":""}" onclick="dmSel('${m.id}')"><div class="dmb">${m.rt?`<div class="dmq"><b>${esc(m.rn||"")}</b> ${esc(m.rt)}</div>`:""}${body}<small class="dmt">${m.ed?"modifié · ":""}${hhmm(m.at)}${mine&&!f.grp?(tr>=t?" ✓✓":" ✓"):""}</small></div>${rxBar(m,"d")}${DM.rp===m.id?rxPick("d",m.id):""}
  ${sel?`<div class="dmact"><button onclick="event.stopPropagation();dmRp('${m.id}')">😊 Réagir</button><button onclick="event.stopPropagation();dmReplyTo('${m.id}')">↩️ Répondre</button>${!m.stk&&m.text&&canExplain()?`<button onclick="event.stopPropagation();aiExplain(DM.msgs.find(x=>x.id==='${m.id}').text)">🤖 Expliquer</button>`:""}${!mine?`<button onclick="event.stopPropagation();dmReport('${m.id}')">🚩 Signaler</button>`:`${!m.stk&&canEdit(m)?`<button onclick="event.stopPropagation();dmEditMsg('${m.id}')">✏️ Modifier</button>`:""}<button onclick="event.stopPropagation();dmDel('${m.id}')">🗑 Supprimer</button>`}</div>`:""}</div>`}).join("")+gobHtml()}
async function dmEditMsg(id){DM.sel=null;const m=(DM.msgs||[]).find(x=>x.id===id);if(!m)return;const t=prompt("Modifier ton message",m.text);if(t===null||t.trim()===m.text){dmDraw();return}const e=chatCheck(t,DM_TXT);if(e){dmDraw();return toast(e)}
 try{await Cloud.dmEdit(DM.pid,id,t.trim());toast("✏️ Message modifié")}catch(x){toast("Modification impossible (plus de 15 min ?)")}dmDraw()}
