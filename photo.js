/* Photos perso : photo de profil + décor depuis la galerie (les mascottes restent disponibles) */
const PH_AV=88,PH_AV_MAX=7000,PH_BG=720,PH_BG_MAX=150000;
let _bgCache=null;
const customBg=()=>{if(!S.useBg)return"";if(_bgCache===null){try{_bgCache=localStorage.getItem(K+"_bg")||""}catch(e){_bgCache=""}}return _bgCache};
const photoImg=src=>`<img class="ph" src="${src}" alt="">`;
function imgCompress(file,max,q,limit,square){return new Promise((ok,ko)=>{const fr=new FileReader();fr.onerror=()=>ko("Lecture impossible");
 fr.onload=()=>{const im=new Image();im.onerror=()=>ko("Image illisible");im.onload=()=>{
  const c=document.createElement("canvas"),x=c.getContext("2d");let sx=0,sy=0,sw=im.width,sh=im.height,w,h;
  if(square){const m=Math.min(sw,sh);sx=(sw-m)/2;sy=(sh-m)/2;sw=sh=m;w=h=max}else{const k=Math.min(1,max/Math.max(sw,sh));w=Math.round(sw*k);h=Math.round(sh*k)}
  c.width=w;c.height=h;x.fillStyle="#fff";x.fillRect(0,0,w,h);x.drawImage(im,sx,sy,sw,sh,0,0,w,h);
  let qq=q,out=c.toDataURL("image/jpeg",qq);while(out.length>limit&&qq>.3){qq-=.1;out=c.toDataURL("image/jpeg",qq)}
  out.length>limit?ko("Image trop lourde"):ok(out)};im.src=fr.result};fr.readAsDataURL(file)})}
function pickImg(cb){const i=document.createElement("input");i.type="file";i.accept="image/*";i.onchange=()=>{if(i.files&&i.files[0])cb(i.files[0])};i.click()}
function photoPick(){if(!S.photoOk&&!confirm("Ta photo sera visible par tous les joueurs connectés (classement, profil). Utilise une photo qui te convient : pas de contenu choquant, ni de photo d'une autre personne sans son accord. Les profils peuvent être signalés. Continuer ?"))return;
 pickImg(async f=>{try{const d=await imgCompress(f,PH_AV,.75,PH_AV_MAX,true);if(JSON.stringify(S).length+d.length>27000)return toast("Trop de données sur ton profil, impossible d'ajouter la photo");
  S.photo=d;S.usePhoto=true;S.photoOk=true;save();toast("📷 Photo enregistrée !");FX.sound("ok");render()}catch(e){toast(typeof e==="string"?e:"Photo impossible")}})}
function photoRemove(){delete S.photo;S.usePhoto=false;save();render()}
function photoUse(v){S.usePhoto=!!v&&!!S.photo;save();render()}
function bgPick(){pickImg(async f=>{try{const d=await imgCompress(f,PH_BG,.7,PH_BG_MAX,false);localStorage.setItem(K+"_bg",d);_bgCache=d;S.useBg=true;save(true);toast("🖼️ Décor enregistré !");FX.sound("ok");render()}catch(e){toast(typeof e==="string"?e:"Décor impossible (stockage plein ?)")}})}
function bgRemove(){try{localStorage.removeItem(K+"_bg")}catch(e){}_bgCache="";S.useBg=false;save(true);render()}
function bgUse(v){S.useBg=!!v&&!!(localStorage.getItem(K+"_bg"));_bgCache=null;save(true);render()}
function vPhotoCard(){const hasBg=!!localStorage.getItem(K+"_bg");
 return`<div class="card"><b>📷 Photos perso</b><p style="font-size:12px;margin:.3em 0;opacity:.75">Tes mascottes ne disparaissent pas : choisis simplement ce que tu préfères afficher.</p>
 <div style="display:flex;gap:10px;align-items:center;margin:8px 0"><div class="avatar" style="width:64px;height:64px;font-size:34px;flex:none">${S.photo?photoImg(S.photo):mascotImg(S.eq.mascot)}</div>
 <div style="flex:1"><button class="btn sm" style="margin:0 0 4px" onclick="photoPick()">📷 ${S.photo?"Changer":"Choisir"} ma photo</button>${S.photo?`<button class="btn w sm" style="margin:0" onclick="photoRemove()">Retirer</button>`:""}</div></div>
 ${S.photo?`<div class="subtabs sm"><button class="${S.usePhoto?"":"on"}" onclick="photoUse(false)">🐱 Mascotte</button><button class="${S.usePhoto?"on":""}" onclick="photoUse(true)">📷 Ma photo</button></div>`:""}
 <hr style="border:0;border-top:1px solid #f3d3e3;margin:10px 0"><b>🖼️ Décor perso</b><p style="font-size:12px;margin:.3em 0;opacity:.75">Une photo de ta galerie en fond de ton accueil et de ton profil. Elle reste sur ce téléphone et tu es seul à la voir.</p>
 ${hasBg?`<div style="height:70px;border-radius:14px;background:url(${localStorage.getItem(K+"_bg")}) center/cover;margin:6px 0"></div>`:""}
 <button class="btn sm" style="margin:0 0 4px" onclick="bgPick()">🖼️ ${hasBg?"Changer":"Choisir"} mon décor</button>${hasBg?` <button class="btn w sm" style="margin:0" onclick="bgRemove()">Retirer</button>
 <div class="subtabs sm"><button class="${S.useBg?"":"on"}" onclick="bgUse(false)">🎀 Décor boutique</button><button class="${S.useBg?"on":""}" onclick="bgUse(true)">🖼️ Mon décor</button></div>`:""}</div>`}
