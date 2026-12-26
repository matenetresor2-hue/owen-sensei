/* ===== MASCOTTE FLOTTANTE : notifications, déplaçable ===== */
const BD_POLL=150000,BD_NB="owensensei_v1_nb",BD_POS="owensensei_v1_bp";
let BD={prev:{},fdTot:0,fdBase:null,last:0,open:false,tm:0,pos:null,drag:null,poll:0};
try{BD.fdBase=JSON.parse(localStorage.getItem(BD_NB))}catch(e){}
try{BD.pos=JSON.parse(localStorage.getItem(BD_POS))}catch(e){}
BD.pos=BD.pos&&typeof BD.pos.y==="number"?BD.pos:{r:true,y:.74};
const bdOn=()=>S.buddy!==false;
const bdSer=()=>{try{return isSer(S.eq.mascot)}catch(e){return false}};
const bdG=n=>typeof n==="number"&&n>0?n:0;
function bdItems(){const o=[],s=bdSer();const fdN=Math.max(0,BD.fdTot-(BD.fdBase==null?BD.fdTot:BD.fdBase));
 const a=(k,n,ico,k1,k2,go)=>{if(n>0)o.push({k,n,ico,t:s?k2:k1,go})};
 if(typeof DM!=="undefined")a("dm",bdG(DM.todo),"💌","Miaou ! "+DM.todo+" message(s) ou demande(s) d'ami t'attendent 💌","Messages ou demandes en attente : "+DM.todo+".",()=>{go("chat");chSub("priv")});
 if(typeof CH!=="undefined")a("ch",bdG(CH.todo),"⚔️","Un défi t'attend, relève-le ! ⚔️","Défi en attente : "+CH.todo+".",()=>openCh());
 if(typeof TT!=="undefined")a("tt",bdG(TT.todo),"⭕","Quelqu'un t'invite à un morpion ! ⭕❌","Invitation au morpion en ligne.",()=>openTtt());
 if(typeof DU!=="undefined")a("du",bdG(DU.todo),"🎮","Un duel t'attend ! 🎮","Duel en attente : "+DU.todo+".",()=>openDuels());
 if(typeof RM!=="undefined")a("rm",bdG(RM.todo),"🎉","On t'invite dans un salon de jeu ! 🎉","Invitation à un salon de jeu.",()=>openRooms());
 if(typeof GF!=="undefined")a("gf",bdG(GF.todo),"🎁","Tu as reçu un cadeau ! 🎁","Cadeau à ouvrir : "+GF.todo+".",()=>openGifts());
 if(typeof V3!=="undefined")a("sg",bdG(V3.todo),"🎴","Un ami t'a offert un sticker ! 🎴","Sticker à récupérer : "+V3.todo+".",()=>{view=vAtelier;go("home")});
 if(typeof MK!=="undefined")a("mk",bdG(MK.todo),"💰","Tu as vendu un sticker ! Encaisse tes points 💰","Vente à encaisser : "+MK.todo+".",()=>{MK.back=vShop;view=vMarket;go("home")});
 a("fd",fdN,"📰","Ton Fil a "+fdN+" nouveau(x) like(s) ou commentaire(s) ! 📰","Activité sur tes publications : "+fdN+".",()=>{BD.fdBase=BD.fdTot;try{localStorage.setItem(BD_NB,JSON.stringify(BD.fdTot))}catch(e){}go("chat");chSub("feed")});
 return o}
function bdWord(){const w=WORDS[Math.floor(Date.now()/864e5)%WORDS.length];return bdSer()?`Mot du jour : <b>${w[0]}</b> = ${w[1]}.`:`✨ Mot du jour : <b>${w[0]}</b> = ${w[1]} !`}
function bdEl(){let e=document.getElementById("buddy");if(!e){e=document.createElement("div");e.id="buddy";e.innerHTML='<div class="bbl" id="bbl"></div><div class="bimg" id="bimg"></div><i class="bbg" id="bbg"></i>';document.body.appendChild(e);bdBind(e);
  const p=document.createElement("div");p.id="bpan";document.body.appendChild(p)}return e}
function bdPlace(e){const W=innerWidth,H=innerHeight,sz=e.offsetWidth||56;const y=Math.min(H-sz-80,Math.max(60,BD.pos.y*H));e.style.top=y+"px";e.style.left=BD.pos.r?(W-sz-6)+"px":"6px";e.classList.toggle("bl",!BD.pos.r)}
function bdBind(e){const im=e.querySelector("#bimg");
 im.addEventListener("pointerdown",ev=>{BD.drag={x:ev.clientX,y:ev.clientY,ox:e.offsetLeft,oy:e.offsetTop,m:false};try{im.setPointerCapture(ev.pointerId)}catch(x){}});
 im.addEventListener("pointermove",ev=>{const d=BD.drag;if(!d)return;const dx=ev.clientX-d.x,dy=ev.clientY-d.y;if(!d.m&&Math.hypot(dx,dy)<8)return;d.m=true;e.classList.add("drag");e.style.left=Math.max(0,Math.min(innerWidth-e.offsetWidth,d.ox+dx))+"px";e.style.top=Math.max(40,Math.min(innerHeight-e.offsetHeight-70,d.oy+dy))+"px"});
 const end=ev=>{const d=BD.drag;BD.drag=null;e.classList.remove("drag");if(!d)return;if(d.m){BD.pos={r:e.offsetLeft+e.offsetWidth/2>innerWidth/2,y:e.offsetTop/innerHeight};try{localStorage.setItem(BD_POS,JSON.stringify(BD.pos))}catch(x){}bdPlace(e)}else bdTap()};
 im.addEventListener("pointerup",end);im.addEventListener("pointercancel",()=>{BD.drag=null;e.classList.remove("drag")})}
function bdSay(t){const b=$("#bbl");if(!b)return;b.innerHTML=t;b.classList.add("on");const e=$("#buddy");e.classList.remove("jump");void e.offsetWidth;e.classList.add("jump");try{FX.sound("meow")}catch(x){}clearTimeout(BD.tm);BD.tm=setTimeout(()=>b.classList.remove("on"),6000)}
function bdTap(){const b=$("#bbl");if(b)b.classList.remove("on");BD.open=!BD.open;bdPanel()}
function bdPanel(){const p=$("#bpan");if(!p)return;if(!BD.open){p.classList.remove("on");return}const it=bdItems();
 p.innerHTML=`<div class="bph"><b>${bdSer()?"Notifications":"🔔 Tes notifications"}</b><button class="ib" onclick="BD.open=false;bdPanel()">✖</button></div>`+(it.length?it.map((x,i)=>`<button class="bpi" onclick="bdGo(${i})"><span>${x.ico}</span><span style="flex:1;text-align:left">${x.t}</span><b>›</b></button>`).join(""):`<div class="bpe">${bdWord()}<br><small style="opacity:.6">${window.Cloud&&myUid()?"Rien de nouveau pour l'instant.":"Connecte-toi (Profil) pour recevoir tes notifications."}</small></div>`);p.classList.add("on");BD.items=it}
function bdGo(i){const x=(BD.items||[])[i];BD.open=false;bdPanel();if(x){view=null;x.go()}}
function buddyUpd(){const e=bdEl();if(!bdOn()){e.style.display="none";$("#bpan").classList.remove("on");return}e.style.display="";
 e.classList.toggle("mini",tab==="games"&&!!view);const im=$("#bimg"),h=mascotImg(S.eq.mascot);if(im.dataset.m!==S.eq.mascot){im.innerHTML=h;im.dataset.m=S.eq.mascot}
 bdPlace(e);const it=bdItems(),n=it.reduce((a,x)=>a+x.n,0),g=$("#bbg");g.textContent=n>9?"9+":n;g.style.display=n?"":"none";e.classList.toggle("alert",n>0);
 const nw=it.filter(x=>x.n>(BD.prev[x.k]||0));if(nw.length&&!BD.open)bdSay(nw[0].t);
 BD.prev={};it.forEach(x=>BD.prev[x.k]=x.n);if(BD.open)bdPanel()}
async function bdPoll(force){if(!bdOn()||!window.Cloud||!myUid()||document.hidden)return;if(!force&&Date.now()-BD.last<BD_POLL-5000)return;BD.last=Date.now();
 const t=document.activeElement&&/INPUT|TEXTAREA/.test(document.activeElement.tagName),game=tab==="games"&&!!view;
 if(!t&&!game){const ps=[];[["loadFriends"],["loadSgifts"],["mkPoll"],["loadGifts"],["loadTtt"],["loadDuels"],["loadRoomInv"]].forEach(([f])=>{try{if(typeof window[f]==="function")ps.push(window[f](true))}catch(e){}});try{await Promise.all(ps.map(p=>p&&p.catch?p.catch(()=>{}):p))}catch(e){}}
 try{if(Cloud.myPosts){const l=await Cloud.myPosts();BD.fdTot=l.reduce((a,p)=>a+(p.lk||[]).length+(p.cc||0),0);if(BD.fdBase==null){BD.fdBase=BD.fdTot;try{localStorage.setItem(BD_NB,JSON.stringify(BD.fdBase))}catch(e){}}if(BD.fdBase>BD.fdTot){BD.fdBase=BD.fdTot;try{localStorage.setItem(BD_NB,JSON.stringify(BD.fdTot))}catch(e){}}}}catch(e){}
 buddyUpd()}
function buddyStart(){if(BD.poll)return;BD.poll=setInterval(()=>bdPoll(),BD_POLL);setTimeout(()=>bdPoll(true),4000);addEventListener("resize",()=>{const e=$("#buddy");e&&bdPlace(e)});document.addEventListener("visibilitychange",()=>{if(!document.hidden)bdPoll()})}
function bdToggle(){S.buddy=S.buddy===false;save();buddyUpd();render()}
const bdCard=()=>`<div class="card"><b>🐾 Mascotte flottante</b><br><label style="font-size:15px"><input type="checkbox" style="width:auto" ${bdOn()?"checked":""} onchange="bdToggle()"> Afficher ma mascotte sur l'écran</label><p style="font-size:12px;opacity:.7;margin:.3em 0">Elle te prévient des messages, défis, cadeaux… Glisse-la où tu veux.</p></div>`;
