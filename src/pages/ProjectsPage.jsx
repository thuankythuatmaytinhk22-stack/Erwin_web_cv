import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';

export default function ProjectsPage() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  // State cho form thêm mới
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newLink, setNewLink] = useState('');
  const [newImage, setNewImage] = useState('');
  const [newStatus, setNewStatus] = useState('in_progress');

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('projects')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      setProjects(data || []);
    } catch (error) {
      console.error('Lỗi lấy dự án:', error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleAddProject = async (e) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const { error } = await supabase.from('projects').insert([{
      title: newTitle,
      description: newDesc,
      link_url: newLink,
      image_url: newImage,
      status: newStatus
    }]);

    if (error) alert('Lỗi thêm dự án: ' + error.message);
    else {
      setNewTitle(''); setNewDesc(''); setNewLink(''); setNewImage(''); setNewStatus('in_progress');
      fetchProjects();
    }
  };

  const deleteProject = async (id) => {
    if (!window.confirm('Bạn có chắc muốn xóa dự án này?')) return;
    await supabase.from('projects').delete().eq('id', id);
    fetchProjects();
  };

  if (loading) return <div style={{ padding: '2rem' }}>Đang tải dự án...</div>;

  return (
    <div style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
      <h1 style={{ fontSize: '2rem', marginBottom: '2rem', color: '#333' }}>Dự án cá nhân</h1>

      {/* FORM THÊM DỰ ÁN MỚI */}
      <div style={{ background: '#fff', padding: '1.5rem', borderRadius: '12px', boxShadow: '0 4px 15px rgba(0,0,0,0.05)', marginBottom: '2rem' }}>
        <h3 style={{ marginBottom: '1rem', color: '#555' }}>➕ Thêm dự án mới</h3>
        <form onSubmit={handleAddProject} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <input 
            type="text" 
            placeholder="Tên dự án..." 
            value={newTitle} 
            onChange={(e) => setNewTitle(e.target.value)} 
            style={{ padding: '0.8rem', border: '1px solid #ddd', borderRadius: '8px', gridColumn: '1 / -1' }}
            required 
          />
          <input 
            type="text" 
            placeholder="Mô tả ngắn..." 
            value={newDesc} 
            onChange={(e) => setNewDesc(e.target.value)} 
            style={{ padding: '0.8rem', border: '1px solid #ddd', borderRadius: '8px', gridColumn: '1 / -1' }}
          />
          <input 
            type="url" 
            placeholder="Link Github/Demo..." 
            value={newLink} 
            onChange={(e) => setNewLink(e.target.value)} 
            style={{ padding: '0.8rem', border: '1px solid #ddd', borderRadius: '8px' }}
          />
          <input 
            type="url" 
            placeholder="Link ảnh thumbnail (nếu có)..." 
            value={newImage} 
            onChange={(e) => setNewImage(e.target.value)} 
            style={{ padding: '0.8rem', border: '1px solid #ddd', borderRadius: '8px' }}
          />
          <select 
            value={newStatus} 
            onChange={(e) => setNewStatus(e.target.value)}
            style={{ padding: '0.8rem', border: '1px solid #ddd', borderRadius: '8px' }}
          >
            <option value="in_progress">Đang thực hiện</option>
            <option value="completed">Đã hoàn thành</option>
          </select>
          <button type="submit" style={{ padding: '0.8rem', background: '#b8860b', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}>
            + Thêm dự án
          </button>
        </form>
      </div>

      {/* DANH SÁCH DỰ ÁN DẠNG LƯỚI */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.5rem' }}>
        {projects.map(project => (
          <div key={project.id} style={{ background: '#fff', borderRadius: '12px', boxShadow: '0 4px 15px rgba(0,0,0,0.05)', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
            
            {/* Ảnh thumbnail */}
            {project.image_url ? (
              <img src={project.image_url} alt={project.title} style={{ width: '100%', height: '180px', objectFit: 'cover' }} />
            ) : (
              <div style={{ width: '100%', height: '180px', background: '#eee', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#aaa' }}>Chưa có ảnh</div>
            )}

            <div style={{ padding: '1.2rem', flex: 1, display: 'flex', flexDirection: 'column' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                <h3 style={{ margin: 0, fontSize: '1.2rem', color: '#333' }}>{project.title}</h3>
                <span style={{ 
                  fontSize: '0.75rem', padding: '0.2rem 0.6rem', borderRadius: '12px', fontWeight: 'bold',
                  background: project.status === 'completed' ? '#d1fae5' : '#fef3c7',
                  color: project.status === 'completed' ? '#047857' : '#b45309'
                }}>
                  {project.status === 'completed' ? 'Hoàn thành' : 'Đang làm'}
                </span>
              </div>
              <p style={{ fontSize: '0.9rem', color: '#666', flex: 1 }}>{project.description}</p>
              
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1rem', borderTop: '1px solid #eee', paddingTop: '1rem' }}>
                {project.link_url ? (
                  <a href={project.link_url} target="_blank" rel="noreferrer" style={{ color: '#0066cc', fontWeight: 500, textDecoration: 'none' }}>🔗 Xem chi tiết</a>
                ) : <span style={{ fontSize: '0.85rem', color: '#aaa' }}>Không có link</span>}
                
                <button onClick={() => deleteProject(project.id)} style={{ background: 'transparent', border: 'none', cursor: 'pointer', fontSize: '1.1rem', opacity: 0.6 }}>🗑️</button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {projects.length === 0 && <p style={{ color: '#888', textAlign: 'center', marginTop: '3rem' }}>Chưa có dự án nào. Hãy thêm dự án đầu tiên!</p>}
    </div>
  );
}