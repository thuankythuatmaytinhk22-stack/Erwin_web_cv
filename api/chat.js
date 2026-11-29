// api/chat.js
export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();

  const { message } = req.body;
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    console.error("LỖI: Chưa cấu hình GEMINI_API_KEY");
    return res.status(500).json({ error: 'Chưa cấu hình GEMINI_API_KEY' });
  }

  try {
    // ĐÃ SỬA: Dùng model gemini-3.5-flash-lite (thay thế cho 2.5-flash đã bị deprecated)
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: message }] }]
        })
      }
    );

    const data = await response.json();
    console.log('Gemini API Response:', JSON.stringify(data, null, 2));

    if (data.error) {
      console.error('Lỗi từ Gemini:', data.error.message);
      return res.status(500).json({ error: data.error.message });
    }

    const aiText = data.candidates?.[0]?.content?.parts?.[0]?.text || 'Không có phản hồi.';
    return res.status(200).json({ text: aiText });

  } catch (error) {
    console.error('Lỗi Fetch:', error.message);
    return res.status(500).json({ error: error.message });
  }
}