import { useState } from 'react';
import { MessageCircle, Send, X } from 'lucide-react';

export default function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { role: 'bot', text: 'Xin chào! Mình là trợ lý AI của Erwin. Bạn cần hỏi gì không?' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMsg = input;
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setInput('');
    setLoading(true);

    // KIỂM TRA TRẠNG THÁI ĐĂNG NHẬP
    const savedUser = localStorage.getItem('user');
    const isOwner = !!savedUser; // true nếu đã đăng nhập

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          message: userMsg,
          isOwner: isOwner // Gửi trạng thái lên API
        })
      });
      const data = await res.json();
      
      setMessages(prev => [...prev, { role: 'bot', text: data.text || 'Lỗi kết nối.' }]);
    } catch (err) {
      setMessages(prev => [...prev, { role: 'bot', text: 'Đã xảy ra lỗi khi kết nối với AI.' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ position: 'fixed', bottom: '20px', right: '20px', zIndex: 1000, fontFamily: 'sans-serif' }}>
      {isOpen && (
        <div style={{ width: '350px', height: '500px', background: '#fff', borderRadius: '12px', boxShadow: '0 5px 25px rgba(0,0,0,0.2)', display: 'flex', flexDirection: 'column', overflow: 'hidden', marginBottom: '10px' }}>
          
          {/* Header */}
          <div style={{ background: '#b8860b', color: '#fff', padding: '12px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontWeight: 'bold' }}>AI Trợ lý</span>
            <button onClick={() => setIsOpen(false)} style={{ background: 'transparent', border: 'none', color: '#fff', cursor: 'pointer' }}><X size={18} /></button>
          </div>

          {/* Messages */}
          <div style={{ flex: 1, padding: '16px', overflowY: 'auto', background: '#f9f9f9', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {messages.map((msg, i) => (
              <div key={i} style={{ alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start', background: msg.role === 'user' ? '#b8860b' : '#fff', color: msg.role === 'user' ? '#fff' : '#333', padding: '8px 12px', borderRadius: '12px', maxWidth: '80%', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', fontSize: '0.95rem', lineHeight: '1.4' }}>
                {msg.text}
              </div>
            ))}
            {loading && <div style={{ alignSelf: 'flex-start', color: '#888', fontStyle: 'italic' }}>AI đang gõ...</div>}
          </div>

          {/* Input */}
          <form onSubmit={handleSend} style={{ padding: '12px', background: '#fff', borderTop: '1px solid #eee', display: 'flex', gap: '8px' }}>
            <input 
              value={input} 
              onChange={(e) => setInput(e.target.value)} 
              placeholder="Nhập câu hỏi..." 
              style={{ flex: 1, padding: '8px', border: '1px solid #ddd', borderRadius: '20px', outline: 'none' }} 
            />
            <button type="submit" disabled={loading} style={{ background: '#b8860b', color: '#fff', border: 'none', borderRadius: '50%', width: '36px', height: '36px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Send size={16} />
            </button>
          </form>
        </div>
      )}

      {/* Nút bấm nổi */}
      <button 
        onClick={() => setIsOpen(!isOpen)} 
        style={{ width: '60px', height: '60px', borderRadius: '50%', background: '#b8860b', color: '#fff', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.2)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
      >
        {isOpen ? <X size={24} /> : <MessageCircle size={24} />}
      </button>
    </div>
  );
}