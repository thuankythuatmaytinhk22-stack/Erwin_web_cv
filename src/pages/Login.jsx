import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

export default function Login({ onLogin }) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const navigate = useNavigate()

  const handleSubmit = (e) => {
    e.preventDefault()
    
    // Kiểm tra tài khoản
    if (username === 'erwinhehe' && password === 'thuan02012004') {
      const userData = { email: username, name: 'Erwin Dinh' }
      
      // Lưu vào localStorage để giữ đăng nhập khi F5
      localStorage.setItem('user', JSON.stringify(userData)) 
      
      onLogin(userData) // Gọi hàm từ App.jsx
      navigate('/')     // Chuyển về trang chủ
    } else {
      setError('Tên đăng nhập hoặc mật khẩu không chính xác!')
    }
  }

  return (
    <div style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
      <div style={{ background: '#fff', padding: '2rem', borderRadius: '12px', boxShadow: '0 4px 20px rgba(0,0,0,0.1)', width: '100%', maxWidth: '400px' }}>
        <h2 style={{ textAlign: 'center', fontSize: '1.8rem', marginBottom: '1.5rem', color: '#333' }}>Đăng Nhập</h2>
        
        {error && <p style={{ color: 'red', fontSize: '0.9rem', textAlign: 'center', marginBottom: '1rem' }}>{error}</p>}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: 500, marginBottom: '0.3rem' }}>Tên đăng nhập</label>
            <input 
              type="text" 
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              style={{ width: '100%', padding: '0.6rem', border: '1px solid #ccc', borderRadius: '6px' }}
              placeholder="Nhập tên đăng nhập..."
              required
            />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: 500, marginBottom: '0.3rem' }}>Mật khẩu</label>
            <input 
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={{ width: '100%', padding: '0.6rem', border: '1px solid #ccc', borderRadius: '6px' }}
              placeholder="Nhập mật khẩu..."
              required
            />
          </div>
          <button 
            type="submit" 
            style={{ background: '#b8860b', color: '#fff', border: 'none', padding: '0.8rem', borderRadius: '6px', fontSize: '1rem', fontWeight: 600, cursor: 'pointer', marginTop: '0.5rem' }}
          >
            Đăng Nhập
          </button>
        </form>
      </div>
    </div>
  )
}