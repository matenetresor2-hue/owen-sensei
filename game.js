/* Morpion ⭕❌ : contre Sensei (3 niveaux) ou à 2 sur le même téléphone */
const GL={e:["Facile","😊",2],n:["Normal","😎",5],h:["Sensei","🥷",10]};
const GCAP=30; // points max par jour gagnés avec ce jeu
const LINES=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
let G={mode:null,lvl:"n",b:Array(9).fill(""),t:"X",res:null,line:null,msg:""};
const gWin=b=>{for(const l of LINES)if(b[l[0]]&&b[l[0]]===b[l[1]]&&b[l[0]]===b[l[2]])return{w:b[l[0]],l};return b.every(Boolean)?{w:"=",l:null}:null};
function gMin(b,t){const r=gWin(b);if(r)return r.w==="O"?1:r.w==="X"?-1:0;let best=t==="O"?-2:2;
 for(let i=0;i<9;i++)if(!b[i]){b[i]=t;const v=gMin(b,t==="O"?"X":"O");b[i]="";if(t==="O")best=Math.max(best,v);else best=Math.min(best,v)}return best}
function gAI(b,lvl){const free=[...b.keys()].filter(i=>!b[i]);const rnd=a=>a[Math.floor(Math.random()*a.length)];
 const find=p=>{for(const i of free){b[i]=p;const r=gWin(b);b[i]="";if(r&&r.w===p)return i}return -1};
 if(lvl==="e")return rnd(free);
 if(lvl==="n"){let m=find("O");if(m<0)m=find("X");if(m>=0&&Math.random()<.85)return m;return rnd(free)}
 let best=-2,mv=[];for(const i of free){b[i]="O";const v=gMin(b,"X");b[i]="";if(v>best){best=v;mv=[i]}else if(v===best)mv.push(i)}return rnd(mv)}
function gStart(mode,lvl){G={mode,lvl:lvl||G.lvl,b:Array(9).fill(""),t:"X",res:null,line:null,msg:""};view=vGame;render()}
function gEnd(){const r=gWin(G.b);if(!r)return false;G.res=r.w;G.line=r.l;
 if(G.mode==="ia"){if(r.w==="X"){const pts=GL[G.lvl][2];const d=today();if(!S.gp||S.gp.d!==d)S.gp={d,n:0};const give=Math.max(0,Math.min(pts,GCAP-S.gp.n));
   if(give>0){S.gp.n+=give;const g=add(give);G.msg="🎉 Bravo ! +"+g+" points"}else G.msg="🎉 Bravo ! (limite de points du jour atteinte)";save();FX.sound("win");FX.burst("big")}
  else if(r.w==="O"){G.msg="Sensei gagne cette fois… 😼";FX.sound("no")}
  else{if(G.lvl==="h"){const d=today();if(!S.gp||S.gp.d!==d)S.gp={d,n:0};const give=Math.max(0,Math.min(3,GCAP-S.gp.n));if(give>0){S.gp.n+=give;const g=add(give);G.msg="🤝 Égalité contre Sensei ! +"+g+" points"}else G.msg="🤝 Égalité !";save()}else G.msg="🤝 Égalité !";FX.sound("tap")}}
 else{G.msg=r.w==="="?"🤝 Égalité !":"🎉 "+(r.w==="X"?"❌":"⭕")+" gagne !";FX.sound(r.w==="="?"tap":"win");if(r.w!=="=")FX.burst("big")}
 return true}
function gPlay(i){if(G.res||G.b[i]||G.lock)return;FX.sound("tap");G.b[i]=G.t;if(gEnd())return render();G.t=G.t==="X"?"O":"X";
 if(G.mode==="ia"&&G.t==="O"){G.lock=true;render();setTimeout(()=>{G.lock=false;if(view!==vGame||G.res)return;G.b[gAI(G.b,G.lvl)]="O";if(!gEnd())G.t="X";render()},450);return}
 render()}
function vGames(){const used=S.gp&&S.gp.d===today()?S.gp.n:0;
 return`<button class="btn w sm" onclick="back()">← Jeux</button><h2>⭕❌ Morpion</h2>
 <div class="card"><b>⭕❌ Morpion</b><p style="font-size:13px;margin:.3em 0">Aligne 3 symboles pour gagner. Gagne contre Sensei pour récolter des points (max ${GCAP}/jour : <b>${used}/${GCAP}</b> aujourd'hui).</p>
 ${Object.entries(GL).map(([k,v])=>`<button class="btn ${k==="h"?"y":k==="n"?"b":"g"}" onclick="gStart('ia','${k}')">${v[1]} ${v[0]} <small>(+${v[2]} pts${k==="h"?" · égalité +3":""})</small></button>`).join("")}
 <button class="btn w" onclick="gStart('2j')">👥 À 2 sur ce téléphone</button></div>
 <div class="card"><b>🌍 En ligne</b><p style="font-size:13px;margin:.3em 0">Joue en direct contre un autre joueur : gagnant <b>50 pts</b>, perdant <b>10 pts</b>, égalité <b>25 pts</b> chacun.</p><button class="btn y" onclick="openTtt()">🌍 Jouer en ligne${typeof TT!=="undefined"&&TT.todo?" <b>("+TT.todo+")</b>":""}</button></div>`}
function vGame(){const w=G.line||[];const turn=G.res?"":G.mode==="ia"?(G.t==="X"?"À toi de jouer ❌":"Sensei réfléchit…"):("Au tour de "+(G.t==="X"?"❌":"⭕"));
 return`<button class="btn w sm" onclick="view=vGames;render()">← Jeux</button><h2>⭕❌ ${G.mode==="ia"?"Contre Sensei · "+GL[G.lvl][0]:"À 2 joueurs"}</h2>
 <div class="ttt-s">${G.res?G.msg:turn}</div>
 <div class="ttt">${G.b.map((c,i)=>`<button class="tc ${c?"m"+c:""} ${w.includes(i)?"win":""}" onclick="gPlay(${i})">${c==="X"?"❌":c==="O"?"⭕":""}</button>`).join("")}</div>
 ${G.res?`<button class="btn" onclick="gStart('${G.mode}')">🔁 Rejouer</button>`:""}`}
