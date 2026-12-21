const RANKS=[["Novice",0],["Genin",300],["Chūnin",1000],["Jōnin",3000],["Sensei",8000]];
// Boutique : type, id, nom, emoji, prix, rareté, premium (réservé membres)
const SHOP=[
["mascot","cat","Chat Sensei","🐱",0,"de base",false],
["mascot","fox","Renard Kitsune","🦊",400,"commune",false],
["mascot","panda","Panda Ninja","🐼",1500,"rare",false],
["mascot","bunny","Lapin Samouraï","🐰",2500,"rare",true],
["mascot","dragon","Dragon Chibi","🐲",6000,"épique",true],
["mascot","spirit","Esprit Légendaire","🦄",15000,"légendaire",true],
["badge","b1","Première étoile","⭐",50,"commune",false],
["badge","b2","Cœur d'otaku","💗",120,"commune",false],
["badge","b3","Ninja","🥷",300,"rare",false],
["badge","b4","Flamme du héros","🔥",500,"rare",true],
["badge","b5","Couronne","👑",800,"épique",true],
["frame","f1","Cadre rose","#ff8fb8",200,"commune",false],
["frame","f2","Cadre océan","#5ec8ff",600,"rare",false],
["frame","f3","Cadre or","#ffc83d",1500,"épique",true],
["frame","f4","Cadre arc-en-ciel","rainbow",2500,"légendaire",true],
["bg","g1","Sakura","linear-gradient(135deg,#ffd6e8,#fff0f6)",300,"commune",false],
["bg","g2","Ciel d'été","linear-gradient(135deg,#bfe9ff,#e8f7ff)",700,"rare",false],
["bg","g3","Nuit étoilée","linear-gradient(135deg,#3b2f7a,#7a5fd0)",1800,"épique",true],
["bg","g4","Coucher de soleil","linear-gradient(135deg,#ff9a8b,#ffd36e)",3000,"légendaire",true],
// Exclusifs : gagnés dans le classement de la semaine (non achetables)
["badge","x1","Champion de la semaine","🏅",0,"exclusif",false,true],
["badge","x2","Top 10","🎖️",0,"exclusif",false,true],
["frame","x3","Cadre champion","#ffb300",0,"exclusif",false,true],
["frame","x4","Cadre cristal","#7be0ff",0,"exclusif",false,true],
["bg","x5","Arène","linear-gradient(135deg,#ff6f6f,#ffb347)",0,"exclusif",false,true],
["bg","x6","Galaxie","linear-gradient(135deg,#1b1464,#7b2ff7)",0,"exclusif",false,true],
["mascot","x7","Tigre Doré","🐯",0,"exclusif",false,true],
["mascot","x8","Phénix","🦅",0,"exclusif",false,true],
// Badges de générosité (gagnés en offrant des cadeaux, convertibles en points)
["badge","h1","Premier geste","💌",0,"commun",false,true],
["badge","h2","Généreux","🎁",0,"rare",false,true],
["badge","h3","Bienfaiteur","🌟",0,"épique",false,true],
["badge","h4","Mécène","👑",0,"légendaire",false,true],
["badge","h5","Ange gardien","😇",0,"mythique",false,true]
];
const TYPES={mascot:"Mascottes",badge:"Badges",frame:"Cadres",bg:"Décors"};
const TITLES=["Apprenti","Chasseur de kanji","Fan de shōnen","Maître du hiragana","Légende vivante"];
