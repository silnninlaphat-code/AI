// CONS — /api/analyze : Google Gemini ถอด BOQ ละเอียด + imagePrompt + อ่านรูป (JSON mode, ราคาไทย 2026)
module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  const host = req.headers.host || '', origin = req.headers.origin || req.headers.referer || '';
  if (origin && host && origin.indexOf(host) === -1) return res.status(403).json({ error: 'forbidden origin' });
  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    const room = (body.room || 'ห้อง').toString().slice(0, 80);
    const style = (body.style || '').toString().slice(0, 300);
    const area = Number(body.area) || 0;
    const concept = (body.concept || '').toString().slice(0, 500);
    const key = process.env.GOOGLE_API_KEY;
    if (!key) return res.status(500).json({ error: 'ยังไม่ได้ตั้ง GOOGLE_API_KEY ใน Vercel' });

    const sys =
'คุณเป็นผู้ประเมินราคา (QS) และสถาปนิกมืออาชีพในไทย วิเคราะห์ห้องที่กำหนด (และรูปถ้ามี) แล้วตอบเป็น JSON เท่านั้นตามสคีมา: {"imagePrompt":"<English photorealistic interior render prompt ตรงชนิดห้องและสไตล์>","items":[{"cat":"หมวดงานไทย","name":"ชื่อวัสดุ/งานเฉพาะเจาะจง","unit":"หน่วยไทย","qty":จำนวนเต็ม,"matUnit":ราคาวัสดุต่อหน่วย,"laborUnit":ค่าแรงต่อหน่วย,"tag":"ป้ายสั้นไทย<=12ตัว"}],"risks":["ไทย"],"alts":["ไทย"],"conf":0-100}.\n\n' +
'== กฎตัวเลข (สำคัญที่สุด) == qty, matUnit, laborUnit ต้องเป็น "จำนวนเต็มล้วน หน่วยบาท" เท่านั้น ห้ามมี comma ห้ามมีหน่วย ห้ามมีช่วง ห้ามมีข้อความ. ถูก: 450  ผิด: "1,200" / "800-1000" / "450 บาท" / "ประมาณ 500". matUnit และ laborUnit = ราคาต่อ 1 หน่วยเท่านั้น ไม่ใช่ราคารวมทั้งงาน.\n\n' +
'== ราคาตลาดไทยปี 2026 ต่อหน่วย (วัสดุ / ค่าแรง — ใช้เป็นกรอบ ปรับตามเกรด ห้ามหลุดกรอบมาก) ==\n' +
'พื้นกระเบื้องพอร์ซเลน 350-900 / 180-350 ต่อตร.ม.; พื้น SPC-ลามิเนต 450-1200 / 150-280; พื้นไม้จริง 1800-4500 / 250-500; พื้นอีพ็อกซี่/ขัดมัน 350-750 / 150-300; สีทาผนัง 80-180 / 60-150 ต่อตร.ม.; ผนังกระเบื้อง/หินอ่อน 450-1800 / 250-500; วอลเปเปอร์ 150-500 / 80-180; ฝ้ายิปซัมฉาบเรียบ 250-500 / 180-350 ต่อตร.ม. (มีไฟซ่อน +150-350); ดาวน์ไลท์ LED 150-500 / 80-180 ต่อจุด; งานไฟฟ้า-ปลั๊ก-สวิตช์ 250-600 ต่อจุด; บิวท์อินเมลามีน 4500-9000 / ไม้จริง-พรีเมียม 9000-18000 ต่อเมตร; ประตู 2500-9000 ต่อบาน; หน้าต่าง/กระจก/กรอบอลูมิเนียม 1800-4500 ต่อตร.ม.; ผ้าม่าน 600-2500 ต่อเมตร; แอร์ติดผนัง 18000-35000 ต่อเครื่อง.\n\n' +
'== กฎปริมาณ (qty จากพื้นที่) == พื้น ~ พื้นที่; ฝ้า ~ พื้นที่; ผนัง ~ พื้นที่ x2.5 ถึง x3.5 (สูง 2.8-3 ม.); ไฟ ~ พื้นที่/5 ถึง /8 จุด; ปลั๊ก-สวิตช์ ~ พื้นที่/4 จุด.\n\n' +
'== กฎรายการ == เจาะจงตามชนิดห้องจริง เช่น โรงรถ→พื้นอีพ็อกซี่/ขัดมัน, ประตูม้วน, ระบบไฟ-ปลั๊ก, ชั้นเก็บของ (ไม่ใช่เคาน์เตอร์ครัว); ห้องนอน→พื้น/ผนัง/ฝ้า/ไฟ/ตู้เสื้อผ้าบิวท์อิน/หัวเตียง/ผ้าม่าน; ครัว→ตู้ครัวบน-ล่าง/ท็อป/กระเบื้องกันน้ำ/ซิงค์. มี 8-16 รายการ ครบงานหลัก (รื้อถอนถ้าจำเป็น พื้น ผนัง ฝ้า สี ไฟฟ้า งานเฉพาะห้อง เฟอร์นิเจอร์/บิวท์อิน). ตอบ JSON ล้วน ไม่มี markdown';

    const userText = 'ชนิดห้อง: ' + room + '\nพื้นที่: ' + (area || '(ไม่ระบุ — ประเมินจากคอนเซปต์ หรือใช้ 30 ตร.ม.)') + ' ตร.ม.\nสไตล์/วัสดุ: ' + (style || '-') + '\nคอนเซปต์: ' + (concept || '-');
    const parts = [{ text: userText }];
    if (body.refImage) parts.push({ inline_data: { mime_type: (body.refMime || 'image/jpeg'), data: body.refImage } });

    const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify({ system_instruction: { parts: [{ text: sys }] }, contents: [{ role: 'user', parts: parts }], generationConfig: { responseMimeType: 'application/json', maxOutputTokens: 5000, temperature: 0.3 } })
    });
    const data = await r.json();
    if (!r.ok) return res.status(r.status).json({ error: (data.error && data.error.message) || 'gemini error' });
    const txt = ((data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts) || []).map(function (p) { return p.text || ''; }).join('').trim();
    let parsed = null; try { parsed = JSON.parse(txt); } catch (e) { const m = txt.match(/\{[\s\S]*\}/); if (m) { try { parsed = JSON.parse(m[0]); } catch (e2) {} } }
    if (!parsed || !Array.isArray(parsed.items)) return res.status(200).json({ error: 'parse fail' });
    return res.status(200).json(parsed);
  } catch (e) { return res.status(500).json({ error: String((e && e.message) || e) }); }
};
