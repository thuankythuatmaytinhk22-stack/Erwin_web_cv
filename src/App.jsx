import { useState, useEffect } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import AOS from 'aos'

import Header from './components/Header'
import Home from './pages/Home'
import Login from './pages/Login'
import SchematicPage from './pages/SchematicPage'
import LayoutPage from './pages/LayoutPage'
import NotePage from './pages/NotePage'
import CalendarPage from './pages/CalendarPage'
import ProjectsPage from './pages/ProjectsPage'
import ChatWidget from './components/ChatWidget' // Import AI Chatbot

// Component bảo vệ Route: Nếu chưa đăng nhập thì đá về /login
function ProtectedRoute({ user, children }) {
  if (!user) {
    return <Navigate to="/login" replace />
  }
  return children
}

export default function App() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const saved = localStorage.getItem('user')
    if (saved) {
      try {
        setUser(JSON.parse(saved))
      } catch (e) {
        console.error("Lỗi đọc dữ liệu user:", e)
        localStorage.removeItem('user')
      }
    }
    setLoading(false)
    AOS.init({ offset: 0, duration: 800, once: true })
  }, [])

  const handleLogout = () => {
    localStorage.removeItem('user')
    setUser(null)
  }

  const handleLogin = (userData) => {
    setUser(userData)
    localStorage.setItem('user', JSON.stringify(userData))
  }

  if (loading) return <div style={{ padding: '2rem', textAlign: 'center' }}>Đang tải...</div>

  return (
    <>
      <Header user={user} onLogout={handleLogout} />

      <Routes>
        {/* Trang công khai */}
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login onLogin={handleLogin} />} />

        {/* Các trang BẢO MẬT */}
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
              <LayoutPage />
            </ProtectedRoute>
          } 
        />
        
        <Route 
          path="/note" 
          element={
            <ProtectedRoute user={user}>
              <NotePage />
            </ProtectedRoute>
          } 
        />
        
        <Route 
          path="/calendar" 
          element={
            <ProtectedRoute user={user}>
              <CalendarPage />
            </ProtectedRoute>
          } 
        />

        <Route 
          path="/projects" 
          element={
            <ProtectedRoute user={user}>
              <ProjectsPage />
            </ProtectedRoute>
          } 
        />

        {/* Chuyển hướng các route không hợp lệ về trang chủ */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      {/* AI Chatbot hiển thị ở mọi trang */}
      <ChatWidget />
    </>
  )
}