/* ===== FIL DE PUBLICATIONS : photos, liens YouTube/TikTok, likes, commentaires ===== */
const FD_TXT=300,FD_COM=200,FD_DAY=3,FD_PAGE=10,FD_PHOTO_MAX=85000;
const FD_VID=/^https:\/\/((www\.|m\.)?youtube\.com|youtu\.be|(www\.|vm\.)?tiktok\.com)\/\S*$/i;
let FD={posts:null,last:null,more:true,err:"",busy:false,draft:{text:"",photo:"",vid:""},cur:null,com:null,cerr:""};
const fdMe=()=>myUid();
const canPost=()=>isPrem()||isAdm();
const ago=t=>{const s=Math.max(0,(Date.now()-ms(t))/1000);return s<60?"à l'instant":s<3600?Math.floor(s/60)+" min":s<86400?Math.floor(s/3600)+" h":Math.floor(s/86400)+" j"};
const vidName=u=>/tiktok/i.test(u)?"TikTok":"YouTube";
const fdFresh=p=>!p.exp||ms(p.exp)>Date.now();
async function loadFeed(reset){if(!fdMe()||!window.Cloud||!Cloud.feed||FD.busy)return;FD.busy=true;if(reset){FD.posts=null;FD.last=null;FD.more=true}FD.err="";if(view===null&&tab==="chat"&&CHSUB==="feed")render();
 try{const r=await Cloud.feed(FD.last);FD.posts=(FD.posts||[]).concat(r.list.filter(fdFresh));FD.last=r.last;FD.more=r.list.length>=FD_PAGE}catch(e){FD.err="Chargement impossible (règles publiées ?)";FD.posts=FD.posts||[]}
 FD.busy=false;if(tab==="chat"&&CHSUB==="feed"&&(!view||view===vPostThread))render()}
function fdBox(p){const mine=p.uid===fdMe(),liked=(p.lk||[]).includes(fdMe()),adm=isAdm();
 return`<div class="card post"><div class="phd"><div class="av">${p.ph&&p.ph.indexOf("data:image/jpeg")===0?`<div class="avatar" style="width:40px;height:40px">${photoImg(p.ph)}</div>`:`<div class="avatar" style="width:40px;height:40px;font-size:22px">${mascotImg(p.mascot)}</div>`}</div><div style="flex:1"><b>${esc(nameOf(p.uid,p.pseudo))}</b><br><small style="opacity:.6">${ago(p.at)}</small></div>
  ${!mine?`<button class="ib" onclick="fdReport('${p.id}')" title="Signaler">🚩</button>`:""}${mine||adm?`<button class="ib" onclick="fdDel('${p.id}')" title="Supprimer">🗑</button>`:""}</div>
  ${p.text?`<p class="ptx">${esc(p.text)}</p>`:""}${p.photo?`<img class="pimg" src="${p.photo}" alt="" onclick="fdZoom('${p.id}')">`:""}
  ${p.vid?`<a class="btn b sm" href="${esc(p.vid)}" target="_blank" rel="noopener noreferrer">▶ Voir la vidéo (${vidName(p.vid)})</a>`:""}
  <div class="pact"><button class="${liked?"on":""}" onclick="fdLike('${p.id}')">${liked?"❤️":"🤍"} ${(p.lk||[]).length}</button><button onclick="fdOpen('${p.id}')">💬 ${p.cc||0}</button></div></div>`}
function vFeed(){let h=topbar()+chTabs();
 h+=canPost()?`<button class="btn" onclick="fdCompose()">✍️ Publier une photo ou un message</button>`:`<div class="note">💎 Seuls les membres premium peuvent publier. Tout le monde peut aimer et commenter.</div>`;
 if(FD.err)h+=`<div class="card">${esc(FD.err)}</div><button class="btn w sm" onclick="loadFeed(true)">Réessayer</button>`;
 if(!FD.posts){setTimeout(()=>{if(!FD.busy&&!FD.posts&&tab==="chat"&&CHSUB==="feed"&&!view)loadFeed(true)},0);return h+`<div class="card" style="text-align:center">Chargement…</div>`}
 h+=`<button class="btn w sm" onclick="loadFeed(true)">🔄 Actualiser</button>`;
 h+=FD.posts.length?FD.posts.map(fdBox).join(""):`<div class="card" style="text-align:center">Aucune publication pour l'instant. Sois le premier ! 🌸</div>`;
 if(FD.more&&FD.posts.length)h+=`<button class="btn w" onclick="loadFeed()">${FD.busy?"Chargement…":"⬇️ Voir plus"}</button>`;
 return h}
function fdLike(id){const p=(FD.posts||[]).find(x=>x.id===id);if(!p)return;const me=fdMe();p.lk=p.lk||[];const on=!p.lk.includes(me);
 p.lk=on?[...p.lk,me]:p.lk.filter(u=>u!==me);FX.sound(on?"ok":"tap");if(FD.cur&&FD.cur.id===id)FD.cur=p;render();Cloud.postLike(id,on).catch(()=>{toast("Action refusée");loadFeed(true)})}
function fdZoom(id){const p=(FD.posts||[]).find(x=>x.id===id);if(!p||!p.photo)return;const o=document.createElement("div");o.className="zoom";o.innerHTML=`<img src="${p.photo}" alt="">`;o.onclick=()=>o.remove();document.body.appendChild(o)}
async function fdDel(id){if(!confirm("Supprimer cette publication ?"))return;try{await Cloud.postDelete(id);FD.posts=(FD.posts||[]).filter(p=>p.id!==id);if(view===vPostThread)view=null;toast("Publication supprimée");render()}catch(e){toast("Suppression impossible")}}
async function fdReport(id,cid,ctext,cauth,cname){const p=(FD.posts||[]).find(x=>x.id===id)||FD.cur;if(!p)return;if(!confirm("Signaler "+(cid?"ce commentaire":"cette publication")+" à la modération ?"))return;
 try{await Cloud.postReport({pid:id,cid:cid||"",author:cid?cauth:p.uid,authorName:cid?cname:p.pseudo,text:(cid?ctext:p.text||"").slice(0,300),hasPhoto:!cid&&!!p.photo,hasVid:!cid&&!!p.vid});toast("🚩 Signalement envoyé, merci !")}catch(e){toast("Signalement impossible")}}
/* --- publier --- */
function fdCompose(){if(!canPost())return toast("💎 Réservé aux membres premium");const t=(S.fp&&S.fp.d===today())?S.fp.n:0;if(t>=FD_DAY)return toast("Limite de "+FD_DAY+" publications par jour atteinte");FD.draft={text:"",photo:"",vid:""};FD.cerr="";view=vCompose;render()}
function vCompose(){const d=FD.draft;return`<button class="btn w sm" onclick="back()">← Annuler</button><h2>✍️ Nouvelle publication</h2>
 ${S.feedOk?"":`<div class="note">📌 <b>Règles :</b> pas de contenu choquant ou violent, pas de photo d'une personne sans son accord (jamais de mineurs identifiables), pas de contenu protégé par un droit d'auteur, pas de publicité ni d'insultes. Les publications signalées sont supprimées et les auteurs peuvent être réduits au silence.</div>`}
 <div class="card"><textarea id="fdt" maxlength="${FD_TXT}" style="width:100%;min-height:90px;text-transform:none" placeholder="Écris quelque chose… (${FD_TXT} lettres max)" oninput="FD.draft.text=this.value">${esc(d.text)}</textarea>
 ${d.photo?`<img class="pimg" src="${d.photo}" alt=""><button class="btn w sm" onclick="FD.draft.photo='';render()">Retirer la photo</button>`:`<button class="btn w sm" onclick="fdPhoto()">📷 Ajouter une photo</button>`}
 <input id="fdv" style="text-transform:none;margin-top:6px" placeholder="Lien YouTube ou TikTok (facultatif)" value="${esc(d.vid)}" oninput="FD.draft.vid=this.value">
 <div id="fderr" style="font-size:13px;color:#d33;min-height:18px">${esc(FD.cerr)}</div>
 <button class="btn" onclick="fdPublish()">📤 Publier</button></div>`}
function fdPhoto(){pickImg(async f=>{try{FD.draft.photo=await imgCompress(f,640,.72,FD_PHOTO_MAX,false);render()}catch(e){toast(typeof e==="string"?e:"Photo impossible")}})}
async function fdPublish(){const d=FD.draft;d.text=(($("#fdt")||{}).value||d.text).trim();d.vid=(($("#fdv")||{}).value||d.vid).trim();
 let e="";if(!d.text&&!d.photo&&!d.vid)e="Ajoute un texte, une photo ou un lien vidéo";
 else if(d.text){const t=d.text.replace(/\s+/g," ");const c=chatCheck(t.replace(/(https?:\/\/\S+)/g,"link"),FD_TXT);if(c&&c!=="Les liens ne sont pas autorisés")e=c;else if(/(https?:|www\.|wa\.me|t\.me)/i.test(d.text))e="Les liens ne sont autorisés que dans le champ vidéo"}
 if(!e&&d.vid&&!FD_VID.test(d.vid))e="Seuls les liens YouTube et TikTok (https://…) sont acceptés";
 const n=(S.fp&&S.fp.d===today())?S.fp.n:0;if(!e&&n>=FD_DAY)e="Limite de "+FD_DAY+" publications par jour atteinte";
 if(e){FD.cerr=e;const el=$("#fderr");if(el)el.textContent=e;return}
 if(!S.feedOk&&!confirm("Je confirme respecter les règles de publication."))return;S.feedOk=true;
 try{await Cloud.postCreate({text:d.text,photo:d.photo,vid:d.vid});S.fp={d:today(),n:n+1};save();FX.sound("win");toast("🎉 Publié !");view=null;loadFeed(true)}
 catch(x){FD.cerr=x&&x.code==="permission-denied"?"Publication refusée (silence, masquage ou règles non publiées)":"Publication impossible (hors ligne ?)";const el=$("#fderr");if(el)el.textContent=FD.cerr}}
/* --- commentaires --- */
async function fdOpen(id){const p=(FD.posts||[]).find(x=>x.id===id);if(!p)return;FD.cur=p;FD.com=null;FD.cerr="";view=vPostThread;render();
 try{FD.com=await Cloud.comments(id)}catch(e){FD.com=[];FD.cerr="Chargement des commentaires impossible"}if(view===vPostThread)render()}
function vPostThread(){const p=FD.cur;if(!p)return back();const me=fdMe(),adm=isAdm();
 return`<button class="btn w sm" onclick="back()">← Fil</button>${fdBox(p)}<h3>Commentaires${FD.com?" ("+FD.com.length+")":""}</h3>
 ${FD.com===null?`<div class="card" style="text-align:center">Chargement…</div>`:FD.com.length?FD.com.map(c=>`<div class="card cmt"><div style="flex:1"><b>${esc(nameOf(c.uid,c.pseudo))}</b> <small style="opacity:.6">${ago(c.at)}</small><br>${esc(c.text)}</div>
  ${c.uid!==me?`<button class="ib" onclick="fdCReport('${c.id}')">🚩</button>`:""}${c.uid===me||p.uid===me||adm?`<button class="ib" onclick="fdCDel('${c.id}')">🗑</button>`:""}</div>`).join(""):`<div class="card" style="text-align:center;opacity:.7">Aucun commentaire. Écris le premier ! 💬</div>`}
 <div style="display:flex;gap:6px"><input id="fdc" maxlength="${FD_COM}" style="text-transform:none;text-align:left;flex:1" placeholder="Ton commentaire…" onkeydown="if(event.key==='Enter')fdComment()"><button class="btn sm" style="margin:0" onclick="fdComment()">Envoyer</button></div><div id="fdce" style="font-size:13px;color:#d33;min-height:18px">${esc(FD.cerr)}</div>`}
async function fdComment(){const i=$("#fdc"),er=$("#fdce"),p=FD.cur;if(!i||!p)return;const t=i.value.trim();let e=chatCheck(t,FD_COM);const wait=3000-(Date.now()-(FD.lastC||0));if(!e&&wait>0)e="Attends encore "+Math.ceil(wait/1000)+" s";
 if(e){er.textContent=e;return}er.textContent="";i.disabled=true;
 try{await Cloud.commentAdd(p.id,t);FD.lastC=Date.now();p.cc=(p.cc||0)+1;FD.com=await Cloud.comments(p.id);FX.sound("tap");render()}catch(x){er.textContent=x&&x.code==="permission-denied"?"Envoi refusé (silence, masquage ou règles non publiées)":"Envoi impossible";i.disabled=false}}
async function fdCDel(cid){if(!confirm("Supprimer ce commentaire ?"))return;const p=FD.cur;try{await Cloud.commentDel(p.id,cid);p.cc=Math.max(0,(p.cc||1)-1);FD.com=await Cloud.comments(p.id);render()}catch(e){toast("Suppression impossible")}}
function fdCReport(cid){const c=(FD.com||[]).find(x=>x.id===cid);if(c)fdReport(FD.cur.id,cid,c.text,c.uid,c.pseudo)}
