/* Mascottes dessinées : 2 styles (kawaii / sérieux) */
const MFILE={x7:"tiger",x8:"phoenix"};
const EXTRA_BASE={cat:1000,x7:3000,x8:6000};
const SER_RATE=0.4;
const isSer=id=>typeof id==="string"&&/S$/.test(id)&&!!SHOP.find(x=>x[0]==="mascot"&&x[1]===id.slice(0,-1));
const mBase=id=>isSer(id)?id.slice(0,-1):id;
const mBaseItem=id=>SHOP.find(x=>x[0]==="mascot"&&x[1]===mBase(id));
const mBasePrice=b=>{const x=mBaseItem(b);return x&&x[4]>0?x[4]:(EXTRA_BASE[b]||0)};
function priceOf(id){const b=mBase(id),other=isSer(id)?b:b+"S";const full=mBasePrice(b);
 if(isSer(id)||!isSer(id)){ if(S.owned.includes(other)) return Math.round(full*SER_RATE) }
 return isSer(id)?full:(mBaseItem(b)[4]) }
function virtItem(id){if(!isSer(id))return;const b=mBaseItem(id);return["mascot",id,b[2]+" (sérieux)",b[3],priceOf(id),b[5],b[6],b[7]]}
function mascotImg(id){const b=mBase(id||"cat"),f=MFILE[b]||b,it=mBaseItem(b);
 return`<img class="mi" src="assets/mascots/${f}${isSer(id)?"-serious":""}.svg" alt="" onerror="miErr(this)" data-e="${it?it[3]:"🐱"}">`}
function miErr(el){const s=document.createElement("span");s.textContent=el.dataset.e;el.replaceWith(s)}
function vMascotCard(b){const x=mBaseItem(b),k=x[1],own=S.owned.includes(k),ownS=S.owned.includes(k+"S");
 const eqK=S.eq.mascot===k,eqS=S.eq.mascot===k+"S";
 return`<div class="item" onclick="mStyle='${k}';view=vMascot;render()"><div class="e mpair">${mascotImg(k)}${mascotImg(k+"S")}</div><b>${x[2]}</b><br><span class="tag r-${x[5]}">${x[5]}</span>${x[6]?'<span class="tag">💎</span>':""}<br><small>${own?"✔ Kawaii":"Kawaii "+(x[4]>0?x[4]:"🎁")+" ⭐"} · ${ownS?"✔ Sérieux":"Sérieux"}</small><br><button class="btn sm ${eqK||eqS?"g":"b"}">${eqK||eqS?"✔ Équipé":"Voir les 2 styles"}</button></div>`}
let mStyle="cat";
function vMascot(){const b=mStyle,x=mBaseItem(b);
 const card=(id,nom)=>{const own=S.owned.includes(id),eq=S.eq.mascot===id,p=priceOf(id),full=mBasePrice(b),other=isSer(id)?b:b+"S",disc=!own&&S.owned.includes(other)&&p<full;
  const lk=x[6]&&!isPrem();
  const btn=own?`<button class="btn sm ${eq?"g":"b"}" onclick="equipStyle('${id}')">${eq?"✔ Équipé":"Équiper"}</button>`:(!isSer(id)&&x[4]===0&&x[7])?`<small>🎁 Gagné via le coffre</small>`:`<button class="btn sm y" onclick="buyStyle('${id}')">${lk?"🔒 Premium":"⭐ "+p}</button>`;
  return`<div class="item mstyle"><div class="mbig">${mascotImg(id)}</div><b>${nom}</b><br>${disc?`<small><s>${full}</s> <b style="color:#e0457b">-60 %</b></small><br>`:""}${btn}</div>`};
 return`<button class="btn w sm" onclick="view=vShop;shopT='mascot';render()">← Boutique</button><h2>${x[2]}</h2><p style="font-size:12px">Choisis ton style ! Le 2<sup>e</sup> style coûte <b>60 % moins cher</b> quand tu as déjà le premier.</p><div class="grid">${card(b,"🌸 Kawaii")}${card(b+"S","⚔️ Sérieux")}</div>`}
function buyStyle(id){const x=item(id),b=mBaseItem(id);if(b[6]&&!isPrem()){view=vPrem;return render()}
 const p=priceOf(id);if(S.pts<p)return toast("Il te manque "+(p-S.pts)+" points");
 S.pts-=p;S.owned.push(id);S.eq.mascot=id;save();toast("Acheté ! 🎉");FX.sound("coin");FX.burst("big",50);render()}
function equipStyle(id){FX.sound("tap");const b=mBaseItem(id);if(b[6]&&!isPrem())return toast("🔒 Premium requis pour utiliser cet objet");S.eq.mascot=id;save();render()}
/* Icônes des badges (assets/badges/<id>.svg) */
function badgeImg(x){return`<img class="mi" src="assets/badges/${x[1]}.svg" alt="" onerror="miErr(this)" data-e="${x[3]}">`}
