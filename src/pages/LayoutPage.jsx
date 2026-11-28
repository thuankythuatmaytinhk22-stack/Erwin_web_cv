import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';

export default function LayoutPage() {
  const [folders, setFolders] = useState([]);
  const [loading, setLoading] = useState(true);

  const [newFolderName, setNewFolderName] = useState('');
  const [fileInputs, setFileInputs] = useState({});

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      // Gọi bảng layout_folders và layout_files
      const { data: folderData, error: folderError } = await supabase
        .from('layout_folders')
        .select('*, layout_files(*)') 
        .order('created_at', { ascending: false });
      
      if (folderError) throw folderError;
      
      // Đổi tên key cho khớp với giao diện render bên dưới
      const formattedFolders = folderData.map(folder => ({
        ...folder,
        files: folder.layout_files 
      }));
      
      setFolders(formattedFolders || []);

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
    
    const { error } = await supabase.from('layout_files').insert([{ 
      folder_id: folderId, 
      name: input.name, 
      document_url: input.url 
    }]);
    
    if (error) alert('Lỗi thêm file: ' + error.message);
    else {
      setFileInputs(prev => ({ ...prev, [folderId]: { name: '', url: '' } }));
      fetchData();
    }
  };

  if (loading) return <div style={{ padding: '2rem' }}>Đang tải dữ liệu...</div>;

  return (
    <div style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
      <h1 style={{ fontSize: '2rem', marginBottom: '2rem', color: '#333' }}>Quản lý Layout</h1>

      <div>
        <form onSubmit={handleAddFolder} style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem' }}>
          <input 
            type="text" 
            value={newFolderName}
            onChange={(e) => setNewFolderName(e.target.value)}
            placeholder="Nhập tên thư mục Layout mới..."
            style={{ flex: 1, padding: '0.6rem', border: '1px solid #ccc', borderRadius: '6px' }}
          />
          <button type="submit" style={{ padding: '0.6rem 1rem', background: '#b8860b', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 600 }}>
            + Tạo thư mục
          </button>
        </form>

        {/* Hiển thị danh sách dạng lưới cho rộng rãi */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(400px, 1fr))', gap: '1.5rem' }}>
          {folders.map(folder => {
            const currentInput = fileInputs[folder.id] || { name: '', url: '' };
            return (
              <div key={folder.id} style={{ background: '#fff', padding: '1.2rem', borderRadius: '8px', boxShadow: '0 2px 10px rgba(0,0,0,0.05)' }}>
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
                  <input type="text" placeholder="Tên file..." value={currentInput.name} onChange={(e) => setFileInputs({ ...fileInputs, [folder.id]: { ...currentInput, name: e.target.value } })} style={{ flex: 1, padding: '0.4rem', border: '1px solid #ccc', borderRadius: '4px', fontSize: '0.9rem' }} />
                  <input type="url" placeholder="Link..." value={currentInput.url} onChange={(e) => setFileInputs({ ...fileInputs, [folder.id]: { ...currentInput, url: e.target.value } })} style={{ flex: 1, padding: '0.4rem', border: '1px solid #ccc', borderRadius: '4px', fontSize: '0.9rem' }} />
                  <button type="submit" style={{ padding: '0.4rem 0.8rem', background: '#f3f4f6', border: '1px solid #ccc', borderRadius: '4px', cursor: 'pointer', fontSize: '0.85rem' }}>+ File</button>
                </form>
              </div>
            );
          })}
        </div>
        {folders.length === 0 && <p style={{ color: '#666' }}>Chưa có thư mục nào. Hãy tạo thư mục đầu tiên!</p>}
      </div>
    </div>
  );
}