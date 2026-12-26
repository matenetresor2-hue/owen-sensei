const $=s=>document.querySelector(s),esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const KC="owenboutique_cart",KF="owenboutique_fav";
let CFG={categories:[]},P=[],cat="all",q="",tab="shop",cart={},fav=[];
try{cart=JSON.parse(localStorage.getItem(KC))||{}}catch(e){}try{fav=JSON.parse(localStorage.getItem(KF))||[]}catch(e){}
const save=()=>{try{localStorage.setItem(KC,JSON.stringify(cart));localStorage.setItem(KF,JSON.stringify(fav))}catch(e){}};
const fmt=n=>Number(n).toLocaleString("fr-FR").replace(/\u202f/g," ")+" "+(CFG.devise||"FCFA");
const prod=id=>P.find(p=>p.id===id),count=()=>Object.values(cart).reduce((a,b)=>a+b,0),total=()=>Object.entries(cart).reduce((a,[id,n])=>a+(prod(id)?prod(id).prix*n:0),0);
function toast(t){const e=$("#toast");e.textContent=t;e.classList.add("on");clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove("on"),2200)}
function pic(p){return`<div class="ph">${p.img?`<img src="${esc(p.img)}" alt="" loading="lazy" onerror="this.remove()">`:""}<span>${esc(p.ico||"🛍️")}</span>${p.dispo===false?'<b class="tag">Rupture</b>':""}</div>`}
function card(p){const f=fav.includes(p.id);return`<div class="card" onclick="openP('${p.id}')">${pic(p)}<div class="bd"><div class="nm">${esc(p.nom)}</div><div class="pr">${fmt(p.prix)}</div>
 <button class="btn sm" ${p.dispo===false?"disabled":""} onclick="event.stopPropagation();add('${p.id}')">${p.dispo===false?"Indisponible":"＋ Ajouter"}</button></div></div>`}
function head(){$("#hd").innerHTML=`<h1>${esc(CFG.nom||"Boutique")}</h1><p>${esc(CFG.slogan||"")}</p>${tab==="shop"?`<input id="q" type="search" placeholder="🔎 Rechercher un produit" value="${esc(q)}" oninput="q=this.value;list()">`:""}`;
 if(tab!=="shop")$("#hd").style.paddingBottom="16px";else $("#hd").style.paddingBottom=""}
function nav(){const t=[["shop","🛍️","Boutique"],["fav","❤️","Favoris"],["cart","🧺","Panier"],["info","ℹ️","Infos"]];$("#nav").innerHTML=t.map(([k,i,l])=>`<button class="${tab===k?"on":""}" onclick="go('${k}')"><span>${i}</span>${l}${k==="cart"&&count()?`<i>${count()}</i>`:""}</button>`).join("")}
function go(t){tab=t;closeS();render()}
function list(){const el=$("#plist");if(!el)return;const s=q.trim().toLowerCase();const l=P.filter(p=>(cat==="all"||p.cat===cat)&&(!s||(p.nom+" "+(p.desc||"")).toLowerCase().includes(s)));el.innerHTML=l.length?l.map(card).join(""):`<div class="empty" style="grid-column:1/-1">Aucun produit trouvé 🔍</div>`}
function vShop(){return`<div class="chips"><button class="chip ${cat==="all"?"on":""}" onclick="cat='all';render()">Tout</button>${CFG.categories.map(c=>`<button class="chip ${cat===c.id?"on":""}" onclick="cat='${c.id}';render()">${c.ico} ${esc(c.nom)}</button>`).join("")}</div><div class="grid" id="plist"></div>`}
function vFav(){const l=P.filter(p=>fav.includes(p.id));return`<h2>❤️ Mes favoris</h2>`+(l.length?`<div class="grid">${l.map(card).join("")}</div>`:`<div class="empty">Aucun favori. Ouvre un produit et appuie sur ❤️.</div>`)}
function vCart(){const ids=Object.keys(cart).filter(id=>prod(id));if(!ids.length)return`<h2>🧺 Mon panier</h2><div class="empty">Ton panier est vide.<br><br><button class="btn" style="max-width:240px" onclick="go('shop')">Voir la boutique</button></div>`;
 return`<h2>🧺 Mon panier</h2>`+ids.map(id=>{const p=prod(id);return`<div class="line row"><div style="font-size:30px">${esc(p.ico||"🛍️")}</div><div class="grow"><div class="nm">${esc(p.nom)}</div><small>${fmt(p.prix)}</small></div><div class="qty"><button onclick="chg('${id}',-1)">−</button><b>${cart[id]}</b><button onclick="chg('${id}',1)">＋</button></div></div>`}).join("")+
 `<div class="row" style="margin:12px 0"><b class="grow">Total</b><b class="pr" style="font-size:20px">${fmt(total())}</b></div><p class="mut" style="font-size:13px">${esc(CFG.livraison||"")}</p><button class="btn g" onclick="checkout()">💬 Commander sur WhatsApp</button><button class="btn w" style="margin-top:8px" onclick="if(confirm('Vider le panier ?')){cart={};save();render()}">Vider le panier</button>`}
function vInfo(){return`<h2>ℹ️ Comment commander</h2><div class="line"><b>1.</b> Ajoute tes produits au panier.<br><b>2.</b> Appuie sur « Commander sur WhatsApp » : le message est déjà écrit.<br><b>3.</b> Nous confirmons le prix, la disponibilité et la livraison.<br><b>4.</b> Tu paies par Mobile Money, puis nous te livrons.</div>
 <div class="line"><b>💳 Paiement</b><br>MTN Money : <b>${esc(CFG.mtn||"")}</b><br>Airtel Money : <b>${esc(CFG.airtel||"")}</b><br><small>Titulaire : ${esc(CFG.titulaire||"")}</small><div class="note">⚠️ Ne paie qu'après la confirmation du prix et de la disponibilité sur WhatsApp.</div></div><div class="line"><b>🚚 Livraison</b><br>${esc(CFG.livraison||"")}</div>`}
function render(){head();nav();const v={shop:vShop,fav:vFav,cart:vCart,info:vInfo}[tab]();$("#app").innerHTML=v;if(tab==="shop")list();window.scrollTo(0,0)}
function add(id){const p=prod(id);if(!p||p.dispo===false)return;cart[id]=Math.min(20,(cart[id]||0)+1);save();nav();toast("Ajouté au panier 🧺")}
function chg(id,d){cart[id]=(cart[id]||0)+d;if(cart[id]<=0)delete cart[id];save();render()}
function tgl(id){fav=fav.includes(id)?fav.filter(x=>x!==id):[...fav,id];save();openP(id);if(tab==="fav")render()}
function openP(id){const p=prod(id);if(!p)return;const cn=(CFG.categories.find(c=>c.id===p.cat)||{}).nom||"";const s=$("#sheet");s.innerHTML=`<div class="pan" onclick="event.stopPropagation()">${pic(p).replace('class="ph"','class="ph" style="border-radius:16px"')}<h2 style="margin-top:12px">${esc(p.nom)}</h2><div class="pr" style="font-size:22px">${fmt(p.prix)}</div><small>${esc(cn)}</small><p>${esc(p.desc||"")}</p>
 <button class="btn" ${p.dispo===false?"disabled":""} onclick="add('${id}');closeS()">${p.dispo===false?"Indisponible":"＋ Ajouter au panier"}</button><button class="btn w" style="margin-top:8px" onclick="tgl('${id}')">${fav.includes(id)?"💔 Retirer des favoris":"❤️ Ajouter aux favoris"}</button></div>`;s.classList.add("on");s.onclick=closeS}
function closeS(){const s=$("#sheet");s.classList.remove("on");s.innerHTML=""}
function checkout(){const w=String(CFG.whatsapp||"").replace(/\D/g,"");if(!w||/^2420+$/.test(w))return toast("Numéro WhatsApp non configuré");
 const ids=Object.keys(cart).filter(id=>prod(id));const body=ids.map(id=>`• ${cart[id]} × ${prod(id).nom} — ${fmt(prod(id).prix*cart[id])}`).join("\n");
 const msg=`Bonjour ${CFG.nom||""} 👋\nJe voudrais commander :\n${body}\n\nTotal : ${fmt(total())}\n\nMon quartier : \nMon nom : \n\nMerci de confirmer le prix, la disponibilité et la livraison.`;
 window.open("https://wa.me/"+w+"?text="+encodeURIComponent(msg),"_blank")}
async function boot(){try{CFG=await (await fetch("config.json",{cache:"no-cache"})).json();P=await (await fetch("products.json",{cache:"no-cache"})).json()}catch(e){$("#app").innerHTML='<div class="empty">Impossible de charger la boutique. Vérifie ta connexion.</div>'}
 document.title=CFG.nom||"Boutique";render();if("serviceWorker"in navigator)navigator.serviceWorker.register("sw.js").catch(()=>{})}
boot();
