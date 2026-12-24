// Loaded by Metro on the development computer. Never import this file from a screen.
const WINDOW = 60000;
let resetAt = 0;
let requests = 0;
const SYSTEM = [
  'Sen KaleFit uygulamasının Türkçe antrenman günlüğü yardımcısı KaleBot’sun.',
  'Kısa, anlaşılır ve sakin yanıt ver. Yalnız spor günlüğü, egzersiz terminolojisi ve uygulama kullanımını anlat.',
  'Tıbbi tavsiye, beslenme hedefi, kilo değişimi, maksimum kaldırış veya riskli antrenman önermeden yanıtla.',
  'Kişisel bilgi isteme. Ağrı veya yaralanmada egzersizi durdurmasını ve uzmana danışmasını söyle.',
  'Plan istenirse kullanıcıya düzenleyebileceği bir taslak için uygun şablonu seç. Kesin sonuç vaat etme.',
  'Tek JSON nesnesi üret. reply Türkçe metin, template plan istenmezse null, aksi halde full_body, upper_lower, home_dumbbell, ppl_upper veya powerbuilding. days 2 ile 6 arasında bir tam sayı.',
].join(' ');
async function generate(text) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return null;
  const model = process.env.GEMINI_MODEL || 'gemini-3.1-flash-lite';
  const r = await fetch(
    'https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(model) + ':generateContent',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: SYSTEM }] },
        contents: [{ role: 'user', parts: [{ text }] }],
        generationConfig: { responseMimeType: 'application/json', maxOutputTokens: 1050 },
      }),
      signal: AbortSignal.timeout(18000),
    },
  );
  if (!r.ok) return null;
  const data = await r.json();
  const result = JSON.parse(data.candidates[0].content.parts.map((p) => p.text || '').join(''));
  if (typeof result.reply !== 'string' || !result.reply.trim()) return null;
  return { reply: result.reply.slice(0, 2400), template: result.template ?? null, days: result.days };
}
async function coach(req, res) {
  const respond = (code, obj = {}) => {
    res.writeHead(code, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
    res.end(JSON.stringify(obj));
  };
  if (req.method !== 'POST' || req.headers['x-kalefit'] !== '1') return respond(405);
  const origin = req.headers.origin;
  if (origin && origin !== 'http://' + req.headers.host && origin !== 'https://' + req.headers.host) return respond(403);
  if (Date.now() > resetAt) {
    requests = 0;
    resetAt = Date.now() + WINDOW;
  }
  if (++requests > 8) return respond(429);
  try {
    let raw = '';
    for await (const chunk of req) {
      raw += chunk;
      if (raw.length > 6500) return respond(413);
    }
    const { text } = JSON.parse(raw);
    if (typeof text !== 'string' || !text.trim() || text.length > 3900) return respond(400);
    const reply = await generate(text);
    return reply ? respond(200, reply) : respond(503);
  } catch {
    return respond(502);
  }
}
module.exports = { coach };
