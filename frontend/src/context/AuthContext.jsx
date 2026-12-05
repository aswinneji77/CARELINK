// Keeps the logged-in user + role in React state and localStorage
import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(() => {
    try { return JSON.parse(localStorage.getItem('carelink_auth')); } catch { return null; }
  });

  const login = (data) => {
    const value = { role: data.role, user: data.user };
    localStorage.setItem('carelink_token', data.token);
    localStorage.setItem('carelink_auth', JSON.stringify(value));
    setAuth(value);
  };

  const updateUser = (user) => {
    const value = { ...auth, user };
    localStorage.setItem('carelink_auth', JSON.stringify(value));
    setAuth(value);
  };

  const logout = () => {
    localStorage.removeItem('carelink_token');
    localStorage.removeItem('carelink_auth');
    setAuth(null);
  };

  return (
    <AuthContext.Provider value={{ auth, user: auth && auth.user, role: auth && auth.role, login, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
