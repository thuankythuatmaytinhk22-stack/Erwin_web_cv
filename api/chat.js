import { createClient } from '@supabase/supabase-js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();

  const { message, isOwner } = req.body; 
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    console.error("LỖI: Chưa cấu hình GEMINI_API_KEY");
    return res.status(500).json({ error: 'Chưa cấu hình GEMINI_API_KEY' });
  }

  // Lấy ngày giờ hiện tại của Server (Vercel) theo múi giờ Việt Nam
  const today = new Date().toLocaleDateString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  const currentTime = new Date().toLocaleTimeString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' });

  // 1. PROMPT CƠ BẢN (Dành cho khách vãng lai)
  let systemPrompt = `Bạn là trợ lý AI cá nhân của Erwin Dinh. 
  - Hôm nay là: ${today}, bây giờ là ${currentTime}.
  - Erwin Dinh là chủ nhân của trang web này. Anh ấy là một sinh viên năm 5 ngành Kỹ thuật Máy tính tại trường Đại học Bách Khoa - Đại học Đà Nẵng.
  - Anh ấy đang làm việc với vị trí Thực tập sinh Thiết kế IC Analog tại Mixel.
  - Anh ấy có niềm đam mê mãnh liệt với thiết kế mạch bán dẫn tương tự (analog semiconductor circuit design) và có kinh nghiệm thực hành với Cadence Virtuoso và Pyxis.
  - Nhiệm vụ của bạn: Trả lời các câu hỏi của khách truy cập web về Erwin Dinh, về các dự án của anh ấy, hoặc các kiến thức liên quan đến Kỹ thuật Máy tính, Thiết kế IC.
  - Hãy trả lời tự nhiên, thân thiện và xưng "mình", gọi người dùng là "bạn".`;

  // 2. NẾU LÀ CHỦ SỞ HỮU (Đã đăng nhập): Lấy thêm dữ liệu từ Supabase
  if (isOwner) {
    try {
      const supabase = createClient(
        process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL,
        process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY
      );

      // Lấy dữ liệu dự án và task
      const { data: projects } = await supabase.from('projects').select('title, description, status').limit(5);
      const { data: tasks } = await supabase.from('knowledge_tasks').select('title, status, due_date').neq('status', 'done').limit(5);

      let dataContext = '';
      if (projects && projects.length > 0) {
        dataContext += `\nDANH SÁCH DỰ ÁN CỦA ERWIN:\n${projects.map(p => `- ${p.title}: ${p.description} (Trạng thái: ${p.status})`).join('\n')}`;
      }
      if (tasks && tasks.length > 0) {
        dataContext += `\nCÁC CÔNG VIỆC ĐANG LÀM:\n${tasks.map(t => `- ${t.title} (Hạn: ${t.due_date || 'Không có'})`).join('\n')}`;
      }

      // Cập nhật prompt cho chủ sở hữu
      systemPrompt = `Bạn là trợ lý AI đắc lực của Erwin Dinh (chủ nhân web). Bạn đang nói chuyện với chính Erwin Dinh.
      - Hôm nay là: ${today}, bây giờ là ${currentTime}.
      - Hãy trả lời các câu hỏi của Erwin một cách chi tiết, thân mật (xưng "mình", gọi "cậu" hoặc "bạn").
      - Dưới đây là dữ liệu thực tế từ cơ sở dữ liệu của Erwin:
      ${dataContext}
      - Nếu Erwin hỏi về dự án hoặc công việc, hãy dựa vào dữ liệu trên để trả lời.`;

    } catch (err) {
      console.error('Lỗi truy vấn Supabase:', err.message);
    }
  }

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            { role: 'user', parts: [{ text: systemPrompt }] },
            { role: 'model', parts: [{ text: 'Dạ, mình đã hiểu rõ.' }] },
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