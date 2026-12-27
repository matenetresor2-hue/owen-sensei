/* Jeux en ligne lot 4 : Bataille navale + Cartes Otaku en duel ; Cartes Otaku + Qui suis-je ? en salon */
const ox_tk=k=>k.c+({p2:"p",w4:"f"}[k.v]||(k.c==="w"?"w":k.v));
const ox_dc=t=>({c:t[0],v:{p:"p2",f:"w4"}[t[1]]||t[1]});
const ox_all=()=>cdDeck().map(ox_tk);
const ox_ok=(t,top,col)=>cdOk(ox_dc(t),ox_dc(top),col);
const ox_cd=(t,cls,on)=>cdCard(ox_dc(t),cls,on);
function ox_take(st,n){const out=[];for(let i=0;i<n;i++){if(!st.deck.length&&st.disc.length>1){const t=st.disc.pop();st.deck=shuf(st.disc);st.disc=[t]}if(st.deck.length)out.push(st.deck.pop())}return out}
function ox_deal(hands){const st={deck:ox_all(),disc:[],col:"r"};for(let i=0;i<hands;i++);const H=[];for(let i=0;i<hands;i++)H.push(ox_take(st,7));
 let t;do{t=st.deck.pop();if(t[0]==="w"||isNaN(+t[1]))st.deck.unshift(t)}while(t[0]==="w"||isNaN(+t[1]));st.disc=[t];st.col=t[0];return{st,H}}
/* effet d'une carte : renvoie {skip, flip, draw} */
function ox_eff(t,n2){const v=t[1];return{skip:v==="s"||(v==="v"&&n2),rev:v==="v"&&!n2,draw:v==="p"?2:v==="f"?4:0}}
/* ===== DUEL : Bataille navale ===== */
const bxLog=g=>g.b.split(";").filter(Boolean).map(e=>({s:e[0],i:+e.slice(2)}));
function bxBoards(g){const fl={X:g.px,O:g.po},sh={X:".".repeat(64).split(""),O:".".repeat(64).split("")}; // sh[s] = tirs reçus par le joueur s
 bxLog(g).forEach(e=>{const tgt=e.s==="X"?"O":"X";if(fl[tgt])sh[tgt][e.i]=fl[tgt][e.i]!=="0"?"x":"o"});return{fl,sh:{X:sh.X.join(""),O:sh.O.join("")}}}
const bxSunk=(fl,sh,id)=>[...fl].every((v,i)=>v!==id||sh[i]==="x");
function bxGrid(fl,sh,mine,tap){return`<div class="bng">${[...sh].map((v,i)=>{const f=fl?fl[i]:"0";let t="",st="";if(v==="o")t="💧";else if(v==="x")t=bxSunk(fl,sh,f)?"🔥":"💥";else if(mine&&f!=="0")st="background:#7aa7ff";
 if(!tap||mine)return`<div class="bnc" style="${st}">${t}</div>`;return`<button class="bnc" ${v!=="."?"disabled":""} onclick="${tap}(${i})">${t}</button>`}).join("")}</div>`}
let BXF=null;
function bxBody(g){const s=dSym(g),my=s==="X"?g.px:g.po,opp=s==="X"?g.po:g.px;
 if(g.st==="play"&&!my){if(!BXF)BXF=bnFleet().join("");return`<div class="card"><b>⚓ Place ta flotte</b><small> (4 bateaux : 4, 3, 3 et 2 cases)</small>${bxGrid(BXF,".".repeat(64),true,"")}<button class="btn w" onclick="BXF=bnFleet().join('');render()">🔀 Mélanger</button><button class="btn" onclick="bxSet()">✅ Valider ma flotte</button></div>`}
 const B=bxBoards(g),oppS=s==="X"?"O":"X";
 const wait=g.st==="play"&&!opp?`<div class="card" style="text-align:center">⏳ ${esc(dOpp(g))} place sa flotte…</div>`:"";
 return wait+`<h3>🎯 Flotte de ${esc(dOpp(g))}</h3>${bxGrid(g.st==="done"?opp:opp||"",B.sh[oppS],g.st==="done",g.st==="play"&&g.t===s&&opp?"bxFire":"")}<h3>⚓ Ta flotte</h3>${bxGrid(my,B.sh[s],true,"")}`}
function bxSet(){const g=DU.g;if(!g||!BXF)return;const f=BXF,X=dSym(g)==="X";dUp(X?{px:f}:{po:f});DU.g=Object.assign({},g,X?{px:f}:{po:f});BXF=null;render()}
function bxFire(i){const g=DU.g,s=dSym(g);if(!g||g.st!=="play"||g.t!==s||DU.busy||!g.px||!g.po)return;const opp=s==="X"?g.po:g.px,B=bxBoards(g),oS=s==="X"?"O":"X";if(B.sh[oS][i]!==".")return;
 const sh=B.sh[oS].slice(0,i)+(opp[i]!=="0"?"x":"o")+B.sh[oS].slice(i+1),win=[...opp].every((v,k)=>v==="0"||sh[k]==="x");
 const p={b:g.b+s+":"+i+";",t:oS,rd:g.rd+1,st:win?"done":"play",res:win?s:""};FX.sound(opp[i]!=="0"?"ok":"tap");DU.g=Object.assign({},g,p);render();DU.busy=true;Cloud.duelUpdate(g.id,p).catch(()=>toast("Coup refusé")).finally(()=>DU.busy=false)}
/* ===== DUEL : Cartes Otaku ===== */
const cxSt=g=>{try{return JSON.parse(g.b)}catch(e){return null}};
const cxH=(g,s)=>((s==="X"?g.px:g.po)||"").split(",").filter(Boolean);
function dx3Auto(g){if(g.g==="cd"&&g.st==="play"&&g.b===""&&g.x===tMe()&&DU.sig!==g.id+"deal"){DU.sig=g.id+"deal";const{st,H}=ox_deal(2);
  Cloud.duelUpdate(g.id,{b:JSON.stringify({k:st.deck.join(","),d:st.disc.join(","),c:st.col,w:0,m:"C'est parti !"}),px:H[0].join(","),po:H[1].join(","),t:"X",rd:g.rd+1}).catch(()=>{DU.sig=""})}}
let CXP=null;
function cxApply(g,kind,idx,col){const s=dSym(g),o=s==="X"?"O":"X",S0=cxSt(g);if(!S0)return;const st={deck:S0.k?S0.k.split(","):[],disc:S0.d.split(","),col:S0.c},H={X:cxH(g,"X"),O:cxH(g,"O")},top=st.disc[st.disc.length-1];let w=S0.w,m="",t=g.t,fin=false;
 if(kind==="d"){if(w)return;const c=ox_take(st,1);H[s].push(...c);if(c[0]&&ox_ok(c[0],top,st.col)){w=1;m=S.name+" pioche"}else{m=S.name+" pioche et passe";t=o;w=0}}
 else if(kind==="x"){if(!w)return;t=o;w=0;m=S.name+" passe"}
 else{const k=H[s][idx];if(!k||!ox_ok(k,top,st.col)||(w&&idx!==H[s].length-1))return;H[s].splice(idx,1);st.disc.push(k);st.col=k[0]==="w"?col:k[0];const e=ox_eff(k,true);w=0;m=S.name+" joue "+CD_C[k[0]][0]+cdLab(ox_dc(k).v);
  if(e.draw)H[o].push(...ox_take(st,e.draw));if(!(e.skip||e.draw||e.rev))t=o;if(!H[s].length){fin=true}}
 const p={b:JSON.stringify({k:st.deck.join(","),d:st.disc.join(","),c:st.col,w,m}),px:H.X.join(","),po:H.O.join(","),t,rd:g.rd+1,st:fin?"done":"play",res:fin?s:""};
 FX.sound("tap");DU.g=Object.assign({},g,p);render();DU.busy=true;Cloud.duelUpdate(g.id,p).catch(()=>toast("Coup refusé")).finally(()=>DU.busy=false)}
function cxTap(i){const g=DU.g,s=dSym(g);if(!g||g.st!=="play"||g.t!==s||DU.busy)return;const S0=cxSt(g),h=cxH(g,s),k=h[i],top=S0.d.split(",").pop();if(!ox_ok(k,top,S0.c)){FX.sound("no");return toast("Carte non jouable")}
 if(S0.w&&i!==h.length-1)return toast("Tu ne peux jouer que la carte piochée");if(k[0]==="w"){CXP=i;return render()}cxApply(g,"p",i)}
function cxCol(c){const i=CXP;CXP=null;cxApply(DU.g,"p",i,c)}
function cxBody(g){const S0=cxSt(g),s=dSym(g);if(!S0)return`<div class="card" style="text-align:center">⏳ Distribution des cartes…</div>`;
 const me=cxH(g,s),opp=cxH(g,s==="X"?"O":"X"),top=S0.d.split(",").pop(),myTurn=g.st==="play"&&g.t===s;
 return`<div class="cdo"><span class="pill">${esc(dOpp(g))} · ${opp.length} 🃏</span></div><div class="cdmid"><button class="cdc back" onclick="cxDraw()" ${myTurn&&!S0.w?"":"disabled"}><b>🂠</b><i>Pioche</i></button>${ox_cd(top,"big")}<div style="font-size:30px">${CD_C[S0.c][0]}</div></div>
 <div class="card" style="text-align:center;font-size:13px"><b>${esc(S0.m||"")}</b></div>
 ${CXP!==null?`<div class="card" style="text-align:center">Choisis la couleur :<div class="row2">${["r","b","g","y"].map(c=>`<button class="btn" style="background:${CD_C[c][1]}" onclick="cxCol('${c}')">${CD_C[c][0]}</button>`).join("")}</div></div>`:""}
 <div class="cdh">${me.map((k,i)=>ox_cd(k,myTurn&&ox_ok(k,top,S0.c)?"ok":"dim",g.st==="play"?`cxTap(${i})`:"")).join("")}</div>${myTurn&&S0.w?`<button class="btn w" onclick="cxPass()">Passer</button>`:""}`}
const cxDraw=()=>{const g=DU.g;if(g&&g.t===dSym(g)&&!DU.busy)cxApply(g,"d")},cxPass=()=>{const g=DU.g;if(g&&g.t===dSym(g)&&!DU.busy)cxApply(g,"x")};
/* ===== SALON : Cartes Otaku (l'hôte arbitre) ===== */
const RXW=WH;
function rx3Init(r){if(r.game==="who"){const o=shuf(WH.map((x,i)=>i)).slice(0,8);return{card:o.join(","),tt:"1",ph:"vote",ch:rx3Opts(o[0]),lives:Object.fromEntries(r.players.map(u=>[u,0])),turn:""}}
 const{st,H}=ox_deal(r.players.length),lv={};r.players.forEach((u,i)=>lv[u]=H[i].join(","));
 return{card:st.deck.join(","),tt:st.disc.join(","),ph:st.col+":1:0",turn:r.players[0],lives:lv,ch:"Début de la partie !"}}
function rx3Opts(i){const q=WH[i];return shuf([q[0],...shuf(WH.filter(x=>x[0]!==q[0])).slice(0,3).map(x=>x[0])]).join("|")}
const rx3Hand=(r,u)=>(r.lives[u]||"").split(",").filter(Boolean);
function rx3Host(r){const sig=r.code+"h"+r.rd+r.ph+Object.keys(r.votes||{}).length+r.tt;if(RM.sig===sig)return;
 if(r.game==="who"){if(r.ph==="vote"&&r.players.every(u=>u in (r.votes||{}))){RM.sig=sig;const idx=+r.card.split(",")[r.rd-1],L={...r.lives};r.players.forEach(u=>{const[a,c]=String(r.votes[u]).split("|");if(a===WH[idx][0])L[u]=(L[u]||0)+Math.max(1,5-(+c||1))});rmUpd({ph:"reveal",lives:L})}return}
 const a=(r.votes||{})[r.turn];if(a===undefined)return;RM.sig=sig;
 const st={deck:r.card?r.card.split(","):[],disc:r.tt.split(","),col:r.ph.split(":")[0]};let dir=+r.ph.split(":")[1],drew=+r.ph.split(":")[2],turn=r.turn;const H={};r.players.forEach(u=>H[u]=rx3Hand(r,u));
 const n=r.players.length,nx=(u,k)=>r.players[(((r.players.indexOf(u)+dir*k)%n)+n)%n],me=r.turn,nm=rmName(r,me),top=st.disc[st.disc.length-1];let m="",ok=true,win="";
 if(a==="d"&&!drew){const c=ox_take(st,1);H[me].push(...c);if(c[0]&&ox_ok(c[0],top,st.col)){drew=1;m=nm+" pioche…"}else{turn=nx(me,1);drew=0;m=nm+" pioche et passe"}}
 else if(a==="x"&&drew){turn=nx(me,1);drew=0;m=nm+" passe"}
 else if(typeof a==="string"&&a[0]==="p"){const[,i,col]=a.split(":"),k=H[me][+i];if(!k||!ox_ok(k,top,st.col)||(drew&&+i!==H[me].length-1))ok=false;else{H[me].splice(+i,1);st.disc.push(k);st.col=k[0]==="w"?(col||"r"):k[0];const e=ox_eff(k,n===2);drew=0;m=nm+" joue "+CD_C[k[0]][0]+cdLab(ox_dc(k).v);
   if(e.rev){dir=-dir}let steps=1;if(e.skip)steps=2;if(e.draw){const v=nx(me,1);H[v].push(...ox_take(st,e.draw));m+=" · "+rmName(r,v)+" pioche "+e.draw;steps=2}
   if(!H[me].length)win=me;turn=nx(me,steps)}}else ok=false;
 const L={};r.players.forEach(u=>L[u]=H[u].join(","));
 const p={card:st.deck.join(","),tt:st.disc.join(","),ph:st.col+":"+dir+":"+drew,turn,lives:L,ch:ok?m:r.ch,rd:r.rd+1,votes:{}};if(win){p.st="done";p.win=win}rmUpd(p)}
const rx3Act=a=>{const r=RM.r;if(!r||r.turn!==rmMe()||(r.votes||{})[rmMe()]!==undefined)return;Cloud.roomUpdate(RM.code,{["votes."+rmMe()]:a}).catch(()=>toast("Action refusée"))};
let RXP=null;
function rx3Tap(i){const r=RM.r,me=rmMe();if(!r||r.turn!==me)return;const h=rx3Hand(r,me),k=h[i],[col,,drew]=r.ph.split(":"),top=r.tt.split(",").pop();if(!ox_ok(k,top,col)){FX.sound("no");return toast("Carte non jouable")}
 if(+drew&&i!==h.length-1)return toast("Tu ne peux jouer que la carte piochée");if(k[0]==="w"){RXP=i;return render()}FX.sound("tap");rx3Act("p:"+i)}
function rx3Col(c){const i=RXP;RXP=null;rx3Act("p:"+i+":"+c)}
function rx3WhoVote(a){const r=RM.r,me=rmMe();if(!r||r.ph!=="vote"||(r.votes||{})[me]!==undefined)return;FX.sound("tap");Cloud.roomUpdate(RM.code,{["votes."+me]:a+"|"+r.tt}).catch(()=>toast("Vote refusé"))}
function rx3WhoClue(){const r=RM.r;if(r&&r.ph==="vote"&&+r.tt<4)RM.sig="",rmUpd({tt:""+(+r.tt+1)})}
function rx3WhoNext(){const r=RM.r;if(r.rd>=8){const L=r.lives,best=Object.keys(L).sort((a,b)=>L[b]-L[a]);return rmUpd({st:"done",win:best[0]||""})}RM.sig="";const o=r.card.split(",");rmUpd({rd:r.rd+1,ph:"vote",tt:"1",ch:rx3Opts(+o[r.rd]),votes:{}})}
function rx3Body(r,me,host){
 if(r.game==="who"){const idx=+r.card.split(",")[r.rd-1],q=WH[idx],cl=+r.tt,v=r.votes||{},my=v[me],opts=r.ch.split("|");const L=r.lives;
  let h=`<div class="card"><small>Énigme ${r.rd}/8 · ta note : ${L[me]||0} pts</small>${q[1].slice(0,cl).map(c=>`<p style="margin:.3em 0">💡 ${esc(c)}</p>`).join("")}</div>`;
  if(r.ph==="vote"){h+=opts.map(o=>`<button class="btn ${my&&my.split("|")[0]===o?"g":""}" ${my!==undefined?"disabled":""} onclick="rx3WhoVote(${JSON.stringify(o).replace(/"/g,"&quot;")})">${esc(o)}</button>`).join("")+`<p style="text-align:center">${my===undefined?"Réponds avant les autres !":"✅ Réponse enregistrée · "+Object.keys(v).length+"/"+r.players.length}</p>`+(host&&cl<4?`<button class="btn w" onclick="rx3WhoClue()">💡 Donner un indice de plus</button>`:"")}
  else h+=`<div class="card" style="text-align:center">Réponse : <b>${esc(q[0])}</b></div><div class="card"><b>Scores</b><br>${r.players.map(u=>`${rmName(r,u)} : <b>${L[u]||0}</b> ${v[u]&&v[u].split("|")[0]===q[0]?"✅":"❌"}`).join("<br>")}</div>`;
  return h}
 const top=r.tt.split(",").pop(),[col,dir,drew]=r.ph.split(":"),my=r.turn===me,h=rx3Hand(r,me);
 return`<div class="cdo">${r.players.filter(u=>u!==me).map(u=>`<span class="pill" style="${r.turn===u?"background:#ffd6e8":""}">${rmName(r,u)} · ${rx3Hand(r,u).length} 🃏</span>`).join("")}</div>
 <div class="cdmid"><button class="cdc back" onclick="rx3Act('d')" ${my&&!+drew&&(r.votes||{})[me]===undefined?"":"disabled"}><b>🂠</b><i>Pioche</i></button>${ox_cd(top,"big")}<div style="font-size:30px">${CD_C[col][0]}</div></div>
 <div class="card" style="text-align:center;font-size:13px"><b>${esc(r.ch)}</b><br><small>${my?"✨ À toi de jouer !":"Tour de "+rmName(r,r.turn)}</small></div>
 ${RXP!==null?`<div class="card" style="text-align:center">Choisis la couleur :<div class="row2">${["r","b","g","y"].map(c=>`<button class="btn" style="background:${CD_C[c][1]}" onclick="rx3Col('${c}')">${CD_C[c][0]}</button>`).join("")}</div></div>`:""}
 <div class="cdh">${h.map((k,i)=>ox_cd(k,my&&ox_ok(k,top,col)?"ok":"dim",r.st==="play"?`rx3Tap(${i})`:"")).join("")}</div>${my&&+drew?`<button class="btn w" onclick="rx3Act('x')">Passer</button>`:""}`}
