import { useState, useEffect } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import AOS from 'aos'

import Header from './components/Header'
import Home from './pages/Home'
import Placeholder from './pages/Placeholder'
import Login from './pages/Login'
import SchematicPage from './pages/SchematicPage'
import LayoutPage from './pages/LayoutPage'
import NotePage from './pages/NotePage' // Import trang Note mới
import CalendarPage from './pages/CalendarPage'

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

        {/* Các trang BẢO MẬT (Phải đăng nhập mới vào được) */}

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

        {/* Đã cập nhật Route /note để gọi NotePage */}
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
        <Route
          path="/calendar"
          element={
            <ProtectedRoute user={user}>
              <CalendarPage />
            </ProtectedRoute>
          }
        />
        {/* Chuyển hướng các route không hợp lệ về trang chủ */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  )
}