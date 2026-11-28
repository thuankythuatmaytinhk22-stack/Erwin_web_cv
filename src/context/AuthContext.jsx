// src/context/AuthContext.jsx
import { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);

  // Tự động load lại user nếu đã đăng nhập trước đó (lưu ở localStorage)
  useEffect(() => {
    const storedUser = localStorage.getItem('erwin_user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  const login = (email, password) => {
    // TẠM THỜI: Ở đây tôi giả lập tài khoản. 
    // Sau này bạn có thể thay bằng gọi API Supabase/Firebase.
    if (email === 'admin@erwin.com' && password === '123456') {
      const userData = { email, name: 'Erwin Dinh' };
      setUser(userData);
      localStorage.setItem('erwin_user', JSON.stringify(userData));
      return true;
    }
    return false;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('erwin_user');
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);