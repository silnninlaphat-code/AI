// CONS — Vercel serverless: แชต AI ด้วย OpenAI (Chat Completions)
// ตั้งค่า Environment Variable: OPENAI_API_KEY  (จาก https://platform.openai.com — ต้องเติมเครดิตก่อน)
module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  const host = req.headers.host || '';
  const origin = req.headers.origin || req.headers.referer || '';
  if (origin && host && origin.indexOf(host) === -1) return res.status(403).json({ error: 'forbidden origin' });
  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    let prompt = body.prompt, system = body.system, context = body.context;
    if (!prompt || !String(prompt).trim()) return res.status(400).json({ error: 'no prompt' });
    prompt = String(prompt).slice(0, 4000);

    const key = process.env.OPENAI_API_KEY;
    if (!key) return res.status(500).json({ error: 'ยังไม่ได้ตั้ง OPENAI_API_KEY ใน Vercel' });

    const MODEL = 'gpt-5.5'; // ถ้าบัญชีไม่มีสิทธิ์ ลองเปลี่ยนเป็น 'gpt-5.4' หรือรุ่นที่บัญชีคุณเข้าถึงได้
    const messages = [];
    if (system) messages.push({ role: 'system', content: system });
    messages.push({ role: 'user', content: (context ? context + '\n\n' : '') + 'คำถามจากผู้ใช้: ' + prompt });

    const r = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: 'Bearer ' + key },
      body: JSON.stringify({ model: MODEL, messages: messages, max_completion_tokens: 1200 })
    });
    const data = await r.json();
    if (!r.ok) return res.status(r.status).json({ error: (data.error && data.error.message) || 'openai error' });

    const txt = (data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content || '').trim();
    if (!txt) return res.status(200).json({ error: 'no answer' });
    return res.status(200).json({ text: txt });
  } catch (e) {
    return res.status(500).json({ error: String((e && e.message) || e) });
  }
};
