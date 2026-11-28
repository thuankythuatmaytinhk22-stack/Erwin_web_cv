import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';

// Danh sách màu cho ghi chú
const NOTE_COLORS = ['#fff9c4', '#f8bbd0', '#c8e6c9', '#bbdefb', '#e1bee7', '#ffccbc'];

export default function NotePage() {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);

  // State cho form thêm mới
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [newColor, setNewColor] = useState(NOTE_COLORS[0]);

  useEffect(() => {
    fetchNotes();
  }, []);

  const fetchNotes = async () => {
    setLoading(true);
    try {
      // Lấy notes, ưu tiên ghim lên đầu, sau đó mới đến mới nhất
      const { data, error } = await supabase
        .from('notes')
        .select('*')
        .order('is_pinned', { ascending: false })
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      setNotes(data || []);
    } catch (error) {
      console.error('Lỗi lấy notes:', error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const { error } = await supabase.from('notes').insert([{
      title: newTitle,
      content: newContent,
      color: newColor
    }]);

    if (error) alert('Lỗi thêm ghi chú: ' + error.message);
    else {
      setNewTitle(''); setNewContent(''); setNewColor(NOTE_COLORS[0]);
      fetchNotes();
    }
  };

  const togglePin = async (note) => {
    const { error } = await supabase
      .from('notes')
      .update({ is_pinned: !note.is_pinned })
      .eq('id', note.id);
      
    if (!error) fetchNotes(); // Load lại để sắp xếp
  };

  const deleteNote = async (id) => {
    if (!window.confirm('Bạn có chắc muốn xóa ghi chú này?')) return;
    const { error } = await supabase.from('notes').delete().eq('id', id);
    if (!error) fetchNotes();
  };

  if (loading) return <div style={{ padding: '2rem' }}>Đang tải ghi chú...</div>;

  return (
    <div style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
      <h1 style={{ fontSize: '2rem', marginBottom: '2rem', color: '#333' }}>Ghi chú cá nhân</h1>

      {/* FORM THÊM GHI CHÚ MỚI */}
      <div style={{ background: '#fff', padding: '1.5rem', borderRadius: '12px', boxShadow: '0 4px 15px rgba(0,0,0,0.05)', marginBottom: '2rem' }}>
        <h3 style={{ marginBottom: '1rem', color: '#555' }}>✍️ Tạo ghi chú mới</h3>
        <form onSubmit={handleAddNote} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <input 
            type="text" 
            placeholder="Tiêu đề ghi chú..." 
            value={newTitle} 
            onChange={(e) => setNewTitle(e.target.value)} 
            style={{ padding: '0.8rem', border: '1px solid #ddd', borderRadius: '8px', fontSize: '1rem', fontWeight: 'bold' }}
            required 
          />
          <textarea 
            placeholder="Nội dung chi tiết..." 
            value={newContent} 
            onChange={(e) => setNewContent(e.target.value)} 
            rows="3"
            style={{ padding: '0.8rem', border: '1px solid #ddd', borderRadius: '8px', fontSize: '0.95rem', fontFamily: 'inherit' }}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            {/* CHỌN MÀU */}
            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
              <span style={{ fontSize: '0.9rem', color: '#666' }}>Màu:</span>
              {NOTE_COLORS.map(c => (
                <div 
                  key={c} 
                  onClick={() => setNewColor(c)}
                  style={{ 
                    width: '24px', height: '24px', borderRadius: '50%', backgroundColor: c, cursor: 'pointer',
                    border: newColor === c ? '3px solid #333' : '1px solid #ccc',
                    transform: newColor === c ? 'scale(1.1)' : 'none',
                    transition: 'all 0.2s'
                  }}
                />
              ))}
            </div>
            <button type="submit" style={{ padding: '0.6rem 2rem', background: '#b8860b', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}>
              + Thêm ghi chú
            </button>
          </div>
        </form>
      </div>

      {/* DANH SÁCH GHI CHÚ DẠNG LƯỚI */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.5rem' }}>
        {notes.map(note => (
          <div 
            key={note.id} 
            style={{ 
              backgroundColor: note.color, 
              padding: '1.2rem', 
              borderRadius: '12px', 
              boxShadow: '0 4px 10px rgba(0,0,0,0.08)',
              display: 'flex', flexDirection: 'column',
              position: 'relative',
              minHeight: '180px'
            }}
          >
            {/* NÚT GHIM VÀ XÓA */}
            <div style={{ position: 'absolute', top: '10px', right: '10px', display: 'flex', gap: '5px' }}>
              <button onClick={() => togglePin(note)} style={{ background: 'transparent', border: 'none', cursor: 'pointer', fontSize: '1.2rem', opacity: note.is_pinned ? 1 : 0.3 }} title="Ghim">
                📌
              </button>
              <button onClick={() => deleteNote(note.id)} style={{ background: 'transparent', border: 'none', cursor: 'pointer', fontSize: '1.2rem', opacity: 0.6 }} title="Xóa">
                🗑️
              </button>
            </div>

            <h3 style={{ margin: '0 0 1rem 0', fontSize: '1.2rem', color: '#333', paddingRight: '50px', wordBreak: 'break-word' }}>
              {note.title}
            </h3>
            <p style={{ margin: 0, fontSize: '0.95rem', color: '#444', whiteSpace: 'pre-wrap', flex: 1 }}>
              {note.content}
            </p>
            
            <p style={{ margin: '1rem 0 0 0', fontSize: '0.75rem', color: '#666', textAlign: 'right' }}>
              {new Date(note.created_at).toLocaleDateString('vi-VN')}
            </p>
          </div>
        ))}
      </div>

      {notes.length === 0 && <p style={{ color: '#888', textAlign: 'center', marginTop: '3rem' }}>Chưa có ghi chú nào. Hãy tạo ghi chú đầu tiên!</p>}
    </div>
  );
}