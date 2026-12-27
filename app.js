// ===== OTAKU ZONE — par CHRIST OWEN =====
function cyrb53(s,seed){let a=0xdeadbeef^seed,b=0x41c6ce57^seed;for(let i=0,c;i<s.length;i++){c=s.charCodeAt(i);a=Math.imul(a^c,2654435761);b=Math.imul(b^c,1597334677)}a=Math.imul(a^(a>>>16),2246822507)^Math.imul(b^(b>>>13),3266489909);b=Math.imul(b^(b>>>16),2246822507)^Math.imul(a^(a>>>13),3266489909);return 4294967296*(2097151&b)+(a>>>0)}
const H=s=>{s=s.trim().toUpperCase();return cyrb53(s,7).toString(36)+cyrb53(s,13).toString(36)};
const $=s=>document.querySelector(s);
const K="owensensei_v1";
let S,CFG={mois:"",codes:[],chaine:"#",groupe:"#",message:""};
const today=()=>new Date().toISOString().slice(0,10);
function load(){try{S=JSON.parse(localStorage.getItem(K))}catch(e){}
 S=Object.assign({name:"Otaku",pts:0,total:0,streak:0,last:"",done:{},owned:["cat"],eq:{mascot:"cat",badge:"",frame:"",bg:""},prem:"",daily:"",best:{},public:true,wk:"",wp:0,sound:true,fx:true,slots:[],gotGift:{},hconv:{},giftDay:null},S||{});fixSlots()}
function save(skip){try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}if(!skip&&window.Cloud&&Cloud.schedule)Cloud.schedule()}
function weekId(){return weekIdFor(new Date())}
function weekIdFor(d){d=new Date(d);d.setDate(d.getDate()-(d.getDay()+6)%7);return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")}
async function loadCfg(){try{const r=await fetch("config.json?"+Date.now());CFG=await r.json();localStorage.setItem(K+"_cfg",JSON.stringify(CFG))}catch(e){try{CFG=JSON.parse(localStorage.getItem(K+"_cfg"))||CFG}catch(_){}}}
const isPrem=()=>!!S.prem&&S.prem===CFG.mois;
function toast(t){const d=document.createElement("div");d.className="toast";d.textContent=t;document.body.appendChild(d);setTimeout(()=>d.remove(),2200)}
function add(n){const rk0=rank().r[0];n=Math.round(n*(isPrem()?1.5:1));const w=weekId();if(S.wk!==w){S.wk=w;S.wp=0}S.wp+=n;S.pts+=n;S.total+=n;save();const rk1=rank().r[0];if(rk1!==rk0)setTimeout(()=>FX.rankUp(rk1,mascotEmoji()),800);return n}
function rank(){let r=RANKS[0],nx=null;for(let i=0;i<RANKS.length;i++){if(S.total>=RANKS[i][1]){r=RANKS[i];nx=RANKS[i+1]||null}}return{r,nx}}
function streakTick(){const t=today();if(S.last===t)return;const y=new Date(Date.now()-864e5).toISOString().slice(0,10);S.streak=S.last===y?S.streak+1:1;S.last=t;let b=Math.min(S.streak*5,50);if(S.streak%7===0)b+=100;const g=add(b);save();toast("🔥 Série de "+S.streak+" jour(s) ! +"+g+" pts")}
function say(t){try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang="ja-JP";u.rate=.85;speechSynthesis.speak(u)}catch(e){}}
const item=id=>SHOP.find(x=>x[1]===id)||virtItem(id);
const mascotEmoji=()=>mascotImg(S.eq.mascot);
function frameStyle(){const f=S.eq.frame&&item(S.eq.frame);if(!f)return"";return f[3]==="rainbow"?"border-image:linear-gradient(135deg,red,orange,yellow,green,blue,violet) 1;border-radius:0":"border-color:"+f[3]}
function bgStyle(){const c=customBg();if(c)return"background:linear-gradient(rgba(255,255,255,.4),rgba(255,255,255,.4)),url("+c+") center/cover";const g=S.eq.bg&&item(S.eq.bg);return g?"background:"+g[3]:""}
const shuffle=a=>a.map(x=>[Math.random(),x]).sort((p,q)=>p[0]-q[0]).map(x=>x[1]);
const MSG=["Courage, jeune ninja !","Ganbatte ! 💪","Tu progresses vite !","Un peu de japonais aujourd'hui ?","Nyaa~ Je suis fier de toi !"];
// Sauvegarde par code
const exportCode=()=>btoa(unescape(encodeURIComponent(JSON.stringify(S))));
function importCode(c){try{const o=JSON.parse(decodeURIComponent(escape(atob(c.trim()))));if(typeof o.pts!=="number")throw 0;S=Object.assign(S,o);save();return true}catch(e){return false}}
// ===== VUES =====
let tab="home",view=null;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function nav(){const t=[["home","🏠","Accueil"],["learn","📚","Leçons"],["games","🎮","Jeux"],["chat","💬","Chat"],["me","👤","Profil"]];
 const dot={home:vieTodo()||(typeof CH!=="undefined"&&CH.todo>0)||(typeof RW!=="undefined"&&!!RW),games:(typeof TT!=="undefined"&&TT.todo>0)||(typeof RM!=="undefined"&&RM.todo>0)||(typeof DU!=="undefined"&&DU.todo>0),chat:typeof DM!=="undefined"&&DM.todo>0,me:typeof GF!=="undefined"&&GF.todo>0};
 $("#nav").innerHTML=t.map(x=>`<button class="${tab===x[0]?"on":""}" onclick="go('${x[0]}')"><span>${x[1]}${dot[x[0]]?'<i class="dot"></i>':""}</span>${x[2]}</button>`).join("")}
function go(t){FX.sound("tap");view=null;if(t==="board"){tab="home";view=vBoard;if(typeof B!=="undefined"&&Cloud&&Cloud.user&&Cloud.user())B.rows=null}else if(t==="shop"){tab="me";view=vShop}else tab=t;render()}
const back=()=>{view=null;render()};
function topbar(){const{r}=rank();return`<div class="top"><div class="pill">${r[0]}</div><div class="pill">🔥 ${S.streak}</div><div class="pill">⭐ ${isAdm()?"∞":S.pts}</div></div>`}
let lastKey="";
function render(){typeof tHook==="function"&&tHook();if(isAdm()&&S.pts<5e8){S.pts=1e9;save()}if(CHT.un&&view!==vChat)chatStop();nav();let h="";
 if(view)h=view();else h=({home:vHome,learn:vLearn,games:vGamesHub,chat:vChatRoot,me:vMe})[tab]();
 const key=tab+":"+(view?view.name:"");const ap=$("#app");ap.classList.toggle("anim",key!==lastKey&&FX.fxOn());lastKey=key;
 ap.innerHTML=h;if(key!==lastKey||true)FX.fillBars();window.scrollTo(0,0);typeof buddyUpd==="function"&&buddyUpd();typeof nmFlush==="function"&&nmFlush()}
const isNight=()=>{const h=new Date().getHours();return h>=22||h<6};
const petals=()=>FX.fxOn()?[8,24,42,60,78,90].map((l,i)=>`<i class="pt" style="left:${l}%;animation-delay:${i*1.1}s">${typeof evPet==="function"?evPet(i):"🌸"}</i>`).join(""):"";
function mascotTap(el){FX.sound("meow");el.classList.remove("jump");void el.offsetWidth;el.classList.add("jump");const b=$("#bub");if(b)b.textContent=MSG[Math.floor(Math.random()*MSG.length)]}
function vHome(){const{r,nx}=rank();const pc=nx?Math.min(100,(S.total-r[1])/(nx[1]-r[1])*100):100;
 return topbar()+`<div class="hero" style="${bgStyle()}">${petals()}${isNight()?'<span class="zzz">💤</span>':""}<div class="mascot ${vieCls()} ${mxCls()}" onclick="mascotTap(this)">${mascotEmoji()}${vieMoodTag()}${mxHat()}</div><br><div class="bubble" id="bub">${vieMsg()}</div><h2>OTAKU ZONE</h2><small>Créé par CHRIST OWEN</small></div>
 ${mxCard()}${evBanner()}
 <div class="card"><b>Grade : ${r[0]}</b>${nx?` <small>→ ${nx[0]} à ${nx[1]} pts</small>`:" 🎉 Grade maximum !"}<div class="bar"><i data-w="${pc}"></i></div></div>
 <button class="btn" onclick="go('learn')">📚 Continuer à apprendre</button>
 <div class="tiles"><button class="tile ${vieTodo()?"glow":""}" onclick="view=vDaily;render()"><span>🎁${vieTodo()?`<i class="dot"></i>`:""}</span>Récompenses<small>${vieTodo()?"à récupérer !":"Série · missions · roue"}</small></button><button class="tile" onclick="daily()"><span>🎯</span>Défi du jour<small>${S.daily===today()?"fait ✅":"+50 pts"}</small></button>
 <button class="tile" onclick="openCh()"><span>⚔️${typeof CH!=="undefined"&&CH.todo?`<i class="dot"></i>`:""}</span>Défis<small>${typeof CH!=="undefined"&&CH.todo?CH.todo+" à relever":"1 contre 1"}</small></button>
 <button class="tile" onclick="go('board')"><span>🏆</span>Classement<small>Général · Semaine</small></button>
 ${typeof RW!=="undefined"&&RW?`<button class="tile glow" onclick="openReward()"><span>🎁<i class="dot"></i></span>Coffre<small>#${RW.rank} · à ouvrir</small></button>`:""}</div>
 ${isPrem()?"":`<div class="card" style="text-align:center"><b>💎 Passe en premium</b><br><small>${esc(CFG.message||"")}</small><br><button class="btn y sm" onclick="view=vPrem;render()">🔑 J'ai un code</button></div>`}`}
function vLearn(){return topbar()+"<h2>Leçons</h2>"+LESSONS.map(l=>{const lk=l.premium&&!isPrem();
 return`<div class="card lesson ${lk?"lock":""}" onclick="openL('${l.id}')"><div class="ic">${l.icon}</div><div style="flex:1"><b>${l.title}</b> ${l.premium?'<span class="tag">💎 Premium</span>':""}<br><small>${l.desc}</small></div><div>${lk?"🔒":S.done[l.id]?"✅":"▶"}</div></div>`}).join("")}
function openL(id){const l=LESSONS.find(x=>x.id===id);if(l.premium&&!isPrem()){view=vPrem;return render()}view=()=>vLesson(l);render();streakTick()}
function vLesson(l){let body;
 if(l.type==="kana")body=`<div class="kana">${l.items.map(i=>`<div onclick="say('${i[0]}')">${i[0]}<small>${i[1]}</small></div>`).join("")}</div>`;
 else body=l.items.map(i=>`<div class="card" onclick="say('${i[1]}')"><div class="jp">${i[0]}</div><div class="ro">${i[2]} 🔊</div><div class="fr">${i[3]}</div>${i[4]?`<div class="note">💡 ${i[4]}</div>`:""}</div>`).join("");
 return`<button class="btn w sm" onclick="go('learn')">← Retour</button><h2>${l.icon} ${l.title}</h2><p>Touche une carte pour écouter.</p>${body}
 <button class="btn g" onclick="finish('${l.id}')">✅ Terminer la leçon</button><button class="btn b" onclick="quiz('${l.id}')">🧠 Faire le quiz</button>`}
function finish(id){const first=!S.done[id];S.done[id]=1;const g=add(first?20:5);toast("+"+g+" points ! 🎉");FX.sound("win");FX.burst("sakura",60);go("learn")}
// ===== QUIZ =====
let Q=null;
function mkQ(items,type){return shuffle(items).slice(0,5).map(i=>{
 const kana=type==="kana";const q=kana?i[0]:i[3];const a=kana?i[1]:i[0]+" ("+i[2]+")";
 const pool=shuffle(items.filter(x=>x!==i)).slice(0,3).map(x=>kana?x[1]:x[0]+" ("+x[2]+")");
 return{q:kana?"Comment se lit « "+q+" » ?":"Comment dit-on « "+q+" » ?",a,o:shuffle([a,...pool])}})}
function quiz(id){const l=LESSONS.find(x=>x.id===id);Q={qs:mkQ(l.items,l.type),i:0,ok:0,id};view=vQ;render()}
function daily(){if(S.daily===today())return toast("Défi déjà fait aujourd'hui !");
 let it=[];LESSONS.filter(l=>l.type==="phrases"&&(!l.premium||isPrem())).forEach(l=>it.push(...l.items));
 Q={qs:mkQ(it,"phrases"),i:0,ok:0,id:"daily"};view=vQ;render()}
function vQ(){const q=Q.qs[Q.i];return`<button class="btn w sm" onclick="go('home')">✖ Quitter</button><div style="text-align:center"><span class="mascot" id="qm" style="font-size:54px" onclick="mascotTap(this)">${mascotEmoji()}</span></div><h3>Question ${Q.i+1}/${Q.qs.length}</h3><div class="bar"><i style="width:${Q.i/Q.qs.length*100}%"></i></div>
 <div class="card qcard"><div class="fr">${esc(q.q)}</div></div><div class="opts">${q.o.map((o,n)=>`<button onclick="ans(${n},this)">${esc(o)}</button>`).join("")}</div>`}
function qReact(good){const m=$("#qm");if(!m)return;const cat=S.eq.mascot==="cat"&&!m.querySelector("img");if(cat)m.textContent=good?"😸":"😿";m.classList.remove("jump","shake");void m.offsetWidth;m.classList.add(good?"jump":"shake");if(good&&FX.fxOn())FX.burst("sakura",14)}
function ans(n,el){const q=Q.qs[Q.i];const good=q.o[n]===q.a;const bs=document.querySelectorAll(".opts button");bs.forEach(b=>b.disabled=true);
 bs.forEach((b,k)=>{if(q.o[k]===q.a)b.classList.add("ok")});if(good)Q.ok++;else el.classList.add("no");FX.sound(good?"ok":"no");qReact(good);
 setTimeout(()=>{Q.i++;if(Q.i<Q.qs.length){view=vQ;render()}else{if(Q.ch)finishChallenge();else{view=vEnd;render()}}},900)}
function vEnd(){const n=Q.qs.length;let g=0;
 if(Q.id==="daily"){if(Q.ok>=3){S.daily=today();g=add(50)}}else g=add(10+Math.round(Q.ok/n*20));
 save();streakTick();setTimeout(()=>{FX.countUp($("#gain"),g,"+");if(Q.ok>=3){FX.sound("win");FX.burst("big")}else FX.sound("tap")},120);return`<div class="hero"><div class="mascot">${Q.ok>=3?"🎉":"💪"}</div><h2>${Q.ok}/${n}</h2><p>${Q.ok>=3?"Bravo !":"Continue, tu vas y arriver !"}</p><b><span id="gain">+0</span> points</b></div><button class="btn" onclick="go('home')">Retour à l'accueil</button>`}
// ===== BOUTIQUE / PROFIL / PREMIUM =====
let shopT="mascot";
function vShop(){const its=SHOP.filter(x=>x[0]===shopT&&(!x[8]||(typeof evOn==="function"&&evOn(x[8]))||S.owned.includes(x[1]))&&(!x[7]||S.owned.includes(x[1])||(x[0]==="mascot"&&S.owned.includes(x[1]+"S"))));
 return`<button class="btn w sm" onclick="go('me')">← Profil</button>`+topbar()+`<h2>🛍️ Boutique</h2><button class="btn y" onclick="MK.l=null;MK.back=vShop;view=vMarket;render()">🏪 Marché aux stickers${typeof MK!=="undefined"&&MK.todo?" ("+MK.todo+" 💰)":""}</button><div style="overflow-x:auto;white-space:nowrap">${Object.entries(TYPES).map(([k,v])=>`<button class="btn sm ${k===shopT?"":"w"}" onclick="shopT='${k}';render()">${v}</button>`).join(" ")}</div>
 <p style="font-size:12px;margin:.4em 0">🎁 Les objets <b>exclusifs</b> se gagnent dans le coffre du classement de la semaine (top 10).</p><div class="grid">${its.map(x=>{const own=S.owned.includes(x[1]);const eq=x[0]==="badge"?(S.slots||[]).includes(x[1]):S.eq[x[0]]===x[1];const lk=x[6]&&!isPrem();
 const vis=x[0]==="frame"?`<div class="avatar" style="width:56px;height:56px;font-size:28px;border-width:5px;${x[3]==="rainbow"?"border-image:linear-gradient(135deg,red,orange,yellow,green,blue,violet) 1;border-radius:0":"border-color:"+x[3]}">${mascotImg("cat")}</div>`:x[0]==="bg"?`<div style="height:56px;border-radius:14px;background:${x[3]}"></div>`:`<div class="e">${x[0]==="badge"?badgeImg(x):x[3]}</div>`;
 if(x[0]==="mascot")return vMascotCard(x[1]);
 return`<div class="item">${vis}<b>${x[2]}</b><br><span class="tag r-${x[5]}">${x[5]}</span>${x[6]?'<span class="tag">💎</span>':""}<br>${own?`<button class="btn sm ${eq?"g":"b"}" onclick="equip('${x[1]}')">${eq?"✔ Équipé":"Équiper"}</button>`:`<button class="btn sm y" onclick="buy('${x[1]}')">${lk?"🔒 Premium":"⭐ "+x[4]}</button>`}${giftBtns(x)}</div>`}).join("")}</div>`}
function buy(id){const x=item(id);if(x[6]&&!isPrem()){view=vPrem;return render()}
 if(S.pts<x[4])return toast("Il te manque "+(x[4]-S.pts)+" points");
 S.pts-=x[4];S.owned.push(id);if(x[0]==="badge"){fixSlots();const k=S.slots.indexOf("");if(k>=0)S.slots[k]=id;S.eq.badge=S.slots[0]||""}else S.eq[x[0]]=id;save();toast("Acheté ! 🎉");FX.sound("coin");FX.burst("big",50);render()}
function equip(id){FX.sound("tap");const x=item(id);const on=x[0]==="badge"?(S.slots||[]).includes(id):S.eq[x[0]]===id;if(x[6]&&!isPrem()&&!on)return toast("🔒 Premium requis pour utiliser cet objet");if(x[0]==="badge"){toggleBadge(id);return render()}S.eq[x[0]]=S.eq[x[0]]===id&&x[0]!=="mascot"?"":id;save();render()}
function vMe(){const b=S.eq.badge&&item(S.eq.badge);const{r}=rank();
 return topbar()+`<div class="hero" style="position:relative;${bgStyle()}"><button class="gear" aria-label="Paramètres" onclick="view=vSettings;render()">⚙️</button><div class="avatar" style="${frameStyle()}">${S.usePhoto&&S.photo?photoImg(S.photo):mascotEmoji()}</div>${slotsHTML(S.slots,true)}<h2>${esc(S.name)}</h2><span class="pill">${r[0]}</span> ${isPrem()?'<span class="pill">💎 Premium</span>':""} ${isAdm()?'<span class="pill">🛠️ Admin</span>':""}
 <p>${S.total} points gagnés au total</p></div>
 ${window.Cloud&&window.CUready&&!Cloud.user()?vAccount():""}
 <div class="tiles"><button class="tile" onclick="go('shop')"><span>🛍️</span>Boutique<small>${isAdm()?"∞":S.pts} pts</small></button>${typeof giftBtn!=="undefined"&&gUid()?`<button class="tile" onclick="openGifts()"><span>🎁${typeof GF!=="undefined"&&GF.todo?'<i class="dot"></i>':""}</span>Cadeaux<small>${typeof GF!=="undefined"&&GF.todo?GF.todo+" à ouvrir":"offrir · recevoir"}</small></button>`:""}<button class="tile" onclick="view=vAlbum;render()"><span>📖${typeof alb==="function"&&alb().packs?`<i class="dot"></i>`:""}</span>Album<small>${typeof albCount==="function"?albCount()+"/40":""}</small></button><button class="tile" onclick="view=vPrem;render()"><span>💎</span>Premium<small>${isPrem()?"actif":"j'ai un code"}</small></button></div>
 <div class="card" style="text-align:center"><b>⛩️🇯🇵OTAKU ZONE 🇯🇵⛩️</b><br><small>Créé par CHRIST OWEN</small><br><a class="btn b sm" href="${CFG.chaine}" target="_blank">Chaîne</a> <a class="btn g sm" href="${CFG.groupe}" target="_blank">Groupe</a></div>`}
function vSettings(){
 return`<button class="btn w sm" onclick="view=null;render()">← Retour</button><h2>⚙️ Paramètres</h2><p style="font-size:12px;opacity:.6">Version v41 · ${window.Cloud&&Cloud.user()?esc(Cloud.user().email||"connecté"):"non connecté"}</p>
 ${isAdm()?`<button class="btn y" onclick="MOD.rep=null;view=vMod;render()">🛠️ Modération</button>`:""}${window.Cloud&&Cloud.user()&&S.banned?`<div class="note">Ton profil est masqué du classement par la modération.</div>`:""}
 ${window.Cloud&&Cloud.user()?vAccount():`<div class="card"><b>☁️ Compte</b><p style="font-size:13px;margin:.3em 0">Tu n'es pas connecté. La connexion se trouve dans l'onglet Profil.</p><button class="btn w sm" onclick="go('me')">Aller au Profil</button></div>`}${vPhotoCard()}${bdCard()}<div class="card"><b>🎬 Effets</b><br><label style="font-size:15px"><input type="checkbox" style="width:auto" ${S.sound!==false?"checked":""} onchange="S.sound=this.checked;save(true);if(this.checked)FX.sound('ok')"> Sons</label><br><label style="font-size:15px"><input type="checkbox" style="width:auto" ${S.fx!==false?"checked":""} onchange="S.fx=this.checked;save(true);render()"> Animations (confettis, pétales)</label></div><div class="card"><b>Ton pseudo</b><input style="text-transform:none" maxlength="16" value="${esc(S.name)}" onchange="setName(this.value)"></div>
 <div class="card"><b>💾 Sauvegarde</b><p style="font-size:13px">Copie ce code pour garder ta progression si tu changes de téléphone.</p>
 <textarea id="sv" readonly>${exportCode()}</textarea><button class="btn b sm" onclick="navigator.clipboard&&navigator.clipboard.writeText($('#sv').value);toast('Copié !')">Copier</button>
 <p style="font-size:13px">Restaurer :</p><textarea id="rs" placeholder="Colle ton code ici"></textarea><button class="btn g sm" onclick="if(importCode($('#rs').value)){toast('Restauré !');render()}else toast('Code invalide')">Restaurer</button></div>`}
function vPrem(){return`<button class="btn w sm" onclick="back()">← Retour</button><div class="hero"><div class="mascot">💎</div><h2>Premium</h2>
 <p>${isPrem()?"Tu es déjà membre ce mois-ci. Merci ! 💖":"Rejoins la chaîne et le groupe WhatsApp, récupère le code du mois et saisis-le ci-dessous."}</p></div>
 <a class="btn b" href="${CFG.chaine}" target="_blank">📢 Rejoindre la chaîne</a><a class="btn g" href="${CFG.groupe}" target="_blank">👥 Rejoindre le groupe</a>
 <div class="card"><input id="code" placeholder="TON CODE"><button class="btn" onclick="tryCode()">Activer</button>
 <small>Avantages : leçons héros, émotions, école, objets exclusifs, points ×1,5.</small></div>`}
function tryCode(){const c=$("#code").value;if(!c.trim())return;
 if(CFG.codes.includes(H(c))){S.prem=CFG.mois;save();toast("💎 Premium activé !");go("home")}else toast("Code incorrect ou expiré")}
// ===== CLASSEMENT =====
let BK="total",B={rows:null,count:null,my:null,err:"",load:false};
const rankName=t=>{let n=RANKS[0][0];RANKS.forEach(r=>{if(t>=r[1])n=r[0]});return n};
function frameOf(id){const f=id&&item(id);if(!f)return"";return f[3]==="rainbow"?"border-image:linear-gradient(135deg,red,orange,yellow,green,blue,violet) 1;border-radius:0":"border-color:"+f[3]}
function avatarOf(p,sz){const m=item(p.mascot);return`<div class="avatar" style="width:${sz}px;height:${sz}px;font-size:${sz*.55}px;border-width:${Math.max(3,sz/16)}px;${frameOf(p.frame)}">${typeof p.photo==="string"&&p.photo.indexOf("data:image/jpeg")===0?photoImg(p.photo):mascotImg(p.mascot)}</div>`}
async function loadBoard(){if(!window.Cloud||!Cloud.user())return;B.load=true;B.err="";render();
 try{const k=BK;const[rows,count]=await Promise.all([Cloud.top(k),Cloud.members()]);B.rows=rows;B.count=count;
  const mine=k==="week"?(S.wk===weekId()?S.wp||0:0):S.total;B.my=S.public===false?null:await Cloud.rankOf(k,mine)}
 catch(e){B.err="Impossible de charger le classement. Vérifie ta connexion."}
 B.load=false;if(view===vBoard)render()}
function setBK(k){BK=k;B.rows=null;loadBoard()}
const BACKH=`<button class="btn w sm" onclick="go('home')">← Accueil</button>`;
function vBoard(){
 if(!window.Cloud)return BACKH+topbar()+`<h2>🏆 Classement</h2><div class="card">Le classement n'est pas disponible pour le moment (pas d'internet ?).</div>`;
 if(!Cloud.user())return BACKH+topbar()+`<h2>🏆 Classement</h2><div class="card" style="text-align:center"><div class="mascot" style="font-size:60px">🏆</div><p>Connecte-toi pour voir le classement et les profils de la communauté.</p><button class="btn" onclick="go('me')">Se connecter</button></div>`;
 if(!B.rows&&!B.load&&!B.err)setTimeout(loadBoard,0);
 const f=BK==="week"?"pts":"total",med=["🥇","🥈","🥉"];
 let h=BACKH+topbar()+`<h2>🏆 Classement</h2>`;
 if(B.count!=null)h+=`<div class="card" style="text-align:center">👥 <b>${B.count}</b> otaku${B.count>1?"s":""} inscrit${B.count>1?"s":""}</div>`;
 h+=`<div style="display:flex;gap:8px"><button class="btn sm ${BK==="total"?"":"w"}" style="flex:1" onclick="setBK('total')">Général</button><button class="btn sm ${BK==="week"?"":"w"}" style="flex:1" onclick="setBK('week')">Cette semaine</button></div>`;
 if(S.public===false)h+=`<div class="note">Ton profil est masqué : tu n'apparais pas dans le classement. Tu peux le changer dans Profil.</div>`;
 else if(B.my)h+=`<div class="card" style="text-align:center">Ta position : <b>${B.my}${B.my===1?"er":"e"}</b></div>`;
 if(B.err)h+=`<div class="card">${esc(B.err)}</div><button class="btn w" onclick="loadBoard()">Réessayer</button>`;
 else if(!B.rows)h+=`<div class="card" style="text-align:center">Chargement…</div>`;
 else if(!B.rows.length)h+=`<div class="card" style="text-align:center">Personne dans le classement pour l'instant. Sois le premier !</div>`;
 else h+=B.rows.map((p,i)=>{const b=p.badge&&item(p.badge);return`<div class="card lesson" style="${p.uid===(Cloud.user()||{}).uid?"outline:3px solid var(--p)":""}" onclick="showP(${i})"><div style="width:34px;font-weight:800;text-align:center">${med[i]||i+1}</div>${avatarOf(p,46)}<div style="flex:1"><b>${esc(p.pseudo)}</b><br><small>${rankName(p.total||0)}</small></div><b>${p[f]||0} pts</b></div>`}).join("");
 return h}
let CURP=null;
function showP(i){const p=B.rows[i];if(!p)return;CURP=p;view=()=>vPlayer(p);render()}
function vPlayer(p){const b=p.badge&&item(p.badge);const g=p.bg&&item(p.bg);
 return`<button class="btn w sm" onclick="view=vBoard;render()">← Classement</button><div class="hero" style="${g?"background:"+g[3]:""}">${avatarOf(p,96)}${slotsHTML(p.badges||(p.badge?[p.badge]:[]),false)}<h2>${esc(p.pseudo)}</h2><span class="pill">${rankName(p.total||0)}</span><p>${p.total!=null?p.total+" points au total":""}</p><p>🔥 Série : ${p.streak||0} jour(s)</p></div>${typeof p3Card==="function"?p3Card(p):""}
 ${p.uid&&Cloud.user()&&p.uid!==Cloud.user().uid?`<button class="btn g" onclick="dmAddFriend(CURP)">💌 Ajouter en ami</button><button class="btn b" onclick="giftFor('',CURP)">🎁 Offrir un cadeau</button><button class="btn" onclick="view=vDefi;render()">⚔️ Défier ce joueur</button><p style="text-align:center;margin:10px 0"><a href="#" style="font-size:12px;opacity:.55;color:inherit" onclick="reportP('${p.uid}','${esc(p.pseudo).replace(/'/g,"")}');return false">🚩 Signaler</a></p>`:""}`}
function vDefi(){const p=CURP;if(!p)return back();const G=[["⚔️","Quiz anime (défi)","newCh(CURP)"],["⭕","Morpion","tInvite(CURP)"],["🔴","Puissance 4","dInvite(CURP,'c4')"],["✊","Pierre-feuille-ciseaux","dInvite(CURP,'rps')"],["🔢","Devine le nombre","dInvite(CURP,'num')"],["🚢","Bataille navale","dInvite(CURP,'bn')"],["🂡","Cartes Otaku","dInvite(CURP,'cd')"]];
 return`<button class="btn w sm" onclick="view=DEFI_FROM||(()=>vPlayer(CURP));DEFI_FROM=null;render()">← Retour</button><h2>⚔️ Défier ${esc(p.pseudo)}</h2><p style="font-size:13px">Choisis le jeu : l'invitation part tout de suite.</p>`+G.map(g=>`<button class="btn" onclick="${g[2]}">${g[0]} ${g[1]}</button>`).join("")+`<button class="btn w" onclick="go('games')">🎮 Voir tous les jeux</button>`}
async function reportP(uid,ps){const why=prompt("Pourquoi signaler ce joueur ?\n1 = Pseudo inapproprié\n2 = Triche\n3 = Autre\n(écris 1, 2 ou 3)");
 const m={"1":"Pseudo inapproprié","2":"Triche","3":"Autre"}[(why||"").trim()];if(!m)return;
 const e=await Cloud.report(uid,ps,m);toast(e||"🚩 Signalement envoyé, merci !")}
// ===== MODÉRATION (réservée au créateur) =====
const ADMIN="matenetresor2@gmail.com";
const isAdm=()=>window.Cloud&&Cloud.user()&&(Cloud.user().email||"").toLowerCase()===ADMIN;
let MOD={rep:null,bans:null,crep:null,muted:null,err:""};
async function loadMod(){try{MOD.err="";[MOD.rep,MOD.bans,MOD.crep,MOD.muted]=await Promise.all([Cloud.reports(),Cloud.bans(),Cloud.chatReports(),Cloud.muted()]);MOD.drep=await Cloud.dmReports().catch(()=>[]);MOD.prep=await Cloud.postReports().catch(()=>[])}catch(e){MOD.err="Erreur de chargement (règles publiées ?)"}if(view===vMod)render()}
function vMod(){if(!isAdm())return`<button class="btn w sm" onclick="view=vSettings;render()">← Retour</button><p>Accès réservé.</p>`;
 if(!MOD.rep&&!MOD.err)setTimeout(loadMod,0);
 let h=`<button class="btn w sm" onclick="view=vSettings;render()">← Retour</button><h2>🛠️ Modération</h2>`;
 if(MOD.err)return h+`<div class="card">${esc(MOD.err)}</div><button class="btn w" onclick="MOD.rep=null;loadMod()">Réessayer</button>`;
 if(!MOD.rep)return h+`<div class="card">Chargement…</div>`;
 h+=`<h3>Signalements (${MOD.rep.length})</h3>`+(MOD.rep.length?MOD.rep.map((r,i)=>`<div class="card"><b>${esc(r.pseudo)}</b><br><small>Motif : ${esc(r.why)}</small><br><button class="btn y sm" onclick="modBan(${i})">🚫 Masquer</button> <button class="btn w sm" onclick="modIgn(${i})">Ignorer</button></div>`).join(""):`<div class="card">Aucun signalement 🎉</div>`);
 h+=`<h3>Joueurs masqués (${MOD.bans.length})</h3>`+(MOD.bans.length?MOD.bans.map((b,i)=>`<div class="card"><b>${esc(b.pseudo||"?")}</b> <button class="btn g sm" onclick="modUn(${i})">Rétablir</button></div>`).join(""):`<div class="card">Aucun joueur masqué</div>`);
 h+=`<h3>Publications signalées (${(MOD.prep||[]).length})</h3>`+((MOD.prep||[]).length?MOD.prep.map((r,i)=>`<div class="card"><b>${esc(r.authorName)}</b> <small>${r.cid?"(commentaire)":"(publication)"}</small><br><small>« ${esc(r.text||"")} »${r.hasPhoto?" 📷 photo":""}${r.hasVid?" ▶ vidéo":""}</small><br><button class="btn b sm" onclick="modPView(${i})">👁 Voir</button> <button class="btn y sm" onclick="modPDel(${i})">🗑 Supprimer</button> <button class="btn y sm" onclick="modPMute(${i})">🔇 Silence</button> <button class="btn w sm" onclick="modPIgn(${i})">Ignorer</button></div>`).join(""):`<div class="card">Aucune publication signalée 🎉</div>`);
 h+=`<h3>Messages privés signalés (${(MOD.drep||[]).length})</h3>`+((MOD.drep||[]).length?MOD.drep.map((r,i)=>`<div class="card"><b>${esc(r.fromName)}</b><br><small>« ${r.stk?"🎭 sticker":esc(r.text)} »</small>${r.ph&&r.ph.indexOf("data:image/jpeg;base64,")===0?`<br><img src="${r.ph}" style="max-width:100%;border-radius:10px;margin:4px 0">`:""}<br><button class="btn y sm" onclick="modDmDel(${i})">🗑 Supprimer</button> <button class="btn y sm" onclick="modDmMute(${i})">🔇 Silence</button> <button class="btn w sm" onclick="modDmIgn(${i})">Ignorer</button></div>`).join(""):`<div class="card">Aucun message privé signalé 🎉</div>`);
 h+=`<h3>Messages signalés (${MOD.crep.length})</h3>`+(MOD.crep.length?MOD.crep.map((r,i)=>`<div class="card"><b>${esc(r.pseudo)}</b><br><small>« ${esc(r.text)} »</small><br><button class="btn y sm" onclick="modMsgDel(${i})">🗑 Supprimer</button> <button class="btn y sm" onclick="modMsgMute(${i})">🔇 Silence</button> <button class="btn w sm" onclick="modMsgIgn(${i})">Ignorer</button></div>`).join(""):`<div class="card">Aucun message signalé 🎉</div>`);
 h+=`<h3>Joueurs au silence (${MOD.muted.length})</h3>`+(MOD.muted.length?MOD.muted.map((b,i)=>`<div class="card"><b>${esc(b.pseudo||"?")}</b> <button class="btn g sm" onclick="modUnmute(${i})">Rétablir</button></div>`).join(""):`<div class="card">Personne au silence</div>`);
 h+=`<h3>Entretien du salon</h3><button class="btn w" onclick="modPurge()">🧹 Supprimer les messages de plus de 7 jours</button><button class="btn w" onclick="modClear()">⚠️ Vider tout le salon</button>`;
 return h}
async function modPView(i){const r=MOD.prep[i];try{const p=await Cloud.postGet(r.pid);if(!p)return toast("Publication déjà supprimée");FD.posts=[p];FD.cur=p;FD.com=null;view=vPostThread;render();FD.com=await Cloud.comments(p.id);if(view===vPostThread)render()}catch(e){toast("Impossible d'ouvrir")}}
async function modPDel(i){const r=MOD.prep[i];try{if(r.cid)await Cloud.commentDel(r.pid,r.cid);else await Cloud.postDelete(r.pid);await Cloud.postDismiss(r.id);toast("Supprimé")}catch(e){toast("Erreur")}MOD.rep=null;loadMod()}
async function modPMute(i){const r=MOD.prep[i];try{await Cloud.mute(r.author,r.authorName);if(r.cid)await Cloud.commentDel(r.pid,r.cid).catch(()=>{});else await Cloud.postDelete(r.pid).catch(()=>{});await Cloud.postDismiss(r.id);toast("Joueur réduit au silence")}catch(e){toast("Erreur")}MOD.rep=null;loadMod()}
async function modPIgn(i){try{await Cloud.postDismiss(MOD.prep[i].id)}catch(e){}MOD.rep=null;loadMod()}
async function modDmDel(i){const r=MOD.drep[i];try{await Cloud.dmDelMsg(r.pid,r.mid);await Cloud.dmDismiss(r.id);toast("Message supprimé")}catch(e){toast("Erreur")}MOD.rep=null;loadMod()}
async function modDmMute(i){const r=MOD.drep[i];try{await Cloud.mute(r.from,r.fromName);await Cloud.dmDelMsg(r.pid,r.mid).catch(()=>{});await Cloud.dmDismiss(r.id);toast("Joueur réduit au silence")}catch(e){toast("Erreur")}MOD.rep=null;loadMod()}
async function modDmIgn(i){try{await Cloud.dmDismiss(MOD.drep[i].id)}catch(e){}MOD.rep=null;loadMod()}
async function modMsgDel(i){const r=MOD.crep[i];try{await Cloud.chatDelete(r.cid,r.room);await Cloud.chatDismiss(r.id);toast("Message supprimé")}catch(e){toast("Erreur")}MOD.rep=null;loadMod()}
async function modMsgMute(i){const r=MOD.crep[i];try{await Cloud.mute(r.author,r.pseudo);await Cloud.chatDelete(r.cid,r.room).catch(()=>{});await Cloud.chatDismiss(r.id);toast("Joueur réduit au silence")}catch(e){toast("Erreur")}MOD.rep=null;loadMod()}
async function modMsgIgn(i){try{await Cloud.chatDismiss(MOD.crep[i].id)}catch(e){toast("Erreur")}MOD.rep=null;loadMod()}
async function modUnmute(i){try{await Cloud.unmute(MOD.muted[i].id);toast("Rétabli")}catch(e){toast("Erreur")}MOD.rep=null;loadMod()}
async function modPurge(){try{const n=await Cloud.chatPurge();toast(n+" ancien(s) message(s) supprimé(s)")}catch(e){toast("Erreur")}}
async function modClear(){if(!confirm("Vider TOUT le salon (200 messages max à la fois) ?"))return;try{const n=await Cloud.chatClear();toast(n+" message(s) supprimé(s)")}catch(e){toast("Erreur")}}
async function modBan(i){const r=MOD.rep[i];if(!confirm("Masquer "+r.pseudo+" du classement ?"))return;
 try{await Cloud.ban(r.target,r.pseudo);for(const x of MOD.rep.filter(x=>x.target===r.target))await Cloud.dismiss(x.id);toast("Joueur masqué")}catch(e){toast("Erreur")}MOD.rep=null;loadMod()}
async function modIgn(i){try{await Cloud.dismiss(MOD.rep[i].id)}catch(e){toast("Erreur")}MOD.rep=null;loadMod()}
async function modUn(i){try{await Cloud.unban(MOD.bans[i].id);toast("Rétabli")}catch(e){toast("Erreur")}MOD.rep=null;loadMod()}
// ===== COMPTE =====
function setName(v){v=v.trim();if(v.length<2){toast("Pseudo trop court (2 minimum)");return render()}S.name=v.slice(0,16);save();render()}
let authMode="login",authMsg="";
function vAccount(){
 if(!window.Cloud)return`<div class="card"><b>☁️ Compte</b><p style="font-size:13px">Le compte en ligne n'est pas disponible (pas d'internet ?). Ta progression reste sur ce téléphone.</p></div>`;
 const u=Cloud.user();
 if(u)return`<div class="card"><b>☁️ Connecté</b><p style="font-size:13px;margin:.3em 0">${esc(u.email||"")}</p><p style="font-size:13px;margin:.3em 0">${esc(Cloud.status())}</p>
 <label style="font-size:14px"><input type="checkbox" style="width:auto" ${S.public!==false?"checked":""} onchange="S.public=this.checked;save();render()"> Afficher mon profil dans le classement</label><br>
 <button class="btn w sm" onclick="Cloud.logout().then(render)">Se déconnecter</button> <button class="btn w sm" onclick="delAcc()">Supprimer mon compte</button>
 <br><a href="confidentialite.html" style="font-size:12px">Confidentialité</a></div>`;
 return`<div class="card"><b>☁️ Compte OTAKU ZONE</b><p style="font-size:13px;margin:.3em 0">Connecte-toi pour sauvegarder ta progression en ligne et rejoindre la communauté.</p>
 <button class="btn w" onclick="doGoogle()">🔵 Continuer avec Google</button>
 <input id="em" type="email" style="text-transform:none;margin:4px 0" placeholder="E-mail"><input id="pw" type="password" style="text-transform:none;margin:4px 0" placeholder="Mot de passe">
 <button class="btn" onclick="doMail()">${authMode==="login"?"Se connecter":"Créer mon compte"}</button>
 <p style="font-size:13px;color:#d33;margin:.3em 0">${esc(authMsg)}</p>
 <button class="btn w sm" onclick="authMode=authMode==='login'?'signup':'login';authMsg='';render()">${authMode==="login"?"Pas de compte ? Créer":"J'ai déjà un compte"}</button> <button class="btn w sm" onclick="doReset()">Mot de passe oublié</button>
 <br><a href="confidentialite.html" style="font-size:12px">Confidentialité</a></div>`}
async function doGoogle(){authMsg=await Cloud.google();render()}
async function doMail(){const m=$("#em").value.trim(),p=$("#pw").value;if(!m||!p){authMsg="Remplis les deux champs";return render()}
 authMsg=await (authMode==="login"?Cloud.login(m,p):Cloud.signup(m,p));render()}
async function doReset(){const m=$("#em")&&$("#em").value.trim();if(!m){authMsg="Écris ton e-mail d'abord";return render()}
 const e=await Cloud.reset(m);authMsg=e||"📧 E-mail de réinitialisation envoyé";render()}
async function delAcc(){if(!confirm("Supprimer ton compte et ta progression en ligne ? Cette action est définitive."))return;
 const e=await Cloud.remove();if(e)toast(e);else{toast("Compte supprimé");}render()}
Object.defineProperty(window,"S",{get:()=>S,set:v=>{S=v}});Object.defineProperty(window,"view",{get:()=>view,set:v=>{view=v}});Object.defineProperty(window,"tab",{get:()=>tab,set:v=>{tab=v}});
// ===== DÉMARRAGE =====
load();render();typeof buddyStart==="function"&&buddyStart();typeof vieInit==="function"&&vieInit();
loadCfg().then(()=>{render()});
if("serviceWorker"in navigator)navigator.serviceWorker.register("sw.js").catch(()=>{});
