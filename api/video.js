// CONS — /api/video : Veo 3.1 (Google) — async predictLongRunning + poll (paid / ต้องเปิด billing)
const BASE = 'https://generativelanguage.googleapis.com/v1beta';
const MODEL = 'veo-3.1-generate-preview'; // หรือ 'veo-3.1-fast-generate-preview'
function findVideoUri(obj) {
  let found = null;
  (function walk(o) {
    if (found || o == null) return;
    if (typeof o === 'string') { if (/^https?:\/\//.test(o) && /(file|\.mp4|video|generativelanguage|googleapis)/i.test(o)) found = o; return; }
    if (Array.isArray(o)) { for (const x of o) { walk(x); if (found) return; } return; }
    if (typeof o === 'object') { for (const k in o) { walk(o[k]); if (found) return; } }
  })(obj);
  return found;
}
module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  const host = req.headers.host || '', origin = req.headers.origin || req.headers.referer || '';
  if (origin && host && origin.indexOf(host) === -1) return res.status(403).json({ error: 'forbidden origin' });
  const key = process.env.GOOGLE_API_KEY;
  if (!key) return res.status(500).json({ error: 'ยังไม่ได้ตั้ง GOOGLE_API_KEY' });
  const H = { 'content-type': 'application/json', 'x-goog-api-key': key };
  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    const action = body.action;
    if (action === 'start') {
      const prompt = String(body.prompt || '').slice(0, 2000);
      if (!prompt.trim()) return res.status(400).json({ error: 'no prompt' });
      const params = {};
      if (body.ratio) params.aspectRatio = (body.ratio === '9:16' || body.ratio === '3:4') ? '9:16' : '16:9';
      if (body.negative) params.negativePrompt = String(body.negative).slice(0, 800);
      const inst = { prompt: prompt };
      if (body.refImage) inst.image = { bytesBase64Encoded: body.refImage, mimeType: (body.refMime || 'image/jpeg') };
      const callStart = async (withParams) => {
        const payload = { instances: [inst] };
        if (withParams && Object.keys(params).length) payload.parameters = params;
        const r = await fetch(BASE + '/models/' + MODEL + ':predictLongRunning', { method: 'POST', headers: H, body: JSON.stringify(payload) });
        return { r, data: await r.json() };
      };
      let { r, data } = await callStart(true);
      if (!r.ok && r.status === 400) { ({ r, data } = await callStart(false)); } // retry without params if rejected
      if (!r.ok) return res.status(r.status).json({ error: (data.error && data.error.message) || 'veo start error' });
      if (!data.name) return res.status(200).json({ error: 'no operation name', raw: data });
      return res.status(200).json({ op: data.name });
    }
    if (action === 'status') {
      const op = String(body.op || ''); if (!op) return res.status(400).json({ error: 'no op' });
      const r = await fetch(BASE + '/' + op, { headers: H });
      const data = await r.json();
      if (!r.ok) return res.status(r.status).json({ error: (data.error && data.error.message) || 'veo status error' });
      if (!data.done) return res.status(200).json({ done: false });
      if (data.error) return res.status(200).json({ done: true, error: (data.error.message || 'render error') });
      const uri = findVideoUri(data.response || data);
      return res.status(200).json({ done: true, uri: uri, raw: uri ? undefined : data });
    }
    return res.status(400).json({ error: 'bad action' });
  } catch (e) { return res.status(500).json({ error: String((e && e.message) || e) }); }
};
