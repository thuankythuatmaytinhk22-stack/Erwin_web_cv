import { useState, useEffect } from 'react';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css'; // Import CSS mặc định của lịch
import { supabase } from '../lib/supabaseClient';

export default function CalendarPage() {
  const [date, setDate] = useState(new Date());
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  // State cho form thêm sự kiện
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');

  // Định dạng ngày để lưu vào Database (YYYY-MM-DD)
  const formatDateForDB = (d) => {
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const selectedDateStr = formatDateForDB(date);

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('events')
        .select('*')
        .order('created_at', { ascending: true });
      
      if (error) throw error;
      setEvents(data || []);
    } catch (error) {
      console.error('Lỗi lấy sự kiện:', error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleAddEvent = async (e) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const { error } = await supabase.from('events').insert([{
      title: newTitle,
      description: newDesc,
      event_date: selectedDateStr
    }]);

    if (error) alert('Lỗi thêm sự kiện: ' + error.message);
    else {
      setNewTitle(''); setNewDesc('');
      fetchEvents();
    }
  };

  const deleteEvent = async (id) => {
    if (!window.confirm('Xóa sự kiện này?')) return;
    await supabase.from('events').delete().eq('id', id);
    fetchEvents();
  };

  // Lọc sự kiện của ngày đang chọn
  const eventsForSelectedDate = events.filter(e => e.event_date === selectedDateStr);

  // Hàm hiển thị dấu chấm trên lịch nếu ngày đó có sự kiện
  const tileContent = ({ date, view }) => {
    if (view === 'month') {
      const dateStr = formatDateForDB(date);
      if (events.some(e => e.event_date === dateStr)) {
        return <div style={{ height: '6px', width: '6px', backgroundColor: '#b8860b', borderRadius: '50%', margin: '2px auto 0' }}></div>;
      }
    }
    return null;
  };

  return (
    <div style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
      <h1 style={{ fontSize: '2rem', marginBottom: '2rem', color: '#333' }}>Lịch & Sự kiện</h1>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
        
        {/* CỘT TRÁI: LỊCH */}
        <div style={{ background: '#fff', padding: '1.5rem', borderRadius: '12px', boxShadow: '0 4px 15px rgba(0,0,0,0.05)' }}>
          <Calendar 
            onChange={setDate} 
            value={date} 
            tileContent={tileContent}
            locale="vi-VN"
          />
        </div>

        {/* CỘT PHẢI: SỰ KIỆN CỦA NGÀY ĐÓ */}
        <div>
          <div style={{ background: '#fff', padding: '1.5rem', borderRadius: '12px', boxShadow: '0 4px 15px rgba(0,0,0,0.05)' }}>
            <h2 style={{ fontSize: '1.2rem', marginBottom: '1rem', color: '#b8860b' }}>
              Sự kiện ngày: {date.toLocaleDateString('vi-VN')}
            </h2>

            {/* FORM THÊM SỰ KIỆN */}
            <form onSubmit={handleAddEvent} style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '1.5rem', background: '#f9f9f9', padding: '1rem', borderRadius: '8px' }}>
              <input 
                type="text" 
                placeholder="Tên sự kiện..." 
                value={newTitle} 
                onChange={(e) => setNewTitle(e.target.value)} 
                style={{ padding: '0.6rem', border: '1px solid #ccc', borderRadius: '6px' }} 
                required 
              />
              <input 
                type="text" 
                placeholder="Ghi chú thêm (không bắt buộc)..." 
                value={newDesc} 
                onChange={(e) => setNewDesc(e.target.value)} 
                style={{ padding: '0.6rem', border: '1px solid #ccc', borderRadius: '6px' }} 
              />
              <button type="submit" style={{ padding: '0.6rem', background: '#b8860b', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>
                + Thêm sự kiện
              </button>
            </form>

            {/* DANH SÁCH SỰ KIỆN */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
              {eventsForSelectedDate.map(event => (
                <div key={event.id} style={{ borderLeft: '4px solid #b8860b', padding: '0.8rem', background: '#fffdf5', borderRadius: '0 8px 8px 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <h4 style={{ margin: '0 0 0.3rem 0', color: '#333' }}>{event.title}</h4>
                    {event.description && <p style={{ margin: 0, fontSize: '0.85rem', color: '#666' }}>{event.description}</p>}
                  </div>
                  <button onClick={() => deleteEvent(event.id)} style={{ background: 'transparent', border: 'none', cursor: 'pointer', fontSize: '1.2rem', opacity: 0.6 }}>🗑️</button>
                </div>
              ))}
              {eventsForSelectedDate.length === 0 && <p style={{ color: '#888', fontSize: '0.9rem', textAlign: 'center' }}>Không có sự kiện nào trong ngày này.</p>}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}