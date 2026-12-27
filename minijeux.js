/* Mini-jeux : hub, Memory kana, Wordle japonais, Quiz anime, Devine en emojis */
const SOLO_CAP=100; // points max par jour pour les jeux solo
const rndi=n=>Math.floor(Math.random()*n);
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=rndi(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
function soloPts(p){const d=today();if(!S.sg||S.sg.d!==d)S.sg={d,n:0};const give=Math.max(0,Math.min(p,SOLO_CAP-S.sg.n));if(give<=0){save();return 0}S.sg.n+=give;const g=add(give);save();return g}
const soloTxt=g=>g>0?" +"+g+" points":" (limite de points du jour atteinte)";
function vGamesHub(){const used=S.sg&&S.sg.d===today()?S.sg.n:0;
 const c=(i,t,d,f,dot)=>`<button class="tile gt" onclick="${f}"><span>${i}${dot?'<i class="dot"></i>':""}</span>${t}<small>${d}</small></button>`;
 return topbar()+`<h2>🎮 Jeux</h2><p style="font-size:12px;margin:0 0 6px">Points gagnés aux jeux solo aujourd'hui : <b>${used}/${SOLO_CAP}</b></p>
 <h3>🧠 Solo</h3><div class="tiles">${c("🃏","Memory","Kana · 3 niveaux","mStart('n')")}${c("🔤","Wordle JP","Mots japonais","wStart()")}${c("⚡","Quiz anime","10 questions","qzStart()")}${c("🍜","Devine en emojis","Anime en énigmes","emStart()")}${c("🐍","Snake","Mange les onigiri","snStart()")}${c("🔢","2048","Fusionne les tuiles","g48Start()")}${c("🚢","Bataille navale","Contre l'ordinateur","bnStart()")}${c("🕵️","Qui suis-je ?","20 énigmes culture","whStart()")}${c("🂡","Cartes Otaku","Type Uno · 2 à 4","view=vCards;CD=null;render()")}${c("⚡","Kana éclair","30 secondes","keStart()")}</div>
 <h3>👥 À deux</h3><div class="tiles">${c("⭕","Morpion","Sensei · 2 joueurs · en ligne","view=vGames;render()",typeof TT!=="undefined"&&TT.todo>0)}${c("🔴","Puissance 4","Duel en ligne","openDuels('c4')",typeof DU!=="undefined"&&DU.todo>0)}${c("✊","Pierre-feuille-ciseaux","Duel en ligne","openDuels('rps')")}${c("🔢","Devine le nombre","Duel en ligne","openDuels('num')")}${c("🚢","Bataille navale","Duel en ligne","openDuels('bn')")}${c("🂡","Cartes Otaku","Duel en ligne","openDuels('cd')")}</div>
 <h3>🎉 Soirée entre amis</h3><button class="btn y" onclick="openRooms()">🌍 Jouer en ligne avec des amis${typeof RM!=="undefined"&&RM.todo?" <b>("+RM.todo+")</b>":""}</button><p style="font-size:12px;margin:2px 0 6px">Ou sur un seul téléphone :</p><div class="tiles">${c("🎭","Vérité ou défi","Classique · Otaku","pOpen('vod')")}${c("🤔","Tu préfères ?","46 dilemmes","pOpen('pref')")}${c("🙈","Jamais je n'ai…","42 phrases","pOpen('never')")}</div>
 `}

/* ===== MEMORY ===== */
const MLV={e:["Facile",6,3],n:["Normal",8,6],h:["Difficile",10,10]};
let M=null;
function mStart(l){const[,n]=MLV[l];const pick=shuf(HIRA).slice(0,n);const cards=shuf(pick.flatMap((p,k)=>[{k,t:p[0],c:"k"},{k,t:p[1],c:"r"}]));
 M={l,cards,open:[],found:[],moves:0,lock:false,done:false,msg:""};view=vMemory;render()}
function mFlip(i){if(!M||M.lock||M.done||M.open.includes(i)||M.found.includes(M.cards[i].k))return;FX.sound("tap");M.open.push(i);
 if(M.open.length===2){M.moves++;const[a,b]=M.open.map(x=>M.cards[x]);
  if(a.k===b.k){M.found.push(a.k);M.open=[];FX.sound("ok");if(M.found.length===MLV[M.l][1]){M.done=true;const g=soloPts(MLV[M.l][2]);M.msg="🎉 Bravo ! "+M.moves+" coups."+soloTxt(g);FX.sound("win");FX.burst("big")}}
  else{M.lock=true;render();setTimeout(()=>{if(!M)return;M.open=[];M.lock=false;if(view===vMemory)render()},800);return}}
 render()}
function vMemory(){if(!M)return back();
 return`<button class="btn w sm" onclick="back()">← Jeux</button><h2>🃏 Memory</h2>
 <div style="display:flex;gap:6px">${Object.entries(MLV).map(([k,v])=>`<button class="btn sm ${k===M.l?"":"w"}" style="flex:1" onclick="mStart('${k}')">${v[0]}</button>`).join("")}</div>
 <p style="text-align:center;margin:8px 0"><b>${M.done?M.msg:"Associe chaque kana à sa lecture · "+M.moves+" coups"}</b></p>
 <div class="mem">${M.cards.map((c,i)=>{const up=M.open.includes(i)||M.found.includes(c.k);return`<button class="mc ${up?"up":""} ${M.found.includes(c.k)?"fd":""} c${c.c}" onclick="mFlip(${i})">${up?c.t:"❓"}</button>`}).join("")}</div>
 ${M.done?`<button class="btn" onclick="mStart('${M.l}')">🔁 Rejouer</button>`:""}`}

/* ===== WORDLE JAPONAIS ===== */
const WORDS=[["neko","chat"],["tsuki","lune"],["hoshi","étoile"],["sakura","cerisier en fleur"],["kawaii","mignon"],["senpai","aîné, senior"],["sensei","maître, professeur"],["hikari","lumière"],["ramen","nouilles en bouillon"],["sushi","sushi"],["otaku","passionné"],["anime","dessin animé japonais"],["manga","bande dessinée japonaise"],["ninja","espion légendaire"],["yama","montagne"],["mizu","eau"],["hana","fleur"],["kaze","vent"],["yuki","neige"],["sora","ciel"],["tori","oiseau"],["kuma","ours"],["usagi","lapin"],["tora","tigre"],["hebi","serpent"],["sakana","poisson"],["gohan","riz, repas"],["ocha","thé"],["kodomo","enfant"],["gakkou","école"],["tsukue","bureau"],["yuusha","héros"],["mahou","magie"],["kokoro","cœur, esprit"],["namae","nom"],["baka","idiot"],["suki","aimer"],["kirei","joli, propre"],["tsuyoi","fort"],["yowai","faible"],["hayai","rapide"],["osoi","lent"],["ookii","grand"],["chiisai","petit"],["samurai","guerrier"],["onegai","s'il te plaît"],["tomo","ami"],["kitsune","renard"],["tanuki","chien viverrin"]].filter(w=>w[0].length>=4);
const KB=["azertyuiop","qsdfghjklm","wxcvbn"];
let W=null;
function wStart(){const w=WORDS[rndi(WORDS.length)];W={w:w[0],m:w[1],rows:[],cur:"",done:false,win:false,msg:""};view=vWordle;render()}
function wEval(g,w){const r=Array(w.length).fill("x"),left={};for(let i=0;i<w.length;i++){if(g[i]===w[i])r[i]="g";else left[w[i]]=(left[w[i]]||0)+1}
 for(let i=0;i<w.length;i++)if(r[i]==="x"&&left[g[i]]>0){r[i]="y";left[g[i]]--}return r.join("")}
function wKey(c){if(!W||W.done||W.cur.length>=W.w.length)return;FX.sound("tap");W.cur+=c;render()}
function wDel(){if(!W||W.done)return;W.cur=W.cur.slice(0,-1);render()}
function wEnter(){if(!W||W.done)return;if(W.cur.length!==W.w.length)return toast("Il faut "+W.w.length+" lettres");
 W.rows.push({g:W.cur,r:wEval(W.cur,W.w)});const g=W.cur;W.cur="";
 if(g===W.w){W.done=W.win=true;const p=Math.max(2,12-2*(W.rows.length-1));const gg=soloPts(p);W.msg="🎉 Trouvé en "+W.rows.length+" essai(s) !"+soloTxt(gg);FX.sound("win");FX.burst("big")}
 else if(W.rows.length>=6){W.done=true;W.msg="😿 C'était « "+W.w+" »";FX.sound("no")}else FX.sound("ok");render()}
function vWordle(){if(!W)return back();const L=W.w.length,st={};
 W.rows.forEach(r=>[...r.g].forEach((c,i)=>{const v=r.r[i];if(v==="g"||(v==="y"&&st[c]!=="g")||(!st[c]))st[c]=v}));
 const rows=[...W.rows];if(!W.done)rows.push({g:W.cur,r:""});while(rows.length<6)rows.push({g:"",r:""});
 return`<button class="btn w sm" onclick="back()">← Jeux</button><h2>🔤 Wordle japonais</h2>
 <p style="text-align:center;margin:4px 0"><b>${W.done?W.msg:"Devine le mot en rōmaji ("+L+" lettres)"}</b>${W.done?`<br><small>${esc(W.w)} = ${esc(W.m)}</small>`:W.rows.length>=3?`<br><small>💡 Indice : ${esc(W.m)}</small>`:""}</p>
 <div class="wgrid">${rows.slice(0,6).map(r=>`<div class="wr">${Array.from({length:L},(_,i)=>`<i class="wc ${r.r?"w"+r.r[i]:""}">${(r.g[i]||"").toUpperCase()}</i>`).join("")}</div>`).join("")}</div>
 ${W.done?`<button class="btn" onclick="wStart()">🔁 Nouveau mot</button>`:`<div class="kb">${KB.map(l=>`<div>${[...l].map(c=>`<button class="k${st[c]?" w"+st[c]:""}" onclick="wKey('${c}')">${c.toUpperCase()}</button>`).join("")}</div>`).join("")}<div><button class="k big" onclick="wEnter()">OK ✔</button><button class="k big" onclick="wDel()">⌫</button></div></div>`}`}

/* ===== QUIZ ANIME RAPIDE ===== */
const QA=[
["Que signifie « kawaii » ?","Mignon",["Effrayant","Rapide","Ancien"]],
["Comment appelle-t-on l'auteur d'un manga ?","Mangaka",["Samouraï","Cosplayeur","Sensei"]],
["« Senpai » désigne…","Une personne plus ancienne ou expérimentée",["Un ennemi","Un animal de compagnie","Un plat"]],
["Quel studio a produit « Mon voisin Totoro » ?","Studio Ghibli",["Madhouse","Bones","Pixar"]],
["Quel quartier de Tokyo est célèbre chez les otakus ?","Akihabara",["Ginza","Asakusa","Roppongi"]],
["Le shōnen vise principalement…","Les jeunes garçons",["Les jeunes filles","Les bébés","Les seniors"]],
["Le shōjo vise principalement…","Les jeunes filles",["Les jeunes garçons","Les bébés","Les seniors"]],
["Que signifie « cosplay » ?","Se déguiser en personnage",["Collectionner des figurines","Dessiner un manga","Chanter un générique"]],
["Un « OVA » est…","Un épisode sorti directement en vidéo",["Un générique","Un personnage","Un magazine"]],
["Un « opening » est…","Le générique de début",["Le résumé","La publicité","Le dernier épisode"]],
["Un épisode « filler » est…","Un épisode hors de l'histoire principale du manga",["Le dernier épisode","Un film","Un épisode censuré"]],
["Un « isekai » raconte souvent…","Un héros transporté dans un autre monde",["Un tournoi de cuisine","Un match de foot","Une journée d'école"]],
["Que désigne « chibi » ?","Un personnage dessiné petit et mignon",["Un monstre","Un sabre","Un repas"]],
["Un personnage « tsundere » est…","Froid au début puis tendre",["Toujours joyeux","Muet","Toujours méchant"]],
["Que veut dire « sensei » ?","Maître, professeur",["Élève","Voisin","Cuisinier"]],
["Comment dit-on « merci » en japonais ?","Arigatō",["Sayonara","Konnichiwa","Itadakimasu"]],
["« Itadakimasu » se dit…","Avant de manger",["En partant","Au coucher","En entrant"]],
["Que signifie « konnichiwa » ?","Bonjour",["Au revoir","Merci","Pardon"]],
["Que signifie « sayonara » ?","Au revoir",["Bonjour","Bonne nuit","Bon appétit"]],
["Combien d'écritures sont utilisées au Japon ?","Trois (hiragana, katakana, kanji)",["Une seule","Deux","Cinq"]],
["Le katakana sert surtout à écrire…","Les mots d'origine étrangère",["Les verbes","Les nombres","La ponctuation"]],
["Quel est le plus haut sommet du Japon ?","Le mont Fuji",["Le mont Blanc","L'Everest","Le Kilimandjaro"]],
["Quelle fleur symbolise le printemps au Japon ?","Le sakura (cerisier)",["La rose","Le tournesol","La tulipe"]],
["Qui est surnommé le « dieu du manga » ?","Osamu Tezuka",["Hayao Miyazaki","Akira Toriyama","Eiichiro Oda"]],
["Qui a créé Dragon Ball ?","Akira Toriyama",["Masashi Kishimoto","Eiichiro Oda","Hajime Isayama"]],
["Quel film japonais a reçu l'Oscar du film d'animation en 2003 ?","Le Voyage de Chihiro",["Akira","Ponyo","Princesse Mononoké"]],
["Quelle est la mascotte jaune électrique de Pokémon ?","Pikachu",["Salamèche","Évoli","Miaouss"]],
["Le « Comiket » est…","Un immense salon de fanzines et de manga",["Une marque de sabre","Un plat","Une chaîne TV"]],
["Un « doujinshi » est…","Un manga auto-édité par des fans",["Un sabre","Un acteur","Un jeu vidéo"]],
["Le genre « mecha » met en scène…","Des robots géants",["Des fantômes","Des cuisiniers","Des chats"]],
["Dans le folklore japonais, un « kitsune » est…","Un renard",["Un chat","Un tigre","Un serpent"]],
["Quel plat est un bol de nouilles japonais ?","Le ramen",["La paella","Le couscous","La pizza"]],
["Que signifie « baka » ?","Idiot",["Génial","Gentil","Beau"]],
["Que signifie « onii-chan » ?","Grand frère",["Petite sœur","Grand-père","Voisin"]],
["Que signifie « hai » ?","Oui",["Non","Peut-être","Merci"]],
["Dans quel sens lit-on un manga japonais ?","De droite à gauche",["De gauche à droite","De bas en haut","En spirale"]],
["Les kanji viennent de…","La Chine",["La Corée","L'Inde","L'Égypte"]],
["Aujourd'hui, un « otaku » est…","Un passionné d'anime et de manga",["Un voleur","Un cuisinier","Un soldat"]],
["Un « light novel » est…","Un court roman illustré",["Un jeu vidéo","Une lampe","Un film"]],
["Le « Maneki-neko » est une statuette de…","Chat porte-bonheur",["Chien gardien","Renard","Lapin"]],
["Que veut dire « ohayō » ?","Bonjour (le matin)",["Bonne nuit","Merci","Pardon"]],
["Que signifie « gomen » ?","Désolé",["Merci","Bonjour","Santé"]],
["Quel animal est « neko » ?","Un chat",["Un chien","Un oiseau","Un lapin"]],
["Quel animal est « inu » ?","Un chien",["Un chat","Un cheval","Un poisson"]],
["Combien de syllabes de base compte le hiragana (environ) ?","46",["12","100","200"]],
["Le « chanbara » est…","Un film ou anime de sabre",["Un plat","Un instrument","Un sport de balle"]]];
const QSEC=30,QN=10;let QZ=null;
function qzStop(){if(QZ&&QZ.tm){clearInterval(QZ.tm);QZ.tm=null}}
function qzStart(){qzStop();QZ={qs:shuf(QA).slice(0,QN).map(q=>{const o=shuf([q[1],...q[2]]);return{q:q[0],o,a:o.indexOf(q[1])}}),i:0,ok:0,sel:-1,t:QSEC,done:false,msg:"",tm:null};view=vQuiz;render();qzTick()}
function qzTick(){qzStop();QZ.tm=setInterval(()=>{if(!QZ||view!==vQuiz||QZ.sel>=0||QZ.done)return qzStop();QZ.t-=.1;const el=$("#qzt");if(el){el.style.width=Math.max(0,QZ.t/QSEC*100)+"%";el.parentNode.nextElementSibling&&(el.parentNode.nextElementSibling.textContent=Math.ceil(Math.max(0,QZ.t))+" s")}if(QZ.t<=0)qzAns(-2)},100)}
function qzAns(k){if(!QZ||QZ.sel>=0||QZ.done)return;const q=QZ.qs[QZ.i];QZ.sel=k;qzStop();const good=k===q.a;if(good)QZ.ok++;FX.sound(good?"ok":"no");render();
 setTimeout(()=>{if(!QZ||view!==vQuiz)return;if(QZ.i+1>=QN){QZ.done=true;const p=QZ.ok+(QZ.ok===QN?5:0);const g=soloPts(p);QZ.msg=QZ.ok+"/"+QN+" bonnes réponses"+(QZ.ok===QN?" · bonus parfait !":".")+soloTxt(g);if(QZ.ok>=7){FX.sound("win");FX.burst("big")}render()}else{QZ.i++;QZ.sel=-1;QZ.t=QSEC;render();qzTick()}},1100)}
function vQuiz(){if(!QZ)return back();
 if(QZ.done)return`<button class="btn w sm" onclick="back()">← Jeux</button><div class="hero"><div class="mascot">${QZ.ok>=7?"🎉":"💪"}</div><h2>${QZ.ok}/${QN}</h2><p>${QZ.msg}</p></div><button class="btn" onclick="qzStart()">🔁 Rejouer</button>`;
 const q=QZ.qs[QZ.i];
 return`<button class="btn w sm" onclick="qzStop();back()">✖ Quitter</button><h3>⚡ Question ${QZ.i+1}/${QN} · ✅ ${QZ.ok}</h3>
 <div class="bar"><i id="qzt" style="width:${QZ.t/QSEC*100}%;transition:none"></i></div><small>${Math.ceil(QZ.t)} s</small>
 <div class="card"><b>${esc(q.q)}</b></div><div class="opts">${q.o.map((o,k)=>`<button class="${QZ.sel>=0?(k===q.a?"ok":k===QZ.sel?"no":""):""}" onclick="qzAns(${k})">${esc(o)}</button>`).join("")}</div>
 ${QZ.sel===-2?`<p style="text-align:center">⏱️ Temps écoulé !</p>`:""}`}

/* ===== DEVINE EN EMOJIS ===== */
const EA=[["🍜🍥🦊","Naruto"],["🏴‍☠️👒🍖","One Piece"],["⚡🐭🔴⚪","Pokémon"],["🐉🔮🟠","Dragon Ball"],["📓💀🍎","Death Note"],["🏮🐉👧🛁","Le Voyage de Chihiro"],["🌳🚌😺","Mon voisin Totoro"],["🧙‍♀️🧹🐈‍⬛🥖","Kiki la petite sorcière"],["🌙👧⚔️💫","Sailor Moon"],["🏐🌟🧡","Haikyū!!"],["⚗️🦾🤖👦","Fullmetal Alchemist"],["👨‍🦲👊🦸‍♂️","One-Punch Man"],["🗡️👹🎍🌸","Demon Slayer"],["🧱👹🗡️🏙️","L'Attaque des Titans"],["🕵️🧒🔍🕶️","Détective Conan"],["🐱🤖🔔🚪","Doraemon"],["🏀🔥","Slam Dunk"],["🐟👧🌊🍯","Ponyo sur la falaise"],["🦸‍♂️📚🌱","My Hero Academia"],["🚀🤠🌌🎷","Cowboy Bebop"],["🎮⚔️👧🌌","Sword Art Online"],["🐺👧🏹🌲","Princesse Mononoké"],["🍙🦝🍃","Pompoko"],["⚽🥅🔥","Captain Tsubasa"],["🃏🎴🐉","Yu-Gi-Oh!"],["🕸️🔪👦🏫","Assassination Classroom"]];
const EN=8;let EM=null;
function emStart(){const qs=shuf(EA).slice(0,EN).map(q=>{const w=shuf(EA.filter(x=>x[1]!==q[1])).slice(0,3).map(x=>x[1]);const o=shuf([q[1],...w]);return{e:q[0],o,a:o.indexOf(q[1])}});EM={qs,i:0,ok:0,sel:-1,done:false,msg:""};view=vEmoji;render()}
function emAns(k){if(!EM||EM.sel>=0)return;const q=EM.qs[EM.i];EM.sel=k;const good=k===q.a;if(good)EM.ok++;FX.sound(good?"ok":"no");render();
 setTimeout(()=>{if(!EM||view!==vEmoji)return;if(EM.i+1>=EN){EM.done=true;const p=EM.ok+(EM.ok===EN?3:0);const g=soloPts(p);EM.msg=EM.ok+"/"+EN+" trouvés."+soloTxt(g);if(EM.ok>=5){FX.sound("win");FX.burst("big")}}else{EM.i++;EM.sel=-1}render()},1000)}
function vEmoji(){if(!EM)return back();
 if(EM.done)return`<button class="btn w sm" onclick="back()">← Jeux</button><div class="hero"><div class="mascot">${EM.ok>=5?"🎉":"💪"}</div><h2>${EM.ok}/${EN}</h2><p>${EM.msg}</p></div><button class="btn" onclick="emStart()">🔁 Rejouer</button>`;
 const q=EM.qs[EM.i];
 return`<button class="btn w sm" onclick="back()">✖ Quitter</button><h2>🍜 Devine en emojis</h2><h3>Énigme ${EM.i+1}/${EN} · ✅ ${EM.ok}</h3>
 <div class="card" style="text-align:center;font-size:44px;letter-spacing:4px">${q.e}</div><p style="text-align:center;margin:4px 0">Quel anime est-ce ?</p>
 <div class="opts">${q.o.map((o,k)=>`<button class="${EM.sel>=0?(k===q.a?"ok":k===EM.sel?"no":""):""}" onclick="emAns(${k})">${esc(o)}</button>`).join("")}</div>`}
