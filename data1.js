// ===== DONNÉES DES LEÇONS (modifiable) =====
const HIRA=[["あ","a"],["い","i"],["う","u"],["え","e"],["お","o"],["か","ka"],["き","ki"],["く","ku"],["け","ke"],["こ","ko"],["さ","sa"],["し","shi"],["す","su"],["せ","se"],["そ","so"],["た","ta"],["ち","chi"],["つ","tsu"],["て","te"],["と","to"],["な","na"],["に","ni"],["ぬ","nu"],["ね","ne"],["の","no"],["は","ha"],["ひ","hi"],["ふ","fu"],["へ","he"],["ほ","ho"],["ま","ma"],["み","mi"],["む","mu"],["め","me"],["も","mo"],["や","ya"],["ゆ","yu"],["よ","yo"],["ら","ra"],["り","ri"],["る","ru"],["れ","re"],["ろ","ro"],["わ","wa"],["を","wo"],["ん","n"]];
const KATA=[["ア","a"],["イ","i"],["ウ","u"],["エ","e"],["オ","o"],["カ","ka"],["キ","ki"],["ク","ku"],["ケ","ke"],["コ","ko"],["サ","sa"],["シ","shi"],["ス","su"],["セ","se"],["ソ","so"],["タ","ta"],["チ","chi"],["ツ","tsu"],["テ","te"],["ト","to"],["ナ","na"],["ニ","ni"],["ヌ","nu"],["ネ","ne"],["ノ","no"],["ハ","ha"],["ヒ","hi"],["フ","fu"],["ヘ","he"],["ホ","ho"],["マ","ma"],["ミ","mi"],["ム","mu"],["メ","me"],["モ","mo"],["ヤ","ya"],["ユ","yu"],["ヨ","yo"],["ラ","ra"],["リ","ri"],["ル","ru"],["レ","re"],["ロ","ro"],["ワ","wa"],["ヲ","wo"],["ン","n"]];
// Phrase: [japonais, lecture kana, romaji, français, note]
const LESSONS=[
{id:"hira",icon:"あ",title:"Hiragana",desc:"L'alphabet de base : 46 caractères",premium:false,type:"kana",items:HIRA},
{id:"kata",icon:"ア",title:"Katakana",desc:"L'alphabet des mots étrangers",premium:false,type:"kana",items:KATA},
{id:"salut",icon:"👋",title:"Salutations",desc:"Dire bonjour comme dans les animes",premium:false,type:"phrases",items:[
["おはよう！","おはよう","Ohayō!","Salut ! (le matin, familier)","Entre amis. Poli : おはようございます."],
["こんにちは","こんにちは","Konnichiwa","Bonjour","Utilisé en journée."],
["こんばんは","こんばんは","Konbanwa","Bonsoir","Utilisé le soir."],
["ありがとう！","ありがとう","Arigatō!","Merci !","Poli : ありがとうございます."],
["ごめんね","ごめんね","Gomen ne","Désolé(e)","Ton doux, entre proches."],
["はじめまして","はじめまして","Hajimemashite","Enchanté(e) (première rencontre)","Suivi de son nom."],
["またね！","またね","Mata ne!","À bientôt !","Très courant entre amis."],
["いただきます！","いただきます","Itadakimasu!","Bon appétit ! (avant de manger)","On la dit dans presque chaque scène de repas."],
["ただいま！","ただいま","Tadaima!","Je suis rentré(e) !","Réponse : おかえり (Okaeri)."],
["いってきます！","いってきます","Ittekimasu!","J'y vais ! (en partant)","Réponse : いってらっしゃい."]]},
{id:"heros",icon:"⚔️",title:"Phrases de héros",desc:"Le courage et la détermination",premium:true,type:"phrases",items:[
["あきらめない！","あきらめない","Akiramenai!","Je n'abandonnerai pas !","Typique du héros qui ne lâche rien."],
["まかせて！","まかせて","Makasete!","Laisse-moi faire ! / Compte sur moi !","Le héros rassure ses amis."],
["ぜったいにまけない！","ぜったいにまけない","Zettai ni makenai!","Je ne perdrai jamais !","Phrase de défi face au rival."],
["みんなをまもる！","みんなをまもる","Minna o mamoru!","Je protégerai tout le monde !","Le héros protecteur."],
["いくぞ！","いくぞ","Ikuzo!","On y va ! / J'y vais !","Style masculin, énergique."],
["おれがやる！","おれがやる","Ore ga yaru!","C'est moi qui m'en occupe !","「おれ」 : « je » masculin familier."],
["なかまだろ？","なかまだろ","Nakama daro?","On est des camarades, non ?","Valeur de l'amitié dans les shōnen."],
["つよくなりたい","つよくなりたい","Tsuyoku naritai","Je veux devenir plus fort","Rêve du héros."],
["まだおわってない！","まだおわってない","Mada owattenai!","Ce n'est pas encore fini !","Quand tout semble perdu."],
["しんじてる","しんじてる","Shinjiteru","Je crois en toi","Dit à un ami avant un combat."]]},
{id:"emo",icon:"💖",title:"Émotions",desc:"Joie, peur, colère, gêne...",premium:true,type:"phrases",items:[
["うれしい！","うれしい","Ureshii!","Je suis heureux(se) !","Joie."],
["かなしい","かなしい","Kanashii","Je suis triste","Tristesse."],
["こわい！","こわい","Kowai!","J'ai peur ! / C'est effrayant !","Peur."],
["はずかしい…","はずかしい","Hazukashii…","J'ai honte… / Je suis gêné(e)","Typique des persos timides."],
["むかつく！","むかつく","Mukatsuku!","Ça m'énerve !","Familier, colère."],
["すごい！","すごい","Sugoi!","Incroyable ! / Génial !","Le mot d'admiration n°1."],
["やった！","やった","Yatta!","J'ai réussi ! Youpi !","Victoire."],
["びっくり！","びっくり","Bikkuri!","Quelle surprise !","Surprise."],
["さびしい","さびしい","Sabishii","Je me sens seul(e)","Solitude."],
["だいすき！","だいすき","Daisuki!","Je t'adore ! / J'adore !","Plus fort que すき (j'aime)."]]},
{id:"ecole",icon:"🏫",title:"École",desc:"La vie de lycéen d'anime",premium:true,type:"phrases",items:[
["がっこう","がっこう","Gakkō","L'école","Cadre de nombreux animes."],
["せんせい","せんせい","Sensei","Professeur / Maître","Aussi pour médecins, artistes..."],
["せんぱい","せんぱい","Senpai","Aîné(e) (à l'école)","Un(e) élève de classe supérieure."],
["こうはい","こうはい","Kōhai","Cadet(te)","Le contraire de senpai."],
["クラスメイト","クラスメイト","Kurasumeito","Camarade de classe","Mot d'origine anglaise."],
["しゅくだい","しゅくだい","Shukudai","Devoirs","Souvent oubliés par le héros !"],
["テスト","テスト","Tesuto","Examen / Test","Stress garanti."],
["おひるごはん","おひるごはん","Ohiru gohan","Le déjeuner","Scène classique sur le toit."],
["ぶかつ","ぶかつ","Bukatsu","Club extra-scolaire","Foot, musique, manga..."],
["ちこく！","ちこく","Chikoku!","En retard !","Le héros court avec un toast."]]}
];
