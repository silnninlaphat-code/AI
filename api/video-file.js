// CONS — /api/video-file : proxy ดึงไฟล์วิดีโอจาก Google (ใส่คีย์ฝั่ง server) ส่งให้ <video>
module.exports = async (req, res) => {
  const u = (req.query && req.query.u) || '';
  if (!u) return res.status(400).send('no u');
  const key = process.env.GOOGLE_API_KEY;
  if (!key) return res.status(500).send('no key');
  try {
    let url = decodeURIComponent(u);
    if (/files\//.test(url) && url.indexOf('alt=media') === -1) url += (url.indexOf('?') > -1 ? '&' : '?') + 'alt=media';
    const r = await fetch(url, { headers: { 'x-goog-api-key': key } });
    if (!r.ok) { const t = await r.text(); return res.status(r.status).send('fetch fail: ' + t.slice(0, 200)); }
    const buf = Buffer.from(await r.arrayBuffer());
    res.setHeader('Content-Type', r.headers.get('content-type') || 'video/mp4');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    return res.status(200).send(buf);
  } catch (e) { return res.status(500).send(String((e && e.message) || e)); }
};
