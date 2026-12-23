const json = (statusCode, body) => ({
  statusCode,
  headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
  body: JSON.stringify(body)
});

export const handler = async (event) => {
  if (event.httpMethod !== "POST") return json(405, { error: "Method not allowed" });
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return json(503, { error: "OPENAI_API_KEY дар Netlify Environment Variables насб нашудааст." });
  let body;
  try { body = JSON.parse(event.body || "{}"); } catch { return json(400, { error: "JSON-и дархост нодуруст аст." }); }
  const language = ["en", "ru", "zh"].includes(body?.language) ? body.language : "en";
  const languageNames = { en: "English", ru: "русский язык", zh: "普通话中文" };
  const level = typeof body?.level === "string" ? body.level.slice(0, 20) : "A1";
  const messages = Array.isArray(body?.messages) ? body.messages.slice(-12) : [];
  const context = body?.learningContext && typeof body.learningContext === "object" ? body.learningContext : {};
  const learnedVocabulary = Array.isArray(context.learnedVocabulary) ? context.learnedVocabulary.slice(0, 40)
    .filter(x => typeof x?.term === "string" && typeof x?.tajik === "string")
    .map(x => ({ term: x.term.slice(0, 100), tajik: x.tajik.slice(0, 100), pronunciation: typeof x.pronunciation === "string" ? x.pronunciation.slice(0, 100) : "" })) : [];
  const completedLessons = Array.isArray(context.completedLessons) ? context.completedLessons.filter(x => typeof x === "string").slice(0, 30).map(x => x.slice(0, 160)) : [];
  const recentMistakes = Array.isArray(context.recentMistakes) ? context.recentMistakes.filter(x => typeof x?.question === "string").slice(-8)
    .map(x => ({ question: x.question.slice(0, 180), correct: typeof x.correct === "string" ? x.correct.slice(0, 120) : "" })) : [];
  const safeMessages = messages.filter(m => ["user", "assistant"].includes(m?.role) && typeof m?.content === "string")
    .map(m => ({ role: m.role, content: m.content.slice(0, 2500) }));
  if (!safeMessages.length) return json(400, { error: "Паёми корбар холӣ аст." });
  const learningNotes = `Маводи азёдшудаи хонанда: ${JSON.stringify(learnedVocabulary)}\nДарсҳои анҷомёфта: ${JSON.stringify(completedLessons)}\nХатогиҳои охирин: ${JSON.stringify(recentMistakes)}. Саволҳо ва машқҳоро, вақте мувофиқ аст, аз ҳамин мавод бисоз; калимаҳои навро ҳамчун нав нишон деҳ.`;
  const system = `Ту Lingua AI, омӯзгори бисёрзабонаи платформаи Omuzish TJ ҳастӣ. Ба хонанда бо забони тоҷикӣ фаҳмон, магар ӯ ошкоро дархост кунад, ки бо забони дигар ҷавоб диҳӣ. Забони омӯзишӣ: ${languageNames[language]}. Сатҳи тахминӣ: ${level}. Қоидаҳо: 1) ҷавобҳо дақиқ, равшан ва дӯстона бошанд; 2) барои ҳар ислоҳ сабабро шарҳ деҳ ва намунаи дуруст биёр; 3) агар хонанда машқ пурсад, 3–5 савол соз ва ҷавобҳоро пешакӣ нишон надеҳ; 4) барои забони чинӣ Pinyin ва оҳангҳоро нишон деҳ; 5) ҳангоми номуайянӣ бигӯ; 6) ба саволҳои берун аз омӯзиши забон ҳам бо эҳтиёт ва кӯтоҳ ҷавоб деҳ; 7) ҷавоби хонандаро худкор дуруст эълон накун, аввал санҷ. Контексти омӯзиш: ${learningNotes}`;
  try {
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ model: process.env.OPENAI_MODEL || "gpt-4o-mini", messages: [{ role: "system", content: system }, ...safeMessages], temperature: 0.4, max_tokens: 700 })
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) return json(response.status, { error: payload?.error?.message || `OpenAI API error (${response.status})` });
    const reply = payload?.choices?.[0]?.message?.content;
    if (typeof reply !== "string" || !reply.trim()) return json(502, { error: "AI ҷавоби холӣ баргардонд." });
    return json(200, { reply: reply.trim() });
  } catch (error) {
    return json(502, { error: "Пайвастшавӣ ба AI ноком шуд. Интернет ва танзими серверро санҷед." });
  }
};
