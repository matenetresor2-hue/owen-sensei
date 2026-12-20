// ===== EFFETS : confettis, pétales, sons, compteur — Owen Sensei =====
const FX=(()=>{
 const reduce=()=>window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
 const fxOn=()=>(!window.S||S.fx!==false)&&!reduce();
 const sndOn=()=>!window.S||S.sound!==false;
 let ac=null;
 function ctx(){try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();if(ac.state==="suspended")ac.resume();return ac}catch(e){return null}}
 function tone(f,t0,d,type,vol){const c=ctx();if(!c)return;const o=c.createOscillator(),g=c.createGain();o.type=type||"sine";o.frequency.value=f;
  g.gain.setValueAtTime(0,c.currentTime+t0);g.gain.linearRampToValueAtTime(vol||.15,c.currentTime+t0+.02);g.gain.exponentialRampToValueAtTime(.001,c.currentTime+t0+d);
  o.connect(g);g.connect(c.destination);o.start(c.currentTime+t0);o.stop(c.currentTime+t0+d+.05)}
 const SND={tap:()=>tone(520,0,.08,"triangle",.1),ok:()=>{tone(660,0,.12,"triangle");tone(880,.1,.18,"triangle")},no:()=>{tone(220,0,.18,"sawtooth",.08);tone(165,.14,.22,"sawtooth",.08)},
  win:()=>[523,659,784,1047].forEach((f,i)=>tone(f,i*.1,.22,"triangle")),coin:()=>{tone(988,0,.08,"square",.07);tone(1319,.08,.25,"square",.07)},
  rank:()=>[392,523,659,784,1047,1319].forEach((f,i)=>tone(f,i*.12,.3,"triangle",.17)),meow:()=>{tone(700,0,.1,"sine",.12);tone(900,.09,.14,"sine",.12);tone(600,.2,.16,"sine",.1)}};
 function sound(n){if(sndOn()&&SND[n])try{SND[n]()}catch(e){}}
 // Confettis / pétales sur un canvas temporaire
 function burst(kind,n){if(!fxOn())return;n=n||(kind==="big"?120:70);
  const cv=document.createElement("canvas");cv.className="fxcv";cv.width=innerWidth;cv.height=innerHeight;document.body.appendChild(cv);const x=cv.getContext("2d");
  const cols=["#ff6fa5","#ffd54a","#5ec8ff","#6fdc8c","#b48cff","#ff9a6f"],em=["🌸","✨","⭐"];
  const ps=Array.from({length:n},()=>({x:Math.random()*cv.width,y:-20-Math.random()*cv.height*.4,vx:(Math.random()-.5)*3,vy:2+Math.random()*4,r:4+Math.random()*5,a:Math.random()*6,va:(Math.random()-.5)*.3,c:cols[Math.random()*cols.length|0],e:kind==="sakura"||Math.random()<.22?em[Math.random()*em.length|0]:null}));
  const t0=performance.now();(function f(t){const k=t-t0;x.clearRect(0,0,cv.width,cv.height);
   ps.forEach(p=>{p.x+=p.vx+Math.sin(p.a)*.6;p.y+=p.vy;p.a+=p.va;x.save();x.translate(p.x,p.y);x.rotate(p.a);x.globalAlpha=Math.max(0,1-k/2600);
    if(p.e){x.font=p.r*3.2+"px serif";x.fillText(p.e,-p.r,0)}else{x.fillStyle=p.c;x.fillRect(-p.r,-p.r/2,p.r*2,p.r)}x.restore()});
   if(k<2600)requestAnimationFrame(f);else cv.remove()})(t0)}
 function countUp(el,to,pre,ms){if(!el)return;if(!fxOn()){el.textContent=(pre||"")+to;return}const t0=performance.now();ms=ms||900;
  (function f(t){const p=Math.min(1,(t-t0)/ms);el.textContent=(pre||"")+Math.round(to*(1-Math.pow(1-p,3)));if(p<1&&el.isConnected)requestAnimationFrame(f)})(t0)}
 function fillBars(){document.querySelectorAll(".bar i[data-w]").forEach(b=>{const w=b.dataset.w;if(!fxOn()){b.style.width=w+"%";return}requestAnimationFrame(()=>requestAnimationFrame(()=>{b.style.width=w+"%"}))})}
 function rankUp(name,emoji){sound("rank");burst("big",160);const d=document.createElement("div");d.className="rankup";
  d.innerHTML=`<div class="rkbox"><div class="mascot" style="font-size:80px">${emoji}</div><h2>NOUVEAU GRADE !</h2><div class="rkn">${name}</div><p>Bravo, continue comme ça ! 🎉</p><button class="btn">Super !</button></div>`;
  d.onclick=()=>d.remove();document.body.appendChild(d)}
 return{sound,burst,countUp,fillBars,rankUp,fxOn}})();
