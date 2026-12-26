/* ===== APP VIVANTE : humeur de la mascotte, série, calendrier, missions, roue ===== */
const CAL_R=[10,15,20,25,30,40,100],SK_M=[[3,30],[7,100],[14,200],[30,500]],MS_R=20,MS_B=40;
const MS_POOL=[["quiz","📚","Termine un quiz de leçon",1],["game","🎮","Joue 2 jeux solo",2],["daily","🎯","Fais le défi du jour",1],["shop","🛍️","Visite la boutique",1],["feed","📰","Ouvre le Fil",1],["like","❤️","Aime une publication",1]];
const WHEEL=[[10,25],[15,20],[20,20],[30,15],[50,10],[100,6],[200,3],[500,1]],WCOL=["#ff6fa5","#ffb703","#8ecae6","#b5e48c","#c77dff","#ff9f68","#4cc9f0","#e8365d"];
let VIE={spin:false};
const vieSer=()=>{try{return isSer(S.eq.mascot)}catch(e){return false}};
const dayGap=()=>{if(!S.last)return 0;return Math.round((Date.parse(today())-Date.parse(S.last))/864e5)};
function vieMood(){const h=new Date().getHours();if(h>=22||h<6)return"sleepy";const g=dayGap();if(g>=3)return"sad";if(g===2)return"bored";if(S.streak>=7)return"hyper";return"happy"}
const MOODI={sleepy:"😴",sad:"😢",bored:"😐",hyper:"🤩",happy:"😊"};
const VMSG={kawaii:{sleepy:["Zzz… un petit quiz avant de dormir ? 🌙","Je bâille… mais je reste avec toi 💤"],sad:["Tu m'as manqué ! Ne repars plus si longtemps 🥺","Snif… enfin te revoilà !"],bored:["Je commençais à m'ennuyer sans toi 😿","Tu es revenu ! Allez, on joue ?"],hyper:["🔥 Quelle série ! Tu es en feu !","Je suis trop fier de toi ! ✨"],happy:["Nyaa~ Prêt pour une nouvelle journée ?","Ganbatte ! 💪","Regarde la roue du jour 🎡","N'oublie pas ton cadeau du jour 🎁"]},
 serious:{sleepy:["Il est tard. Repose-toi, la progression se construit sur la durée.","Session nocturne : reste bref."],sad:["Ton absence a duré. Reprenons calmement.","Content de te revoir. Reprends ton rythme."],bored:["Deux jours sans toi. Reprenons.","Un peu de pratique aujourd'hui ?"],hyper:["Série solide. Continue ainsi.","Excellente régularité."],happy:["Bonne journée. Tes missions t'attendent.","N'oublie pas ta récompense quotidienne.","La roue est disponible."]}};
const vRnd=a=>a[Math.floor(Math.random()*a.length)];
const vieMsg=()=>vRnd(VMSG[vieSer()?"serious":"kawaii"][vieMood()]);
const vieCls=()=>"m-"+vieMood();
const vieMoodTag=()=>`<i class="mood">${MOODI[vieMood()]}</i>`;
function spark(el){if(!el||!(typeof FX!=="undefined"&&FX.fxOn&&FX.fxOn()))return;const r=el.getBoundingClientRect();for(let i=0;i<7;i++){const s=document.createElement("i");s.className="spk";s.textContent=["✨","⭐","💖","🌸"][i%4];s.style.left=(r.left+r.width*(.15+Math.random()*.7))+"px";s.style.top=(r.top+r.height*(.2+Math.random()*.5))+"px";s.style.setProperty("--dx",(Math.random()*60-30)+"px");s.style.animationDelay=(i*50)+"ms";document.body.appendChild(s);setTimeout(()=>s.remove(),1300)}}
function vieJump(el){if(!el)return;el.classList.remove("jump");void el.offsetWidth;el.classList.add("jump");spark(el)}
function vieReact(){vieJump(document.querySelector(".mascot"));const b=document.getElementById("buddy");if(b){b.classList.remove("jump");void b.offsetWidth;b.classList.add("jump")}}
/* --- série --- */
function skReset(){S.skm=S.skm||[];if(S.skm.length&&S.streak<Math.max(...S.skm))S.skm=[]}
const skAvail=()=>{skReset();return SK_M.filter(([n])=>S.streak>=n&&!S.skm.includes(n))};
function skClaim(n){skReset();const m=SK_M.find(x=>x[0]===n);if(!m||S.streak<n||S.skm.includes(n))return;S.skm.push(n);const g=add(m[1]);packGive(1);save();FX.sound("coin");FX.burst("big");toast("🔥 Palier "+n+" jours : +"+g+" pts");render()}
/* --- calendrier --- */
function calState(){const c=S.cal=S.cal||{d:"",i:0};const y=new Date(Date.now()-864e5).toISOString().slice(0,10);if(c.d&&c.d!==today()&&c.d!==y)c.i=0;return c}
const calDone=()=>calState().d===today();
function calClaim(){const c=calState();if(c.d===today())return;streakTick();const g=add(CAL_R[c.i%7]);if(c.i%7===6)packGive(1);c.d=today();c.i=(c.i+1)%7;save();FX.sound("coin");FX.burst("big");vieReact();toast("🎁 Cadeau du jour : +"+g+" pts");render()}
/* --- missions --- */
function msEnsure(){const live=!!(window.Cloud&&myUid());if(S.ms&&S.ms.d===today())return S.ms;const pool=MS_POOL.filter(m=>live||!["feed","like"].includes(m[0])),ids=[];while(ids.length<3&&pool.length){const k=Math.floor(Math.random()*pool.length);ids.push(pool.splice(k,1)[0][0])}S.ms={d:today(),ids,p:{},c:{},b:0};save();return S.ms}
function msn(type,n){if(!S||!S.name)return;const m=msEnsure();if(!m.ids.includes(type))return;const def=MS_POOL.find(x=>x[0]===type),need=def[3],was=m.p[type]||0;if(was>=need)return;m.p[type]=Math.min(need,was+(n||1));save();if(m.p[type]>=need){toast("✅ Mission accomplie : "+def[2]);vieReact()}}
const msDone=id=>{const m=msEnsure(),d=MS_POOL.find(x=>x[0]===id);return(m.p[id]||0)>=d[3]};
function msClaim(id){const m=msEnsure();if(!msDone(id)||m.c[id])return;m.c[id]=1;let g=add(MS_R);if(m.ids.every(i=>m.c[i])&&!m.b){m.b=1;g+=add(MS_B);packGive(1);toast("🏆 Toutes les missions ! Bonus +"+MS_B+" et 1 pack 🎴")}save();FX.sound("coin");toast("+"+g+" pts");render()}
/* --- roue --- */
const whDone=()=>S.wh===today();
function whPick(){const t=WHEEL.reduce((a,w)=>a+w[1],0);let r=Math.random()*t;for(let i=0;i<WHEEL.length;i++){r-=WHEEL[i][1];if(r<0)return i}return 0}
function whSpin(){if(VIE.spin||whDone())return;const i=whPick();S.wh=today();const g=add(WHEEL[i][0]);save();VIE.spin=true;VIE.res=g;const w=$("#whl");if(!w){VIE.spin=false;return render()}
 const ang=360*5+(360-(i*45+22.5));w.style.transition="transform 4s cubic-bezier(.1,.7,.1,1)";w.style.transform="rotate("+ang+"deg)";FX.sound("tap");
 setTimeout(()=>{VIE.spin=false;FX.sound(i>=5?"win":"coin");FX.burst(i>=5?"big":"small");vieReact();toast("🎡 +"+g+" pts !");render()},4200)}
function wheelSVG(){let s="";WHEEL.forEach((w,i)=>{const a0=(i*45-90)*Math.PI/180,a1=((i+1)*45-90)*Math.PI/180,x0=100+95*Math.cos(a0),y0=100+95*Math.sin(a0),x1=100+95*Math.cos(a1),y1=100+95*Math.sin(a1),am=((i+.5)*45-90)*Math.PI/180,tx=100+62*Math.cos(am),ty=100+62*Math.sin(am);
 s+=`<path d="M100 100L${x0} ${y0}A95 95 0 0 1 ${x1} ${y1}Z" fill="${WCOL[i]}" stroke="#fff" stroke-width="2"/><text x="${tx}" y="${ty}" text-anchor="middle" dominant-baseline="middle" font-size="15" font-weight="800" fill="#4a3560" transform="rotate(${(i+.5)*45} ${tx} ${ty})">${w[0]}</text>`});
 return`<div class="whw"><div class="whp">▼</div><svg id="whl" viewBox="0 0 200 200" class="wh">${s}<circle cx="100" cy="100" r="14" fill="#fff"/></svg></div>`}
/* --- écran --- */
function vieTodo(){try{return !calDone()||!whDone()||skAvail().length>0||(msEnsure().ids.some(i=>msDone(i)&&!S.ms.c[i]))}catch(e){return false}}
function vDaily(){const c=calState(),m=msEnsure();skReset();
 return topbar()+`<button class="btn w sm" onclick="back()">← Retour</button><h2>🎁 Récompenses du jour</h2>
 <button class="btn" onclick="view=vAlbum;render()">📖 Album de collection · ${typeof albCount==="function"?albCount():0}/40${typeof alb==="function"&&alb().packs?" · "+alb().packs+" pack(s) 🎴":""}</button>
 <div class="card"><b>🔥 Série : ${S.streak} jour(s)</b><div class="skr">${SK_M.map(([n,p])=>{const ok=S.streak>=n,got=S.skm.includes(n);return`<button class="sk ${got?"got":ok?"rdy":""}" ${ok&&!got?`onclick="skClaim(${n})"`:"disabled"}><b>${n} j</b><small>${got?"✅":ok?"+"+p+" 🎁":"+"+p}</small></button>`}).join("")}</div><small>Reviens chaque jour sans en rater un pour garder ta flamme.</small></div>
 <div class="card"><b>📅 Calendrier de connexion</b><div class="cal">${CAL_R.map((p,i)=>{const done=i<c.i||(calDone()&&i===(c.i+6)%7);const cur=!calDone()&&i===c.i;return`<div class="cd ${done?"done":""} ${cur?"cur":""}"><small>J${i+1}</small><b>${done?"✅":i===6?"🎁":"⭐"}</b><small>${p}</small></div>`}).join("")}</div>
 <button class="btn ${calDone()?"w":""}" ${calDone()?"disabled":""} onclick="calClaim()">${calDone()?"Cadeau récupéré ✅ — reviens demain":"🎁 Récupérer mon cadeau"}</button></div>
 <div class="card"><b>🎯 Missions du jour</b>${m.ids.map(id=>{const d=MS_POOL.find(x=>x[0]===id),p=m.p[id]||0,ok=p>=d[3],got=m.c[id];return`<div class="ms"><span>${d[1]}</span><div style="flex:1"><div>${d[2]}</div><div class="bar"><i style="width:${p/d[3]*100}%"></i></div><small>${p}/${d[3]}</small></div><button class="btn sm ${got?"w":""}" style="width:auto;margin:0" ${ok&&!got?`onclick="msClaim('${id}')"`:"disabled"}>${got?"✅":ok?"+"+MS_R:"…"}</button></div>`}).join("")}<small>Bonus de +${MS_B} pts si tu réclames les trois.</small></div>
 <div class="card" style="text-align:center"><b>🎡 Roue de la chance</b>${wheelSVG()}<button class="btn ${whDone()?"w":""}" ${whDone()||VIE.spin?"disabled":""} onclick="whSpin()">${whDone()?"Déjà tournée aujourd'hui ✅":"🎡 Tourner la roue"}</button><small>Un tirage par jour · de 10 à 500 pts${isPrem()?" · bonus premium ×1,5":""}</small></div>`}
/* --- branchement --- */
function vieInit(){if(window.__vie)return;window.__vie=1;
 const wrap=(n,f)=>{const o=window[n];if(typeof o==="function")window[n]=function(){const r=o.apply(this,arguments);try{f.apply(this,arguments)}catch(e){}return r}};
 wrap("soloPts",()=>msn("game"));wrap("daily",()=>{if(S.daily===today())msn("daily")});wrap("fdLike",id=>{const p=(FD.posts||[]).find(x=>x.id===id);if(p&&(p.lk||[]).includes(myUid()))msn("like")});
 wrap("go",t=>{if(t==="shop")msn("shop")});wrap("vShop",()=>msn("shop"));wrap("vFeed",()=>msn("feed"));wrap("vEnd",()=>{if(typeof Q!=="undefined"&&Q&&!Q.mm){Q.mm=1;msn("quiz")}});
 const fs=FX.sound;try{FX.sound=function(n){fs.apply(FX,arguments);if(n==="win")setTimeout(vieReact,50)}}catch(e){}
 window.mascotTap=function(el){FX.sound("meow");vieJump(el);const b=$("#bub");if(b)b.textContent=vieMsg()};
 typeof vie2Init==="function"&&vie2Init();setInterval(()=>{const el=document.querySelector(".hero .mascot");if(el&&!document.hidden&&Math.random()<.35){el.classList.add("look");setTimeout(()=>el.classList.remove("look"),1800)}},7000)}
