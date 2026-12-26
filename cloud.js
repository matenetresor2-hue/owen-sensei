// ===== OTAKU ZONE — comptes & sauvegarde en ligne (Firebase) =====
import{initializeApp}from"https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import{getAuth,onAuthStateChanged,signInWithPopup,GoogleAuthProvider,signInWithEmailAndPassword,createUserWithEmailAndPassword,sendPasswordResetEmail,signOut,deleteUser}from"https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import{getFirestore,doc,getDoc,setDoc,deleteDoc,serverTimestamp,Timestamp,onSnapshot,addDoc,updateDoc,collection,query,orderBy,limit,where,getDocs,getCountFromServer,arrayUnion,arrayRemove,increment,startAfter,deleteField}from"https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
const app=initializeApp({apiKey:"AIzaSyCGYTlvc5I54ScRxwgE3l67PMiYNStKAEY",authDomain:"owen-sensei.firebaseapp.com",projectId:"owen-sensei",storageBucket:"owen-sensei.firebasestorage.app",messagingSenderId:"493078339224",appId:"1:493078339224:web:cbbcf675307aeeedf87aed"});
const auth=getAuth(app),db=getFirestore(app);auth.languageCode="fr";
const err=e=>({"auth/invalid-credential":"E-mail ou mot de passe incorrect","auth/wrong-password":"Mot de passe incorrect","auth/user-not-found":"Compte introuvable","auth/email-already-in-use":"Cet e-mail a déjà un compte","auth/weak-password":"Mot de passe trop court (6 caractères minimum)","auth/invalid-email":"E-mail invalide","auth/popup-closed-by-user":"Connexion annulée","auth/network-request-failed":"Pas de connexion internet","auth/too-many-requests":"Trop d'essais, réessaie plus tard","auth/requires-recent-login":"Reconnecte-toi puis réessaie"}[e&&e.code]||"Erreur : "+(e&&e.code||e));
const cref=r=>r&&r!=="general"?collection(db,"chatx",r,"m"):collection(db,"chat"),cdoc=(r,id)=>r&&r!=="general"?doc(db,"chatx",r,"m",id):doc(db,"chat",id);
const mref=p=>p.startsWith("g_")?collection(db,"groups",p,"msgs"):collection(db,"friends",p,"msgs"),mdoc=(p,id)=>p.startsWith("g_")?doc(db,"groups",p,"msgs",id):doc(db,"friends",p,"msgs",id),pdoc=p=>p.startsWith("g_")?doc(db,"groups",p):doc(db,"friends",p);
let timer=null,status="";
const setStatus=s=>{status=s;window.render&&window.view===window.vSettings&&window.render()};
async function push(){const u=auth.currentUser;if(!u)return;
 try{const S=window.S;const wk=window.weekId();
  await setDoc(doc(db,"users",u.uid),{pseudo:String(S.name).slice(0,16),total:S.total,weekId:S.wk===wk?S.wk:wk,weekPts:S.wk===wk?(S.wp||0):0,streak:S.streak,mascot:S.eq.mascot,badge:S.eq.badge||"",frame:S.eq.frame||"",bg:S.eq.bg||"",public:S.public!==false,data:JSON.stringify(S),updatedAt:serverTimestamp()});
  const pub={pseudo:String(S.name).slice(0,16),streak:S.streak,mascot:S.eq.mascot,badge:(S.slots&&S.slots[0])||"",badges:(S.slots||[]).filter(Boolean).slice(0,6),frame:S.eq.frame||"",bg:S.eq.bg||"",photo:(S.usePhoto&&S.photo)?S.photo:""};try{if(window.v3Pub)Object.assign(pub,window.v3Pub())}catch(e){};
  const wp=S.wk===wk?(S.wp||0):0;
  if(S.public!==false&&!S.banned){await setDoc(doc(db,"board",u.uid),{...pub,total:S.total,updatedAt:serverTimestamp()});
   await setDoc(doc(db,"weekly",wk,"players",u.uid),{...pub,pts:wp,updatedAt:serverTimestamp()})}
  else{await deleteDoc(doc(db,"board",u.uid)).catch(()=>{});await deleteDoc(doc(db,"weekly",wk,"players",u.uid)).catch(()=>{})}
  setStatus("✅ Sauvegardé en ligne")}catch(e){setStatus("⚠️ Sauvegarde impossible (hors ligne ?)")}}
async function pull(u){try{const S=window.S;S.banned=false;try{S.banned=(await getDoc(doc(db,"banned",u.uid))).exists()}catch(_){}
  const r=await getDoc(doc(db,"users",u.uid));
  if(r.exists()){let c={};try{c=JSON.parse(r.data().data)}catch(_){}
   if((c.total||0)>=S.total){Object.assign(S,c);window.save(true);window.toast("☁️ Progression récupérée !")}
   else{window.toast("☁️ Ta progression de ce téléphone est envoyée");await push()}}
  else{if(!S.name||S.name==="Otaku")S.name="Otaku"+Math.floor(1000+Math.random()*9000);window.save(true);
   await setDoc(doc(db,"members",u.uid),{at:serverTimestamp()});await push();window.toast("🎉 Compte créé !")}
  await push()}catch(e){setStatus("⚠️ Impossible de joindre le serveur")}}
window.Cloud={ready:true,
 user:()=>auth.currentUser,status:()=>status,
 schedule(){if(!auth.currentUser)return;clearTimeout(timer);timer=setTimeout(push,4000)},
 push,
 async tttCreate(to){const u=auth.currentUser;const r=await addDoc(collection(db,"ttt"),{x:u.uid,o:to.uid,players:[u.uid,to.uid],xn:String(window.S.name).slice(0,16),on:String(to.pseudo).slice(0,16),b:"---------",t:"X",st:"wait",res:"",ff:false,upd:serverTimestamp(),created:serverTimestamp()});return r.id},
 tttQ(){return query(collection(db,"ttt"),where("players","array-contains",auth.currentUser.uid),limit(30))},
 async tttList(){const s=await getDocs(this.tttQ());return s.docs.map(d=>({id:d.id,...d.data({serverTimestamps:"estimate"})}))},
 tttWatch(cb){return onSnapshot(this.tttQ(),s=>cb(s.docs.map(d=>({id:d.id,...d.data({serverTimestamps:"estimate"})}))),e=>cb(null,e))},
 tttGame(id,cb){return onSnapshot(doc(db,"ttt",id),s=>cb(s.exists()?{id:s.id,...s.data({serverTimestamps:"estimate"})}:null),e=>cb(null,e))},
 async tttUpdate(id,p){await updateDoc(doc(db,"ttt",id),{...p,upd:serverTimestamp()})},
 async roomCreate(game,cat){const u=auth.currentUser,L="ABCDEFGHJKLMNPQRSTUVWXYZ";for(let k=0;k<6;k++){const code=Array.from({length:4},()=>L[Math.floor(Math.random()*L.length)]).join("");
  try{const ref=doc(db,"rooms",code);if((await getDoc(ref)).exists())continue;await setDoc(ref,{code,host:u.uid,game,cat,st:"lobby",players:[u.uid],names:{[u.uid]:String(window.S.name).slice(0,16)},inv:[],rd:0,card:"",tt:"",turn:"",ch:"",ph:"",votes:{},react:{},lives:{},win:"",upd:serverTimestamp(),created:serverTimestamp()});return code}catch(e){if(k===5)throw e}}throw new Error("code")},
 async roomGet(code){const s=await getDoc(doc(db,"rooms",code));return s.exists()?{id:s.id,...s.data({serverTimestamps:"estimate"})}:null},
 async roomJoin(code){const u=auth.currentUser;await updateDoc(doc(db,"rooms",code),{players:arrayUnion(u.uid),["names."+u.uid]:String(window.S.name).slice(0,16),upd:serverTimestamp()})},
 async roomLeave(code){await updateDoc(doc(db,"rooms",code),{players:arrayRemove(auth.currentUser.uid),upd:serverTimestamp()})},
 async roomUpdate(code,p){await updateDoc(doc(db,"rooms",code),{...p,upd:serverTimestamp()})},
 async roomInvite(code,uid){await updateDoc(doc(db,"rooms",code),{inv:arrayUnion(uid),upd:serverTimestamp()})},
 roomListen(code,cb){return onSnapshot(doc(db,"rooms",code),s=>cb(s.exists()?{id:s.id,...s.data({serverTimestamps:"estimate"})}:null),e=>cb(null,e))},
 async roomList(){const u=auth.currentUser.uid;const[a,b]=await Promise.all([getDocs(query(collection(db,"rooms"),where("players","array-contains",u),limit(15))),getDocs(query(collection(db,"rooms"),where("inv","array-contains",u),limit(15)))]);const m={};[...a.docs,...b.docs].forEach(d=>m[d.id]={id:d.id,...d.data({serverTimestamps:"estimate"})});return Object.values(m)},
 async duelCreate(g,to){const u=auth.currentUser;const r=await addDoc(collection(db,"duels"),{g,x:u.uid,o:to.uid,players:[u.uid,to.uid],xn:String(window.S.name).slice(0,16),on:String(to.pseudo).slice(0,16),b:g==="c4"?".".repeat(42):"",t:"X",st:"wait",res:"",ff:false,rd:0,px:"",po:"",sx:0,so:0,lp:"",kx:0,ko:0,upd:serverTimestamp(),created:serverTimestamp()});return r.id},
 duelQ(){return query(collection(db,"duels"),where("players","array-contains",auth.currentUser.uid),limit(30))},
 async duelList(){const s=await getDocs(this.duelQ());return s.docs.map(d=>({id:d.id,...d.data({serverTimestamps:"estimate"})}))},
 duelWatch(cb){return onSnapshot(this.duelQ(),s=>cb(s.docs.map(d=>({id:d.id,...d.data({serverTimestamps:"estimate"})}))),e=>cb(null,e))},
 duelGame(id,cb){return onSnapshot(doc(db,"duels",id),s=>cb(s.exists()?{id:s.id,...s.data({serverTimestamps:"estimate"})}:null),e=>cb(null,e))},
 async duelUpdate(id,p){await updateDoc(doc(db,"duels",id),{...p,upd:serverTimestamp()})},
 dmPid(a,b){return a<b?a+"_"+b:b+"_"+a},
 async dmReq(to){const u=auth.currentUser,a=u.uid<to.uid?u.uid:to.uid,b=u.uid<to.uid?to.uid:u.uid,me=String(window.S.name).slice(0,16),he=String(to.pseudo).slice(0,16);
  await setDoc(doc(db,"friends",a+"_"+b),{a,b,players:[a,b],an:a===u.uid?me:he,bn:a===u.uid?he:me,st:"pending",from:u.uid,lm:"",lt:0,lf:"",ra:0,rb:0,created:serverTimestamp(),upd:serverTimestamp()})},
 dmQ(){return query(collection(db,"friends"),where("players","array-contains",auth.currentUser.uid),limit(120))},
 async dmList(){const s=await getDocs(this.dmQ());return s.docs.map(d=>({id:d.id,...d.data({serverTimestamps:"estimate"})}))},
 dmWatch(cb){return onSnapshot(this.dmQ(),s=>cb(s.docs.map(d=>({id:d.id,...d.data({serverTimestamps:"estimate"})}))),e=>cb(null,e))},
 async dmAccept(id){await updateDoc(doc(db,"friends",id),{st:"ok",upd:serverTimestamp()})},
 async dmRemove(id){await deleteDoc(doc(db,"friends",id))},
 async dmBlock(uid,name,pid){const u=auth.currentUser;await setDoc(doc(db,"blocks",u.uid+"_"+uid),{by:u.uid,to:uid,name:String(name).slice(0,16),at:serverTimestamp()});await deleteDoc(doc(db,"friends",pid)).catch(()=>{})},
 async dmBlocks(){const s=await getDocs(query(collection(db,"blocks"),where("by","==",auth.currentUser.uid),limit(100)));return s.docs.map(d=>d.data())},
 async dmUnblock(uid){await deleteDoc(doc(db,"blocks",auth.currentUser.uid+"_"+uid))},
 async dmIsBanned(uid){return (await getDoc(doc(db,"banpub",uid))).exists()},
 dmMsgs(pid,cb){return onSnapshot(query(mref(pid),orderBy("at","desc"),limit(60)),s=>cb(s.docs.map(d=>({id:d.id,...d.data({serverTimestamps:"estimate"})})).reverse()),e=>cb(null,e))},
 async dmSend(pid,m){const u=auth.currentUser,g=pid.startsWith("g_");const d={from:u.uid,text:String(m.text).slice(0,300),stk:String(m.stk).slice(0,12),rt:String(m.rt).slice(0,60),rn:String(m.rn).slice(0,16),at:serverTimestamp(),exp:Timestamp.fromMillis(Date.now()+30*864e5)};if(g)d.fn=String(window.S.name).slice(0,16);if(m.ph)d.ph=String(m.ph).slice(0,55000);
  await addDoc(mref(pid),d);await updateDoc(pdoc(pid),{lm:String(m.prev).slice(0,40),lt:Date.now(),lf:u.uid,upd:serverTimestamp()})},
 async dmRead(pid,isA){if(pid.startsWith("g_"))await updateDoc(doc(db,"groups",pid),{["r."+auth.currentUser.uid]:Date.now(),upd:serverTimestamp()});else await updateDoc(doc(db,"friends",pid),{[isA?"ra":"rb"]:Date.now(),upd:serverTimestamp()})},
 async grList(){const u=auth.currentUser.uid;const [a,b]=await Promise.all([getDocs(query(collection(db,"groups"),where("members","array-contains",u),limit(40))),getDocs(query(collection(db,"groups"),where("inv","array-contains",u),limit(20)))]);const m={};[...a.docs,...b.docs].forEach(d=>m[d.id]={id:d.id,...d.data({serverTimestamps:"estimate"})});return Object.values(m)},
 async grCreate(name,inv){const u=auth.currentUser,id="g_"+Math.random().toString(36).slice(2,12),mn={};mn[u.uid]=String(window.S.name).slice(0,16);inv.forEach(p=>mn[p.uid]=String(p.name).slice(0,16));await setDoc(doc(db,"groups",id),{name:String(name).slice(0,24),owner:u.uid,members:[u.uid],inv:inv.map(p=>p.uid),mn,lm:"",lt:0,lf:"",r:{},created:serverTimestamp(),upd:serverTimestamp()});return id},
 async grAccept(id){const u=auth.currentUser.uid;await updateDoc(doc(db,"groups",id),{members:arrayUnion(u),inv:arrayRemove(u),upd:serverTimestamp()})},
 async grDecline(id){await updateDoc(doc(db,"groups",id),{inv:arrayRemove(auth.currentUser.uid),upd:serverTimestamp()})},
 async grLeave(id){await updateDoc(doc(db,"groups",id),{members:arrayRemove(auth.currentUser.uid),upd:serverTimestamp()})},
 async grInvite(id,l){const d={inv:arrayUnion(...l.map(p=>p.uid)),upd:serverTimestamp()};l.forEach(p=>d["mn."+p.uid]=String(p.name).slice(0,16));await updateDoc(doc(db,"groups",id),d)},
 async grDelete(id){await deleteDoc(doc(db,"groups",id))},
 async dmDelMsg(pid,id){await deleteDoc(mdoc(pid,id))},
 async dmReport(pid,m,name){const u=auth.currentUser;await setDoc(doc(db,"dmreports",u.uid+"_"+m.id),{by:u.uid,pid,mid:m.id,from:m.from,fromName:String(name).slice(0,16),text:String(m.text).slice(0,300),stk:String(m.stk).slice(0,12),at:serverTimestamp()})},
 async dmReports(){const r=await getDocs(query(collection(db,"dmreports"),orderBy("at","desc"),limit(50)));return r.docs.map(d=>({id:d.id,...d.data()}))},
 async dmDismiss(id){await deleteDoc(doc(db,"dmreports",id))},
 async postCreate(p){const u=auth.currentUser,S=window.S;await addDoc(collection(db,"posts"),{uid:u.uid,pseudo:String(S.name).slice(0,16),mascot:S.eq.mascot,ph:(S.usePhoto&&S.photo)?S.photo:"",text:String(p.text).slice(0,300),photo:String(p.photo||""),vid:String(p.vid||"").slice(0,200),lk:[],cc:0,at:serverTimestamp(),exp:Timestamp.fromMillis(Date.now()+30*864e5)})},
 async feed(after){const q=after?query(collection(db,"posts"),orderBy("at","desc"),startAfter(after),limit(10)):query(collection(db,"posts"),orderBy("at","desc"),limit(10));const s=await getDocs(q);return{list:s.docs.map(d=>({id:d.id,...d.data({serverTimestamps:"estimate"})})),last:s.docs.length?s.docs[s.docs.length-1]:after}},
 async myPosts(){const s=await getDocs(query(collection(db,"posts"),where("uid","==",auth.currentUser.uid),limit(15)));return s.docs.map(d=>({id:d.id,...d.data()}))},
 async token(){return auth.currentUser.getIdToken()},
 async postGet(id){const s=await getDoc(doc(db,"posts",id));return s.exists()?{id:s.id,...s.data({serverTimestamps:"estimate"})}:null},
 async postLike(id,on){const u=auth.currentUser.uid;await updateDoc(doc(db,"posts",id),{lk:on?arrayUnion(u):arrayRemove(u)})},
 async postDelete(id){await deleteDoc(doc(db,"posts",id))},
 async comments(id){const s=await getDocs(query(collection(db,"posts",id,"comments"),orderBy("at","asc"),limit(100)));return s.docs.map(d=>({id:d.id,...d.data({serverTimestamps:"estimate"})}))},
 async commentAdd(id,text){const u=auth.currentUser;await addDoc(collection(db,"posts",id,"comments"),{uid:u.uid,pseudo:String(window.S.name).slice(0,16),text:String(text).slice(0,200),at:serverTimestamp()});await updateDoc(doc(db,"posts",id),{cc:increment(1)}).catch(()=>{})},
 async commentDel(id,cid){await deleteDoc(doc(db,"posts",id,"comments",cid));await updateDoc(doc(db,"posts",id),{cc:increment(-1)}).catch(()=>{})},
 async postReport(r){const u=auth.currentUser;await setDoc(doc(db,"postreports",u.uid+"_"+r.pid+(r.cid?"_"+r.cid:"")),{by:u.uid,pid:r.pid,cid:r.cid,author:r.author,authorName:String(r.authorName).slice(0,16),text:String(r.text).slice(0,300),hasPhoto:!!r.hasPhoto,hasVid:!!r.hasVid,at:serverTimestamp()})},
 async postReports(){const r=await getDocs(query(collection(db,"postreports"),orderBy("at","desc"),limit(50)));return r.docs.map(d=>({id:d.id,...d.data()}))},
 async postDismiss(id){await deleteDoc(doc(db,"postreports",id))},
 async giftSend(to,item,msg){const u=auth.currentUser;const r=await addDoc(collection(db,"gifts"),{from:u.uid,fromPseudo:String(window.S.name).slice(0,16),to:to.uid,toPseudo:String(to.pseudo).slice(0,16),players:[u.uid,to.uid],item:String(item),msg:String(msg).slice(0,100),status:"pending",refunded:false,exp:Date.now()+7*864e5,created:serverTimestamp()});return r.id},
 async sgSend(to,st){const u=auth.currentUser;await addDoc(collection(db,"sgifts"),{from:u.uid,to:to.uid,players:[u.uid,to.uid],st:String(st).slice(0,4),fn:String(window.S.name).slice(0,16),at:serverTimestamp()})},
 async sgList(){const u=auth.currentUser;const r=await getDocs(query(collection(db,"sgifts"),where("players","array-contains",u.uid),limit(60)));return r.docs.map(d=>({id:d.id,...d.data()}))},
 async sgDel(id){await deleteDoc(doc(db,"sgifts",id))},
 async mkList(){const r=await getDocs(query(collection(db,"market"),orderBy("at","desc"),limit(80)));return r.docs.map(d=>({id:d.id,...d.data()}))},
 async mkCreate(st,qty,price){const u=auth.currentUser;await addDoc(collection(db,"market"),{seller:u.uid,sn:String(window.S.name).slice(0,16),st:String(st).slice(0,4),qty,price,at:serverTimestamp()})},
 async mkTake(id){await updateDoc(doc(db,"market",id),{qty:increment(-1)})},
 async mkDel(id){await deleteDoc(doc(db,"market",id))},
 async mkSale(to,st,amt){const u=auth.currentUser;await addDoc(collection(db,"msales"),{from:u.uid,to,bn:String(window.S.name).slice(0,16),st:String(st).slice(0,4),amt,at:serverTimestamp()})},
 async mkSales(){const u=auth.currentUser;const r=await getDocs(query(collection(db,"msales"),where("to","==",u.uid),limit(60)));return r.docs.map(d=>({id:d.id,...d.data()}))},
 async mkSaleDel(id){await deleteDoc(doc(db,"msales",id))},
 async gifts(){const u=auth.currentUser;const r=await getDocs(query(collection(db,"gifts"),where("players","array-contains",u.uid),limit(100)));return r.docs.map(d=>({id:d.id,...d.data()}))},
 async giftUpdate(id,data){await updateDoc(doc(db,"gifts",id),data)},
 chatListen(cb,room){return onSnapshot(query(cref(room),orderBy("at","desc"),limit(50)),s=>cb(s.docs.map(d=>({id:d.id,...d.data({serverTimestamps:"estimate"})})).reverse()),e=>cb(null,e))},
 async chatSend(m,room){const u=auth.currentUser;await addDoc(cref(room),{uid:u.uid,pseudo:String(window.S.name).slice(0,16),mascot:window.S.eq.mascot,badge:window.S.eq.badge||"",rank:String(m.rank).slice(0,12),text:String(m.text).slice(0,200),at:serverTimestamp(),expireAt:Timestamp.fromMillis(Date.now()+7*864e5)})},
 async chatEdit(id,t,room){await updateDoc(cdoc(room,id),{text:String(t).slice(0,200),ed:true})},
 async chatReact(id,e,room){await updateDoc(cdoc(room,id),{["rx."+auth.currentUser.uid]:e||deleteField()})},
 async dmEdit(pid,id,t){await updateDoc(mdoc(pid,id),{text:String(t).slice(0,300),ed:true})},
 async dmReact(pid,id,e){await updateDoc(mdoc(pid,id),{["rx."+auth.currentUser.uid]:e||deleteField()})},
 async chatDelete(id,room){await deleteDoc(cdoc(room,id))},
 async chatMeta(room){const s=await getDoc(doc(db,"chatmeta",room));return s.exists()?s.data():{}},
 async chatMetaSet(room,o){await setDoc(doc(db,"chatmeta",room),o,{merge:true})},
 async chatReport(m){const u=auth.currentUser;try{await setDoc(doc(db,"chatreports",u.uid+"_"+m.id),{room:String(m.room||"general").slice(0,10),cid:m.id,author:m.uid,pseudo:String(m.pseudo).slice(0,16),text:String(m.text).slice(0,200),by:u.uid,at:serverTimestamp()});return""}catch(e){return e&&e.code==="permission-denied"?"Déjà signalé (merci !)":err(e)}},
 async chatReports(){const r=await getDocs(query(collection(db,"chatreports"),orderBy("at","desc"),limit(50)));return r.docs.map(d=>({id:d.id,...d.data()}))},
 async chatDismiss(id){await deleteDoc(doc(db,"chatreports",id))},
 async isMuted(){const u=auth.currentUser;try{return(await getDoc(doc(db,"muted",u.uid))).exists()}catch(e){return false}},
 async mute(uid,pseudo){await setDoc(doc(db,"muted",uid),{pseudo:String(pseudo).slice(0,16),at:serverTimestamp()})},
 async unmute(uid){await deleteDoc(doc(db,"muted",uid))},
 async muted(){const r=await getDocs(query(collection(db,"muted"),limit(100)));return r.docs.map(d=>({id:d.id,...d.data()}))},
 async chatPurge(){const r=await getDocs(query(collection(db,"chat"),where("expireAt","<=",Timestamp.now()),limit(200)));await Promise.all(r.docs.map(d=>deleteDoc(d.ref)));return r.size},
 async chatClear(){const r=await getDocs(query(collection(db,"chat"),orderBy("at","desc"),limit(200)));await Promise.all(r.docs.map(d=>deleteDoc(d.ref)));return r.size},
 async myWeek(wk){const u=auth.currentUser;const r=await getDoc(doc(db,"weekly",wk,"players",u.uid));return r.exists()?r.data():null},
 async rankWeek(wk,val){const r=await getCountFromServer(query(collection(db,"weekly",wk,"players"),where("pts",">",val)));return r.data().count+1},
 async claim(wk,rank,prize){const u=auth.currentUser;try{await setDoc(doc(db,"claims",u.uid+"_"+wk),{wk,rank,prize:String(prize).slice(0,30),at:serverTimestamp()});return""}catch(e){return e&&e.code==="permission-denied"?"dup":err(e)}},
 async name(uid){const s=await getDoc(doc(db,"board",uid));return s.exists()?s.data().pseudo:null},
 async search(t){t=String(t).trim();if(t.length<2)return[];const lo=t.toLowerCase(),cap=lo.charAt(0).toUpperCase()+lo.slice(1);const vs=[...new Set([t,lo,cap,t.toUpperCase()])];const seen={},out=[];
  for(const v of vs){try{const r=await getDocs(query(collection(db,"board"),where("pseudo",">=",v),where("pseudo","<=",v+"\uf8ff"),orderBy("pseudo"),limit(10)));r.docs.forEach(d=>{if(!seen[d.id]){seen[d.id]=1;out.push({uid:d.id,...d.data()})}})}catch(e){if(v===t)throw e}}
  const q=lo;return out.filter(p=>String(p.pseudo).toLowerCase().startsWith(q)).slice(0,12)},
 async newChallenge(to,qs){const u=auth.currentUser;const r=await addDoc(collection(db,"challenges"),{from:u.uid,fromPseudo:String(window.S.name).slice(0,16),to:to.uid,toPseudo:String(to.pseudo).slice(0,16),players:[u.uid,to.uid],qs,fromScore:null,fromTime:null,toScore:null,toTime:null,status:"pending",winner:"",claimedFrom:false,claimedTo:false,exp:Date.now()+48*36e5,created:serverTimestamp()});return r.id},
 async challenges(){const u=auth.currentUser;const r=await getDocs(query(collection(db,"challenges"),where("players","array-contains",u.uid),limit(60)));return r.docs.map(d=>({id:d.id,...d.data()}))},
 async chUpdate(id,data){await updateDoc(doc(db,"challenges",id),data)},
 async report(uid,pseudo,why){const u=auth.currentUser;try{await setDoc(doc(db,"reports",u.uid+"_"+uid),{target:uid,pseudo:String(pseudo).slice(0,16),by:u.uid,why:String(why).slice(0,40),at:serverTimestamp()});return""}catch(e){return e&&e.code==="permission-denied"?"Déjà signalé (merci !)":err(e)}},
 async reports(){const r=await getDocs(query(collection(db,"reports"),orderBy("at","desc"),limit(50)));return r.docs.map(d=>({id:d.id,...d.data()}))},
 async dismiss(id){await deleteDoc(doc(db,"reports",id))},
 async ban(uid,pseudo){await setDoc(doc(db,"banned",uid),{pseudo:String(pseudo).slice(0,16),at:serverTimestamp()});await setDoc(doc(db,"banpub",uid),{at:serverTimestamp()}).catch(()=>{});
  await deleteDoc(doc(db,"board",uid)).catch(()=>{});await deleteDoc(doc(db,"weekly",window.weekId(),"players",uid)).catch(()=>{})},
 async unban(uid){await deleteDoc(doc(db,"banned",uid));await deleteDoc(doc(db,"banpub",uid)).catch(()=>{})},
 async bans(){const r=await getDocs(query(collection(db,"banned"),limit(100)));return r.docs.map(d=>({id:d.id,...d.data()}))},
 async top(kind){const wk=window.weekId();const col=kind==="week"?collection(db,"weekly",wk,"players"):collection(db,"board");
  const f=kind==="week"?"pts":"total";const r=await getDocs(query(col,orderBy(f,"desc"),limit(50)));
  return r.docs.map(d=>({uid:d.id,...d.data()}))},
 async members(){const r=await getCountFromServer(collection(db,"members"));return r.data().count},
 async rankOf(kind,val){const wk=window.weekId();const col=kind==="week"?collection(db,"weekly",wk,"players"):collection(db,"board");
  const r=await getCountFromServer(query(col,where(kind==="week"?"pts":"total",">",val)));return r.data().count+1},
 async google(){try{await signInWithPopup(auth,new GoogleAuthProvider());return""}catch(e){return err(e)}},
 async login(m,p){try{await signInWithEmailAndPassword(auth,m,p);return""}catch(e){return err(e)}},
 async signup(m,p){try{await createUserWithEmailAndPassword(auth,m,p);return""}catch(e){return err(e)}},
 async reset(m){try{await sendPasswordResetEmail(auth,m);return""}catch(e){return err(e)}},
 async logout(){await signOut(auth);status=""},
 async remove(){const u=auth.currentUser;try{await deleteDoc(doc(db,"users",u.uid));await deleteDoc(doc(db,"board",u.uid)).catch(()=>{});await deleteDoc(doc(db,"weekly",window.weekId(),"players",u.uid)).catch(()=>{});await deleteDoc(doc(db,"members",u.uid));await deleteUser(u);return""}catch(e){return err(e)}}};
onAuthStateChanged(auth,async u=>{window.CU=u;window.CUready=true;if(u)await pull(u);window.render&&window.render();if(u&&window.loadCh)window.loadCh(true);if(u&&window.checkReward)window.checkReward();if(u&&window.loadGifts)window.loadGifts(true);if(u&&window.loadTtt)window.loadTtt(true);if(u&&window.loadRoomInv)window.loadRoomInv(true);if(u&&window.loadDuels)window.loadDuels(true);if(u&&window.loadFriends)window.loadFriends(true)});
window.dispatchEvent(new Event("cloud-ready"));
