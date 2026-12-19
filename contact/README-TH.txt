SIAMFOCUS: HTML + VERCEL FUNCTION + LINE + GOOGLE reCAPTCHA v2
===============================================================

ชุดนี้ออกแบบสำหรับเว็บไซต์ HTML ธรรมดาที่ Deploy บน Vercel
ไม่ใช้ PHP และไม่ต้องติดตั้ง npm package เพิ่ม

ไฟล์
----
api/send-line.js       Vercel Serverless Function (Node.js)
contact-form.html      โค้ดฟอร์มตัวอย่างพร้อม reCAPTCHA และ AJAX
package.json           กำหนดโปรเจกต์เป็น ES Module

ขั้นตอนติดตั้ง
-------------

1) คัดลอกโฟลเดอร์ api/ ไปไว้ที่ Root ของโปรเจกต์
   โครงสร้างตัวอย่าง:

   project/
   ├── api/
   │   └── send-line.js
   ├── index.html
   └── package.json

   ถ้าโปรเจกต์มี package.json อยู่แล้ว ไม่ต้องเขียนทับ ให้ตรวจว่ามี
   "type": "module" หรือปรับรูปแบบ export ของไฟล์ API ให้ตรงกับโปรเจกต์

2) ตั้งค่า Vercel Environment Variables
   เข้า Vercel Dashboard > Project > Settings > Environment Variables
   เพิ่มค่าต่อไปนี้:

   LINE_CHANNEL_ACCESS_TOKEN = LINE Channel Access Token
   LINE_ADMIN_USER_ID        = LINE User ID ผู้รับแจ้งเตือน
   RECAPTCHA_SECRET_KEY      = Google reCAPTCHA Secret Key

   ALLOWED_HOSTNAME          = (ไม่บังคับ) เช่น www.siamfocus.com

   เลือก Environment ที่ต้องการ (Production / Preview / Development)
   แล้วกด Save จากนั้น Redeploy โปรเจกต์เพื่อให้ค่ามีผล

3) ตั้งค่า Google reCAPTCHA v2
   https://www.google.com/recaptcha/admin/create

   เลือก reCAPTCHA v2 > "I'm not a robot" Checkbox
   เพิ่มโดเมนจริงที่ใช้เปิดหน้าเว็บ เช่น siamfocus.com และ www.siamfocus.com
   (เพิ่มเฉพาะ hostname ที่ใช้งานจริง)

   นำ Site Key ไปใส่ใน contact-form.html:
   data-sitekey="ใส่_RECAPTCHA_SITE_KEY"

   Secret Key ใส่ใน Vercel Environment Variables เท่านั้น ห้ามใส่ใน HTML

4) ตั้งค่า LINE Messaging API
   - ใช้ Channel Access Token จาก LINE Developers Console
   - ใช้ User ID ของผู้รับจาก LINE Webhook/ข้อมูลผู้ใช้ที่ถูกต้อง
   - ผู้รับต้องเพิ่ม LINE Official Account เป็นเพื่อน และบัญชี/ช่องทางต้องมีสิทธิ์ส่ง Push Message ถึงผู้รับ

5) นำฟอร์มไปใส่ในหน้า Contact
   - คัดลอกฟอร์มและ JavaScript จาก contact-form.html ไปผสานกับหน้า HTML เดิม
   - คง script Google reCAPTCHA ไว้
   - เปลี่ยน data-sitekey เป็น Site Key จริง
   - endpoint ต้องเป็น /api/send-line

6) Deploy ใหม่บน Vercel และทดสอบผ่านโดเมนจริง/Preview URL ที่เพิ่มไว้ใน reCAPTCHA

หมายเหตุสำคัญ
-------------
- Vercel ไม่รัน PHP โดยตรง ชุดนี้ใช้ Node.js Serverless Function
- API ตรวจสอบ reCAPTCHA ที่ฝั่ง Server ก่อนส่ง LINE ทุกครั้ง
- Token และ Secret Key อยู่ใน Environment Variables ไม่ส่งไปหน้าเว็บ
- เปิดใช้ HTTPS
- หากใช้ ALLOWED_HOSTNAME ให้ใส่เฉพาะ hostname ที่ Google ส่งกลับ เช่น www.siamfocus.com
  ห้ามใส่ https:// หรือ path
- หากทดสอบบน Vercel Preview URL ต้องเพิ่ม hostname นั้นใน reCAPTCHA ด้วย
  หรือเว้น ALLOWED_HOSTNAME ไว้ใน Preview Environment
- ฟอร์มนี้เป็นตัวอย่างพร้อมนำไปผสานกับหน้าเดิม แต่ต้องใส่ Keys และทดสอบกับบัญชีจริงก่อนใช้งาน
