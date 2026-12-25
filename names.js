/* ===== Noms à jour : affiche le pseudo actuel (profil public) au lieu de l'ancien ===== */
let NM={c:{},want:{},shown:{},busy:false};
function nameOf(uid,fb){if(!uid)return fb;const c=NM.c[uid];NM.shown[uid]=c&&Date.now()-c.t<6e5?c.n:fb;if(!c||Date.now()-c.t>=6e5)NM.want[uid]=1;return c?c.n:fb}
async function nmFlush(cb){if(NM.busy||!window.Cloud||!Cloud.name||!myUid())return;const ids=Object.keys(NM.want).slice(0,40);if(!ids.length)return;NM.want={};NM.busy=true;let ch=false;
 await Promise.all(ids.map(async u=>{try{const n=await Cloud.name(u);if(n){NM.c[u]={n,t:Date.now()};if(NM.shown[u]!==n)ch=true}else NM.c[u]={n:NM.shown[u]||"",t:Date.now()}}catch(e){NM.c[u]={n:NM.shown[u]||"",t:Date.now()}}}));
 NM.busy=false;if(ch){const a=document.activeElement;if(a&&/INPUT|TEXTAREA/.test(a.tagName))return;(cb||render)()}}
