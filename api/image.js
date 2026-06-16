// CONS — Vercel serverless: เจนรูปด้วย OpenAI gpt-image-1
// ใช้ OPENAI_API_KEY ตัวเดียวกับ /api/chat  ·  ราคาประมาณ $0.02-0.19/รูป (quality low/medium/high)
module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  const host = req.headers.host || '';
  const origin = req.headers.origin || req.headers.referer || '';
  if (origin && host && origin.indexOf(host) === -1) return res.status(403).json({ error: 'forbidden origin' });
  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    let prompt = body.prompt;
    if (!prompt || !String(prompt).trim()) return res.status(400).json({ error: 'no prompt' });
    prompt = String(prompt).slice(0, 2000);

    const key = process.env.OPENAI_API_KEY;
    if (!key) return res.status(500).json({ error: 'ยังไม่ได้ตั้ง OPENAI_API_KEY ใน Vercel' });

    const r = await fetch('https://api.openai.com/v1/images/generations', {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: 'Bearer ' + key },
      body: JSON.stringify({ model: 'gpt-image-1', prompt: prompt, size: '1024x1024', quality: 'medium', n: 1 })
    });
    const data = await r.json();
    if (!r.ok) return res.status(r.status).json({ error: (data.error && data.error.message) || 'image error' });

    const b64 = data.data && data.data[0] && data.data[0].b64_json;
    if (!b64) return res.status(200).json({ error: 'no image' });
    return res.status(200).json({ image: b64, mime: 'image/png' });
  } catch (e) {
    return res.status(500).json({ error: String((e && e.message) || e) });
  }
};
