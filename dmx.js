/* ===== LOT C : groupes privés, photos privées, bouton Défier ===== */
const GR_MAX=10,GR_NAME=24,PHD_MAX=10,DMPH_SIDE=560,DMPH_MAX=52000;
let GN={name:"",sel:{},mode:"new",err:""},DEFI_FROM=null;
DM.gr=null;DM.ph="";DM.rev={};DM.grT=0;
const isGid=id=>String(id||"").startsWith("g_");
const phOk=s=>typeof s==="string"&&s.indexOf("data:image/jpeg;base64,")===0;
const grMine=()=>(DM.gr||[]).filter(g=>(g.members||[]).includes(dmMe()));
const grInv=()=>(DM.gr||[]).filter(g=>(g.inv||[]).includes(dmMe())&&!(g.members||[]).includes(dmMe()));
const grUnread=g=>!!(g.lf&&g.lf!==dmMe()&&g.lt>((g.r||{})[dmMe()]||0));
async function loadGroups(force){if(!dmMe()||!window.Cloud||!Cloud.grList)return;if(!force&&Date.now()-DM.grT<60000)return;DM.grT=Date.now();const o=DM.todo;
 try{DM.gr=await Cloud.grList();dmCalc();if(force||DM.todo!==o)if(tab==="chat"||tab==="home")render()}catch(e){DM.gr=DM.gr||[]}}
const grAv=()=>`<div style="width:44px;height:44px;border-radius:50%;background:linear-gradient(135deg,#c77dff,#ff6fa5);display:flex;align-items:center;justify-content:center;font-size:22px">👥</div>`;
function dmRowHtml(f,me){return`<div class="card dmrow" onclick="dmOpen('${f.id}')"><div class="av">${dmAvatar(f)}</div><div style="flex:1;min-width:0"><b>${esc(dmOName(f))}</b>${dmUnread(f)?' <i class="dot" style="position:static;display:inline-block"></i>':""}<br><small style="opacity:.7;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:block">${f.lm?(f.lf===me?"Toi : ":"")+esc(f.lm):"Dis bonjour 👋"}</small></div><small>${f.lt?hhmm({toDate:()=>new Date(f.lt)}):""}</small></div>`}
function grRow(g,me){return`<div class="card dmrow" onclick="dmOpen('${g.id}')"><div class="av">${grAv()}</div><div style="flex:1;min-width:0"><b>${esc(g.name)}</b> <small style="opacity:.6">· ${(g.members||[]).length} membres</small>${grUnread(g)?' <i class="dot" style="position:static;display:inline-block"></i>':""}<br><small style="opacity:.7;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:block">${g.lm?(g.lf===me?"Toi : ":"")+esc(g.lm):"Nouveau groupe 👋"}</small></div><small>${g.lt?hhmm({toDate:()=>new Date(g.lt)}):""}</small></div>`}
function dmDiscHtml(ok,me){loadGroups();const inv=grInv();let h=`<button class="btn sm" onclick="grNew()">👥 Nouveau groupe</button>`;
 if(inv.length)h+=`<h3>Invitations de groupe (${inv.length})</h3>`+inv.map(g=>`<div class="card dmrow"><div class="av">${grAv()}</div><div style="flex:1"><b>${esc(g.name)}</b><br><small>${(g.members||[]).length} membre(s) · invité par ${esc(nameOf(g.owner,(g.mn||{})[g.owner]||"un joueur"))}</small></div><button class="btn sm g" onclick="grAccept('${g.id}')">✅</button><button class="btn sm w" onclick="grDecline('${g.id}')">✖</button></div>`).join("");
 const items=[...grMine().map(g=>({g:1,o:g,t:g.lt||0})),...ok.map(f=>({g:0,o:f,t:f.lt||0}))].sort((a,b)=>b.t-a.t);
 return h+(items.length?items.map(x=>x.g?grRow(x.o,me):dmRowHtml(x.o,me)).join(""):`<div class="card" style="text-align:center">Aucune discussion pour l'instant.<br><small>Ajoute des amis dans l'onglet « ➕ Ajouter » ou depuis le profil d'un joueur.</small></div>`)}
/* --- création / invitation --- */
function grNew(){GN={name:"",sel:{},mode:"new",err:"",g:null};view=vGNew;render()}
function grInviteView(){const g=dmCur();if(!g)return;GN={name:"",sel:{},mode:"inv",err:"",g};view=vGNew;render()}
function grFriends(){const ex=GN.g?[...(GN.g.members||[]),...(GN.g.inv||[])]:[];return(DM.fr||[]).filter(f=>f.st==="ok"&&dmVis(f)&&!ex.includes(dmOther(f)))}
function vGNew(){const fr=grFriends(),n=Object.keys(GN.sel).length,max=GN.mode==="new"?GR_MAX-1:GR_MAX-((GN.g.members||[]).length+(GN.g.inv||[]).length);
 return`<button class="btn w sm" onclick="view=${GN.mode==="new"?"null":"vDMConv"};render()">← Retour</button><h2>${GN.mode==="new"?"👥 Nouveau groupe":"➕ Inviter des amis"}</h2>
 ${GN.mode==="new"?`<input id="gname" maxlength="${GR_NAME}" style="text-transform:none;text-align:left" placeholder="Nom du groupe (2 à ${GR_NAME} lettres)" value="${esc(GN.name)}" oninput="GN.name=this.value">`:""}
 <p style="font-size:13px">Choisis ${GN.mode==="new"?"2 à "+max:"jusqu'à "+max} ami(s). Ils doivent accepter l'invitation. <b>${n}</b> choisi(s).</p>
 ${fr.length?fr.map(f=>`<label class="card dmrow" style="cursor:pointer"><div class="av">${dmAvatar(f)}</div><b style="flex:1">${esc(dmOName(f))}</b><input type="checkbox" style="width:22px;height:22px" ${GN.sel[dmOther(f)]?"checked":""} onchange="grTog('${dmOther(f)}','${esc(dmOName(f)).replace(/'/g,"")}',this.checked,${max})"></label>`).join(""):`<div class="card" style="text-align:center">Aucun ami disponible.</div>`}
 <div id="gerr" style="font-size:13px;color:#d33;min-height:18px">${esc(GN.err)}</div><button class="btn" onclick="grGo()">${GN.mode==="new"?"✅ Créer le groupe":"📨 Envoyer les invitations"}</button>`}
function grTog(uid,name,on,max){if(on){if(Object.keys(GN.sel).length>=max){GN.err="Maximum "+max+" ami(s)";return render()}GN.sel[uid]=name}else delete GN.sel[uid];GN.err="";render()}
async function grGo(){const sel=Object.entries(GN.sel).map(([uid,name])=>({uid,name})),i=$("#gname");if(i)GN.name=i.value;let e="";
 if(GN.mode==="new"){const nm=GN.name.trim();e=nm.length<2?"Donne un nom au groupe (2 lettres minimum)":chatCheck(nm,GR_NAME);if(!e&&sel.length<2)e="Choisis au moins 2 amis (3 membres minimum)"}else if(!sel.length)e="Choisis au moins un ami";
 if(e){GN.err=e;return render()}
 try{if(GN.mode==="new"){const id=await Cloud.grCreate(GN.name.trim(),sel);await loadGroups(true);toast("👥 Groupe créé !");FX.sound("ok");dmOpen(id)}else{await Cloud.grInvite(GN.g.id,sel);await loadGroups(true);toast("📨 Invitations envoyées");dmOpen(GN.g.id)}}
 catch(x){GN.err="Action impossible (règles non publiées ou limite atteinte)";render()}}
async function grAccept(id){try{await Cloud.grAccept(id);await loadGroups(true);FX.sound("ok");toast("🎉 Tu as rejoint le groupe")}catch(e){toast("Erreur")}}
async function grDecline(id){try{await Cloud.grDecline(id);await loadGroups(true)}catch(e){toast("Erreur")}}
function grMenu(){const g=dmCur();if(!g)return;const me=dmMe(),own=g.owner===me,mn=g.mn||{};
 const names=(g.members||[]).map(u=>nameOf(u,mn[u]||"Joueur")).join(", "),inv=(g.inv||[]).map(u=>nameOf(u,mn[u]||"Joueur")).join(", ");
 const last=own||(g.members||[]).length<=1;
 const a=prompt("Groupe « "+g.name+" »\nMembres : "+names+(inv?"\nInvités : "+inv:"")+"\n\n"+(own?"1 = Inviter des amis\n":"")+"2 = "+(last?"Supprimer le groupe":"Quitter le groupe")+"\n(annuler pour fermer)","");
 if(a==="1"&&own)grInviteView();else if(a==="2")grLeave(g,last)}
async function grLeave(g,del){if(!confirm(del?"Supprimer ce groupe pour tout le monde ?":"Quitter ce groupe ?"))return;try{if(del)await Cloud.grDelete(g.id);else await Cloud.grLeave(g.id);dmStopConv();DM.pid=null;view=null;await loadGroups(true);toast(del?"Groupe supprimé":"Tu as quitté le groupe")}catch(e){toast("Erreur")}}
/* --- défier --- */
function dmDefi(){const f=dmCur();if(!f||f.grp)return;const u=dmOther(f);CURP={uid:u,pseudo:dmOName(f),mascot:(DM.av||{})[u]||"cat"};DEFI_FROM=vDMConv;view=vDefi;render()}
/* --- photos --- */
function phHtml(m,mine){if(!phOk(m.ph))return"";if(mine||DM.rev[m.id])return`<img class="dmph" src="${m.ph}" alt="" onclick="event.stopPropagation();dmZoomPh('${m.id}')">`;
 return`<div class="dmph blurw" onclick="event.stopPropagation();DM.rev['${m.id}']=1;dmDraw()"><img class="dmph blur" src="${m.ph}" alt=""><span>📷 Photo<br><small>appuie pour voir</small></span></div>`}
function dmZoomPh(id){const m=(DM.msgs||[]).find(x=>x.id===id);if(!m||!phOk(m.ph))return;const o=document.createElement("div");o.className="zoom";o.innerHTML=`<img src="${m.ph}" alt="">`;o.onclick=()=>o.remove();document.body.appendChild(o)}
const dmPhPrev=()=>DM.ph?`<div class="dmq" style="margin:4px 0;display:flex;align-items:center;gap:8px"><img src="${DM.ph}" style="height:56px;border-radius:8px" alt=""><span style="flex:1">Photo prête à envoyer</span><button class="btn sm w" style="margin:0;padding:2px 8px" onclick="DM.ph='';dmInput()">✖</button></div>`:"";
function dmPhoto(){if(!isPrem()&&!isAdm())return toast("💎 L'envoi de photos est réservé aux membres premium");const n=(S.dmp&&S.dmp.d===today())?S.dmp.n:0;if(n>=PHD_MAX)return toast("Limite de "+PHD_MAX+" photos par jour atteinte");
 if(!S.dmPhOk&&!confirm("Tu peux envoyer une photo à tes amis. Pas de contenu choquant, sexuel ou violent, ni de photo d'une autre personne sans son accord. Les photos signalées sont examinées par la modération et les comptes peuvent être bannis. Continuer ?"))return;S.dmPhOk=true;save();
 pickImg(async f=>{try{DM.ph=await imgCompress(f,DMPH_SIDE,.62,DMPH_MAX,false);dmInput()}catch(e){toast(typeof e==="string"?e:"Photo impossible")}})}
function dmPhCount(){const n=(S.dmp&&S.dmp.d===today())?S.dmp.n:0;S.dmp={d:today(),n:n+1};save()}
