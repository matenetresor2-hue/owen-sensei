/* vie3 : profil public enrichi, utilités de l'album (bonus, titres, vitrine, atelier, stickers de chat, cadeaux de doublons) */
const V3={sg:null,todo:0,cp:false,gs:null,msg:""};
const v3S=()=>{S.v3=S.v3||{ti:"",vt:[],hide:false,d:"",n:0,since:""};return S.v3};
const V3_T=[["Gourmet",0],["Fêtard",1],["Explorateur",2],["Otaku suprême",3],["Maître collectionneur",-1]];
const v3Stk=id=>STK.find(s=>s.id===id);
const v3Full=pi=>STK.filter(s=>s.p===pi).every(s=>alb().have[s.id]);
const v3Pages=()=>STK_PAGES.filter((p,i)=>v3Full(i)).length;
const v3Bonus=()=>Math.min(4,v3Pages())*5;
const v3Unl=t=>t[1]<0?alb().have&&STK.every(s=>alb().have[s.id]):v3Full(t[1]);
const v3TiTxt=()=>{const t=V3_T.find(x=>x[0]===v3S().ti);return t&&v3Unl(t)?t[0]:""};
const v3Dupes=()=>{const h=alb().have;let n=0;for(const k in h)if(h[k]>1)n+=h[k]-1;return n};
function v3Pub(){const v=v3S(),since=v.since||today();if(v.hide)return{lv:mxLevel(),ti:v3TiTxt(),ac:0,vt:[],ah:true,jn:since};
 return{lv:mxLevel(),ti:v3TiTxt(),ac:albCount(),vt:(v.vt||[]).filter(i=>alb().have[i]).slice(0,6),ah:false,jn:since}}
window.v3Pub=v3Pub;
function v3Sync(){save();try{window.Cloud&&Cloud.user()&&Cloud.push&&Cloud.push()}catch(e){}}
/* ---- carte profil d'un autre joueur ---- */
function p3Card(p){if(p.lv==null&&p.ac==null&&!p.jn)return"";
 const l=p.lv||1;let h=`<div class="card" style="text-align:center"><b>⭐ Niveau ${l} · ${mxTitle(l)}${l>=20?" 👑":l>=10?" 🎓":""}</b>${p.ti?`<br><span class="pill">🏷️ ${esc(p.ti)}</span>`:""}`;
 if(p.jn)h+=`<br><small>Membre depuis le ${esc(String(p.jn).split("-").reverse().join("/"))}</small>`;
 h+=`</div>`;
 if(p.ah)return h+`<div class="card" style="text-align:center"><small>📖 Ce joueur garde son album privé.</small></div>`;
 if(p.ac!=null){h+=`<div class="card"><b>📖 Album : ${p.ac}/${STK.length}</b><div class="bar"><i style="width:${p.ac/STK.length*100}%"></i></div>`;
  const vt=(p.vt||[]).map(v3Stk).filter(Boolean);
  h+=vt.length?`<div class="sg" style="margin-top:8px">${vt.map(s=>`<div class="stk r-${s.r}"><div class="se">${s.e}</div><b>${s.jp}</b><small>${s.fr}</small></div>`).join("")}</div>`:`<small>Pas de vitrine choisie.</small>`;h+=`</div>`}
 return h}
/* ---- barre dans l'album ---- */
function v3Bar(){const b=v3Bonus(),n=V3.todo;return`<div class="card"><b>✨ Bonus de collection : +${b} %</b> <small>(+5 % par page complète, max +20 %)</small><div class="row2"><button class="btn" onclick="view=vAtelier;render()">🛠️ Atelier, titres & vitrine${n?" ("+n+" 🎁)":""}</button></div></div>`}
/* ---- atelier ---- */
function vAtelier(){const a=alb(),v=v3S(),d=v3Dupes();if(!V3.sg)setTimeout(()=>loadSgifts(),0);
 let h=topbar()+`<button class="btn w sm" onclick="view=vAlbum;render()">← Album</button><h2>🛠️ Atelier & vitrine</h2>${V3.msg?`<div class="note">${esc(V3.msg)}</div>`:""}`;
 const inc=(V3.sg||[]).filter(g=>g.to===myUid());
 if(inc.length)h+=`<h3>🎁 Stickers reçus (${inc.length})</h3>`+inc.map(g=>{const s=v3Stk(g.st);return s?`<div class="card">${s.e} <b>${s.fr}</b> offert par <b>${esc(g.fn||"un ami")}</b> <button class="btn g sm" onclick="sgClaim('${g.id}')">Récupérer</button></div>`:""}).join("");
 h+=`<h3>🏷️ Titres</h3><div class="card">`+V3_T.map(t=>{const u=v3Unl(t),on=v.ti===t[0]&&u;return`<div style="display:flex;justify-content:space-between;align-items:center;margin:4px 0"><span>${u?"🏷️":"🔒"} <b>${t[0]}</b><br><small>${t[1]<0?"Album complet":"Page "+STK_PAGES[t[1]][0]+" complète"}</small></span><button class="btn sm ${on?"w":""}" style="width:auto;margin:0" ${u?"":"disabled"} onclick="v3Title('${on?"":t[0]}')">${on?"Retirer":"Équiper"}</button></div>`}).join("")+`</div>`;
 const own=STK.filter(s=>a.have[s.id]);
 h+=`<h3>🖼️ Ma vitrine (${(v.vt||[]).length}/6)</h3><div class="card"><small>Touche un sticker pour l'ajouter ou le retirer. Elle s'affiche sur ton profil.</small><div class="sg" style="margin-top:6px">${own.length?own.map(s=>`<div class="stk r-${s.r}" style="${(v.vt||[]).includes(s.id)?"outline:3px solid #ff5fa2":""}" onclick="v3Vit('${s.id}')"><div class="se">${s.e}</div><small>${s.fr}</small></div>`).join(""):`<small>Ouvre des packs pour remplir ta vitrine.</small>`}</div>
 <button class="btn ${v.hide?"y":"w"}" onclick="v3Hide()">${v.hide?"🔒 Album privé (touche pour rendre public)":"🌍 Album public (touche pour le cacher)"}</button></div>`;
 h+=`<h3>⚗️ Atelier de doublons</h3><div class="card"><b>${d}</b> doublon(s) disponible(s)<br><button class="btn" ${d>=5?"":"disabled"} onclick="v3Pack()">🎴 5 doublons → 1 pack</button>`;
 [["c","r"],["r","e"],["e","l"]].forEach(([f,t])=>{const n=v3DupR(f);h+=`<button class="btn" ${n>=4?"":"disabled"} onclick="v3Fuse('${f}')">🔮 4 ${STK_RN[f]} en double (${n}) → 1 ${STK_RN[t]}</button>`});
 h+=`</div><h3>🎁 Offrir un doublon</h3><div class="card"><small>À un ami · 5 par jour maximum (${v3GLeft()} restant(s))</small>`;
 const du=STK.filter(s=>(a.have[s.id]||0)>1);
 h+=du.length?`<div class="sg" style="margin-top:6px">${du.map(s=>`<div class="stk r-${s.r}" onclick="V3.gs='${s.id}';view=vSgFr;render()"><div class="se">${s.e}</div><small>${s.fr} ×${a.have[s.id]}</small><b style="font-size:11px">🎁 Offrir</b></div>`).join("")}</div>`:`<small> Tu n'as aucun doublon pour le moment.</small>`;
 return h+`</div><button class="btn y" onclick="MK.l=null;view=vMarket;render()">🏪 Marché aux stickers${typeof MK!=="undefined"&&MK.todo?" ("+MK.todo+" 💰)":""}</button>`}
const v3DupR=r=>{const h=alb().have;let n=0;STK.forEach(s=>{if(s.r===r&&h[s.id]>1)n+=h[s.id]-1});return n};
function v3Take(n,r){const h=alb().have;const l=STK.filter(s=>(!r||s.r===r)&&h[s.id]>1).sort((x,y)=>"crel".indexOf(x.r)-"crel".indexOf(y.r));
 for(const s of l){while(n>0&&h[s.id]>1){h[s.id]--;n--}}return n===0}
function v3Pack(){if(v3Dupes()<5)return;if(!v3Take(5))return;packGive(1);V3.msg="🎴 +1 pack obtenu !";FX.sound("win");save();render()}
function v3Fuse(f){const t={c:"r",r:"e",e:"l"}[f];if(v3DupR(f)<4)return;v3Take(4,f);const h=alb().have,l=STK.filter(s=>s.r===t),mi=l.filter(s=>!h[s.id]),pk=(mi.length?mi:l);const s=pk[Math.floor(Math.random()*pk.length)];
 h[s.id]=(h[s.id]||0)+1;V3.msg="🔮 Fusion réussie : "+s.e+" "+s.fr+" ("+STK_RN[t]+") !";FX.sound("win");FX.burst("big");save();render()}
function v3Title(t){v3S().ti=t;v3Sync();render()}
function v3Vit(id){const v=v3S();v.vt=v.vt||[];const i=v.vt.indexOf(id);if(i>=0)v.vt.splice(i,1);else if(v.vt.length<6)v.vt.push(id);else toast("6 stickers maximum");v3Sync();render()}
function v3Hide(){const v=v3S();v.hide=!v.hide;v3Sync();render()}
/* ---- cadeaux de doublons ---- */
function v3GLeft(){const v=v3S();return v.d===today()?Math.max(0,5-(v.n||0)):5}
function vSgFr(){const s=v3Stk(V3.gs),me=myUid(),fr=(typeof DM!=="undefined"&&DM.fr||[]).filter(f=>f.st==="ok");
 return`<button class="btn w sm" onclick="view=vAtelier;render()">← Atelier</button><h2>🎁 Offrir ${s?s.e+" "+s.fr:""}</h2><p style="font-size:13px">Choisis l'ami qui le reçoit. Il en reste ${v3GLeft()} à offrir aujourd'hui.</p>`+(fr.length?fr.map(f=>{const o=f.a===me?f.b:f.a,n=f.a===me?f.bn:f.an;return`<button class="btn" onclick="sgSend('${o}','${esc(String(n||"Ami")).replace(/'/g,"")}')">💌 ${esc(n||"Ami")}</button>`}).join(""):`<div class="card">Tu n'as pas encore d'ami. Ajoute-en dans l'onglet Chat → Privé.</div>`)}
async function sgSend(uid,name){const id=V3.gs,a=alb(),v=v3S();if(!id||(a.have[id]||0)<2)return toast("Plus de doublon");if(v3GLeft()<1)return toast("Limite de 5 cadeaux par jour atteinte");
 try{await Cloud.sgSend({uid,pseudo:name},id)}catch(e){return toast("Envoi impossible (ami ? règles publiées ?)")}
 a.have[id]--;if(v.d!==today()){v.d=today();v.n=0}v.n++;save();V3.msg="🎁 Sticker envoyé à "+name+" !";view=vAtelier;FX.sound("win");render()}
async function loadSgifts(){if(!window.Cloud||!Cloud.user||!Cloud.user())return;try{const l=await Cloud.sgList();V3.sg=l;V3.todo=l.filter(g=>g.to===myUid()).length;
  if(typeof view==="function"&&(view===vAtelier||view===vAlbum))render()}catch(e){if(!V3.sg)V3.sg=[]}}
async function sgClaim(id){const g=(V3.sg||[]).find(x=>x.id===id);if(!g||!v3Stk(g.st))return;try{await Cloud.sgDel(id)}catch(e){return toast("Impossible de récupérer (connexion ?)")}
 const a=alb();a.have[g.st]=(a.have[g.st]||0)+1;save();V3.sg=V3.sg.filter(x=>x.id!==id);V3.todo=V3.sg.filter(x=>x.to===myUid()).length;V3.msg="🎁 "+v3Stk(g.st).fr+" ajouté à ton album !";FX.sound("win");FX.burst("big");render()}
/* ---- stickers d'album dans les chats ---- */
const v3Own=()=>STK.filter(s=>alb().have[s.id]);
const v3Code=t=>typeof t==="string"&&/^st_[a-z0-9]{1,4}$/.test(t)?v3Stk(t.slice(3)):null;
function stkHtml(c){const s=v3Code(c);return s?`<div style="font-size:54px;line-height:1" title="${esc(s.fr)}">${s.e}</div>`:mascotImg(c)}
function v3Txt(t){const s=v3Code(t);return s?`<div style="font-size:54px;line-height:1">${s.e}</div>`:mentionFmt(t)}
function v3DmPick(){const l=v3Own();return l.map(s=>`<button onclick="dmSend('st_${s.id}')" title="${esc(s.fr)}" style="font-size:30px">${s.e}</button>`).join("")}
function v3ChToggle(){V3.cp=!V3.cp;const e=$("#v3cp");if(!e)return;const l=v3Own();e.innerHTML=V3.cp?(l.length?`<div class="stk">${l.map(s=>`<button onclick="v3ChSend('${s.id}')" style="font-size:30px">${s.e}</button>`).join("")}</div>`:`<small>Gagne des stickers dans l'album 📖</small>`):""}
async function v3ChSend(id){const wait=Math.max(CHAT_COOLDOWN,((CHT.meta&&CHT.meta.slow)||0)*1000)-(Date.now()-(window.lastMsg||0));if(wait>0)return toast("Attends encore "+Math.ceil(wait/1000)+" s");
 try{await Cloud.chatSend({text:"st_"+id,rank:rankName(S.total)},CHROOM);window.lastMsg=Date.now();V3.cp=false;const e=$("#v3cp");if(e)e.innerHTML="";FX.sound("tap")}catch(x){toast("Envoi refusé")}}
/* ---- init ---- */
(function(){if(window.__v3)return;window.__v3=1;const _add=window.add;if(typeof _add==="function")window.add=function(n){if(n>0&&typeof S!=="undefined"&&S&&S.alb){const b=v3Bonus();if(b)n=Math.round(n*(1+b/100))}return _add.call(this,n)};
 setTimeout(()=>{try{const v=v3S();if(!v.since){v.since=today();save()}}catch(e){}},1500)})();
