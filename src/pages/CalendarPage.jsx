import { useState, useEffect } from 'react';
import { Calendar, momentLocalizer } from 'react-big-calendar';
import moment from 'moment';
import 'moment/locale/vi';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import { supabase } from '../lib/supabaseClient';

moment.locale('vi');
const localizer = momentLocalizer(moment);

export default function CalendarPage() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  const [selectedDate, setSelectedDate] = useState(new Date());
  const [newTitle, setNewTitle] = useState('');
  const [newTime, setNewTime] = useState('');

  const formatDateForDB = (d) => {
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  useEffect(() => { fetchEvents(); }, []);

  const fetchEvents = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('events')
        .select('*')
        .order('created_at', { ascending: true });
      
      if (error) throw error;
      
      const formattedEvents = (data || []).map(ev => {
        const startDate = ev.event_time 
          ? new Date(`${ev.event_date}T${ev.event_time}`) 
          : new Date(`${ev.event_date}T00:00:00`);
          
        // Hiển thị thêm giờ vào tiêu đề sự kiện
        const timeStr = ev.event_time ? ev.event_time.slice(0, 5) : 'Cả ngày';
        const displayTitle = `[${timeStr}] ${ev.title}`;

        return {
          id: ev.id,
          title: displayTitle,
          start: startDate,
          end: new Date(startDate.getTime() + 60 * 60 * 1000),
          desc: ev.description,
          allDay: !ev.event_time
        };
      });
      
      setEvents(formattedEvents);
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
      description: '',
      event_date: formatDateForDB(selectedDate),
      event_time: newTime || null
    }]);

    if (error) alert('Lỗi thêm sự kiện: ' + error.message);
    else {
      setNewTitle(''); setNewTime('');
      fetchEvents();
    }
  };

  const deleteEvent = async (event) => {
    if (!window.confirm(`Xóa sự kiện "${event.title}"?`)) return;
    await supabase.from('events').delete().eq('id', event.id);
    fetchEvents();
  };

  const handleSelectSlot = ({ start }) => {
    setSelectedDate(start);
    document.getElementById('form-section').scrollIntoView({ behavior: 'smooth' });
  };

  const handleSelectEvent = (event) => {
    if (window.confirm(`Bạn có muốn xóa sự kiện: "${event.title}"?`)) {
      deleteEvent(event);
    }
  };

  // === LOGIC TÔ MÀU NGÀY ===
  const dayPropGetter = (date) => {
    const today = moment().startOf('day');
    const cellDate = moment(date).startOf('day');
    
    const dateStr = formatDateForDB(date);
    const hasEvent = events.some(e => moment(e.start).format('YYYY-MM-DD') === dateStr);

    let className = '';

    if (cellDate.isSame(today)) {
      className = 'day-today'; // Màu đỏ (Hôm nay)
    } else if (cellDate.isBefore(today)) {
      className = 'day-past';  // Màu xanh (Đã qua)
    } else {
      className = 'day-future'; // Màu vàng (Chưa tới)
    }

    if (hasEvent) {
      className += ' has-event'; // Thêm class nếu có sự kiện để làm đậm viền
    }

    return { className };
  };

  const customStyles = `
    .rbc-calendar { font-family: inherit !important; min-height: 700px; }
    .rbc-header { padding: 12px 0 !important; font-weight: bold; color: #b8860b; background: #fef3c7; border-bottom: 2px solid #e5e7eb !important; text-transform: uppercase; font-size: 0.9rem; }
    
    /* Style cho các sự kiện */
    .rbc-event { background-color: #b8860b !important; border-radius: 6px !important; padding: 2px 6px !important; font-size: 0.8rem !important; border: none !important; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
    .rbc-event-content { font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    
    /* Màu nền các ô ngày */
    .day-today { background-color: #fee2e2 !important; } /* Đỏ nhạt cho hôm nay */
    .day-today .rbc-date-cell { color: #dc2626 !important; font-weight: bold; font-size: 1.1rem; }
    
    .day-past { background-color: #ecfdf5 !important; } /* Xanh lá nhạt cho ngày đã qua */
    .day-past .rbc-date-cell { color: #059669 !important; opacity: 0.7; }
    
    .day-future { background-color: #fffbeb !important; } /* Vàng nhạt cho ngày chưa tới */
    .day-future .rbc-date-cell { color: #b45309 !important; }
    
    /* Highlight ngày có sự kiện (thêm viền hoặc chấm) */
    .has-event { border: 2px solid #b8860b !important; }
    
    /* Các style khác */
    .rbc-today { background-color: transparent !important; } /* Ghi đè style mặc định của thư viện */
    .rbc-off-range-bg { background-color: #f9fafb !important; }
    .rbc-btn-group button { color: #333 !important; border: 1px solid #ddd !important; border-radius: 6px !important; margin: 0 2px; padding: 6px 12px; background: #fff; font-weight: 500; transition: all 0.2s; }
    .rbc-btn-group button:hover { background: #f3f4f6 !important; }
    .rbc-toolbar-label { font-size: 1.4rem !important; font-weight: bold; color: #333; }
  `;

  return (
    <div style={{ padding: '2rem', maxWidth: '1400px', margin: '0 auto' }}>
      <style>{customStyles}</style>
      
      <h1 style={{ fontSize: '2rem', marginBottom: '2rem', color: '#333' }}>Lịch & Sự kiện</h1>

      <div id="form-section" style={{ background: '#fff', padding: '1.5rem', borderRadius: '12px', boxShadow: '0 4px 15px rgba(0,0,0,0.05)', marginBottom: '2rem' }}>
        <h3 style={{ marginBottom: '1rem', color: '#555' }}>➕ Thêm sự kiện cho ngày: <span style={{ color: '#b8860b' }}>{selectedDate.toLocaleDateString('vi-VN')}</span></h3>
        <form onSubmit={handleAddEvent} style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          <input 
            type="text" 
            placeholder="Tên sự kiện / công việc..." 
            value={newTitle} 
            onChange={(e) => setNewTitle(e.target.value)} 
            style={{ flex: '2 1 300px', padding: '0.8rem', border: '1px solid #ddd', borderRadius: '8px' }} 
            required 
          />
          <input 
            type="time" 
            value={newTime} 
            onChange={(e) => setNewTime(e.target.value)} 
            style={{ flex: '1 1 150px', padding: '0.8rem', border: '1px solid #ddd', borderRadius: '8px' }} 
          />
          <button type="submit" style={{ padding: '0.8rem 2rem', background: '#b8860b', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}>
            + Thêm sự kiện
          </button>
        </form>
        
        {/* Chú thích màu */}
        <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem', fontSize: '0.85rem' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}><span style={{width:'12px', height:'12px', background:'#fee2e2', display:'inline-block', border:'1px solid #fca5a5'}}></span> Hôm nay</span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}><span style={{width:'12px', height:'12px', background:'#ecfdf5', display:'inline-block', border:'1px solid #6ee7b7'}}></span> Đã qua</span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}><span style={{width:'12px', height:'12px', background:'#fffbeb', display:'inline-block', border:'1px solid #fcd34d'}}></span> Sắp tới</span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}><span style={{width:'12px', height:'12px', background:'#fff', display:'inline-block', border:'2px solid #b8860b'}}></span> Có sự kiện</span>
        </div>
      </div>

      <div style={{ background: '#fff', padding: '1.5rem', borderRadius: '12px', boxShadow: '0 4px 15px rgba(0,0,0,0.05)' }}>
        {loading ? (
          <div style={{ textAlign: 'center', padding: '3rem' }}>Đang tải lịch...</div>
        ) : (
          <Calendar
            localizer={localizer}
            events={events}
            startAccessor="start"
            endAccessor="end"
            style={{ height: '750px' }}
            selectable
            onSelectSlot={handleSelectSlot}
            onSelectEvent={handleSelectEvent}
            dayPropGetter={dayPropGetter}
            messages={{
              next: "Sau", previous: "Trước", today: "Hôm nay",
              month: "Tháng", week: "Tuần", day: "Ngày", agenda: "Danh sách"
            }}
            views={['month', 'week', 'day', 'agenda']}
          />
        )}
      </div>

    </div>
  );
}