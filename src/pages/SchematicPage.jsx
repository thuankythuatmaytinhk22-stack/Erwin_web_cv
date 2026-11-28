import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';

export default function SchematicPage() {
  const [folders, setFolders] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  // State cho form thêm mới Thư mục & Task
  const [newFolderName, setNewFolderName] = useState('');
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskDate, setNewTaskDate] = useState('');

  // State cho form thêm File (Lưu theo folder_id)
  const [fileInputs, setFileInputs] = useState({}); // { folder_id: { name: '', url: '' } }

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      // Lấy thư mục kèm theo các file bên trong
      const { data: folderData, error: folderError } = await supabase
        .from('folders')
        .select('*, files(*)')
        .order('created_at', { ascending: false });
      
      if (folderError) throw folderError;
      setFolders(folderData || []);

      // Lấy danh sách task
      const { data: taskData, error: taskError } = await supabase
        .from('knowledge_tasks')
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

  // Thêm thư mục
  const handleAddFolder = async (e) => {
    e.preventDefault();
    if (!newFolderName.trim()) return;

    const { error } = await supabase.from('folders').insert([{ name: newFolderName }]);

    if (error) alert('Lỗi thêm thư mục: ' + error.message);
    else {
      setNewFolderName('');
      fetchData();
    }
  };

  // Thêm File vào thư mục
  const handleAddFile = async (e, folderId) => {
    e.preventDefault();
    const input = fileInputs[folderId] || { name: '', url: '' };
    if (!input.name.trim() || !input.url.trim()) return alert('Vui lòng nhập đủ tên và link file!');

    const { error } = await supabase.from('files').insert([{
      folder_id: folderId,
      name: input.name,
      document_url: input.url
    }]);

    if (error) alert('Lỗi thêm file: ' + error.message);
    else {
      // Xóa input của thư mục đó sau khi thêm thành công
      setFileInputs(prev => ({ ...prev, [folderId]: { name: '', url: '' } }));
      fetchData();
    }
  };

  // Thêm Task
  const handleAddTask = async (e) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;

    const { error } = await supabase.from('knowledge_tasks').insert([{ 
      title: newTaskTitle, 
      due_date: newTaskDate || null,
      status: 'todo' 
    }]);

    if (error) alert('Lỗi thêm task: ' + error.message);
    else {
      setNewTaskTitle('');
      setNewTaskDate('');
      fetchData();
    }
  };

  // Cập nhật trạng thái Task
  const toggleTaskStatus = async (task) => {
    const newStatus = task.status === 'done' ? 'todo' : 'done';
    setTasks(tasks.map(t => t.id === task.id ? { ...t, status: newStatus } : t));
    await supabase.from('knowledge_tasks').update({ status: newStatus }).eq('id', task.id);
  };

  const doneTasks = tasks.filter(t => t.status === 'done').length;
  const progressPercent = tasks.length === 0 ? 0 : Math.round((doneTasks / tasks.length) * 100);

  if (loading) return <div style={{ padding: '2rem' }}>Đang tải dữ liệu...</div>;

  return (
    <div style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
      <h1 style={{ fontSize: '2rem', marginBottom: '2rem', color: '#333' }}>Quản lý Học tập & Công việc</h1>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>
        
        {/* CỘT TRÁI: TÀI LIỆU */}
        <div>
          <form onSubmit={handleAddFolder} style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem' }}>
            <input 
              type="text" 
              value={newFolderName}
              onChange={(e) => setNewFolderName(e.target.value)}
              placeholder="Nhập tên thư mục mới (VD: Vật lý)..."
              style={{ flex: 1, padding: '0.6rem', border: '1px solid #ccc', borderRadius: '6px' }}
            />
            <button type="submit" style={{ padding: '0.6rem 1rem', background: '#b8860b', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 600 }}>
              + Tạo thư mục
            </button>
          </form>

          {folders.map(folder => {
            // Lấy dữ liệu input của thư mục hiện tại
            const currentInput = fileInputs[folder.id] || { name: '', url: '' };

            return (
              <div key={folder.id} style={{ background: '#fff', padding: '1.2rem', borderRadius: '8px', marginBottom: '1rem', boxShadow: '0 2px 10px rgba(0,0,0,0.05)' }}>
                <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1.2rem', marginBottom: '1rem', color: '#b8860b' }}>
                  📁 {folder.name}
                </h3>
                
                {/* Danh sách file bên trong */}
                <ul style={{ listStyle: 'none', paddingLeft: '1.5rem', margin: 0, marginBottom: '1rem' }}>
                  {folder.files && folder.files.map(file => (
                    <li key={file.id} style={{ marginBottom: '0.5rem', fontSize: '0.95rem' }}>
                      📄 {file.name} - <a href={file.document_url} target="_blank" rel="noreferrer" style={{ color: '#0066cc', fontWeight: 500 }}>Mở tài liệu</a>
                    </li>
                  ))}
                  {(!folder.files || folder.files.length === 0) && <span style={{ fontSize: '0.9rem', color: '#888' }}>Chưa có tài liệu nào.</span>}
                </ul>

                {/* Form thêm file vào thư mục này */}
                <form onSubmit={(e) => handleAddFile(e, folder.id)} style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem', borderTop: '1px solid #eee', paddingTop: '1rem' }}>
                  <input 
                    type="text" 
                    placeholder="Tên tài liệu (VD: Điện trường)..."
                    value={currentInput.name}
                    onChange={(e) => setFileInputs({ ...fileInputs, [folder.id]: { ...currentInput, name: e.target.value } })}
                    style={{ flex: 1, padding: '0.4rem', border: '1px solid #ccc', borderRadius: '4px', fontSize: '0.9rem' }}
                  />
                  <input 
                    type="url" 
                    placeholder="Link tài liệu (http...)"
                    value={currentInput.url}
                    onChange={(e) => setFileInputs({ ...fileInputs, [folder.id]: { ...currentInput, url: e.target.value } })}
                    style={{ flex: 1, padding: '0.4rem', border: '1px solid #ccc', borderRadius: '4px', fontSize: '0.9rem' }}
                  />
                  <button type="submit" style={{ padding: '0.4rem 0.8rem', background: '#f3f4f6', border: '1px solid #ccc', borderRadius: '4px', cursor: 'pointer', fontSize: '0.85rem' }}>
                    + Thêm File
                  </button>
                </form>
              </div>
            );
          })}
          {folders.length === 0 && <p style={{ color: '#666' }}>Chưa có thư mục nào. Hãy tạo thư mục đầu tiên!</p>}
        </div>

        {/* CỘT PHẢI: TIẾN ĐỘ VÀ TASKS */}
        <div>
          <div style={{ background: '#fff', padding: '1.5rem', borderRadius: '8px', boxShadow: '0 2px 10px rgba(0,0,0,0.05)', textAlign: 'center', marginBottom: '1rem' }}>
            <h3 style={{ marginBottom: '1rem', color: '#333' }}>Tiến độ hoàn thành</h3>
            <div style={{ 
              width: '120px', height: '120px', borderRadius: '50%', margin: '0 auto',
              background: `conic-gradient(#b8860b ${progressPercent}%, #e5e7eb 0)`,
              display: 'flex', alignItems: 'center', justifyContent: 'center'
            }}>
              <div style={{ width: '90px', height: '90px', borderRadius: '50%', background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', fontWeight: 'bold', color: '#b8860b' }}>
                {progressPercent}%
              </div>
            </div>
            <p style={{ marginTop: '1rem', color: '#666', fontSize: '0.9rem' }}>Đã xong {doneTasks}/{tasks.length} mục tiêu</p>
          </div>

          <div style={{ background: '#fff', padding: '1.5rem', borderRadius: '8px', boxShadow: '0 2px 10px rgba(0,0,0,0.05)' }}>
            <h3 style={{ marginBottom: '1rem', color: '#333' }}>Checklist Kiến thức</h3>
            
            <form onSubmit={handleAddTask} style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '1.5rem' }}>
              <input 
                type="text" 
                value={newTaskTitle}
                onChange={(e) => setNewTaskTitle(e.target.value)}
                placeholder="Tên kiến thức cần học..."
                style={{ padding: '0.5rem', border: '1px solid #ccc', borderRadius: '6px' }}
              />
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <input 
                  type="date" 
                  value={newTaskDate}
                  onChange={(e) => setNewTaskDate(e.target.value)}
                  style={{ flex: 1, padding: '0.5rem', border: '1px solid #ccc', borderRadius: '6px' }}
                />
                <button type="submit" style={{ padding: '0.5rem 1rem', background: '#f3f4f6', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 600 }}>
                  Thêm
                </button>
              </div>
            </form>

            {tasks.map(task => (
              <div key={task.id} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem', marginBottom: '1rem', paddingBottom: '1rem', borderBottom: '1px solid #eee' }}>
                <input 
                  type="checkbox" 
                  checked={task.status === 'done'} 
                  onChange={() => toggleTaskStatus(task)}
                  style={{ marginTop: '0.3rem', cursor: 'pointer' }} 
                />
                <div>
                  <p style={{ fontWeight: 500, textDecoration: task.status === 'done' ? 'line-through' : 'none', color: task.status === 'done' ? '#888' : '#333', margin: 0 }}>
                    {task.title}
                  </p>
                  {task.due_date && (
                    <p style={{ fontSize: '0.8rem', color: task.status === 'done' ? '#aaa' : '#d97706', margin: '0.2rem 0' }}>
                      Hạn: {new Date(task.due_date).toLocaleDateString('vi-VN')}
                    </p>
                  )}
                </div>
              </div>
            ))}
            {tasks.length === 0 && <p style={{ color: '#888', fontSize: '0.9rem' }}>Chưa có mục tiêu nào.</p>}
          </div>
        </div>

      </div>
    </div>
  );
}