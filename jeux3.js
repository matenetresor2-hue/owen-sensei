/* Jeux lot 3 (solo) : Bataille navale, Qui suis-je ?, Cartes Otaku, Kana éclair */
const jBack=`<button class="btn w sm" onclick="jx3Stop();view=null;render()">← Jeux</button>`;
function jx3Stop(){if(typeof CD!=="undefined"&&CD)CD.dead=true;if(typeof KE!=="undefined"&&KE&&KE.tm){clearInterval(KE.tm);KE.tm=null}}
/* ===== BATAILLE NAVALE ===== */
const BN_N=8,BN_SH=[4,3,3,2];let BN=null;
function bnFleet(){const fl=Array(BN_N*BN_N).fill(0);BN_SH.forEach((len,k)=>{for(let t=0;t<500;t++){const h=Math.random()<.5,r=rndi(BN_N),c=rndi(BN_N);const cs=[];let ok=true;for(let j=0;j<len;j++){const rr=h?r:r+j,cc=h?c+j:c;if(rr>=BN_N||cc>=BN_N||fl[rr*BN_N+cc]){ok=false;break}cs.push(rr*BN_N+cc)}if(ok){cs.forEach(i=>fl[i]=k+1);break}}});return fl}
const bnSide=()=>({fl:bnFleet(),sh:".".repeat(BN_N*BN_N)});
function bnStart(){BN={me:bnSide(),cpu:bnSide(),turn:"me",over:false,msg:"À toi de tirer sur la grille ennemie !",q:[],lock:false};view=vBn;render()}
const bnSunk=(s,id)=>s.fl.every((v,i)=>v!==id||s.sh[i]==="x");
const bnAll=s=>s.fl.every((v,i)=>!v||s.sh[i]==="x");
function bnNb(i){const r=Math.floor(i/BN_N),c=i%BN_N,o=[];[[1,0],[-1,0],[0,1],[0,-1]].forEach(([a,b])=>{const rr=r+a,cc=c+b;if(rr>=0&&rr<BN_N&&cc>=0&&cc<BN_N)o.push(rr*BN_N+cc)});return o}
function bnFire(s,i){const h=s.fl[i]>0;s.sh=s.sh.slice(0,i)+(h?"x":"o")+s.sh.slice(i+1);return h}
function bnTap(i){if(!BN||BN.over||BN.turn!=="me"||BN.lock||BN.cpu.sh[i]!==".")return;const h=bnFire(BN.cpu,i);FX.sound(h?"ok":"tap");const id=BN.cpu.fl[i];
 if(h&&bnAll(BN.cpu)){BN.over=true;const g=soloPts(10);BN.msg="🏆 Victoire ! Flotte ennemie coulée."+soloTxt(g);FX.sound("win");FX.burst("big");return render()}
 BN.msg=h?(bnSunk(BN.cpu,id)?"💥 Coulé !":"🎯 Touché !"):"💧 Dans l'eau…";BN.turn="cpu";BN.lock=true;render();setTimeout(bnCpu,800)}
function bnCpu(){if(!BN||BN.over||view!==vBn)return;const s=BN.me;let i=-1;
 while(BN.q.length&&i<0){const x=BN.q.shift();if(s.sh[x]===".")i=x}
 if(i<0){const f=[];s.sh.split("").forEach((v,k)=>{if(v==="."&&((Math.floor(k/BN_N)+k%BN_N)%2===0))f.push(k)});const all=s.sh.split("").map((v,k)=>v==="."?k:-1).filter(k=>k>=0);i=(f.length?f:all)[rndi((f.length?f:all).length)]}
 const h=bnFire(s,i),id=s.fl[i];if(h)bnNb(i).forEach(n=>{if(s.sh[n]===".")BN.q.push(n)});
 if(h&&bnSunk(s,id)){BN.q=[]}
 if(h&&bnAll(s)){BN.over=true;BN.msg="💀 L'ordinateur a coulé ta flotte…";FX.sound("no");return render()}
 BN.msg=(h?(bnSunk(s,id)?"L'ennemi a coulé un de tes bateaux ! ":"L'ennemi t'a touché ! "):"L'ennemi a raté. ")+"À toi !";BN.turn="me";BN.lock=false;render()}
function bnGrid(s,mine){return`<div class="bng">${s.sh.split("").map((v,i)=>{const sh=s.fl[i];let t="",st="";
  if(v==="o")t="💧";else if(v==="x")t=bnSunk(s,sh)?"🔥":"💥";else if(mine&&sh){st="background:#7aa7ff";t=""}
  if(mine)return`<div class="bnc" style="${st}">${t}</div>`;return`<button class="bnc" ${v!=="."?"disabled":""} onclick="bnTap(${i})">${t}</button>`}).join("")}</div>`}
function vBn(){if(!BN)return jBack;return jBack+`<h2>🚢 Bataille navale</h2><div class="card" style="text-align:center"><b>${esc(BN.msg)}</b></div><h3>🎯 Flotte ennemie</h3>${bnGrid(BN.cpu,false)}<h3>⚓ Ta flotte</h3>${bnGrid(BN.me,true)}${BN.over?`<button class="btn" onclick="bnStart()">🔁 Rejouer</button>`:`<p style="font-size:12px;text-align:center">4 bateaux (4, 3, 3 et 2 cases) · place automatique</p>`}`}
/* ===== QUI SUIS-JE ? ===== */
const WH=[["Onigiri",["Je suis un petit triangle.","On me trouve dans les bentos.","J'ai souvent une feuille d'algue autour de moi.","Du riz est serré autour de ma garniture."]],
["Torii",["Je suis un grand portique rouge.","Je marque l'entrée d'un sanctuaire.","J'ai deux piliers et deux poutres.","On passe sous moi pour entrer chez les kami."]],
["Kimono",["Je suis un vêtement traditionnel.","Je ressemble à une longue robe aux manches larges.","Une ceinture appelée obi me tient fermé.","On me porte pendant les matsuri."]],
["Katana",["Je suis une arme légendaire.","Ma lame est légèrement courbée.","Les samouraïs me portaient à la ceinture.","Je suis un sabre japonais."]],
["Sakura",["Je suis rose et je suis très éphémère.","Je fleuris au printemps.","On fait le hanami sous moi.","Je suis la fleur du cerisier."]],
["Senpai",["Je suis un type de personnage d'école.","Les plus jeunes m'admirent.","On ajoute -senpai après mon nom.","Je suis un élève plus ancien, un guide (le contraire de kohai)."]],
["Tsundere",["Je suis un archétype de personnage.","Au début je suis froid et agressif.","Je cache mes vrais sentiments.","En fait je suis très doux au fond."]],
["Ramen",["Je suis servi dans un bol.","Je contiens des nouilles.","On me sert avec un bouillon chaud.","Un œuf et du porc chashu me garnissent."]],
["Shōnen",["Je suis un genre de manga.","Je parle de combats et de dépassement de soi.","L'amitié est mon thème préféré.","Je suis destiné aux jeunes garçons."]],
["Shōjo",["Je suis un genre de manga.","La romance est mon thème préféré.","Mes personnages ont de grands yeux brillants.","Je suis destiné aux jeunes filles."]],
["Matsuri",["Je suis une fête japonaise.","Il y a des lanternes partout.","On y mange des takoyaki.","Les feux d'artifice me terminent souvent."]],
["Tanuki",["Je suis un animal.","Je ressemble à un chien viverrin.","Dans les légendes, je change d'apparence.","Ma statue accueille les clients devant les restaurants."]],
["Origami",["Je suis un art.","On a besoin de papier.","On me plie sans jamais couper.","Une grue en papier est mon œuvre célèbre."]],
["Bento",["Je suis un repas.","Je suis rangé dans une boîte.","Chaque case contient un aliment.","On m'emporte à l'école ou au travail."]],
["Dojo",["Je suis un lieu.","On s'y entraîne aux arts martiaux.","Mon sol est couvert de tatamis.","On enlève ses chaussures pour me saluer."]],
["Chibi",["Je suis un style de dessin.","Mes personnages sont tout petits.","J'ai une grosse tête et un petit corps.","Je suis ultra mignon."]],
["Shinkansen",["Je suis un moyen de transport.","Je suis très rapide.","Mon nez est long et pointu.","Je suis le train à grande vitesse japonais."]],
["Manga",["Je suis un livre.","On me lit de droite à gauche.","Je suis généralement en noir et blanc.","Je suis une bande dessinée japonaise."]],
["Cosplay",["Je suis une passion.","On se déguise.","On y copie un personnage jusqu'au moindre détail.","Je suis très présent dans les conventions."]],
["Kitsune",["Je suis un esprit du folklore.","Je suis roux et très rusé.","Plus j'ai de queues, plus je suis puissant.","Je suis le renard japonais."]]];
let WHO=null;
function whStart(){const l=shuf(WH).slice(0,8);WHO={l,i:0,cl:1,score:0,msg:"",ans:null,sel:[]};whOpts();view=vWho;render()}
function whOpts(){const q=WHO.l[WHO.i];WHO.sel=shuf([q[0],...shuf(WH.filter(x=>x[0]!==q[0])).slice(0,3).map(x=>x[0])])}
function whClue(){if(WHO.cl<4&&WHO.ans===null){WHO.cl++;render()}}
function whPick(a){if(WHO.ans!==null)return;const q=WHO.l[WHO.i];WHO.ans=a;if(a===q[0]){const p=5-WHO.cl;WHO.score+=p;WHO.msg="✅ Bravo ! +"+p;FX.sound("ok")}else{WHO.msg="❌ C'était : "+q[0];FX.sound("no")}render()}
function whNext(){if(WHO.i>=7){WHO.over=true;const g=WHO.score>=8?soloPts(Math.min(15,Math.round(WHO.score/2))):0;WHO.fin="Score : "+WHO.score+" / 32"+(WHO.score>=8?soloTxt(g):" (il faut 8 pour gagner des points)");if(WHO.score>=20)FX.burst("big");FX.sound("win")}else{WHO.i++;WHO.cl=1;WHO.ans=null;WHO.msg="";whOpts()}render()}
function vWho(){if(!WHO)return jBack;if(WHO.over)return jBack+`<h2>🕵️ Qui suis-je ?</h2><div class="card" style="text-align:center"><b>${WHO.fin}</b></div><button class="btn" onclick="whStart()">🔁 Rejouer</button>`;
 const q=WHO.l[WHO.i];return jBack+`<h2>🕵️ Qui suis-je ?</h2><p style="font-size:13px">Question ${WHO.i+1}/8 · Score ${WHO.score} · Moins d'indices = plus de points</p><div class="card">${q[1].slice(0,WHO.cl).map((c,k)=>`<p style="margin:.3em 0">💡 ${esc(c)}</p>`).join("")}</div>`+
 (WHO.ans===null&&WHO.cl<4?`<button class="btn w" onclick="whClue()">💡 Indice suivant (−1 point)</button>`:"")+WHO.sel.map(o=>`<button class="btn ${WHO.ans===null?"":o===q[0]?"g":o===WHO.ans?"y":"w"}" onclick="whPick(${JSON.stringify(o).replace(/"/g,"&quot;")})">${esc(o)}</button>`).join("")+(WHO.ans!==null?`<div class="card" style="text-align:center"><b>${esc(WHO.msg)}</b></div><button class="btn" onclick="whNext()">${WHO.i>=7?"Voir le résultat":"Suivant ▶"}</button>`:"")}
/* ===== KANA ÉCLAIR ===== */
let KE=null;
function keStart(){keStop();KE={t:30,score:0,miss:0,tm:null,over:false};keQ();view=vKe;render();KE.tm=setInterval(()=>{if(!KE||view!==vKe)return keStop();KE.t--;const e=$("#ket");if(e)e.textContent=KE.t;if(KE.t<=0){keStop();KE.over=true;const g=KE.score>=6?soloPts(Math.min(12,Math.floor(KE.score/2))):0;KE.fin="Temps écoulé ! "+KE.score+" bonnes réponses"+(KE.score>=6?soloTxt(g):" (6 pour gagner des points)");FX.sound("win");if(KE.score>=15)FX.burst("big");render()}},1000)}
function keStop(){if(KE&&KE.tm){clearInterval(KE.tm);KE.tm=null}}
function keQ(){const k=HIRA[rndi(HIRA.length)];KE.q=k;KE.o=shuf([k[1],...shuf(HIRA.filter(x=>x[1]!==k[1])).slice(0,3).map(x=>x[1])])}
function keAns(o){if(!KE||KE.over)return;if(o===KE.q[1]){KE.score++;FX.sound("ok")}else{KE.miss++;KE.t=Math.max(0,KE.t-2);FX.sound("no")}keQ();render()}
function vKe(){if(!KE)return jBack;if(KE.over)return jBack+`<h2>⚡ Kana éclair</h2><div class="card" style="text-align:center"><b>${KE.fin}</b></div><button class="btn" onclick="keStart()">🔁 Rejouer</button>`;
 return jBack+`<h2>⚡ Kana éclair</h2><p style="text-align:center">⏱️ <b id="ket">${KE.t}</b> s · ✅ ${KE.score} <small>(une erreur = −2 s)</small></p><div class="card" style="text-align:center;font-size:84px;line-height:1.1">${KE.q[0]}</div><div class="row2">${KE.o.map(o=>`<button class="btn" onclick="keAns('${o}')">${o}</button>`).join("")}</div>`}
/* ===== CARTES OTAKU (type Uno) ===== */
let CD=null;
const CD_C={r:["🌸","#ff6fa5"],b:["🌊","#4aa8ff"],g:["🍃","#4cc46a"],y:["⭐","#f2b705"],w:["🌈","#444"]},CD_NM=["Toi","🤖 Haruto","🤖 Mika","🤖 Ren"];
const cdLab=v=>({s:"⛔",v:"🔁",p2:"+2",w:"🌈",w4:"+4"}[v]||v);
function cdDeck(){const d=[];["r","b","g","y"].forEach(c=>{d.push({c,v:"0"});for(let n=1;n<=9;n++){d.push({c,v:""+n},{c,v:""+n})}["s","v","p2"].forEach(v=>d.push({c,v},{c,v}))});for(let i=0;i<4;i++)d.push({c:"w",v:"w"},{c:"w",v:"w4"});return shuf(d)}
const cdOk=(k,top,col)=>k.c==="w"||k.c===col||k.v===top.v;
function cdTake(n){const out=[];for(let i=0;i<n;i++){if(!CD.deck.length){const t=CD.disc.pop();CD.deck=shuf(CD.disc);CD.disc=[t]}if(CD.deck.length)out.push(CD.deck.pop())}return out}
function cdStart(n){CD={n,hands:[],deck:cdDeck(),disc:[],turn:0,dir:1,col:"r",msg:"À toi de jouer !",over:false,drew:false,pick:null,dead:false};for(let i=0;i<n;i++)CD.hands.push(cdTake(7));
 let t;do{t=CD.deck.pop();if(t.c==="w"||isNaN(+t.v))CD.deck.unshift(t)}while(t.c==="w"||isNaN(+t.v));CD.disc=[t];CD.col=t.c;view=vCards;render()}
const cdNext=(i,k)=>(((i+CD.dir*k)%CD.n)+CD.n)%CD.n;
function cdPlay(p,idx,col){const h=CD.hands[p],k=h.splice(idx,1)[0];CD.disc.push(k);CD.col=k.c==="w"?col:k.c;let skip=false;const nm=CD_NM[p];let m=nm+" joue "+CD_C[k.c][0]+cdLab(k.v)+". ";
 if(k.v==="s")skip=true,m+="Le suivant passe son tour. ";else if(k.v==="v"){if(CD.n===2)skip=true;else CD.dir*=-1;m+="Sens inversé ! "}
 else if(k.v==="p2"||k.v==="w4"){const t=cdNext(p,1);CD.hands[t].push(...cdTake(k.v==="p2"?2:4));skip=true;m+=CD_NM[t]+" pioche "+(k.v==="p2"?2:4)+". "}
 if(k.c==="w")m+="Couleur : "+CD_C[col][0]+". ";
 if(!h.length){CD.over=true;CD.win=p;if(p===0){const g=soloPts(15);m+="🏆 Tu as gagné !"+soloTxt(g);FX.sound("win");FX.burst("big")}else{m+="💀 "+nm+" a gagné…";FX.sound("no")}CD.msg=m;return render()}
 CD.msg=m;CD.turn=cdNext(p,skip?2:1);CD.drew=false;render();cdAuto()}
function cdAuto(){if(!CD||CD.over||CD.turn===0||CD.dead)return;setTimeout(cdBot,1000)}
function cdBot(){if(!CD||CD.over||CD.dead||view!==vCards||CD.turn===0)return;const p=CD.turn,h=CD.hands[p],top=CD.disc[CD.disc.length-1];
 let ix=h.map((k,i)=>cdOk(k,top,CD.col)?i:-1).filter(i=>i>=0);
 if(!ix.length){const d=cdTake(1);h.push(...d);const k=h[h.length-1];if(k&&cdOk(k,top,CD.col))ix=[h.length-1];else{CD.msg=CD_NM[p]+" pioche et passe. ";CD.turn=cdNext(p,1);render();return cdAuto()}}
 const nw=ix.filter(i=>h[i].c!=="w");const i=(nw.length?nw:ix)[rndi((nw.length?nw:ix).length)];
 const cnt={r:0,b:0,g:0,y:0};h.forEach(k=>{if(cnt[k.c]!==undefined)cnt[k.c]++});const col=Object.keys(cnt).sort((a,b)=>cnt[b]-cnt[a])[0];cdPlay(p,i,col)}
function cdTap(i){if(!CD||CD.over||CD.turn!==0||CD.pick!==null)return;const k=CD.hands[0][i],top=CD.disc[CD.disc.length-1];if(!cdOk(k,top,CD.col)){FX.sound("no");return toast("Cette carte ne peut pas être jouée")}
 if(CD.drew&&i!==CD.hands[0].length-1)return toast("Après avoir pioché, tu ne peux jouer que la carte piochée");
 FX.sound("tap");if(k.c==="w"){CD.pick=i;return render()}cdPlay(0,i)}
function cdColor(c){const i=CD.pick;CD.pick=null;cdPlay(0,i,c)}
function cdDrawMe(){if(!CD||CD.over||CD.turn!==0||CD.drew)return;const top=CD.disc[CD.disc.length-1];const d=cdTake(1);CD.hands[0].push(...d);CD.drew=true;const k=d[0];
 if(k&&cdOk(k,top,CD.col)){CD.msg="Tu as pioché une carte jouable ! Joue-la ou passe.";FX.sound("ok");render()}else{CD.msg="Tu pioches et tu passes.";CD.turn=cdNext(0,1);CD.drew=false;render();cdAuto()}}
function cdPass(){if(!CD||CD.turn!==0||!CD.drew)return;CD.turn=cdNext(0,1);CD.drew=false;CD.msg="Tu passes.";render();cdAuto()}
const cdCard=(k,cls,on)=>`<button class="cdc ${cls||""}" style="background:${CD_C[k.c][1]}" ${on?`onclick="${on}"`:"disabled"}><b>${cdLab(k.v)}</b><i>${CD_C[k.c][0]}</i></button>`;
function vCards(){if(!CD)return jBack+`<h2>🂡 Cartes Otaku</h2><p style="font-size:13px">Pose une carte de la même couleur ou du même chiffre. ⛔ fait passer, 🔁 inverse, +2 fait piocher, 🌈 change la couleur, +4 aussi. Le premier sans carte gagne !</p>`+[1,2,3].map(n=>`<button class="btn" onclick="cdStart(${n+1})">Contre ${n} ordinateur${n>1?"s":""}</button>`).join("");
 const top=CD.disc[CD.disc.length-1],me=CD.hands[0];
 return jBack+`<h2>🂡 Cartes Otaku</h2><div class="cdo">${CD.hands.slice(1).map((h,i)=>`<span class="pill" style="${CD.turn===i+1?"background:#ffd6e8":""}">${CD_NM[i+1]} · ${h.length} 🃏</span>`).join("")}</div>
 <div class="cdmid"><button class="cdc back" onclick="cdDrawMe()" ${CD.turn===0&&!CD.drew&&!CD.over?"":"disabled"}><b>🂠</b><i>Pioche</i></button>${cdCard(top,"big")}<div style="font-size:30px">${CD_C[CD.col][0]}</div></div>
 <div class="card" style="text-align:center;font-size:13px"><b>${esc(CD.msg)}</b></div>
 ${CD.pick!==null?`<div class="card" style="text-align:center">Choisis la couleur :<div class="row2">${["r","b","g","y"].map(c=>`<button class="btn" style="background:${CD_C[c][1]}" onclick="cdColor('${c}')">${CD_C[c][0]}</button>`).join("")}</div></div>`:""}
 <div class="cdh">${me.map((k,i)=>cdCard(k,CD.turn===0&&!CD.over&&cdOk(k,top,CD.col)?"ok":"dim",CD.over?"":`cdTap(${i})`)).join("")}</div>
 ${CD.drew&&!CD.over?`<button class="btn w" onclick="cdPass()">Passer</button>`:""}${CD.over?`<button class="btn" onclick="CD=null;view=vCards;render()">🔁 Rejouer</button>`:""}`}
