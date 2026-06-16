CONS — เว็บ + AI ด้วย OpenAI (แชต + เจนรูป)
============================================

โครงไฟล์
  index.html      = หน้าเว็บแอป
  api/chat.js     = แชต AI (OpenAI Chat Completions · ดีฟอลต์ gpt-5.5)
  api/image.js    = เจนรูป (OpenAI gpt-image-1)
  package.json

ใช้คีย์ตัวเดียว = OPENAI_API_KEY (ทั้งแชตและรูป)

⚠️ OpenAI ไม่มี free tier — ต้องเติมเครดิตก่อนใช้

──────────────────────────────────────
ขั้น 1) เอาคีย์ OpenAI + เติมเครดิต
  - ไป  https://platform.openai.com  → เข้าระบบ
  - Settings → Billing → เติมเครดิต (ขั้นต่ำไม่กี่ดอลลาร์) + ตั้ง usage limit กันบานปลาย
  - Dashboard → API keys → Create new secret key → คัดลอกเก็บไว้

ขั้น 2) ขึ้น Vercel
  วิธี A (ไม่ต้องใช้ terminal) — แนะนำ
    1. แตก zip → อัปทุกไฟล์ขึ้น github.com (New repo → Upload files)
    2. vercel.com → Add New → Project → Import repo → Deploy
  วิธี B (terminal): npm i -g vercel → cd cons-web-openai → vercel

ขั้น 3) ใส่คีย์ใน Vercel
  - Settings → Environment Variables → เพิ่ม OPENAI_API_KEY = (คีย์)
  - Save → Redeploy

ขั้น 4) ลองใช้
  - แชต: ช่อง "ถาม AI ผู้ช่วย" ด้านล่าง
  - เจนรูป: AI Studio → แท็บดินสอ → เลือกห้อง/สไตล์/พิมพ์คอนเซปต์ → กดปุ่มเจน

──────────────────────────────────────
ค่าใช้จ่ายโดยประมาณ
  • แชต: คิดตาม token (gpt-5.5) — ถามตอบสั้น ๆ หลักสตางค์/ครั้ง
  • รูป (gpt-image-1): ~$0.02 (low) / $0.07 (medium) / $0.19 (high) ต่อรูป
    เปลี่ยน quality ได้ในไฟล์ api/image.js

ข้อควรรู้
  • ถ้าแชต error ว่าไม่มีสิทธิ์โมเดล → เปลี่ยน MODEL ใน api/chat.js (เช่น 'gpt-5.4')
  • /api/chat และ /api/image ยังเปิดสาธารณะ (ไม่มีล็อกอิน) → ตั้ง usage limit ใน OpenAI
    และอย่าปล่อยลิงก์กว้างจนกว่าจะใส่ระบบสมาชิก
  • วิดีโอ + โมเดล 3D (SketchUp) ยังเป็นการจำลอง
