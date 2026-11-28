import { useState, useEffect } from 'react';
import { Calendar, momentLocalizer } from 'react-big-calendar';
import moment from 'moment';
import 'moment/locale/vi'; // Hỗ trợ tiếng Việt
import 'react-big-calendar/lib/css/react-big-calendar.css'; // CSS mặc định của thư viện
import { supabase } from '../lib/supabaseClient';

// Cấu hình ngôn ngữ tiếng Việt
moment.locale('vi');
const localizer = momentLocalizer(moment);

export default function CalendarPage() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  // State cho form thêm sự kiện (Chúng ta sẽ dùng Modal hoặc form bên dưới)
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [newTitle, setNewTitle] = useState('');
  const [newTime, setNewTime] = useState('');

  // Hàm format ngày để lưu DB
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
      
      // Chuyển đổi dữ liệu từ DB sang định dạng của react-big-calendar
      const formattedEvents = (data || []).map(ev => {
        const startDate = ev.event_time 
          ? new Date(`${ev.event_date}T${ev.event_time}`) 
          : new Date(`${ev.event_date}T00:00:00`); // Nếu không có giờ, mặc định là 00:00
          
        return {
          id: ev.id,
          title: ev.title,
          start: startDate,
          end: new Date(startDate.getTime() + 60 * 60 * 1000), // Mặc định kéo dài 1 tiếng
          desc: ev.description,
          allDay: !ev.event_time // Nếu không có giờ thì đánh dấu là sự kiện cả ngày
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
      description: '', // Tạm thời để trống hoặc thêm input nếu muốn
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

  // Khi click vào một ô ngày trên lịch
  const handleSelectSlot = ({ start }) => {
    setSelectedDate(start);
    // Tự động cuộn xuống form nhập liệu
    document.getElementById('form-section').scrollIntoView({ behavior: 'smooth' });
  };

  // Khi click vào một sự kiện đã có
  const handleSelectEvent = (event) => {
    if (window.confirm(`Bạn có muốn xóa sự kiện: "${event.title}"?`)) {
      deleteEvent(event);
    }
  };

  // CSS tùy chỉnh để làm đẹp thư viện lịch
  const customStyles = `
    .rbc-calendar { font-family: inherit !important; min-height: 700px; }
    .rbc-header { padding: 12px 0 !important; font-weight: bold; color: #b8860b; background: #fef3c7; border-bottom: 2px solid #e5e7eb !important; text-transform: uppercase; font-size: 0.9rem; }
    .rbc-event { background-color: #b8860b !important; border-radius: 6px !important; padding: 2px 6px !important; font-size: 0.85rem !important; border: none !important; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
    .rbc-event-content { font-weight: 500; }
    .rbc-today { background-color: #fffbeb !important; }
    .rbc-off-range-bg { background-color: #f9fafb !important; }
    .rbc-time-view { border: none !important; }
    .rbc-timeslot-group { border-bottom: 1px solid #f3f4f6 !important; }
    .rbc-btn-group button { color: #333 !important; border: 1px solid #ddd !important; border-radius: 6px !important; margin: 0 2px; padding: 6px 12px; background: #fff; font-weight: 500; transition: all 0.2s; }
    .rbc-btn-group button:hover { background: #f3f4f6 !important; }
    .rbc-toolbar-label { font-size: 1.4rem !important; font-weight: bold; color: #333; }
  `;

  return (
    <div style={{ padding: '2rem', maxWidth: '1400px', margin: '0 auto' }}>
      <style>{customStyles}</style>
      
      <h1 style={{ fontSize: '2rem', marginBottom: '2rem', color: '#333' }}>Lịch & Sự kiện</h1>

      {/* FORM THÊM SỰ KIỆN */}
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
        <p style={{ fontSize: '0.85rem', color: '#888', marginTop: '0.8rem', fontStyle: 'italic' }}>
          * Mẹo: Bạn có thể click trực tiếp vào một ô ngày bất kỳ trên lịch bên dưới để chọn ngày đó. Click vào sự kiện để xóa.
        </p>
      </div>

      {/* LỊCH TOÀN MÀN HÌNH */}
      <div style={{ background: '#fff', padding: '1.5rem', borderRadius: '12px', boxShadow: '0 4px 15px rgba(0,0,0,0.05)' }}>
        {loading ? (
          <div style={{ textAlign: 'center', padding: '3rem' }}>Đang tải lịch...</div>
        ) : (
          <Calendar
            localizer={localizer}
            events={events}
            startAccessor="start"
            endAccessor="end"
            style={{ height: '750px' }} // Chiều cao cố định cho lịch
            selectable
            onSelectSlot={handleSelectSlot}
            onSelectEvent={handleSelectEvent}
            messages={{
              next: "Sau", previous: "Trước", today: "Hôm nay",
              month: "Tháng", week: "Tuần", day: "Ngày", agenda: "Danh sách"
            }}
            views={['month', 'week', 'day', 'agenda']} // Cho phép xem theo Tháng, Tuần, Ngày
          />
        )}
      </div>

    </div>
  );
}