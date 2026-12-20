// ===== OWEN SENSEI — comptes & sauvegarde en ligne (Firebase) =====
import{initializeApp}from"https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import{getAuth,onAuthStateChanged,signInWithPopup,GoogleAuthProvider,signInWithEmailAndPassword,createUserWithEmailAndPassword,sendPasswordResetEmail,signOut,deleteUser}from"https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import{getFirestore,doc,getDoc,setDoc,deleteDoc,serverTimestamp}from"https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
const app=initializeApp({apiKey:"AIzaSyCGYTlvc5I54ScRxwgE3l67PMiYNStKAEY",authDomain:"owen-sensei.firebaseapp.com",projectId:"owen-sensei",storageBucket:"owen-sensei.firebasestorage.app",messagingSenderId:"493078339224",appId:"1:493078339224:web:cbbcf675307aeeedf87aed"});
const auth=getAuth(app),db=getFirestore(app);auth.languageCode="fr";
const err=e=>({"auth/invalid-credential":"E-mail ou mot de passe incorrect","auth/wrong-password":"Mot de passe incorrect","auth/user-not-found":"Compte introuvable","auth/email-already-in-use":"Cet e-mail a déjà un compte","auth/weak-password":"Mot de passe trop court (6 caractères minimum)","auth/invalid-email":"E-mail invalide","auth/popup-closed-by-user":"Connexion annulée","auth/network-request-failed":"Pas de connexion internet","auth/too-many-requests":"Trop d'essais, réessaie plus tard","auth/requires-recent-login":"Reconnecte-toi puis réessaie"}[e&&e.code]||"Erreur : "+(e&&e.code||e));
let timer=null,status="";
const setStatus=s=>{status=s;window.render&&!window.view&&window.tab==="me"&&window.render()};
async function push(){const u=auth.currentUser;if(!u)return;
 try{const S=window.S;const wk=window.weekId();
  await setDoc(doc(db,"users",u.uid),{pseudo:String(S.name).slice(0,16),total:S.total,weekId:S.wk===wk?S.wk:wk,weekPts:S.wk===wk?(S.wp||0):0,streak:S.streak,mascot:S.eq.mascot,badge:S.eq.badge||"",frame:S.eq.frame||"",bg:S.eq.bg||"",public:S.public!==false,data:JSON.stringify(S),updatedAt:serverTimestamp()});
  setStatus("✅ Sauvegardé en ligne")}catch(e){setStatus("⚠️ Sauvegarde impossible (hors ligne ?)")}}
async function pull(u){try{const r=await getDoc(doc(db,"users",u.uid));const S=window.S;
  if(r.exists()){let c={};try{c=JSON.parse(r.data().data)}catch(_){}
   if((c.total||0)>=S.total){Object.assign(S,c);window.save(true);window.toast("☁️ Progression récupérée !")}
   else{window.toast("☁️ Ta progression de ce téléphone est envoyée");await push()}}
  else{if(!S.name||S.name==="Otaku")S.name="Otaku"+Math.floor(1000+Math.random()*9000);window.save(true);
   await setDoc(doc(db,"members",u.uid),{at:serverTimestamp()});await push();window.toast("🎉 Compte créé !")}
  setStatus("✅ Sauvegardé en ligne")}catch(e){setStatus("⚠️ Impossible de joindre le serveur")}}
window.Cloud={ready:true,
 user:()=>auth.currentUser,status:()=>status,
 schedule(){if(!auth.currentUser)return;clearTimeout(timer);timer=setTimeout(push,4000)},
 push,
 async google(){try{await signInWithPopup(auth,new GoogleAuthProvider());return""}catch(e){return err(e)}},
 async login(m,p){try{await signInWithEmailAndPassword(auth,m,p);return""}catch(e){return err(e)}},
 async signup(m,p){try{await createUserWithEmailAndPassword(auth,m,p);return""}catch(e){return err(e)}},
 async reset(m){try{await sendPasswordResetEmail(auth,m);return""}catch(e){return err(e)}},
 async logout(){await signOut(auth);status=""},
 async remove(){const u=auth.currentUser;try{await deleteDoc(doc(db,"users",u.uid));await deleteDoc(doc(db,"members",u.uid));await deleteUser(u);return""}catch(e){return err(e)}}};
onAuthStateChanged(auth,async u=>{window.CU=u;if(u)await pull(u);window.render&&window.render()});
window.dispatchEvent(new Event("cloud-ready"));
