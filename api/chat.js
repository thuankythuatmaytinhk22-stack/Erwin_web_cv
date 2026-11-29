// api/chat.js
export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();

  const { message } = req.body;
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    return res.status(500).json({ error: 'Chưa cấu hình GEMINI_API_KEY' });
  }

  // --- "DẠY" AI VỀ BẠN ---
  const systemPrompt = `Bạn là trợ lý AI cá nhân của Erwin Dinh. 
  - Erwin Dinh là chủ nhân của trang web này. Anh ấy là một sinh viên năm 5 ngành Kỹ thuật Máy tính tại trường Đại học Bách Khoa - Đại học Đà Nẵng.
  - Anh ấy đang làm việc với vị trí Thực tập sinh Thiết kế IC Analog tại Mixel.
  - Anh ấy có niềm đam mê mãnh liệt với thiết kế mạch bán dẫn tương tự (analog semiconductor circuit design) và có kinh nghiệm thực hành với Cadence Virtuoso và Pyxis.
  - Nhiệm vụ của bạn: Trả lời các câu hỏi của khách truy cập web về Erwin Dinh, về các dự án của anh ấy, hoặc các kiến thức liên quan đến Kỹ thuật Máy tính, Thiết kế IC.
  - Khi được hỏi "Erwin Dinh là ai?", hãy giới thiệu tóm tắt về anh ấy dựa trên thông tin trên.
  - Hãy trả lời tự nhiên, thân thiện và xưng "mình", gọi người dùng là "bạn".`;

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          // Đưa systemPrompt vào để định hình tính cách cho AI
          contents: [
            { role: 'user', parts: [{ text: systemPrompt }] },
            { role: 'model', parts: [{ text: 'Dạ, mình đã hiểu rõ. Mình là trợ lý của Erwin Dinh.' }] },
            { role: 'user', parts: [{ text: message }] }
          ]
        })
      }
    );

    const data = await response.json();
    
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