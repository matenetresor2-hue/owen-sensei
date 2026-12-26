/* ===== SENSEI IA (premium) : discussion avec ta mascotte via un relais Cloudflare ===== */
const AI_KEY="owensensei_v1_ai",AI_SUG=["Explique-moi « ありがとう »","Corrige : わたし は がくせい です","Comment dire « bon appétit » ?","Donne-moi 3 phrases d'anime faciles"];
let AI={msgs:[],busy:false,err:"",left:null,last:0};
try{AI.msgs=(JSON.parse(localStorage.getItem(AI_KEY))||[]).slice(-30)}catch(e){}
const aiSave=()=>{try{localStorage.setItem(AI_KEY,JSON.stringify(AI.msgs.slice(-30)))}catch(e){}};
const aiUrl=()=>(typeof CFG!=="undefined"&&CFG.ai)||"";
function aiFmt(t){return esc(t).replace(/\*\*(.+?)\*\*/g,"<b>$1</b>").replace(/\n/g,"<br>")}
function vSensei(){let h=topbar()+chTabs();
 if(!aiUrl())return h+`<div class="card" style="text-align:center"><div class="mascot" style="font-size:54px">🤖</div><b>Sensei IA</b><p>Bientôt disponible ! Ta mascotte pourra bientôt discuter avec toi en japonais.</p></div>`;
 if(!window.Cloud||!myUid())return h+`<div class="card" style="text-align:center"><b>🤖 Sensei IA</b><p>Connecte-toi (Profil) pour discuter avec ton Sensei.</p></div>`;
 if(!isPrem()&&!isAdm())return h+`<div class="card" style="text-align:center"><div class="mascot" style="font-size:54px">${mascotEmoji()}</div><b>🤖 Sensei IA · réservé au premium</b><p style="font-size:14px">Discute avec ta mascotte : elle explique, corrige tes phrases et te donne des exemples.</p><button class="btn y" onclick="view=vPrem;render()">💎 Passer premium</button></div>`;
 h+=`<div class="card ai"><div class="aim" id="aim">${AI.msgs.length?AI.msgs.map(m=>m.r==="u"?`<div class="aiu">${aiFmt(m.t)}</div>`:`<div class="aib"><span class="aiav">${mascotImg(S.eq.mascot)}</span><div>${aiFmt(m.t)}</div></div>`).join(""):`<div class="aib"><span class="aiav">${mascotImg(S.eq.mascot)}</span><div>${vieSer()?"Bonjour. Pose-moi une question sur le japonais ou envoie une phrase à corriger.":"Konnichiwa ! 🌸 Pose-moi une question sur le japonais, ou envoie-moi une phrase à corriger !"}</div></div>`}${AI.busy?`<div class="aib"><span class="aiav">${mascotImg(S.eq.mascot)}</span><div class="dots"><i></i><i></i><i></i></div></div>`:""}</div>
 ${AI.err?`<div class="note" style="margin:6px 0">${esc(AI.err)}</div>`:""}
 ${AI.msgs.length?"":`<div class="chips2">${AI_SUG.map((s,i)=>`<button class="btn sm w" style="width:auto" onclick="aiSug(${i})">${esc(s)}</button>`).join("")}</div>`}
 <div style="display:flex;gap:6px"><input id="aii" maxlength="300" style="text-transform:none;text-align:left;flex:1" placeholder="Écris à ton Sensei…" onkeydown="if(event.key==='Enter')aiSend()"><button class="btn sm" style="width:auto;margin:0" ${AI.busy?"disabled":""} onclick="aiSend()">Envoyer</button></div>
 <small>${AI.left!=null?"Il te reste "+AI.left+" message(s) aujourd'hui · ":""}L'IA peut se tromper : vérifie les points importants.${AI.msgs.length?` <a href="#" onclick="aiClear();return false">Effacer la discussion</a>`:""}</small></div>`;
 setTimeout(()=>{const m=$("#aim");if(m)m.scrollTop=m.scrollHeight},0);return h}
function aiSug(i){const e=$("#aii");if(e)e.value=AI_SUG[i];aiSend()}
function aiClear(){if(!confirm("Effacer cette discussion ?"))return;AI.msgs=[];aiSave();render()}
async function aiSend(){const e=$("#aii");if(!e||AI.busy)return;const t=e.value.trim();if(!t)return;
 const bad=chatCheck(t,300);if(bad&&!/^Les liens/.test(bad)){AI.err=bad;return render()}if(/https?:|www\./i.test(t)){AI.err="Les liens ne sont pas acceptés";return render()}
 const w=3000-(Date.now()-AI.last);if(w>0){AI.err="Attends "+Math.ceil(w/1000)+" s";return render()}
 AI.err="";AI.msgs.push({r:"u",t});AI.busy=true;AI.last=Date.now();aiSave();render();
 try{const tok=await Cloud.token(),it=item(S.eq.mascot);
  const r=await fetch(aiUrl(),{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+tok},body:JSON.stringify({msgs:AI.msgs.slice(-8),persona:vieSer()?"serious":"kawaii",mascot:it?it[2]:"Sensei",name:S.name})});
  const j=await r.json().catch(()=>({}));if(typeof j.left==="number")AI.left=j.left;
  if(r.ok&&j.text){AI.msgs.push({r:"m",t:j.text});FX.sound("tap")}
  else AI.err=j.err==="quota"?"Tu as atteint la limite de messages d'aujourd'hui. Reviens demain !":j.err==="blocked"?"Je ne peux pas répondre à ça. Essaie une autre question sur le japonais.":j.err==="auth"?"Reconnecte-toi puis réessaie.":"Le Sensei est indisponible pour le moment. (code : "+(j.err||("http "+r.status))+(j.status?" "+j.status:"")+")";
  if(!(r.ok&&j.text))AI.msgs.pop()}
 catch(x){AI.err="Connexion impossible. Vérifie ton réseau.";AI.msgs.pop()}
 AI.busy=false;aiSave();if(typeof tab!=="undefined"&&tab==="chat"&&CHSUB==="ai"&&!view)render()}
