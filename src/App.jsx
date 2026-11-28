import { useState, useEffect } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import AOS from 'aos'

import Header from './components/Header'
import Home from './pages/Home'
import Placeholder from './pages/Placeholder'
import Login from './pages/Login'
import SchematicPage from './pages/SchematicPage' // Import trang Schematic mới

// Component bảo vệ Route: Nếu chưa đăng nhập thì đá về /login
function ProtectedRoute({ user, children }) {
  if (!user) {
    return <Navigate to="/login" replace />
  }
  return children
}

export default function App() {
  const [user, setUser] = useState(null)

  // Khôi phục user từ localStorage (mock session)
  useEffect(() => {
    const saved = localStorage.getItem('user')
    if (saved) setUser(JSON.parse(saved))
    AOS.init({ offset: 0, duration: 800, once: true })
  }, [])

  const handleLogout = () => {
    localStorage.removeItem('user')
    setUser(null)
  }

  // Hàm xử lý khi đăng nhập thành công (được gọi từ trang Login)
  const handleLogin = (userData) => {
    setUser(userData)
    localStorage.setItem('user', JSON.stringify(userData))
  }

  return (
    <>
      <Header user={user} onLogout={handleLogout} />

      <Routes>
        {/* Trang công khai */}
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login onLogin={handleLogin} />} />

        {/* Các trang BẢO MẬT (Phải đăng nhập mới vào được) */}
        
        {/* Trang Schematic đã được thay thế bằng component mới kết nối Supabase */}
        <Route 
          path="/schematic" 
          element={
            <ProtectedRoute user={user}>
              <SchematicPage />
            </ProtectedRoute>
          } 
        />
        
        <Route 
          path="/layout" 
          element={
            <ProtectedRoute user={user}>
              <Placeholder title="Layout" />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/note" 
          element={
            <ProtectedRoute user={user}>
              <Placeholder title="Note" />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/calendar" 
          element={
            <ProtectedRoute user={user}>
              <Placeholder title="Calendar" />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/projects" 
          element={
            <ProtectedRoute user={user}>
              <Placeholder title="Projects" />
            </ProtectedRoute>
          } 
        />

        {/* Chuyển hướng các route không hợp lệ về trang chủ */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  )
}