// Vercel Serverless Function: Google reCAPTCHA v2 + LINE Messaging API
// Environment Variables:
// LINE_CHANNEL_ACCESS_TOKEN
// LINE_ADMIN_USER_ID
// RECAPTCHA_SECRET_KEY
// Optional: ALLOWED_HOSTNAME (e.g. siamfocus.vercel.app)

export default async function handler(req, res) {
  res.setHeader("Content-Type", "application/json; charset=utf-8");

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ status: false, message: "Method not allowed" });
  }

  try {
    const {
      LINE_CHANNEL_ACCESS_TOKEN,
      LINE_ADMIN_USER_ID,
      RECAPTCHA_SECRET_KEY,
      ALLOWED_HOSTNAME
    } = process.env;

    if (!LINE_CHANNEL_ACCESS_TOKEN || !LINE_ADMIN_USER_ID || !RECAPTCHA_SECRET_KEY) {
      console.error("Missing required Environment Variables.");
      return res.status(500).json({
        status: false,
        message: "Vercel ยังตั้งค่า LINE หรือ reCAPTCHA ไม่ครบ"
      });
    }

    // This endpoint expects application/json (not multipart FormData).
    let body = req.body || {};
    if (typeof body === "string") {
      try { body = JSON.parse(body); } catch { body = {}; }
    }

    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim();
    const message = String(body.message || "").trim();
    const captchaToken = String(body["g-recaptcha-response"] || "").trim();

    if (!name || !email || !message) {
      return res.status(400).json({ status: false, message: "กรุณากรอกข้อมูลให้ครบ" });
    }
    if (name.length > 120 || email.length > 254 || message.length > 5000) {
      return res.status(400).json({ status: false, message: "ข้อมูลยาวเกินกว่าที่กำหนด" });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ status: false, message: "รูปแบบอีเมลไม่ถูกต้อง" });
    }
    if (!captchaToken) {
      return res.status(400).json({ status: false, message: "กรุณายืนยัน CAPTCHA ก่อนส่งข้อมูล" });
    }

    // Verify Google reCAPTCHA v2 server-side
    const verifyResponse = await fetch("https://www.google.com/recaptcha/api/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        secret: RECAPTCHA_SECRET_KEY,
        response: captchaToken
      })
    });

    const captchaResult = await verifyResponse.json();

    if (!verifyResponse.ok || !captchaResult.success) {
      console.warn("reCAPTCHA verification failed:", captchaResult["error-codes"] || []);
      return res.status(400).json({
        status: false,
        message: "ยืนยัน CAPTCHA ไม่สำเร็จ กรุณาลองอีกครั้ง"
      });
    }

    if (ALLOWED_HOSTNAME && captchaResult.hostname !== ALLOWED_HOSTNAME) {
      console.warn("Unexpected CAPTCHA hostname:", captchaResult.hostname);
      return res.status(400).json({
        status: false,
        message: "โดเมนเว็บไซต์ไม่ตรงกับ Google reCAPTCHA"
      });
    }

    const lineText =
      "📩 มีข้อความติดต่อใหม่จากเว็บไซต์ SiamFocus\n\n" +
      `👤 ชื่อ: ${name}\n` +
      `📧 อีเมล: ${email}\n\n` +
      `📝 รายละเอียด:\n${message}`;

    const lineResponse = await fetch("https://api.line.me/v2/bot/message/push", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${LINE_CHANNEL_ACCESS_TOKEN}`
      },
      body: JSON.stringify({
        to: LINE_ADMIN_USER_ID,
        messages: [{ type: "text", text: lineText }]
      })
    });

    if (!lineResponse.ok) {
      const lineError = await lineResponse.text();
      console.error("LINE API failed:", {
        status: lineResponse.status,
        response: lineError
      });

      if (lineResponse.status === 401) {
        return res.status(502).json({
          status: false,
          message: "LINE Token ไม่ถูกต้องหรือหมดอายุ กรุณาตรวจสอบ Channel Access Token"
        });
      }
      if (lineResponse.status === 400) {
        return res.status(502).json({
          status: false,
          message: "LINE ปฏิเสธข้อมูล กรุณาตรวจสอบ LINE User ID และรูปแบบข้อความ"
        });
      }
      if (lineResponse.status === 403) {
        return res.status(502).json({
          status: false,
          message: "LINE ไม่อนุญาตให้ส่งข้อความ กรุณาตรวจสอบสิทธิ์ Channel และบัญชีผู้รับ"
        });
      }
      if (lineResponse.status === 429) {
        return res.status(502).json({
          status: false,
          message: "LINE ส่งข้อความเกินโควตาหรือเกินอัตราที่กำหนด"
        });
      }

      return res.status(502).json({
        status: false,
        message: `LINE API ส่งไม่สำเร็จ (HTTP ${lineResponse.status})`
      });
    }

    return res.status(200).json({
      status: true,
      message: "ส่งข้อมูลเรียบร้อยแล้ว"
    });

  } catch (error) {
    console.error("Contact API error:", error);
    return res.status(500).json({
      status: false,
      message: "เกิดข้อผิดพลาดใน Vercel API กรุณาตรวจสอบ Runtime Logs"
    });
  }
}
