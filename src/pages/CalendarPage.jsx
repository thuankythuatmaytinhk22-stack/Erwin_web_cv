import { useState, useEffect } from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import interactionPlugin from '@fullcalendar/interaction';
import timeGridPlugin from '@fullcalendar/timegrid';
import { supabase } from '../lib/supabaseClient';

export default function CalendarPage() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  // State cho form thêm sự kiện
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [newTitle, setNewTitle] = useState('');
  const [newTime, setNewTime] = useState('');

  useEffect(() => { fetchEvents(); }, []);

  const fetchEvents = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('events')
        .select('*')
        .order('created_at', { ascending: true });
      
      if (error) throw error;
      
      // Chuyển đổi dữ liệu sang định dạng của FullCalendar
      const formattedEvents = (data || []).map(ev => {
        // Nếu có giờ, tạo chuỗi ISO (YYYY-MM-DDTHH:mm:ss)
        const startStr = ev.event_time 
          ? `${ev.event_date}T${ev.event_time}` 
          : ev.event_date;
          
        return {
          id: ev.id,
          title: ev.title,
          start: startStr,
          allDay: !ev.event_time,
          extendedProps: {
            description: ev.description,
            time: ev.event_time ? ev.event_time.slice(0, 5) : 'Cả ngày'
          }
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
      event_date: selectedDate,
      event_time: newTime || null
    }]);

    if (error) alert('Lỗi thêm sự kiện: ' + error.message);
    else {
      setNewTitle(''); setNewTime('');
      fetchEvents();
    }
  };

  const handleDateClick = (arg) => {
    setSelectedDate(arg.dateStr);
    document.getElementById('form-section').scrollIntoView({ behavior: 'smooth' });
  };

  const handleEventClick = (info) => {
    if (window.confirm(`Bạn có chắc muốn xóa sự kiện: "${info.event.title}"?`)) {
      supabase.from('events').delete().eq('id', info.event.id).then(() => fetchEvents());
    }
  };

  // CSS Tùy chỉnh FullCalendar
  const customStyles = `
    .fc { font-family: inherit !important; }
    .fc-toolbar-title { font-size: 1.5rem !important; color: #333; font-weight: bold; }
    .fc-button-primary { background-color: #fff !important; color: #333 !important; border-color: #ddd !important; }
    .fc-button-primary:hover { background-color: #f3f4f6 !important; }
    .fc-button-active { background-color: #fef3c7 !important; color: #b8860b !important; border-color: #fcd34d !important; }
    
    .fc-col-header-cell { background-color: #fef3c7; padding: 10px 0 !important; }
    .fc-col-header-cell-cushion { color: #b8860b !important; font-weight: bold; text-transform: uppercase; font-size: 0.85rem; }

    .fc-daygrid-day-number { font-weight: bold; color: #333; padding: 4px 8px !important; }
    
    /* Ngày đã qua: Xanh lá nhạt */
    .fc-day-past { background-color: #f0fdf4 !important; }
    
    /* Ngày hôm nay: Đỏ nhạt */
    .fc-day-today { background-color: #fef2f2 !important; }
    .fc-day-today .fc-daygrid-day-number { color: #dc2626 !important; font-size: 1.1rem; background: #fee2e2; border-radius: 50%; width: 28px; height: 28px; display: flex; align-items: center; justify-content: center; margin: 4px; }
    
    /* Ngày sắp tới: Vàng nhạt (mặc định) */
    .fc-day-future { background-color: #fffbeb !important; }

    /* Style cho Sự kiện */
    .fc-event { border: none !important; border-radius: 4px !important; padding: 2px 4px !important; cursor: pointer; }
    .fc-event-main { color: #fff !important; font-weight: 500; font-size: 0.85rem; display: flex; gap: 4px; }
    
    /* Làm đậm ngày có sự kiện (viền) */
    .has-event { box-shadow: inset 0 0 0 2px #b8860b; }

    .fc-daygrid-day.fc-day-future.has-event .fc-daygrid-day-frame { border: 2px solid #b8860b; border-radius: 8px; }
  `;

  return (
    <div style={{ padding: '2rem', maxWidth: '1400px', margin: '0 auto' }}>
      <style>{customStyles}</style>
      
      <h1 style={{ fontSize: '2rem', marginBottom: '2rem', color: '#333' }}>Lịch & Sự kiện</h1>

      {/* FORM THÊM SỰ KIỆN */}
      <div id="form-section" style={{ background: '#fff', padding: '1.5rem', borderRadius: '12px', boxShadow: '0 4px 15px rgba(0,0,0,0.05)', marginBottom: '2rem' }}>
        <h3 style={{ marginBottom: '1rem', color: '#555' }}>➕ Thêm sự kiện cho ngày: <span style={{ color: '#b8860b' }}>{new Date(selectedDate).toLocaleDateString('vi-VN')}</span></h3>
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
        <p style={{ fontSize: '0.85rem', color: '#888', marginTop: '0.8rem', fontStyle: 'italic' }}>
          * Mẹo: Bạn có thể click trực tiếp vào ô ngày trên lịch để chọn ngày. Click vào sự kiện để xóa.
        </p>
      </div>

      {/* LỊCH FULLCALENDAR */}
      <div style={{ background: '#fff', padding: '1.5rem', borderRadius: '12px', boxShadow: '0 4px 15px rgba(0,0,0,0.05)' }}>
        {loading ? (
          <div style={{ textAlign: 'center', padding: '3rem' }}>Đang tải lịch...</div>
        ) : (
          <FullCalendar
            plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
            initialView="dayGridMonth"
            events={events}
            locale="vi" // FullCalendar hỗ trợ sẵn tiếng Việt
            headerToolbar={{
              left: 'prev,next today',
              center: 'title',
              right: 'dayGridMonth,timeGridWeek,timeGridDay'
            }}
            buttonText={{
              today: 'Hôm nay',
              month: 'Tháng',
              week: 'Tuần',
              day: 'Ngày'
            }}
            dateClick={handleDateClick}
            eventClick={handleEventClick}
            eventContent={(eventInfo) => {
              // Render nội dung sự kiện với Giờ và Tên
              const time = eventInfo.event.extendedProps.time;
              const title = eventInfo.event.title;
              const isAllDay = eventInfo.event.allDay;

              return (
                <div style={{ display: 'flex', gap: '4px', overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis', width: '100%' }}>
                  {!isAllDay && <span style={{ fontWeight: 'bold' }}>{time}</span>}
                  <span>{title}</span>
                </div>
              );
            }}
            dayCellClassNames={(arg) => {
              const classes = [];
              const todayStr = new Date().toISOString().split('T')[0];
              const cellDateStr = arg.date.toISOString().split('T')[0];
              
              // Tự động thêm class 'has-event' nếu ngày đó có sự kiện
              if (events.some(e => e.start.startsWith(cellDateStr))) {
                classes.push('has-event');
              }
              
              return classes;
            }}
            // Chỉnh màu sắc event mặc định thành màu vàng đồng
            eventBackgroundColor="#b8860b"
            eventBorderColor="#9a6f09"
            eventTextColor="#ffffff"
          />
        )}
      </div>
    </div>
  );
}