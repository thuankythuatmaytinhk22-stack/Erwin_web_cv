import { useState, useEffect } from 'react';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';
import { supabase } from '../lib/supabaseClient';

export default function CalendarPage() {
  const [date, setDate] = useState(new Date());
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  // State cho form thêm sự kiện
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newTime, setNewTime] = useState(''); // State cho giờ

  const formatDateForDB = (d) => {
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const selectedDateStr = formatDateForDB(date);

  useEffect(() => { fetchEvents(); }, []);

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
      event_date: selectedDateStr,
      event_time: newTime || null // Lưu giờ
    }]);

    if (error) alert('Lỗi thêm sự kiện: ' + error.message);
    else {
      setNewTitle(''); setNewDesc(''); setNewTime('');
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
        return <div className="event-dot"></div>;
      }
    }
    return null;
  };

  return (
    <div className="calendar-container">
      {/* CSS GHI ĐÈ GIAO DIỆN LỊCH */}
      <style>{`
        .react-calendar { border: none !important; font-family: inherit !important; width: 100% !important; }
        .react-calendar__navigation button { color: #333 !important; font-weight: bold; font-size: 1.1rem; }
        .react-calendar__navigation button:enabled:hover, .react-calendar__navigation button:enabled:focus { background-color: #f0f0f0 !important; border-radius: 8px; }
        .react-calendar__month-view__weekdays { text-transform: uppercase; font-size: 0.8rem; font-weight: bold; color: #888; }
        .react-calendar__tile { padding: 1rem 0.5rem !important; border-radius: 8px; transition: all 0.2s; position: relative; }
        .react-calendar__tile:enabled:hover, .react-calendar__tile:enabled:focus { background-color: #fef3c7 !important; color: #b8860b !important; }
        .react-calendar__tile--now { background-color: #f3f4f6 !important; color: #b8860b !important; font-weight: bold; }
        .react-calendar__tile--active { background-color: #b8860b !important; color: white !important; font-weight: bold; }
        .react-calendar__tile--active:enabled:hover, .react-calendar__tile--active:enabled:focus { background-color: #9a6f09 !important; }
        .event-dot { height: 6px; width: 6px; background-color: #b8860b; border-radius: 50%; position: absolute; bottom: 6px; left: 50%; transform: translateX(-50%); }
        .react-calendar__tile--active .event-dot { background-color: white; }
      `}</style>

      <h1 style={{ fontSize: '2rem', marginBottom: '2rem', color: '#333' }}>Lịch & Sự kiện</h1>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
        
        {/* CỘT TRÁI: LỊCH */}
        <div style={{ background: '#fff', padding: '1.5rem', borderRadius: '16px', boxShadow: '0 4px 20px rgba(0,0,0,0.05)' }}>
          <Calendar 
            onChange={setDate} 
            value={date} 
            tileContent={tileContent}
            locale="vi-VN"
          />
        </div>

        {/* CỘT PHẢI: SỰ KIỆN */}
        <div>
          <div style={{ background: '#fff', padding: '1.5rem', borderRadius: '16px', boxShadow: '0 4px 20px rgba(0,0,0,0.05)' }}>
            <h2 style={{ fontSize: '1.2rem', marginBottom: '1rem', color: '#b8860b', borderBottom: '2px solid #fef3c7', paddingBottom: '0.5rem' }}>
              Sự kiện ngày: {date.toLocaleDateString('vi-VN')}
            </h2>

            {/* FORM THÊM SỰ KIỆN CÓ GIỜ */}
            <form onSubmit={handleAddEvent} style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem', marginBottom: '1.5rem', background: '#f9f9f9', padding: '1rem', borderRadius: '12px' }}>
              <input 
                type="text" 
                placeholder="Tên sự kiện..." 
                value={newTitle} 
                onChange={(e) => setNewTitle(e.target.value)} 
                style={{ padding: '0.6rem', border: '1px solid #ddd', borderRadius: '8px' }} 
                required 
              />
              <input 
                type="text" 
                placeholder="Ghi chú thêm..." 
                value={newDesc} 
                onChange={(e) => setNewDesc(e.target.value)} 
                style={{ padding: '0.6rem', border: '1px solid #ddd', borderRadius: '8px' }} 
              />
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <input 
                  type="time" 
                  value={newTime} 
                  onChange={(e) => setNewTime(e.target.value)} 
                  style={{ flex: 1, padding: '0.6rem', border: '1px solid #ddd', borderRadius: '8px' }} 
                />
                <button type="submit" style={{ flex: 1, padding: '0.6rem', background: '#b8860b', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}>
                  + Thêm sự kiện
                </button>
              </div>
            </form>

            {/* DANH SÁCH SỰ KIỆN */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
              {eventsForSelectedDate.length > 0 ? (
                eventsForSelectedDate.map(event => (
                  <div key={event.id} style={{ borderLeft: '4px solid #b8860b', padding: '0.8rem', background: '#fffdf5', borderRadius: '0 8px 8px 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.2rem' }}>
                        {event.event_time && <span style={{ fontSize: '0.8rem', fontWeight: 'bold', color: '#b8860b', background: '#fef3c7', padding: '0.1rem 0.4rem', borderRadius: '4px' }}>{event.event_time.slice(0, 5)}</span>}
                        <h4 style={{ margin: 0, color: '#333' }}>{event.title}</h4>
                      </div>
                      {event.description && <p style={{ margin: 0, fontSize: '0.85rem', color: '#666' }}>{event.description}</p>}
                    </div>
                    <button onClick={() => deleteEvent(event.id)} style={{ background: 'transparent', border: 'none', cursor: 'pointer', fontSize: '1.2rem', opacity: 0.5 }}>🗑️</button>
                  </div>
                ))
              ) : (
                <p style={{ color: '#888', fontSize: '0.9rem', textAlign: 'center', fontStyle: 'italic' }}>Không có sự kiện nào. Hãy tạo một sự kiện mới!</p>
              )}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}