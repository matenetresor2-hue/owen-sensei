/* vie4 : Marché aux stickers (vente premium, achat pour tous, taxe 10 %) */
const MK={l:null,s:null,todo:0,msg:"",sel:null};
const MK_MAX={c:30,r:100,e:300,l:1000};
const mkTax=p=>Math.floor(p*0.9);
function mkBuyLeft(){const v=v3S();return v.bd===today()?Math.max(0,10-(v.bn||0)):10}
async function mkLoad(){if(!window.Cloud||!Cloud.user||!Cloud.user())return;try{MK.err="";const [l,s]=await Promise.all([Cloud.mkList(),Cloud.mkSales().catch(()=>[])]);MK.l=l;MK.s=s;MK.todo=s.length}catch(e){MK.err="Chargement impossible (règles publiées ?)";if(!MK.l)MK.l=[]}
 if(typeof view==="function"&&(view===vMarket||view===vAtelier))render()}
const mkOn=()=>!!(window.Cloud&&Cloud.user&&Cloud.user());
function vMarket(){const me=myUid();if(!MK.l)setTimeout(mkLoad,0);
 let h=topbar()+`<button class="btn w sm" onclick="view=MK.back||vShop;render()">← Boutique</button><h2>🏪 Marché aux stickers</h2>${MK.msg?`<div class="note">${esc(MK.msg)}</div>`:""}${MK.err?`<div class="card">${esc(MK.err)}</div>`:""}`;
 if(!mkOn())return h+`<div class="card">Connecte-toi à ton compte pour utiliser le marché.</div>`;
 h+=`<p style="font-size:13px">Achats restants aujourd'hui : <b>${mkBuyLeft()}</b> · Taxe de vente : 10 %</p>`;
 const sl=MK.s||[];
 if(sl.length)h+=`<h3>💰 Ventes à encaisser (${sl.length})</h3>`+sl.map(x=>{const s=v3Stk(x.st);return`<div class="card">${s?s.e:""} <b>${s?esc(s.fr):"Sticker"}</b> acheté par <b>${esc(x.bn||"?")}</b> <button class="btn g sm" onclick="mkCash('${x.id}')">+${x.amt} pts</button></div>`}).join("");
 h+=`<button class="btn" onclick="view=vMkSell;MK.sel=null;render()">➕ Vendre un sticker${isPrem()?"":" (premium)"}</button>`;
 const mine=(MK.l||[]).filter(x=>x.seller===me&&x.qty>0),oth=(MK.l||[]).filter(x=>x.seller!==me&&x.qty>0);
 if(mine.length)h+=`<h3>📦 Mes annonces</h3>`+mine.map(x=>{const s=v3Stk(x.st);return s?`<div class="card">${s.e} <b>${esc(s.fr)}</b> · ${x.qty} en stock · ${x.price} pts <button class="btn y sm" onclick="mkCancel('${x.id}')">Retirer</button></div>`:""}).join("");
 h+=`<h3>🛒 En vente (${oth.length})</h3>`+(oth.length?oth.map(x=>{const s=v3Stk(x.st),have=alb().have[x.st]||0;return s?`<div class="card"><div style="display:flex;gap:10px;align-items:center"><span style="font-size:38px">${s.e}</span><div style="flex:1"><b>${esc(s.fr)}</b> <small>${STK_RN[s.r]}</small><br><small>par ${esc(x.sn||"?")} · <b>${x.qty}</b> restant(s)${have?" · tu en as "+have:""}</small></div><button class="btn sm" style="width:auto;margin:0" onclick="mkBuy('${x.id}')">${x.price} pts</button></div></div>`:""}).join(""):`<div class="card">Rien en vente pour le moment.</div>`)
 return h+`<button class="btn w" onclick="MK.l=null;MK.err='';render()">🔄 Actualiser</button>`}
function vMkSell(){const a=alb(),own=STK.filter(s=>a.have[s.id]),s=MK.sel&&v3Stk(MK.sel);
 let h=`<button class="btn w sm" onclick="view=vMarket;render()">← Marché</button><h2>➕ Vendre</h2>`;
 if(!isPrem())return h+`<div class="card">La vente est réservée aux membres premium. Tu peux acheter librement !</div>`;
 h+=`<p style="font-size:13px">Choisis le sticker, puis la quantité et le prix par pièce. Les pièces mises en vente sortent de ton album ; tu peux les retirer à tout moment.</p><div class="sg">${own.map(x=>`<div class="stk r-${x.r}" style="${MK.sel===x.id?"outline:3px solid #ff5fa2":""}" onclick="MK.sel='${x.id}';render()"><div class="se">${x.e}</div><small>${x.fr} ×${a.have[x.id]}</small></div>`).join("")||"<small>Ton album est vide.</small>"}</div>`;
 if(s)h+=`<div class="card"><b>${s.e} ${s.fr}</b> (${STK_RN[s.r]}) · prix max ${MK_MAX[s.r]} pts<br><button class="btn" onclick="mkSell()">📦 Mettre en vente</button><small>Tu recevras 90 % du prix à chaque vente.</small></div>`;
 return h}
async function mkSell(){const id=MK.sel,s=v3Stk(id),a=alb();if(!s||!isPrem())return;
 const mine=(MK.l||[]).filter(x=>x.seller===myUid()&&x.qty>0).length;if(mine>=5)return toast("5 annonces maximum");
 const q=parseInt(prompt("Combien de pièces mettre en vente ? (1 à "+Math.min(20,a.have[id]||0)+")"),10);if(!(q>=1)||q>(a.have[id]||0)||q>20)return toast("Quantité invalide");
 const p=parseInt(prompt("Prix par pièce en points (1 à "+MK_MAX[s.r]+") :"),10);if(!(p>=1)||p>MK_MAX[s.r])return toast("Prix invalide");
 try{await Cloud.mkCreate(id,q,p)}catch(e){return toast("Mise en vente impossible (règles publiées ?)")}
 a.have[id]-=q;if(!a.have[id])delete a.have[id];save();MK.msg="📦 "+q+" × "+s.fr+" en vente à "+p+" pts !";MK.l=null;view=vMarket;FX.sound("win");render()}
async function mkCancel(id){const x=(MK.l||[]).find(y=>y.id===id);if(!x||x.seller!==myUid())return;if(!confirm("Retirer cette annonce ?"))return;
 try{await Cloud.mkDel(id)}catch(e){return toast("Impossible de retirer")}
 const a=alb();if(x.qty>0)a.have[x.st]=(a.have[x.st]||0)+x.qty;save();MK.msg="Annonce retirée, stickers rendus.";MK.l=null;render()}
async function mkBuy(id){const x=(MK.l||[]).find(y=>y.id===id);if(!x||x.seller===myUid())return;const s=v3Stk(x.st);if(!s)return;
 if(mkBuyLeft()<1)return toast("Limite de 10 achats par jour atteinte");if(S.pts<x.price)return toast("Il te manque "+(x.price-S.pts)+" pts");
 if(!confirm("Acheter "+s.e+" "+s.fr+" pour "+x.price+" pts ?"))return;
 try{await Cloud.mkTake(id)}catch(e){MK.msg="Trop tard, plus de stock !";MK.l=null;return render()}
 S.pts-=x.price;const a=alb(),v=v3S();const had=a.have[x.st];a.have[x.st]=(had||0)+1;if(v.bd!==today()){v.bd=today();v.bn=0}v.bn++;save();
 try{await Cloud.mkSale(x.seller,x.st,mkTax(x.price))}catch(e){try{await Cloud.mkSale(x.seller,x.st,mkTax(x.price))}catch(e2){}}
 MK.msg="✅ "+s.e+" "+s.fr+" ajouté à ton album !";MK.l=null;FX.sound("win");FX.burst("big");render()}
async function mkCash(id){const x=(MK.s||[]).find(y=>y.id===id);if(!x)return;try{await Cloud.mkSaleDel(id)}catch(e){return toast("Impossible d'encaisser (connexion ?)")}
 S.pts+=x.amt;save();MK.s=MK.s.filter(y=>y.id!==id);MK.todo=MK.s.length;MK.msg="💰 +"+x.amt+" pts encaissés !";FX.sound("win");render()}

async function mkPoll(){if(!mkOn())return;try{MK.s=await Cloud.mkSales();MK.todo=MK.s.length}catch(e){}}
