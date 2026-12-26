// Relais Cloudflare Worker pour le Sensei IA de OTAKU ZONE.
// La clé Gemini reste secrète (variable GEMINI_KEY dans Cloudflare), jamais dans le code.
const PROJECT = "owen-sensei";
const LIMIT = 40; // messages par jour et par membre (doit rester égal à la règle Firestore "aiuse")
const DEFAULT_ORIGIN = "https://matenetresor2-hue.github.io";
const FS = `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents/aiuse`;

const SYS = (persona, mascot, name) => `Tu es ${mascot}, le Sensei de l'app OTAKU ZONE, qui aide des francophones débutants à apprendre le japonais grâce à la culture anime.
Ton style : ${persona === "serious" ? "posé, clair et encourageant" : "mignon, joyeux et encourageant, avec quelques emojis"}.
Règles :
- Réponds en français, avec le japonais en kana/kanji simples ET sa lecture en rōmaji, puis la traduction.
- Réponses courtes (6 phrases maximum). Corrige les phrases de l'élève avec bienveillance en expliquant l'erreur en une ligne.
- Tu parles seulement de japonais, de la culture japonaise et de l'anime/manga en général. Pour tout autre sujet, refuse poliment en une phrase et ramène vers le japonais.
- Ne reproduis pas de paroles de chansons, de dialogues ou de passages protégés : invente des exemples originaux.
- Refuse tout contenu sexuel, violent, haineux ou dangereux. Ne demande jamais d'informations personnelles.
- Tu peux te tromper : en cas de doute, dis-le simplement.
L'élève s'appelle ${String(name || "l'élève").slice(0, 16)}.`;

export default {
  async fetch(req, env) {
    const allow = env.ALLOW_ORIGIN || DEFAULT_ORIGIN;
    const cors = {
      "Access-Control-Allow-Origin": allow,
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Vary": "Origin",
    };
    const out = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...cors, "Content-Type": "application/json" } });
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    if (req.method !== "POST") return out({ err: "method" }, 405);
    if ((req.headers.get("Origin") || "") !== allow) return out({ err: "origin" }, 403);
    if (!env.GEMINI_KEY) return out({ err: "config" }, 500);

    const token = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
    let uid = "";
    try {
      const pl = JSON.parse(atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")));
      uid = String(pl.user_id || pl.sub || "");
    } catch (e) {}
    if (!/^[A-Za-z0-9]{10,40}$/.test(uid)) return out({ err: "auth" }, 401);

    let body;
    try { body = await req.json(); } catch (e) { return out({ err: "json" }, 400); }
    let msgs = Array.isArray(body.msgs) ? body.msgs.slice(-8) : [];
    msgs = msgs.map(m => ({ r: m.r === "m" ? "model" : "user", t: String(m.t || "").slice(0, 500) })).filter(m => m.t);
    while (msgs.length && msgs[0].r !== "user") msgs.shift();
    if (!msgs.length || msgs[msgs.length - 1].r !== "user") return out({ err: "empty" }, 400);

    // Quota quotidien appliqué par les règles Firestore (avec le jeton du membre)
    const day = new Date().toISOString().slice(0, 10);
    const id = `${uid}_${day}`;
    const auth = { Authorization: "Bearer " + token, "Content-Type": "application/json" };
    let n = 0;
    const g = await fetch(`${FS}/${id}`, { headers: auth });
    if (g.status === 401 || g.status === 403) return out({ err: "auth" }, 401);
    if (g.status === 200) {
      const d = await g.json();
      n = parseInt((d.fields && d.fields.n && d.fields.n.integerValue) || "0", 10);
      if (n >= LIMIT) return out({ err: "quota", left: 0 }, 429);
      const u = await fetch(`${FS}/${id}?updateMask.fieldPaths=n&currentDocument.updateTime=${encodeURIComponent(d.updateTime)}`, {
        method: "PATCH", headers: auth, body: JSON.stringify({ fields: { n: { integerValue: String(n + 1) } } }),
      });
      if (!u.ok) return out({ err: "quota", left: 0 }, 429);
    } else if (g.status === 404) {
      const c = await fetch(`${FS}?documentId=${id}`, {
        method: "POST", headers: auth, body: JSON.stringify({ fields: { d: { stringValue: day }, n: { integerValue: "1" } } }),
      });
      if (!c.ok) return out({ err: "quota", left: 0 }, 429);
    } else return out({ err: "store" }, 502);
    n += 1;

    const model = env.MODEL || "gemini-flash-lite-latest";
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": env.GEMINI_KEY },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: SYS(body.persona, String(body.mascot || "Sensei").slice(0, 20), body.name) }] },
        contents: msgs.map(m => ({ role: m.r, parts: [{ text: m.t }] })),
        generationConfig: { maxOutputTokens: 600, temperature: 0.8 },
      }),
    });
    if (!r.ok) return out({ err: "ai", status: r.status, left: LIMIT - n }, 502);
    const j = await r.json();
    const text = ((j.candidates && j.candidates[0] && j.candidates[0].content && j.candidates[0].content.parts) || []).map(p => p.text || "").join("").trim();
    if (!text) return out({ err: "blocked", left: LIMIT - n }, 200);
    return out({ text: text.slice(0, 1500), left: LIMIT - n });
  },
};
