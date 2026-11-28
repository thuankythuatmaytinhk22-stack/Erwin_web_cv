import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';

export default function LayoutPage() {
  const [folders, setFolders] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  // State cho form thêm mới Thư mục & Task
  const [newFolderName, setNewFolderName] = useState('');
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskDate, setNewTaskDate] = useState('');
  const [newTaskProof, setNewTaskProof] = useState(''); 

  // State cho form thêm File (Lưu theo folder_id)
  const [fileInputs, setFileInputs] = useState({}); 

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      // Lấy dữ liệu từ bảng layout_folders
      const { data: folderData, error: folderError } = await supabase
        .from('layout_folders')
        .select('*, layout_files(*)') // Chú ý: join với layout_files
        .order('created_at', { ascending: false });
      
      if (folderError) throw folderError;
      
      // Đổi tên key cho khớp với giao diện
      const formattedFolders = folderData.map(f => ({ ...f, files: f.layout_files }));
      setFolders(formattedFolders || []);

      // Lấy dữ liệu từ bảng layout_tasks
      const { data: taskData, error: taskError } = await supabase
        .from('layout_tasks')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (taskError) throw taskError;
      setTasks(taskData || []);

    } catch (error) {
      console.error('Lỗi lấy dữ liệu:', error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleAddFolder = async (e) => {
    e.preventDefault();
    if (!newFolderName.trim()) return;
    const { error } = await supabase.from('layout_folders').insert([{ name: newFolderName }]);
    if (error) alert('Lỗi thêm thư mục: ' + error.message);
    else { setNewFolderName(''); fetchData(); }
  };

  const handleAddFile = async (e, folderId) => {
    e.preventDefault();
    const input = fileInputs[folderId] || { name: '', url: '' };
    if (!input.name.trim() || !input.url.trim()) return alert('Vui lòng nhập đủ tên và link file!');
    const { error } = await supabase.from('layout_files').insert([{ folder_id: folderId, name: input.name, document_url: input.url }]);
    if (error) alert('Lỗi thêm file: ' + error.message);
    else {
      setFileInputs(prev => ({ ...prev, [folderId]: { name: '', url: '' } }));
      fetchData();
    }
  };

  const handleAddTask = async (e) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    const { error } = await supabase.from('layout_tasks').insert([{ 
      title: newTaskTitle, 
      due_date: newTaskDate || null,
      proof_url: newTaskProof || null, 
      status: 'todo' 
    }]);
    if (error) alert('Lỗi thêm task: ' + error.message);
    else {
      setNewTaskTitle(''); setNewTaskDate(''); setNewTaskProof(''); fetchData();
    }
  };

  const updateTaskStatus = async (task, newStatus) => {
    setTasks(tasks.map(t => t.id === task.id ? { ...t, status: newStatus } : t));
    await supabase.from('layout_tasks').update({ status: newStatus }).eq('id', task.id);
  };

  const doneTasks = tasks.filter(t => t.status === 'done').length;
  const progressPercent = tasks.length === 0 ? 0 : Math.round((doneTasks / tasks.length) * 100);

  if (loading) return <div style={{ padding: '2rem' }}>Đang tải dữ liệu...</div>;

  return (
    <div style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
      <h1 style={{ fontSize: '2rem', marginBottom: '2rem', color: '#333' }}>Quản lý Layout</h1>

      {/* PHẦN TRÊN: THƯ MỤC VÀ TIẾN ĐỘ */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem', marginBottom: '3rem' }}>
        
        {/* CỘT TRÁI: TÀI LIỆU */}
        <div>
          <h2 style={{ fontSize: '1.5rem', marginBottom: '1rem', color: '#444' }}>Tài liệu Layout</h2>
          <form onSubmit={handleAddFolder} style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem' }}>
            <input 
              type="text" 
              value={newFolderName}
              onChange={(e) => setNewFolderName(e.target.value)}
              placeholder="Nhập tên thư mục mới (VD: Mạch khuếch đại)..."
              style={{ flex: 1, padding: '0.6rem', border: '1px solid #ccc', borderRadius: '6px' }}
            />
            <button type="submit" style={{ padding: '0.6rem 1rem', background: '#b8860b', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 600 }}>
              + Tạo thư mục
            </button>
          </form>

          {folders.map(folder => {
            const currentInput = fileInputs[folder.id] || { name: '', url: '' };
            return (
              <div key={folder.id} style={{ background: '#fff', padding: '1.2rem', borderRadius: '8px', marginBottom: '1rem', boxShadow: '0 2px 10px rgba(0,0,0,0.05)' }}>
                <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1.2rem', marginBottom: '1rem', color: '#b8860b' }}>
                  📁 {folder.name}
                </h3>
                
                <ul style={{ listStyle: 'none', paddingLeft: '1.5rem', margin: 0, marginBottom: '1rem' }}>
                  {folder.files && folder.files.map(file => (
                    <li key={file.id} style={{ marginBottom: '0.5rem', fontSize: '0.95rem' }}>
                      📄 {file.name} - <a href={file.document_url} target="_blank" rel="noreferrer" style={{ color: '#0066cc', fontWeight: 500 }}>Mở tài liệu</a>
                    </li>
                  ))}
                  {(!folder.files || folder.files.length === 0) && <span style={{ fontSize: '0.9rem', color: '#888' }}>Chưa có tài liệu nào.</span>}
                </ul>

                <form onSubmit={(e) => handleAddFile(e, folder.id)} style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem', borderTop: '1px solid #eee', paddingTop: '1rem' }}>
                  <input type="text" placeholder="Tên tài liệu..." value={currentInput.name} onChange={(e) => setFileInputs({ ...fileInputs, [folder.id]: { ...currentInput, name: e.target.value } })} style={{ flex: 1, padding: '0.4rem', border: '1px solid #ccc', borderRadius: '4px', fontSize: '0.9rem' }} />
                  <input type="url" placeholder="Link (http...)" value={currentInput.url} onChange={(e) => setFileInputs({ ...fileInputs, [folder.id]: { ...currentInput, url: e.target.value } })} style={{ flex: 1, padding: '0.4rem', border: '1px solid #ccc', borderRadius: '4px', fontSize: '0.9rem' }} />
                  <button type="submit" style={{ padding: '0.4rem 0.8rem', background: '#f3f4f6', border: '1px solid #ccc', borderRadius: '4px', cursor: 'pointer', fontSize: '0.85rem' }}>+ File</button>
                </form>
              </div>
            );
          })}
        </div>

        {/* CỘT PHẢI: TIẾN ĐỘ */}
        <div>
          <h2 style={{ fontSize: '1.5rem', marginBottom: '1rem', color: '#444' }}>Tổng quan</h2>
          <div style={{ background: '#fff', padding: '2rem 1.5rem', borderRadius: '8px', boxShadow: '0 2px 10px rgba(0,0,0,0.05)', textAlign: 'center' }}>
            <h3 style={{ marginBottom: '1.5rem', color: '#333' }}>Tiến độ hoàn thành</h3>
            <div style={{ 
              width: '150px', height: '150px', borderRadius: '50%', margin: '0 auto',
              background: `conic-gradient(#b8860b ${progressPercent}%, #e5e7eb 0)`,
              display: 'flex', alignItems: 'center', justifyContent: 'center'
            }}>
              <div style={{ width: '115px', height: '115px', borderRadius: '50%', background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem', fontWeight: 'bold', color: '#b8860b' }}>
                {progressPercent}%
              </div>
            </div>
            <p style={{ marginTop: '1.5rem', color: '#666', fontSize: '1rem' }}>Đã xong <strong>{doneTasks}</strong> / {tasks.length} mục tiêu</p>
          </div>
        </div>
      </div>

      {/* PHẦN DƯỚI: CHECKLIST TOÀN CHIỀU RỘNG */}
      <div style={{ background: '#fff', padding: '2rem', borderRadius: '8px', boxShadow: '0 2px 10px rgba(0,0,0,0.05)' }}>
        <h2 style={{ fontSize: '1.5rem', marginBottom: '1.5rem', color: '#444', borderBottom: '2px solid #eee', paddingBottom: '0.5rem' }}>
          📋 Bảng Checklist Công việc Layout
        </h2>
        
        {/* FORM THÊM TASK NẰM NGANG */}
        <form onSubmit={handleAddTask} style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', background: '#f9f9f9', padding: '1rem', borderRadius: '8px', flexWrap: 'wrap' }}>
          <input 
            type="text" 
            value={newTaskTitle}
            onChange={(e) => setNewTaskTitle(e.target.value)}
            placeholder="Nhập tên công việc Layout mới..."
            style={{ flex: '2 1 300px', padding: '0.6rem', border: '1px solid #ccc', borderRadius: '6px' }}
            required
          />
          <input 
            type="url" 
            value={newTaskProof}
            onChange={(e) => setNewTaskProof(e.target.value)}
            placeholder="Link minh chứng (nếu có)..."
            style={{ flex: '1 1 200px', padding: '0.6rem', border: '1px solid #ccc', borderRadius: '6px' }}
          />
          <input 
            type="date" 
            value={newTaskDate}
            onChange={(e) => setNewTaskDate(e.target.value)}
            style={{ flex: '1 1 150px', padding: '0.6rem', border: '1px solid #ccc', borderRadius: '6px' }}
          />
          <button type="submit" style={{ padding: '0.6rem 2rem', background: '#b8860b', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>
            + Thêm mục tiêu
          </button>
        </form>

        {/* DANH SÁCH TASKS DẠNG LƯỚI (GRID) */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '1.5rem' }}>
          {tasks.map(task => (
            <div key={task.id} style={{ 
              border: '1px solid #eee', borderRadius: '8px', padding: '1.2rem',
              borderTop: `5px solid ${task.status === 'done' ? '#10b981' : task.status === 'in_progress' ? '#f59e0b' : '#9ca3af'}`,
              boxShadow: '0 2px 5px rgba(0,0,0,0.02)'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                <h4 style={{ margin: 0, fontSize: '1.1rem', textDecoration: task.status === 'done' ? 'line-through' : 'none', color: task.status === 'done' ? '#888' : '#333' }}>
                  {task.title}
                </h4>
              </div>
              
              <div style={{ minHeight: '40px', marginBottom: '1rem' }}>
                {task.due_date && <p style={{ margin: '0 0 0.3rem 0', fontSize: '0.85rem', color: '#d97706' }}>⏰ Hạn chót: {new Date(task.due_date).toLocaleDateString('vi-VN')}</p>}
                {task.proof_url ? (
                  <a href={task.proof_url} target="_blank" rel="noreferrer" style={{ display: 'inline-block', fontSize: '0.85rem', color: '#0066cc', textDecoration: 'underline' }}>🔗 Xem minh chứng</a>
                ) : (
                  <span style={{ fontSize: '0.85rem', color: '#aaa', fontStyle: 'italic' }}>Chưa có minh chứng</span>
                )}
              </div>

              {/* NÚT CHUYỂN ĐỔI TRẠNG THÁI */}
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button onClick={() => updateTaskStatus(task, 'todo')} style={{ flex: 1, padding: '0.4rem', fontSize: '0.8rem', borderRadius: '4px', cursor: 'pointer', border: '1px solid #ccc', background: task.status === 'todo' ? '#e5e7eb' : 'transparent', fontWeight: task.status === 'todo' ? 'bold' : 'normal' }}>Chưa làm</button>
                <button onClick={() => updateTaskStatus(task, 'in_progress')} style={{ flex: 1, padding: '0.4rem', fontSize: '0.8rem', borderRadius: '4px', cursor: 'pointer', border: '1px solid #f59e0b', color: '#b45309', background: task.status === 'in_progress' ? '#fef3c7' : 'transparent', fontWeight: task.status === 'in_progress' ? 'bold' : 'normal' }}>Đang làm</button>
                <button onClick={() => updateTaskStatus(task, 'done')} style={{ flex: 1, padding: '0.4rem', fontSize: '0.8rem', borderRadius: '4px', cursor: 'pointer', border: '1px solid #10b981', color: '#047857', background: task.status === 'done' ? '#d1fae5' : 'transparent', fontWeight: task.status === 'done' ? 'bold' : 'normal' }}>Xong</button>
              </div>
            </div>
          ))}
        </div>
        {tasks.length === 0 && <p style={{ color: '#888', textAlign: 'center', padding: '2rem 0' }}>Chưa có mục tiêu nào. Hãy thêm mục tiêu đầu tiên ở trên!</p>}
      </div>

    </div>
  );
}